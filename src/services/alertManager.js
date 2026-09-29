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

  const alert = {
    id: `alt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    chatId: String(chatId),
    exchange: exchange.toLowerCase(),
    tradeType: tradeType.toUpperCase(),
    condition: condition.toUpperCase(),
    targetPrice: targetPrice != null ? parseFloat(targetPrice) : null,
    minPrice: minPrice != null ? parseFloat(minPrice) : null,
    maxPrice: maxPrice != null ? parseFloat(maxPrice) : null,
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
 * Check active alerts against latest market prices
 * @param {object} marketData E.g. { binance: {...}, bybit: {...} }
 * @param {Function} onTrigger Callback: (alert, triggerInfo) => Promise<void>
 */
async function checkAlerts(marketData, onTrigger) {
  const now = Date.now();
  const cooldownMs = config.COOLDOWN_MINUTES * 60 * 1000;

  for (const alert of alerts) {
    if (!alert.active) continue;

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

      // Extract current price based on tradeType
      // If alert is BUY: check bestBuy price
      // If alert is SELL: check bestSell price
      const currentPrice = alert.tradeType === 'BUY' ? exMarket.bestBuy : exMarket.bestSell;
      if (!currentPrice) continue;

      let isTriggered = false;
      let reason = '';

      if (alert.condition === 'BELOW' && currentPrice <= alert.targetPrice) {
        isTriggered = true;
        reason = `Price (${currentPrice} ${alert.fiat}) dropped to or below target (${alert.targetPrice} ${alert.fiat})`;
      } else if (alert.condition === 'ABOVE' && currentPrice >= alert.targetPrice) {
        isTriggered = true;
        reason = `Price (${currentPrice} ${alert.fiat}) reached or rose above target (${alert.targetPrice} ${alert.fiat})`;
      } else if (alert.condition === 'RANGE' && currentPrice >= alert.minPrice && currentPrice <= alert.maxPrice) {
        isTriggered = true;
        reason = `Price (${currentPrice} ${alert.fiat}) entered target range [${alert.minPrice} - ${alert.maxPrice} ${alert.fiat}]`;
      }

      if (isTriggered) {
        alert.lastTriggeredAt = new Date().toISOString();
        saveAlerts();

        if (typeof onTrigger === 'function') {
          try {
            await onTrigger(alert, {
              exchange: exKey,
              currentPrice,
              reason,
              market: exMarket
            });
          } catch (triggerErr) {
            console.error(`[AlertManager] Error dispatching alert ${alert.id}:`, triggerErr.message);
          }
        }
        // Avoid duplicate triggers across both exchanges in the same tick if 'all' was specified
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
