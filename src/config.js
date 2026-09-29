require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
  WEBAPP_URL: process.env.WEBAPP_URL || '', // E.g. https://your-domain.ngrok-free.app or public URL
  DEFAULT_FIAT: process.env.DEFAULT_FIAT || 'DZD',
  DEFAULT_CRYPTO: process.env.DEFAULT_CRYPTO || 'USDT',
  CHECK_INTERVAL_SECONDS: parseInt(process.env.CHECK_INTERVAL_SECONDS, 10) || 30,
  COOLDOWN_MINUTES: parseInt(process.env.COOLDOWN_MINUTES, 10) || 15,
  BASE_ALERTS_PER_USER: parseInt(process.env.BASE_ALERTS_PER_USER, 10) || 1,
  MAX_ALERTS_PER_USER: parseInt(process.env.MAX_ALERTS_PER_USER, 10) || 5,
  BOT_USERNAME: process.env.BOT_USERNAME || 'P2P_Scope_bot',
  MIN_OFFER_CRYPTO_AMOUNT: parseFloat(process.env.MIN_OFFER_CRYPTO_AMOUNT) || 10, // Exclude offers <= 10 USDT
  DATA_DIR: process.env.DATA_DIR || (process.env.VERCEL ? '/tmp' : './data')
};
