/**
 * Binance P2P API Service
 */

const config = require('../config');

const CACHE_TTL_MS = 2000;
const cache = {};
const inFlightRequests = new Map();
let backoffUntil = 0;

const PAYMENT_LABELS = {
  AlgerieBaridimob: 'BaridiMob',
  AlgeriaPosteCCP: 'Poste CCP',
  Postepay: 'Postepay',
  banxyLaBanqueMobile: 'Banxy Mobile',
  SocieteGenerale: 'Société Générale',
  BANK: 'Bank Transfer',
  BankTransferMena: 'Bank Transfer (MENA)',
  SpecificBank: 'Specific Bank',
  BDL: 'BDL Bank',
  BNA: 'BNA Bank',
  Redotpay: 'RedotPay',
  Wise: 'Wise',
  Paysera: 'Paysera'
};

function formatPaymentMethod(identifier) {
  return PAYMENT_LABELS[identifier] || identifier;
}

/**
 * Fetch P2P ads from Binance
 * @param {string} fiat E.g. 'DZD'
 * @param {string} asset E.g. 'USDT'
 * @param {'BUY'|'SELL'} tradeType 'BUY' means ads where user can buy crypto (advertiser selling)
 * @param {number} rows Number of ads to return
 */
async function fetchBinanceP2P(fiat = 'DZD', asset = 'USDT', tradeType = 'BUY', rows = 10) {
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
    const url = 'https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search';
    const scoutDepth = config.SCOUT_PAGE_SIZE || 20;
    const totalDesiredRows = Math.max(rows, scoutDepth);

    // Binance strictly enforces rows <= 20 per request.
    // If totalDesiredRows > 20, fetch up to 2 pages in parallel (e.g. 20 + 10 = 30 ads).
    const pagesToFetch = totalDesiredRows > 20 ? [1, 2] : [1];

    try {
      const pageRequests = pagesToFetch.map(page => {
        const pageRows = page === 1 ? Math.min(totalDesiredRows, 20) : Math.min(totalDesiredRows - 20, 20);
        const payload = {
          asset,
          fiat,
          merchantCheck: false,
          page,
          rows: pageRows,
          tradeType // 'BUY' or 'SELL'
        };

        return fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(9000)
        }).then(async res => {
          if (!res.ok) throw new Error(`Binance API error: HTTP ${res.status}`);
          const json = await res.json();
          if (!json.success && json.code !== '000000') {
            throw new Error(json.message || 'Binance API returned unsuccessful response');
          }
          return json.data || [];
        });
      });

      const pageResults = await Promise.all(pageRequests);
      const combinedData = pageResults.flat();

      const items = combinedData.map(item => {
        const adv = item.adv;
        const advertiser = item.advertiser;
        const methods = (adv.tradeMethods || []).map(m => ({
          id: m.identifier,
          name: formatPaymentMethod(m.identifier)
        }));

        return {
          advId: adv.advNo,
          exchange: 'binance',
          exchangeName: 'Binance P2P',
          price: parseFloat(adv.price),
          priceStr: adv.price,
          fiat: adv.fiatUnit,
          asset: adv.asset,
          available: parseFloat(adv.surplusAmount),
          minLimit: parseFloat(adv.minSingleTransAmount),
          maxLimit: parseFloat(adv.dynamicMaxSingleTransAmount || adv.maxSingleTransAmount),
          merchant: {
            id: advertiser.userNo,
            name: advertiser.nickName,
            orders: advertiser.monthOrderCount,
            finishRate: Math.round((advertiser.monthFinishRate || 0) * 100),
            isMerchant: advertiser.userType === 'merchant'
          },
          paymentMethods: methods
        };
      });

    // Exclude offers that equals or is below 10 USDT
    const minThreshold = config.MIN_OFFER_CRYPTO_AMOUNT || 10;
    const validItems = items.filter(ad => {
      if (!ad.available || ad.available <= minThreshold) return false;
      if (ad.maxLimit && ad.price && (ad.maxLimit / ad.price) <= minThreshold) return false;
      return true;
    });

    // Best price:
    // In P2P:
    // BUY tradeType: User buys USDT from advertiser. Best price is the lowest price.
    // SELL tradeType: User sells USDT to advertiser. Best price is the highest price.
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
      exchange: 'binance',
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
    if (err.message && (err.message.includes('429') || err.message.includes('403'))) {
      backoffUntil = Date.now() + 10000; // 10s cooldown on rate limit
      console.warn(`[Binance Service] Rate limit encountered, backing off for 10s: ${err.message}`);
    } else {
      console.error(`[Binance Service] Error fetching ${tradeType} for ${asset}/${fiat}:`, err.message);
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
 * Get both BUY and SELL snapshot for Binance
 */
async function getBinanceMarket(fiat = 'DZD', asset = 'USDT') {
  const [buyData, sellData] = await Promise.all([
    fetchBinanceP2P(fiat, asset, 'BUY', 10),
    fetchBinanceP2P(fiat, asset, 'SELL', 10)
  ]);

  const spread = (buyData.bestPrice && sellData.bestPrice) 
    ? parseFloat((sellData.bestPrice - buyData.bestPrice).toFixed(2)) 
    : 0;

  return {
    exchange: 'binance',
    name: 'Binance P2P',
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
  fetchBinanceP2P,
  getBinanceMarket
};
