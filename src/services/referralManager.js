/**
 * Referral Manager Service
 * Manages user referrals and dynamic alert limits.
 * Default: 1 active alert.
 * Each friend referred: +1 active alert (up to MAX_ALERTS_PER_USER).
 */

const fs = require('fs');
const path = require('path');
const config = require('../config');

const DATA_DIR = path.resolve(config.DATA_DIR);
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data directory exists
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('[ReferralManager] Could not create DATA_DIR:', err.message);
}

let users = {};

function loadUsers() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, 'utf8');
      users = JSON.parse(raw);
    } else {
      users = {};
      saveUsers();
    }
  } catch (err) {
    console.error('[ReferralManager] Failed to read users.json:', err.message);
    users = {};
  }
}

function saveUsers() {
  try {
    const tempFile = `${USERS_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(users, null, 2), 'utf8');
    fs.renameSync(tempFile, USERS_FILE);
  } catch (err) {
    console.error('[ReferralManager] Failed to save users.json:', err.message);
  }
}

// Initial load
loadUsers();

/**
 * Get or register a user
 */
function getOrCreateUser(chatId, profile = {}) {
  const idStr = String(chatId);
  if (!users[idStr]) {
    let initialLang = 'ar';
    if (profile.language && ['ar', 'fr', 'en'].includes(profile.language)) {
      initialLang = profile.language;
    } else if (profile.language_code) {
      if (profile.language_code.startsWith('fr')) initialLang = 'fr';
      else if (profile.language_code.startsWith('en')) initialLang = 'en';
    }

    users[idStr] = {
      chatId: idStr,
      firstName: profile.firstName || '',
      username: profile.username || '',
      language: initialLang,
      referredBy: null,
      referrals: [], // list of user chatIds referred by this user
      createdAt: new Date().toISOString()
    };
    saveUsers();
  } else {
    let changed = false;
    if (profile.firstName && !users[idStr].firstName) {
      users[idStr].firstName = profile.firstName;
      changed = true;
    }
    if (profile.username && !users[idStr].username) {
      users[idStr].username = profile.username;
      changed = true;
    }
    if (!users[idStr].language) {
      users[idStr].language = 'ar';
      changed = true;
    }
    if (changed) saveUsers();
  }
  return users[idStr];
}

/**
 * Get user language ('ar', 'fr', 'en')
 */
function getUserLanguage(chatId) {
  const user = users[String(chatId)];
  if (user && user.language && ['ar', 'fr', 'en'].includes(user.language)) {
    return user.language;
  }
  return 'ar';
}

/**
 * Set user language
 */
function setUserLanguage(chatId, lang) {
  if (!['ar', 'fr', 'en'].includes(lang)) return false;
  const user = getOrCreateUser(chatId);
  user.language = lang;
  saveUsers();
  return true;
}

/**
 * Get the max active alerts allowed for a user
 * Base = 1 alert
 * +1 alert per referred user (up to MAX_ALERTS_PER_USER)
 */
function getUserMaxAlerts(chatId) {
  const user = users[String(chatId)];
  const base = config.BASE_ALERTS_PER_USER || 1;
  const max = config.MAX_ALERTS_PER_USER || 5;
  if (!user || !Array.isArray(user.referrals)) {
    return base;
  }
  return Math.min(base + user.referrals.length, max);
}

/**
 * Process a referral from a new user
 * @returns {object} { isNewReferral: boolean, referrer: object, newLimit: number, totalReferrals: number }
 */
function processReferral(newChatId, referrerChatId, profile = {}) {
  const newId = String(newChatId);
  const refId = String(referrerChatId);

  // Can't refer yourself
  if (newId === refId) {
    return { isNewReferral: false };
  }

  // Ensure referrer exists
  const referrer = getOrCreateUser(refId);

  // If user already registered and already has referredBy or was known before, don't count
  const isExisting = Boolean(users[newId]);
  const user = getOrCreateUser(newId, profile);

  if (isExisting && user.referredBy) {
    return { isNewReferral: false };
  }

  if (!user.referredBy && !isExisting) {
    user.referredBy = refId;

    const referrer = users[refId];
    if (!referrer.referrals) referrer.referrals = [];
    if (!referrer.referrals.includes(newId)) {
      referrer.referrals.push(newId);
      saveUsers();

      const newLimit = getUserMaxAlerts(refId);
      return {
        isNewReferral: true,
        referrer,
        newLimit,
        totalReferrals: referrer.referrals.length
      };
    }
  }

  return { isNewReferral: false };
}

/**
 * Get referral stats and link for a user
 */
function getReferralInfo(chatId) {
  const user = getOrCreateUser(chatId);
  const botUsername = config.BOT_USERNAME || 'P2P_Scope_bot';
  const maxAlerts = getUserMaxAlerts(chatId);
  const referralsCount = (user.referrals || []).length;
  const referralLink = `https://t.me/${botUsername}?start=ref_${chatId}`;

  return {
    chatId: String(chatId),
    referralLink,
    referralsCount,
    maxAlerts,
    baseAlerts: config.BASE_ALERTS_PER_USER || 1,
    maxAllowed: config.MAX_ALERTS_PER_USER || 5,
    language: getUserLanguage(chatId)
  };
}

module.exports = {
  getOrCreateUser,
  getUserMaxAlerts,
  processReferral,
  getReferralInfo,
  getUserLanguage,
  setUserLanguage
};
