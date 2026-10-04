/**
 * Main Server Entrypoint
 * Express API + Telegram Mini App Web Server + Background Alert Monitor
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const { getBinanceMarket } = require('./services/binance');
const { getBybitMarket } = require('./services/bybit');
const { getRedotpayMarket } = require('./services/redotpay');
const { getAvailableOffers } = require('./services/offers');
const alertManager = require('./services/alertManager');
const referralManager = require('./services/referralManager');
const { initBot, dispatchAlertNotification } = require('./bot/telegramBot');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// In-memory cache for latest prices
let latestMarketCache = {
  binance: null,
  bybit: null,
  redotpay: null,
  updatedAt: null
};

/**
 * Helper to fetch aggregated market data
 */
async function fetchAllMarkets(fiat = config.DEFAULT_FIAT, crypto = config.DEFAULT_CRYPTO) {
  // High-speed 2-second micro-cache to prevent exchange API throttling under heavy user load
  if (latestMarketCache.updatedAt && latestMarketCache.fiat === fiat && latestMarketCache.crypto === crypto) {
    const elapsed = Date.now() - new Date(latestMarketCache.updatedAt).getTime();
    if (elapsed < 2000) {
      return latestMarketCache;
    }
  }

  const [binance, bybit] = await Promise.allSettled([
    getBinanceMarket(fiat, crypto),
    getBybitMarket(fiat, crypto)
  ]);

  const binanceData = binance.status === 'fulfilled' ? binance.value : null;
  const bybitData = bybit.status === 'fulfilled' ? bybit.value : null;

  const redotpayData = await getRedotpayMarket(fiat, crypto, {
    binance: binanceData,
    bybit: bybitData
  }).catch(() => null);

  // Compute cross-exchange arbitrage
  let arbitrage = null;
  if (binanceData?.bestBuy && bybitData?.bestSell) {
    const spread = parseFloat((bybitData.bestSell - binanceData.bestBuy).toFixed(2));
    const profitPercent = parseFloat(((spread / binanceData.bestBuy) * 100).toFixed(2));
    arbitrage = {
      buyExchange: 'Binance',
      buyPrice: binanceData.bestBuy,
      sellExchange: 'Bybit',
      sellPrice: bybitData.bestSell,
      spread,
      profitPercent,
      isProfitable: spread > 0
    };
  }

  latestMarketCache = {
    fiat,
    crypto,
    binance: binanceData,
    bybit: bybitData,
    redotpay: redotpayData,
    arbitrage,
    updatedAt: new Date().toISOString()
  };

  return latestMarketCache;
}

// REST API Endpoints

// 1. Get Live Prices
app.get('/api/prices', async (req, res) => {
  const fiat = req.query.fiat || config.DEFAULT_FIAT;
  const crypto = req.query.crypto || config.DEFAULT_CRYPTO;

  try {
    const data = await fetchAllMarkets(fiat, crypto);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 1b. Get Available Offers Sorted by Cheapest First with Direct Trade Links
app.get('/api/offers', async (req, res) => {
  const fiat = req.query.fiat || config.DEFAULT_FIAT;
  const crypto = req.query.crypto || config.DEFAULT_CRYPTO;
  const tradeType = (req.query.tradeType || 'BUY').toUpperCase();
  const exchange = (req.query.exchange || 'all').toLowerCase();
  const payment = (req.query.payment || 'all').toLowerCase();

  try {
    const data = await getAvailableOffers(fiat, crypto, tradeType, exchange, payment);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Get Alerts
app.get('/api/alerts', (req, res) => {
  const chatId = req.query.chatId;
  const alerts = alertManager.getAlerts(chatId);
  res.json({ success: true, data: alerts });
});

// 3. Create Alert
app.post('/api/alerts', (req, res) => {
  try {
    const {
      chatId,
      exchange,
      tradeType,
      condition,
      targetPrice,
      minPrice,
      maxPrice,
      targetQuantity,
      quantity,
      maxTriggers,
      fiat,
      crypto,
      note
    } = req.body;

    const alert = alertManager.addAlert({
      chatId,
      exchange,
      tradeType,
      condition,
      targetPrice,
      minPrice,
      maxPrice,
      targetQuantity: targetQuantity != null ? targetQuantity : quantity,
      maxTriggers,
      fiat: fiat || config.DEFAULT_FIAT,
      crypto: crypto || config.DEFAULT_CRYPTO,
      note
    });

    res.json({ success: true, data: alert });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 4. Delete Alert
app.delete('/api/alerts/:id', (req, res) => {
  const alertId = req.params.id;
  const chatId = req.query.chatId;
  const success = alertManager.deleteAlert(alertId, chatId);
  res.json({ success, message: success ? 'Alert deleted' : 'Alert not found' });
});

// 5. Toggle Alert
app.patch('/api/alerts/:id/toggle', (req, res) => {
  const alertId = req.params.id;
  const { active, chatId } = req.body;
  const updated = alertManager.toggleAlert(alertId, active, chatId);
  if (updated) {
    res.json({ success: true, data: updated });
  } else {
    res.status(404).json({ success: false, error: 'Alert not found' });
  }
});

// 6. Referral Info & Unlimited Status (Referral system decommissioned, unlimited alerts for all)
app.get('/api/referral', (req, res) => {
  const chatId = req.query.chatId;
  const userAlerts = chatId ? alertManager.getAlerts(chatId) : [];
  const activeAlerts = userAlerts.filter(a => a.active).length;
  res.json({
    success: true,
    data: {
      unlimited: true,
      maxAlerts: 999,
      maxAllowed: 999,
      referralsCount: 0,
      activeAlerts
    }
  });
});

// 6b. Get / Set User Language
app.get('/api/user/language', (req, res) => {
  const chatId = req.query.chatId;
  if (!chatId) return res.status(400).json({ success: false, error: 'chatId is required' });
  const lang = referralManager.getUserLanguage(chatId);
  res.json({ success: true, data: { lang } });
});

app.post('/api/user/language', (req, res) => {
  const { chatId, lang } = req.body;
  if (!chatId || !lang) return res.status(400).json({ success: false, error: 'chatId and lang are required' });
  const ok = referralManager.setUserLanguage(chatId, lang);
  res.json({ success: ok, data: { lang } });
});

// 7. Get Server Config
app.get('/api/config', (req, res) => {
  res.json({
    success: true,
    data: {
      defaultFiat: config.DEFAULT_FIAT,
      defaultCrypto: config.DEFAULT_CRYPTO,
      checkIntervalSeconds: config.CHECK_INTERVAL_SECONDS,
      cooldownMinutes: config.COOLDOWN_MINUTES,
      hasBotToken: Boolean(config.TELEGRAM_BOT_TOKEN && config.TELEGRAM_BOT_TOKEN.length > 10),
      webappUrl: config.WEBAPP_URL
    }
  });
});

// 7. Lightweight Health Check & Keep-Alive Ping
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Fallback to Mini App index.html
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Process Safeguards
process.on('unhandledRejection', (reason) => {
  console.warn('[Server Warning] Unhandled Rejection:', reason?.message || reason);
});
process.on('uncaughtException', (err) => {
  console.error('[Server Error] Uncaught Exception:', err.message || err);
});

// Start Server (Only when not in Vercel serverless environment)
if (!process.env.VERCEL) {
  app.listen(config.PORT, () => {
    console.log(`\n=================================================`);
    console.log(`🚀 P2P Scope Server running at http://localhost:${config.PORT}`);
    console.log(`📱 Telegram Mini App available in /public`);
    console.log(`⚡ Currency pair: ${config.DEFAULT_CRYPTO} / ${config.DEFAULT_FIAT}`);
    if (config.WEBAPP_URL) {
      console.log(`🌐 Public WebApp URL: ${config.WEBAPP_URL}`);
    }
    console.log(`=================================================\n`);

    // Initialize Telegram Bot
    initBot();

    // Start background price monitoring & alert worker
    startMonitoringWorker();
  });
}

/**
 * Background monitoring loop for price alerts
 */
function startMonitoringWorker() {
  const intervalMs = config.CHECK_INTERVAL_SECONDS * 1000;
  console.log(`⏱️ [Monitor] Background price monitor started (every ${config.CHECK_INTERVAL_SECONDS}s fast scout)...`);

  let isTickRunning = false;
  const runTick = async () => {
    if (isTickRunning) return;
    isTickRunning = true;
    try {
      const marketData = await fetchAllMarkets(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO);
      await alertManager.checkAlerts(marketData, (alert, triggerInfo) => {
        return dispatchAlertNotification(alert, triggerInfo);
      });
    } catch (err) {
      console.error('[Monitor] Error in alert check tick:', err.message);
    } finally {
      isTickRunning = false;
    }
  };

  // Run first check after 1 second for fast initialization
  setTimeout(runTick, 1000);
  setInterval(runTick, intervalMs);
}

module.exports = app;

