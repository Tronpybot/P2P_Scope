/**
 * Bybit P2P API Service
 */

const config = require('../config');

const CACHE_TTL_MS = 2000;
const cache = {};
const inFlightRequests = new Map();
let backoffUntil = 0;

const BYBIT_PAYMENT_NAMES = {
  '152': 'BaridiMob',
  '160': 'Poste CCP',
  '14': 'Bank Transfer',
  '174': 'Postepay',
  '582': 'Wise',
  '382': 'Paysera',
  '388': 'Revolut',
  '62': 'Zelle',
  '326': 'RedotPay',
  '1': 'Bank Card'
};

function formatBybitPayment(id) {
  return BYBIT_PAYMENT_NAMES[String(id)] || `Method #${id}`;
}

/**
 * Fetch P2P ads from Bybit
 * @param {string} fiat E.g. 'DZD'
 * @param {string} asset E.g. 'USDT'
 * @param {'BUY'|'SELL'} tradeType 'BUY' means ads where user buys crypto (side '1'), 'SELL' means user sells crypto (side '0')
 * @param {number} size Number of items to fetch
 */
async function fetchBybitP2P(fiat = 'DZD', asset = 'USDT', tradeType = 'BUY', size = 10) {
  const cacheKey = `${fiat}_${asset}_${tradeType}`;
  const now = Date.now();

  // Micro-cache check
  if (cache[cacheKey] && now - cache[cacheKey].timestamp < CACHE_TTL_MS) {
    return cache[cacheKey].data;
  }

  // Single-flight deduplication: reuse active in-flight fetch promise
  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  // Adaptive rate-limit backoff guard
  if (now < backoffUntil) {
    if (cache[cacheKey]?.data) {
      return { ...cache[cacheKey].data, isStale: true };
    }
  }

  const fetchPromise = (async () => {
    const url = 'https://api2.bybit.com/fiat/otc/item/online';
    // Bybit convention: side '1' = Buy crypto (takers buy), '0' = Sell crypto (takers sell)
    const side = tradeType === 'BUY' ? '1' : '0';
    const scoutDepth = config.SCOUT_PAGE_SIZE || 30;

    const payload = {
      userId: '',
      tokenId: asset,
      currencyId: fiat,
      payment: [],
      side,
      size: String(Math.max(parseInt(size, 10) || 10, scoutDepth)),
      page: '1'
    };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(9000)
    });

    if (!res.ok) {
      throw new Error(`Bybit API error: HTTP ${res.status}`);
    }

    const json = await res.json();
    if (json.ret_code !== 0 && json.retCode !== 0) {
      throw new Error(json.ret_msg || json.retMsg || 'Bybit API returned unsuccessful response');
    }

    const rawItems = json.result?.items || [];
    const items = rawItems.map(item => {
      const paymentMethods = (item.payments || []).map(pId => ({
        id: String(pId),
        name: formatBybitPayment(pId)
      }));

      return {
        advId: String(item.id),
        exchange: 'bybit',
        exchangeName: 'Bybit P2P',
        price: parseFloat(item.price),
        priceStr: item.price,
        fiat: item.currencyId,
        asset: item.tokenId,
        available: parseFloat(item.lastQuantity),
        minLimit: parseFloat(item.minAmount),
        maxLimit: parseFloat(item.maxAmount),
        merchant: {
          id: String(item.userId),
          name: item.nickName,
          orders: item.recentOrderNum,
          finishRate: item.recentExecuteRate,
          isMerchant: item.isOnline === 1
        },
        paymentMethods
      };
    });

    // Exclude offers that equals or is below 10 USDT
    const minThreshold = config.MIN_OFFER_CRYPTO_AMOUNT || 10;
    const validItems = items.filter(ad => {
      if (!ad.available || ad.available <= minThreshold) return false;
      if (ad.maxLimit && ad.price && (ad.maxLimit / ad.price) <= minThreshold) return false;
      return true;
    });

    const prices = validItems.map(i => i.price).filter(p => !isNaN(p));
    let bestPrice = null;
    let avgTop3 = null;

    if (prices.length > 0) {
      bestPrice = tradeType === 'BUY' ? Math.min(...prices) : Math.max(...prices);
      const sorted = [...prices].sort((a, b) => tradeType === 'BUY' ? a - b : b - a);
      const top3 = sorted.slice(0, 3);
      avgTop3 = top3.reduce((sum, p) => sum + p, 0) / top3.length;
    }

    const result = {
      exchange: 'bybit',
      fiat,
      asset,
      tradeType,
      bestPrice,
      avgTop3: avgTop3 ? parseFloat(avgTop3.toFixed(2)) : null,
      adsCount: validItems.length,
      ads: validItems,
      updatedAt: new Date().toISOString()
    };

    cache[cacheKey] = { timestamp: now, data: result };
    return result;
  } catch (err) {
    if (err.message && (err.message.includes('429') || err.message.includes('403') || err.message.includes('10002'))) {
      backoffUntil = Date.now() + 10000; // 10s backoff on rate limit
      console.warn(`[Bybit Service] Rate limit encountered, backing off for 10s: ${err.message}`);
    } else {
      console.error(`[Bybit Service] Error fetching ${tradeType} for ${asset}/${fiat}:`, err.message);
    }
    if (cache[cacheKey]?.data) {
      return { ...cache[cacheKey].data, isStale: true };
    }
    throw err;
  }
  })();

  inFlightRequests.set(cacheKey, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

/**
 * Get both BUY and SELL snapshot for Bybit
 */
async function getBybitMarket(fiat = 'DZD', asset = 'USDT') {
  const [buyData, sellData] = await Promise.all([
    fetchBybitP2P(fiat, asset, 'BUY', 10),
    fetchBybitP2P(fiat, asset, 'SELL', 10)
  ]);

  const spread = (buyData.bestPrice && sellData.bestPrice) 
    ? parseFloat((sellData.bestPrice - buyData.bestPrice).toFixed(2)) 
    : 0;

  return {
    exchange: 'bybit',
    name: 'Bybit P2P',
    fiat,
    asset,
    buy: buyData,
    sell: sellData,
    spread,
    bestBuy: buyData.bestPrice,
    bestSell: sellData.bestPrice,
    updatedAt: new Date().toISOString()
  };
}

module.exports = {
  fetchBybitP2P,
  getBybitMarket
};
