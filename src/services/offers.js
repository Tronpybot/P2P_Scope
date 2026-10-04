/**
 * Offers Aggregator Service
 * Aggregates P2P offers from Binance and Bybit, enriches with direct trade URLs,
 * sorts by cheapest first (for BUY) or highest first (for SELL), and supports payment filtering.
 */

const { fetchBinanceP2P } = require('./binance');
const { fetchBybitP2P } = require('./bybit');
const config = require('../config');

const offersCache = new Map();
const CACHE_TTL_MS = 2000; // 2 seconds high-speed TTL cache
const previousTopOfferKeys = new Set();

/**
 * Fetch and sort all available offers
 * @param {string} fiat E.g. 'DZD'
 * @param {string} crypto E.g. 'USDT'
 * @param {'BUY'|'SELL'} tradeType 'BUY' = user buying crypto, 'SELL' = user selling crypto
 * @param {string} exchangeFilter 'all' | 'binance' | 'bybit' | 'redotpay'
 * @param {string} paymentFilter 'all' | 'baridimob' | 'ccp' | etc.
 */
async function getAvailableOffers(fiat = 'DZD', crypto = 'USDT', tradeType = 'BUY', exchangeFilter = 'all', paymentFilter = 'all') {
  const cacheKey = `${fiat}_${crypto}_${tradeType}_${exchangeFilter}_${paymentFilter}`;
  const cached = offersCache.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp < CACHE_TTL_MS)) {
    return cached.data;
  }

  const promises = [];
  const scoutDepth = config.SCOUT_PAGE_SIZE || 30;

  const shouldFetchBinance = exchangeFilter === 'all' || exchangeFilter === 'binance';
  const shouldFetchBybit = exchangeFilter === 'all' || exchangeFilter === 'bybit';

  if (shouldFetchBinance) {
    promises.push(
      fetchBinanceP2P(fiat, crypto, tradeType, scoutDepth)
        .then(res => (res.ads || []).map(ad => ({
          ...ad,
          exchange: 'binance',
          exchangeName: 'Binance P2P',
          // Direct ad trade URL on Binance
          tradeUrl: `https://c2c.binance.com/en/adv?code=${ad.advId}`,
          fallbackTradeUrl: `https://p2p.binance.com/en/trade/${tradeType.toLowerCase()}/${crypto}?fiat=${fiat}`
        })))
        .catch(err => {
          console.error('[Offers] Binance fetch failed:', err.message);
          return [];
        })
    );
  }

  if (shouldFetchBybit) {
    promises.push(
      fetchBybitP2P(fiat, crypto, tradeType, scoutDepth)
        .then(res => (res.ads || []).map(ad => ({
          ...ad,
          exchange: 'bybit',
          exchangeName: 'Bybit P2P',
          // Direct ad trade URL on Bybit
          tradeUrl: `https://www.bybit.com/fiat/trade/otc/?actionType=${tradeType === 'BUY' ? '1' : '0'}&token=${crypto}&fiat=${fiat}&itemNo=${ad.advId}`,
          fallbackTradeUrl: `https://www.bybit.com/fiat/trade/otc/?actionType=${tradeType === 'BUY' ? '1' : '0'}&token=${crypto}&fiat=${fiat}`
        })))
        .catch(err => {
          console.error('[Offers] Bybit fetch failed:', err.message);
          return [];
        })
    );
  }

  const results = await Promise.all(promises);
  let allOffers = results.flat();

  // Exclude offers where available <= 10 USDT or max limit <= 10 USDT
  const minThreshold = config.MIN_OFFER_CRYPTO_AMOUNT || 10;
  allOffers = allOffers.filter(ad => {
    if (!ad.available || ad.available <= minThreshold) return false;
    if (ad.maxLimit && ad.price && (ad.maxLimit / ad.price) <= minThreshold) return false;
    return true;
  });

  // Apply Payment Filter if specified
  if (paymentFilter && paymentFilter !== 'all') {
    const filterLower = paymentFilter.toLowerCase();
    allOffers = allOffers.filter(ad => {
      return (ad.paymentMethods || []).some(pm => 
        pm.name.toLowerCase().includes(filterLower) || pm.id.toLowerCase().includes(filterLower)
      );
    });
  }

  // Sort offers:
  // For BUY: Cheapest first (ascending: low price -> high price)
  // For SELL: Highest first (descending: high price -> low price)
  if (tradeType === 'BUY') {
    allOffers.sort((a, b) => a.price - b.price);
  } else {
    allOffers.sort((a, b) => b.price - a.price);
  }

  // Attach rank position and newly spotted tag
  allOffers = allOffers.map((ad, idx) => {
    const key = `${ad.exchange}_${ad.advId}_${ad.price}`;
    const isNew = previousTopOfferKeys.size > 0 && !previousTopOfferKeys.has(key);
    return {
      ...ad,
      rank: idx + 1,
      isCheapest: idx === 0,
      isNewlySpotted: isNew
    };
  });

  // Maintain recently seen offer keys for instant spot highlight
  allOffers.slice(0, 20).forEach(ad => {
    previousTopOfferKeys.add(`${ad.exchange}_${ad.advId}_${ad.price}`);
  });
  if (previousTopOfferKeys.size > 200) {
    previousTopOfferKeys.clear();
  }

  const result = {
    fiat,
    crypto,
    tradeType,
    exchangeFilter,
    paymentFilter,
    totalOffers: allOffers.length,
    cheapestPrice: allOffers.length > 0 ? allOffers[0].price : null,
    highestPrice: allOffers.length > 0 ? allOffers[allOffers.length - 1].price : null,
    offers: allOffers,
    updatedAt: new Date().toISOString()
  };

  offersCache.set(cacheKey, { timestamp: Date.now(), data: result });
  return result;
}

module.exports = {
  getAvailableOffers
};
