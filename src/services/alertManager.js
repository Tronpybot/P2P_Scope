/**
 * Alert Manager Service
 * Manages price alerts, persistence, and condition evaluation.
 */

const fs = require('fs');
const path = require('path');
const config = require('../config');
const referralManager = require('./referralManager');

const DATA_DIR = path.resolve(config.DATA_DIR);
const ALERTS_FILE = path.join(DATA_DIR, 'alerts.json');

// Ensure data directory exists
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('[AlertManager] Could not create DATA_DIR:', err.message);
}

let alerts = [];

function loadAlerts() {
  try {
    if (fs.existsSync(ALERTS_FILE)) {
      const raw = fs.readFileSync(ALERTS_FILE, 'utf8');
      alerts = JSON.parse(raw);
    } else {
      alerts = [];
      saveAlerts();
    }
  } catch (err) {
    console.error('[AlertManager] Failed to read alerts.json:', err.message);
    alerts = [];
  }
}

function saveAlerts() {
  try {
    const tempFile = `${ALERTS_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(alerts, null, 2), 'utf8');
    fs.renameSync(tempFile, ALERTS_FILE);
  } catch (err) {
    console.error('[AlertManager] Failed to save alerts.json:', err.message);
  }
}

// Initial load
loadAlerts();

/**
 * Add a new alert
 */
function addAlert({
  chatId,
  exchange = 'all', // 'binance', 'bybit', 'all'
  tradeType = 'BUY', // 'BUY', 'SELL'
  condition = 'BELOW', // 'BELOW', 'ABOVE', 'RANGE'
  targetPrice = null,
  minPrice = null,
  maxPrice = null,
  targetQuantity = null, // Desired trade quantity in USDT (optional)
  quantity = null,       // alias for targetQuantity
  maxTriggers = 0,       // Max times to trigger (0 = continuous/unlimited, 1 = once, etc.)
  fiat = 'DZD',
  crypto = 'USDT',
  note = ''
}) {
  if (!chatId) {
    throw new Error('chatId is required to set an alert');
  }

  // Enforce dynamic active alerts limit per user (1 base + 1 per referral)
  const maxLimit = referralManager.getUserMaxAlerts(chatId);
  const userActiveAlerts = alerts.filter(a => String(a.chatId) === String(chatId) && a.active);
  if (userActiveAlerts.length >= maxLimit) {
    const lang = referralManager.getUserLanguage ? referralManager.getUserLanguage(chatId) : 'ar';
    let errorMsg = '';
    if (lang === 'fr') {
      errorMsg = maxLimit === 1
        ? `Vous avez atteint la limite (1 alerte active). Partagez votre lien de parrainage avec un ami pour débloquer une alerte supplémentaire gratuite ! 🎁`
        : `Vous avez atteint votre limite actuelle (${maxLimit} alertes actives). Parrainez des amis pour en débloquer davantage ou supprimez une ancienne alerte ! 🎁`;
    } else if (lang === 'en') {
      errorMsg = maxLimit === 1
        ? `You have reached the maximum limit (1 active alert). Share your referral link with a friend to unlock an extra alert for free! 🎁`
        : `You have reached your current limit (${maxLimit} active alerts). Invite friends to unlock more or delete an old alert! 🎁`;
    } else {
      errorMsg = maxLimit === 1
        ? `لقد بلغت الحد الأقصى (تنبيه نشط واحد). شارك رابط الدعوة مع صديق لفتح تنبيه إضافي مجاناً! 🎁`
        : `لقد بلغت الحد الأقصى الحالي (${maxLimit} تنبيهات نشطة). شارك رابط الدعوة مع أصدقائك لفتح المزيد أو احذف تنبيهاً قديماً! 🎁`;
    }
    const err = new Error(errorMsg);
    err.code = 'LIMIT_EXCEEDED';
    err.currentLimit = maxLimit;
    throw err;
  }

  // Validate condition & prices
  if (condition === 'RANGE') {
    if (minPrice == null || maxPrice == null || isNaN(minPrice) || isNaN(maxPrice)) {
      throw new Error('Both minPrice and maxPrice are required for RANGE condition');
    }
    if (minPrice >= maxPrice) {
      throw new Error('minPrice must be less than maxPrice');
    }
  } else {
    if (targetPrice == null || isNaN(targetPrice)) {
      throw new Error('targetPrice is required for BELOW/ABOVE condition');
    }
  }

  // Parse quantity and maxTriggers
  const rawQty = targetQuantity != null ? parseFloat(targetQuantity) : (quantity != null ? parseFloat(quantity) : null);
  const finalQty = (!isNaN(rawQty) && rawQty > 0) ? rawQty : null;

  const minThreshold = config.MIN_OFFER_CRYPTO_AMOUNT || 10;
  if (finalQty != null && finalQty <= minThreshold) {
    throw new Error(`Target quantity must be greater than ${minThreshold} ${crypto} (offers ≤ ${minThreshold} ${crypto} are excluded).`);
  }

  const rawTrig = maxTriggers != null ? parseInt(maxTriggers, 10) : 0;
  const finalMaxTriggers = (!isNaN(rawTrig) && rawTrig > 0) ? rawTrig : 0;

  const alert = {
    id: `alt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    chatId: String(chatId),
    exchange: exchange.toLowerCase(),
    tradeType: tradeType.toUpperCase(),
    condition: condition.toUpperCase(),
    targetPrice: targetPrice != null ? parseFloat(targetPrice) : null,
    minPrice: minPrice != null ? parseFloat(minPrice) : null,
    maxPrice: maxPrice != null ? parseFloat(maxPrice) : null,
    targetQuantity: finalQty,
    maxTriggers: finalMaxTriggers,
    triggerCount: 0,
    fiat: fiat.toUpperCase(),
    crypto: crypto.toUpperCase(),
    active: true,
    note: note || '',
    createdAt: new Date().toISOString(),
    lastTriggeredAt: null
  };

  alerts.push(alert);
  saveAlerts();
  return alert;
}

/**
 * Get alerts, optionally filtered by chatId
 */
function getAlerts(chatId = null) {
  if (chatId) {
    return alerts.filter(a => String(a.chatId) === String(chatId));
  }
  return [...alerts];
}

/**
 * Delete an alert
 */
function deleteAlert(alertId, chatId = null) {
  const initialLength = alerts.length;
  alerts = alerts.filter(a => {
    if (a.id !== alertId) return true;
    if (chatId && String(a.chatId) !== String(chatId)) return true;
    return false;
  });

  if (alerts.length !== initialLength) {
    saveAlerts();
    return true;
  }
  return false;
}

/**
 * Toggle an alert on/off
 */
function toggleAlert(alertId, active, chatId = null) {
  const alert = alerts.find(a => a.id === alertId && (!chatId || String(a.chatId) === String(chatId)));
  if (alert) {
    alert.active = active;
    saveAlerts();
    return alert;
  }
  return null;
}

/**
 * Check active alerts against latest market prices and order book quantities
 * @param {object} marketData E.g. { binance: {...}, bybit: {...} }
 * @param {Function} onTrigger Callback: (alert, triggerInfo) => Promise<void>
 */
async function checkAlerts(marketData, onTrigger) {
  const now = Date.now();
  const cooldownMs = config.COOLDOWN_MINUTES * 60 * 1000;

  for (const alert of alerts) {
    if (!alert.active) continue;

    // Check if alert reached its maximum trigger count
    if (alert.maxTriggers > 0 && (alert.triggerCount || 0) >= alert.maxTriggers) {
      alert.active = false;
      saveAlerts();
      continue;
    }

    // Check cooldown
    if (alert.lastTriggeredAt) {
      const elapsed = now - new Date(alert.lastTriggeredAt).getTime();
      if (elapsed < cooldownMs) {
        continue;
      }
    }

    // Determine relevant exchanges to check
    const exchangesToCheck = alert.exchange === 'all' 
      ? ['binance', 'bybit'] 
      : [alert.exchange];

    for (const exKey of exchangesToCheck) {
      const exMarket = marketData[exKey];
      if (!exMarket) continue;

      const isBuy = alert.tradeType === 'BUY';
      const sideData = isBuy ? exMarket.buy : exMarket.sell;
      const rawAds = sideData?.ads || [];
      const minOfferCrypto = config.MIN_OFFER_CRYPTO_AMOUNT || 10;

      // Exclude offers with available <= 10 USDT or max limit <= 10 USDT
      const ads = rawAds.filter(ad => {
        if (!ad.available || ad.available <= minOfferCrypto) return false;
        if (ad.maxLimit && ad.price && (ad.maxLimit / ad.price) <= minOfferCrypto) return false;
        return true;
      });

      let isTriggered = false;
      let reason = '';
      let matchedPrice = null;
      let matchedAd = null;

      // 1. If user set a specific target quantity (USDT amount)
      if (alert.targetQuantity && alert.targetQuantity > 0) {
        const reqQty = alert.targetQuantity;

        const candidateAds = ads.filter(ad => {
          if (!ad.price) return false;

          // Price condition check
          let priceMatch = false;
          if (alert.condition === 'BELOW' && ad.price <= alert.targetPrice) priceMatch = true;
          else if (alert.condition === 'ABOVE' && ad.price >= alert.targetPrice) priceMatch = true;
          else if (alert.condition === 'RANGE' && ad.price >= alert.minPrice && ad.price <= alert.maxPrice) priceMatch = true;

          if (!priceMatch) return false;

          // Quantity check: advertiser must have enough crypto available
          const available = ad.available || 0;
          if (available < reqQty) return false;

          // Order limits check: trade value must fit advertiser's min and max limits
          const tradeFiatVal = reqQty * ad.price;
          if (ad.minLimit && tradeFiatVal < ad.minLimit) return false;
          if (ad.maxLimit && tradeFiatVal > ad.maxLimit) return false;

          return true;
        });

        if (candidateAds.length > 0) {
          // Sort by best price: lowest first for BUY, highest first for SELL
          candidateAds.sort((a, b) => isBuy ? a.price - b.price : b.price - a.price);
          matchedAd = candidateAds[0];
          matchedPrice = matchedAd.price;
          isTriggered = true;

          const qtyText = `(الكمية المطلوبة: ${reqQty} ${alert.crypto} متاحة من ${matchedAd.available.toFixed(1)})`;
          if (alert.condition === 'BELOW') {
            reason = `السعر (${matchedPrice} ${alert.fiat}) وصل لهدفك (≤ ${alert.targetPrice} ${alert.fiat}) ${qtyText}`;
          } else if (alert.condition === 'ABOVE') {
            reason = `السعر (${matchedPrice} ${alert.fiat}) وصل لهدفك (≥ ${alert.targetPrice} ${alert.fiat}) ${qtyText}`;
          } else {
            reason = `السعر (${matchedPrice} ${alert.fiat}) دخل النطاق [${alert.minPrice} - ${alert.maxPrice}] ${qtyText}`;
          }
        }
      } else {
        // 2. Standard check without specific quantity filter (only valid offers > 10 USDT)
        if (ads.length === 0) continue;

        const sortedAds = [...ads].sort((a, b) => isBuy ? a.price - b.price : b.price - a.price);
        matchedAd = sortedAds[0];
        matchedPrice = matchedAd.price;

        if (alert.condition === 'BELOW' && matchedPrice <= alert.targetPrice) {
          isTriggered = true;
          reason = `Price (${matchedPrice} ${alert.fiat}) dropped to or below target (${alert.targetPrice} ${alert.fiat})`;
        } else if (alert.condition === 'ABOVE' && matchedPrice >= alert.targetPrice) {
          isTriggered = true;
          reason = `Price (${matchedPrice} ${alert.fiat}) reached or rose above target (${alert.targetPrice} ${alert.fiat})`;
        } else if (alert.condition === 'RANGE' && matchedPrice >= alert.minPrice && matchedPrice <= alert.maxPrice) {
          isTriggered = true;
          reason = `Price (${matchedPrice} ${alert.fiat}) entered target range [${alert.minPrice} - ${alert.maxPrice} ${alert.fiat}]`;
        }
      }

      if (isTriggered) {
        alert.triggerCount = (alert.triggerCount || 0) + 1;
        alert.lastTriggeredAt = new Date().toISOString();

        let isCompleted = false;
        if (alert.maxTriggers > 0 && alert.triggerCount >= alert.maxTriggers) {
          alert.active = false;
          isCompleted = true;
        }

        saveAlerts();

        if (typeof onTrigger === 'function') {
          try {
            await onTrigger(alert, {
              exchange: exKey,
              currentPrice: matchedPrice,
              reason,
              matchedAd,
              targetQuantity: alert.targetQuantity || null,
              triggerCount: alert.triggerCount,
              maxTriggers: alert.maxTriggers,
              isCompleted,
              market: exMarket
            });
          } catch (triggerErr) {
            console.error(`[AlertManager] Error dispatching alert ${alert.id}:`, triggerErr.message);
          }
        }
        // Avoid duplicate triggers across multiple exchanges in the same tick
        break;
      }
    }
  }
}

module.exports = {
  addAlert,
  getAlerts,
  deleteAlert,
  toggleAlert,
  checkAlerts
};
