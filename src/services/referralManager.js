/**
 * User & Language Manager Service
 * (Referral program removed - All users enjoy 100% Free Unlimited Active Alerts)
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
  console.warn('[UserManager] Could not create DATA_DIR:', err.message);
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
    console.error('[UserManager] Failed to read users.json:', err.message);
    users = {};
  }
}

function saveUsers() {
  try {
    const tempFile = `${USERS_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(users, null, 2), 'utf8');
    fs.renameSync(tempFile, USERS_FILE);
  } catch (err) {
    console.error('[UserManager] Failed to save users.json:', err.message);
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
 * Unlimited alerts for all users!
 */
function getUserMaxAlerts() {
  return 999999;
}

/**
 * Process a referral from a new user (Decommissioned stub)
 */
function processReferral() {
  return { isNewReferral: false };
}

/**
 * Get stats and link for a user (Unlimited status)
 */
function getReferralInfo(chatId) {
  return {
    chatId: String(chatId),
    referralLink: '',
    referralsCount: 0,
    unlimited: true,
    maxAlerts: 999,
    baseAlerts: 999,
    maxAllowed: 999,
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
