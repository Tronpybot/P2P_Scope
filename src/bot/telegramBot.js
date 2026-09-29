/**
 * Telegram Bot Module - Dual Mode (Chat Bot + Telegram Mini App in Parallel)
 * Full Trilingual Support: Arabic (ar), French (fr), English (en)
 */

const TelegramBot = require('node-telegram-bot-api');
const config = require('../config');
const { getBinanceMarket } = require('../services/binance');
const { getBybitMarket } = require('../services/bybit');
const { getRedotpayMarket } = require('../services/redotpay');
const { getAvailableOffers } = require('../services/offers');
const alertManager = require('../services/alertManager');
const referralManager = require('../services/referralManager');
const { t, getMainReplyKeyboard, getLanguageInlineKeyboard } = require('./botI18n');

let bot = null;

function sanitizeName(name) {
  if (!name) return 'مستخدم';
  return String(name).replace(/[_*`[\]()]/g, ' ');
}

function getWebappUrl() {
  return config.WEBAPP_URL && config.WEBAPP_URL.startsWith('https://') 
    ? config.WEBAPP_URL 
    : null;
}

function getUserLang(chatId) {
  return referralManager.getUserLanguage(chatId);
}

function initBot() {
  if (process.env.STANDBY_MODE === 'true' || process.env.BOT_STANDBY === 'true') {
    console.log('\n🛡️ [Telegram Bot] Running in STANDBY mode on backup server. Bot polling inactive until failover.');
    console.log('ℹ️ Web Mini App & API remain 100% active and healthy.\n');
    return null;
  }

  const token = config.TELEGRAM_BOT_TOKEN;
  if (!token || token.trim() === '' || token === 'your_telegram_bot_token_here') {
    console.warn('\n⚠️ [Telegram Bot] No valid TELEGRAM_BOT_TOKEN provided in .env.');
    console.warn('ℹ️ You can still use the Web Mini App UI at http://localhost:' + config.PORT);
    console.warn('ℹ️ To enable Telegram Bot alerts and commands, paste your token in .env and restart.\n');
    return null;
  }

  try {
    bot = new TelegramBot(token, { polling: true });
    console.log('✅ [Telegram Bot] Polling started successfully with trilingual support (AR, FR, EN)!');

    // Handle polling warnings gracefully without crashing
    bot.on('polling_error', (err) => {
      console.warn('[Telegram Bot Polling Notice]', err.message || err);
    });

    bot.on('error', (err) => {
      console.error('[Telegram Bot Error]', err.message || err);
    });

    registerHandlers();
    return bot;
  } catch (err) {
    console.error('❌ [Telegram Bot] Failed to initialize bot:', err.message);
    return null;
  }
}

function registerHandlers() {
  if (!bot) return;

  // Helper to send message with fallback to plain text if markdown fails
  const safeSendMessage = async (chatId, text, options = {}) => {
    try {
      return await bot.sendMessage(chatId, text, options);
    } catch (err) {
      console.warn('[SafeSendMessage] Markdown failed, retrying plain text:', err.message);
      const fallbackOptions = { ...options };
      delete fallbackOptions.parse_mode;
      const cleanText = text.replace(/[*_`]/g, '');
      return await bot.sendMessage(chatId, cleanText, fallbackOptions).catch(e => {
        console.error('[SafeSendMessage Error]', e.message);
      });
    }
  };

  // 1. /start command (with referral support: /start ref_<chatId>)
  bot.onText(/\/start(?:\s+(.+))?/i, async (msg, match) => {
    const chatId = msg.chat.id;
    const name = sanitizeName(msg.from.first_name || 'صديقي');
    const startParam = match && match[1] ? match[1].trim() : '';
    const webappUrl = getWebappUrl();

    // Register user profile
    referralManager.getOrCreateUser(chatId, {
      firstName: msg.from.first_name,
      username: msg.from.username,
      language_code: msg.from.language_code
    });

    const lang = getUserLang(chatId);
    const tr = t(lang);

    // Check if user joined via a referral link
    if (startParam && startParam.startsWith('ref_')) {
      const referrerChatId = startParam.replace('ref_', '').trim();
      const refResult = referralManager.processReferral(chatId, referrerChatId, {
        firstName: msg.from.first_name,
        username: msg.from.username,
        language_code: msg.from.language_code
      });

      if (refResult.isNewReferral) {
        const refLang = getUserLang(referrerChatId);
        const refTr = t(refLang);

        safeSendMessage(referrerChatId, 
          refTr.refJoinedNotify(name, refResult.newLimit, refResult.totalReferrals), {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: refTr.btnQuickAlert, callback_data: 'cmd_quick_alerts' }],
              [{ text: refTr.btnInviteMore, callback_data: 'cmd_invite' }]
            ]
          }
        }).catch(() => {});
      }
    }

    // Set Telegram native Chat Menu Button to open Mini App
    if (webappUrl) {
      bot.setChatMenuButton({
        chat_id: chatId,
        menu_button: {
          type: 'web_app',
          text: 'P2P Scope 📱',
          web_app: { url: webappUrl }
        }
      }).catch(() => {});
    }

    const inlineKeyboard = [];

    if (webappUrl) {
      inlineKeyboard.push([
        { text: tr.btnLaunchMiniApp, web_app: { url: webappUrl } }
      ]);
    }

    inlineKeyboard.push([
      { text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' },
      { text: tr.btnInviteMore, callback_data: 'cmd_invite' }
    ]);

    inlineKeyboard.push([
      { text: tr.btnQuickAlert, callback_data: 'cmd_quick_alerts' },
      { text: tr.btnLiveRates, callback_data: 'cmd_prices' }
    ]);

    inlineKeyboard.push([
      { text: tr.btnSpread, callback_data: 'cmd_spread' },
      { text: '🌐 Language / Langue', callback_data: 'cmd_lang' }
    ]);

    // Language selection buttons directly on welcome card
    inlineKeyboard.push([
      { text: '🇩🇿 العربية', callback_data: 'set_lang_ar' },
      { text: '🇫🇷 Français', callback_data: 'set_lang_fr' },
      { text: '🇬🇧 English', callback_data: 'set_lang_en' }
    ]);

    const welcomeText = `${tr.welcomeTitle(name)}\n${tr.welcomeSub}\n\n${tr.welcomeModeInfo}`;

    await safeSendMessage(chatId, welcomeText, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: inlineKeyboard
      }
    });

    // Send / refresh the main persistent reply keyboard in user's language
    await safeSendMessage(chatId, tr.quickMenuTip, {
      reply_markup: getMainReplyKeyboard(lang, webappUrl)
    });
  });

  // Language command: /lang or /language or /langue
  bot.onText(/\/(?:lang|language|langue)/i, (msg) => {
    sendLanguagePrompt(msg.chat.id);
  });

  // 2. /offers command
  bot.onText(/\/offers(?:\s+(buy|sell))?(?:\s+(binance|bybit|all))?/i, async (msg, match) => {
    const tradeType = (match[1] || 'BUY').toUpperCase();
    const exchange = (match[2] || 'all').toLowerCase();
    await sendCheapestOffers(msg.chat.id, tradeType, exchange);
  });

  // 3. /prices command
  bot.onText(/\/prices/i, async (msg) => {
    await sendPriceSummary(msg.chat.id);
  });

  // 4. /spread command
  bot.onText(/\/spread/i, async (msg) => {
    await sendSpreadAnalysis(msg.chat.id);
  });

  // 5. /alert command: /alert <exchange> <BUY|SELL> <price> [quantity] [maxTriggers]
  bot.onText(/\/alert(?:\s+(binance|bybit|all))?(?:\s+(buy|sell))?(?:\s+([\d.]+))?(?:\s+([\d.]+))?(?:\s+(\d+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const exchange = match[1];
    const tradeType = match[2];
    const priceStr = match[3];
    const qtyStr = match[4];
    const trigStr = match[5];
    const lang = getUserLang(chatId);
    const tr = t(lang);

    if (!exchange || !tradeType || !priceStr) {
      return sendCreateAlertGuide(chatId);
    }

    const price = parseFloat(priceStr);
    if (isNaN(price) || price <= 0) {
      return safeSendMessage(chatId, tr.invalidPrice, { parse_mode: 'Markdown' });
    }

    const targetQuantity = qtyStr ? parseFloat(qtyStr) : null;
    const maxTriggers = trigStr ? parseInt(trigStr, 10) : 0;

    const tType = tradeType.toUpperCase();
    const cond = tType === 'BUY' ? 'BELOW' : 'ABOVE';

    try {
      const alert = alertManager.addAlert({
        chatId,
        exchange: exchange.toLowerCase(),
        tradeType: tType,
        condition: cond,
        targetPrice: price,
        targetQuantity: (!isNaN(targetQuantity) && targetQuantity > 0) ? targetQuantity : null,
        maxTriggers: (!isNaN(maxTriggers) && maxTriggers > 0) ? maxTriggers : 0,
        fiat: config.DEFAULT_FIAT,
        crypto: config.DEFAULT_CRYPTO
      });

      const condText = cond === 'BELOW' ? '≤' : '≥';
      safeSendMessage(chatId, tr.alertSuccess(alert, condText), {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' }],
            [{ text: tr.btnLiveRates, callback_data: 'cmd_prices' }]
          ]
        }
      });
    } catch (err) {
      safeSendMessage(chatId, `⚠️ ${err.message}`, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' }],
            [{ text: tr.btnInviteMore, callback_data: 'cmd_invite' }]
          ]
        }
      });
    }
  });

  // 6. /range command: /range <exchange> <BUY|SELL> <min> <max> [quantity] [maxTriggers]
  bot.onText(/\/range(?:\s+(binance|bybit|all))?(?:\s+(buy|sell))?(?:\s+([\d.]+))?(?:\s+([\d.]+))?(?:\s+([\d.]+))?(?:\s+(\d+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const exchange = match[1];
    const tradeType = match[2];
    const minStr = match[3];
    const maxStr = match[4];
    const qtyStr = match[5];
    const trigStr = match[6];
    const lang = getUserLang(chatId);
    const tr = t(lang);

    if (!exchange || !tradeType || !minStr || !maxStr) {
      return safeSendMessage(chatId, tr.rangeGuide, { parse_mode: 'Markdown' });
    }

    const minPrice = parseFloat(minStr);
    const maxPrice = parseFloat(maxStr);

    if (isNaN(minPrice) || isNaN(maxPrice) || minPrice >= maxPrice) {
      return safeSendMessage(chatId, tr.invalidRange);
    }

    const targetQuantity = qtyStr ? parseFloat(qtyStr) : null;
    const maxTriggers = trigStr ? parseInt(trigStr, 10) : 0;

    try {
      const alert = alertManager.addAlert({
        chatId,
        exchange: exchange.toLowerCase(),
        tradeType: tradeType.toUpperCase(),
        condition: 'RANGE',
        minPrice,
        maxPrice,
        targetQuantity: (!isNaN(targetQuantity) && targetQuantity > 0) ? targetQuantity : null,
        maxTriggers: (!isNaN(maxTriggers) && maxTriggers > 0) ? maxTriggers : 0,
        fiat: config.DEFAULT_FIAT,
        crypto: config.DEFAULT_CRYPTO
      });

      safeSendMessage(chatId, tr.rangeSuccess(alert), {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' }]
          ]
        }
      });
    } catch (err) {
      safeSendMessage(chatId, `⚠️ ${err.message}`, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' }],
            [{ text: tr.btnInviteMore, callback_data: 'cmd_invite' }]
          ]
        }
      });
    }
  });

  // 7. /myalerts or /alerts
  bot.onText(/\/(?:myalerts|alerts)/i, (msg) => {
    sendUserAlerts(msg.chat.id);
  });

  // 8. /delete <id>
  bot.onText(/\/delete\s+([a-zA-Z0-9_]+)/i, (msg, match) => {
    const alertId = match[1];
    const lang = getUserLang(msg.chat.id);
    const tr = t(lang);
    const success = alertManager.deleteAlert(alertId, msg.chat.id);
    if (success) {
      safeSendMessage(msg.chat.id, tr.alertDeleted(alertId), { parse_mode: 'Markdown' });
    } else {
      safeSendMessage(msg.chat.id, tr.alertNotFound);
    }
  });

  // 9. /help
  bot.onText(/\/help/i, (msg) => {
    sendHelpMessage(msg.chat.id);
  });

  // Handle /invite or /referral commands
  bot.onText(/\/(?:invite|referral|share)/i, (msg) => {
    sendInviteMessage(msg.chat.id);
  });

  // 10. General message handler for Reply Keyboard & Text interactions
  bot.on('message', async (msg) => {
    // Ignore commands starting with / because onText handles them
    if (!msg.text || msg.text.startsWith('/')) return;

    const chatId = msg.chat.id;
    const text = msg.text.trim();

    // Language selection button
    if (/تغيير اللغة|changer de langue|change language|langue|language|🌐/i.test(text)) {
      return await sendLanguagePrompt(chatId);
    }

    // Matching user selections in AR, FR, EN
    if (/عروض الشراء|أرخص العروض|buy offers|offres d'achat|achat|ar5as|cheapest/i.test(text)) {
      return await sendCheapestOffers(chatId, 'BUY');
    }

    if (/عروض البيع|أفضل عروض البيع|sell offers|offres de vente|vente/i.test(text)) {
      return await sendCheapestOffers(chatId, 'SELL');
    }

    if (/أسعار الصرف|live rates|taux de change|prix|prices|rates|أسعار|اسعار|سعر/i.test(text)) {
      return await sendPriceSummary(chatId);
    }

    if (/تحليل الفروقات|spread analysis|analyse des écarts|arbitrage|فروقات|فارق|spread/i.test(text)) {
      return await sendSpreadAnalysis(chatId);
    }

    if (/ضبط تنبيه|create alert|définir une alerte|set alert|تنبيه جديد|انشاء تنبيه|alerte/i.test(text)) {
      return await sendCreateAlertGuide(chatId);
    }

    if (/تنبيهاتي|my alerts|mes alertes|تنبيهات|alerts/i.test(text)) {
      return await sendUserAlerts(chatId);
    }

    if (/دعوة صديق|parrainer|invite|referral|share|دعوة|احالة|إحالة|رابط الدعوة/i.test(text)) {
      return await sendInviteMessage(chatId);
    }

    if (/مساعدة|تعليمات|help|aide/i.test(text)) {
      return await sendHelpMessage(chatId);
    }
  });

  // 11. Handle inline keyboard callback queries
  bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;

    try {
      await bot.answerCallbackQuery(query.id).catch(() => {});

      // Language selection callbacks
      if (data.startsWith('set_lang_')) {
        const newLang = data.replace('set_lang_', '');
        referralManager.setUserLanguage(chatId, newLang);
        const tr = t(newLang);
        const webappUrl = getWebappUrl();
        await safeSendMessage(chatId, tr.langSelected, {
          parse_mode: 'Markdown',
          reply_markup: getMainReplyKeyboard(newLang, webappUrl)
        });
        return;
      }

      if (data === 'cmd_lang') {
        await sendLanguagePrompt(chatId);
      } else if (data === 'cmd_offers_buy') {
        await sendCheapestOffers(chatId, 'BUY');
      } else if (data === 'cmd_offers_sell') {
        await sendCheapestOffers(chatId, 'SELL');
      } else if (data === 'cmd_invite') {
        await sendInviteMessage(chatId);
      } else if (data === 'cmd_prices') {
        await sendPriceSummary(chatId);
      } else if (data === 'cmd_spread') {
        await sendSpreadAnalysis(chatId);
      } else if (data === 'cmd_quick_alerts') {
        await sendCreateAlertGuide(chatId);
      } else if (data === 'cmd_myalerts') {
        await sendUserAlerts(chatId);
      } else if (data.startsWith('quick_alt_')) {
        // Quick 1-click alert preset: quick_alt_<exchange>_<type>_<price>
        const parts = data.replace('quick_alt_', '').split('_');
        const ex = parts[0];
        const tType = parts[1];
        const targetPrice = parseFloat(parts[2]);
        const cond = tType === 'BUY' ? 'BELOW' : 'ABOVE';
        const lang = getUserLang(chatId);
        const tr = t(lang);

        if (!isNaN(targetPrice)) {
          try {
            const alert = alertManager.addAlert({
              chatId,
              exchange: ex,
              tradeType: tType,
              condition: cond,
              targetPrice,
              fiat: config.DEFAULT_FIAT,
              crypto: config.DEFAULT_CRYPTO
            });

            const condText = cond === 'BELOW' ? '≤' : '≥';
            await safeSendMessage(chatId, tr.alertSuccess(alert, condText), {
              parse_mode: 'Markdown',
              reply_markup: {
                inline_keyboard: [
                  [{ text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' }],
                  [{ text: tr.btnLiveRates, callback_data: 'cmd_prices' }]
                ]
              }
            });
          } catch (err) {
            await safeSendMessage(chatId, `⚠️ ${err.message}`, {
              parse_mode: 'Markdown',
              reply_markup: {
                inline_keyboard: [
                  [{ text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' }],
                  [{ text: tr.btnInviteMore, callback_data: 'cmd_invite' }]
                ]
              }
            });
          }
        }
      } else if (data.startsWith('del_')) {
        const alertId = data.replace('del_', '');
        const lang = getUserLang(chatId);
        const tr = t(lang);
        const deleted = alertManager.deleteAlert(alertId, chatId);
        if (deleted) {
          await safeSendMessage(chatId, tr.alertDeleted(alertId), { parse_mode: 'Markdown' });
          await sendUserAlerts(chatId);
        } else {
          await safeSendMessage(chatId, tr.alertNotFound);
        }
      }
    } catch (e) {
      console.error('[Bot Callback Error]', e.message);
    }
  });
}

/**
 * Send Language Selection Prompt
 */
async function sendLanguagePrompt(chatId) {
  if (!bot) return;
  const lang = getUserLang(chatId);
  const tr = t(lang);

  await bot.sendMessage(chatId, tr.chooseLang, {
    parse_mode: 'Markdown',
    reply_markup: getLanguageInlineKeyboard()
  });
}

/**
 * Send Top Cheapest Available Offers with direct 1-click trade buttons
 */
async function sendCheapestOffers(chatId, tradeType = 'BUY', exchange = 'all') {
  if (!bot) return;

  const lang = getUserLang(chatId);
  const tr = t(lang);
  const isBuy = tradeType === 'BUY';
  const webappUrl = getWebappUrl();

  bot.sendChatAction(chatId, 'typing').catch(() => {});

  try {
    const loadingMsg = await bot.sendMessage(
      chatId, 
      tr.offersChecking(isBuy), 
      { parse_mode: 'Markdown' }
    ).catch(() => null);

    const data = await getAvailableOffers(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO, tradeType, exchange);
    const offers = (data.offers || []).slice(0, 5);

    if (offers.length === 0) {
      const emptyText = tr.noOffers(isBuy);
      if (loadingMsg) {
        return bot.editMessageText(emptyText, { chat_id: chatId, message_id: loadingMsg.message_id });
      }
      return bot.sendMessage(chatId, emptyText);
    }

    const fiat = data.fiat || 'DZD';
    let text = tr.offersTitle(isBuy, data.crypto, fiat);

    const inlineKeyboard = [];

    offers.forEach((o, i) => {
      const exBadge = o.exchange === 'binance' ? '🟡 Binance' : '⚫ Bybit';
      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
      const merchantClean = sanitizeName(o.merchant.name);
      const payments = (o.paymentMethods || []).map(m => m.name).slice(0, 3).join(', ') || 'BaridiMob / CCP';

      text += `${medal} *${o.price.toFixed(2)} ${fiat}* • ${exBadge}\n`;
      text += `👤 *${tr.merchantLabel}* ${merchantClean} (⭐ ${o.merchant.finishRate}% ${tr.completionLabel} • ${o.merchant.orders} ${tr.ordersLabel})\n`;
      text += `💵 *${tr.limitsLabel}* ${o.minLimit.toLocaleString()} - ${o.maxLimit.toLocaleString()} ${fiat}\n`;
      text += `📦 *${tr.availableLabel}* ${o.available.toFixed(2)} ${data.crypto}\n`;
      text += `💳 *${tr.paymentLabel}* \`${payments}\`\n`;
      text += `──────────────────\n`;

      // 1-Click Direct Trade Button!
      inlineKeyboard.push([
        { 
          text: tr.btnTradeDirect(i + 1, o.price, fiat, o.exchange), 
          url: o.tradeUrl 
        }
      ]);
    });

    // Action buttons row
    inlineKeyboard.push([
      { text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' },
      { text: tr.btnQuickAlert, callback_data: 'cmd_quick_alerts' }
    ]);

    inlineKeyboard.push([
      { 
        text: isBuy ? tr.btnRefreshBuy : tr.btnRefreshSell, 
        callback_data: isBuy ? 'cmd_offers_buy' : 'cmd_offers_sell' 
      },
      { 
        text: isBuy ? tr.btnViewSell : tr.btnViewBuy, 
        callback_data: isBuy ? 'cmd_offers_sell' : 'cmd_offers_buy' 
      }
    ]);

    // Mini App Full Screen Option
    if (webappUrl) {
      inlineKeyboard.unshift([
        { text: tr.btnLaunchMiniApp, web_app: { url: webappUrl } }
      ]);
    }

    if (loadingMsg) {
      await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: loadingMsg.message_id,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: inlineKeyboard }
      }).catch(async () => {
        await bot.sendMessage(chatId, text, {
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: inlineKeyboard }
        });
      });
    } else {
      await bot.sendMessage(chatId, text, {
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: inlineKeyboard }
      });
    }
  } catch (err) {
    console.error('[Bot Offers Error]', err.message);
    bot.sendMessage(chatId, '❌ ' + err.message);
  }
}

/**
 * Send real-time price summary
 */
async function sendPriceSummary(chatId) {
  if (!bot) return;

  const lang = getUserLang(chatId);
  const tr = t(lang);
  const webappUrl = getWebappUrl();
  bot.sendChatAction(chatId, 'typing').catch(() => {});

  try {
    const loadingMsg = await bot.sendMessage(
      chatId, 
      tr.pricesLoading, 
      { parse_mode: 'Markdown' }
    ).catch(() => null);

    const [binance, bybit] = await Promise.all([
      getBinanceMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null),
      getBybitMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null)
    ]);

    const redotpay = await getRedotpayMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO, { binance, bybit });

    let text = tr.pricesTitle(config.DEFAULT_FIAT);

    // Binance
    text += `${tr.binanceTitle}\n`;
    if (binance && binance.bestBuy) {
      text += `  • ${tr.bestBuyLabel} *${binance.bestBuy.toFixed(2)} DZD*\n`;
      text += `  • ${tr.bestSellLabel} *${binance.bestSell ? binance.bestSell.toFixed(2) : '-'} DZD*\n`;
      text += `  • ${tr.spreadLabel} *${binance.spread} DZD*\n`;
    } else {
      text += `  • ${tr.updatingData}\n`;
    }
    text += `\n`;

    // Bybit
    text += `${tr.bybitTitle}\n`;
    if (bybit && bybit.bestBuy) {
      text += `  • ${tr.bestBuyLabel} *${bybit.bestBuy.toFixed(2)} DZD*\n`;
      text += `  • ${tr.bestSellLabel} *${bybit.bestSell ? bybit.bestSell.toFixed(2) : '-'} DZD*\n`;
      text += `  • ${tr.spreadLabel} *${bybit.spread} DZD*\n`;
    } else {
      text += `  • ${tr.updatingData}\n`;
    }
    text += `\n`;

    // RedotPay
    text += `${tr.redotpayTitle}\n`;
    text += `  • ${tr.bestBuyLabel} *${redotpay.bestBuy.toFixed(2)} DZD*\n`;
    text += `  • ${tr.bestSellLabel} *${redotpay.bestSell.toFixed(2)} DZD*\n\n`;

    // Arbitrage opportunity
    if (binance?.bestBuy && bybit?.bestSell) {
      const arb = (bybit.bestSell - binance.bestBuy).toFixed(2);
      const arbPct = ((arb / binance.bestBuy) * 100).toFixed(2);
      text += `${tr.arbitrageTitle}\n`;
      text += tr.arbitrageDesc(binance.bestBuy.toFixed(2), bybit.bestSell.toFixed(2), arb, arbPct);
    }

    const inlineKeyboard = [
      [
        { text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' },
        { text: tr.btnQuickAlert, callback_data: 'cmd_quick_alerts' }
      ],
      [
        { text: tr.btnViewBuy, callback_data: 'cmd_offers_buy' },
        { text: tr.btnViewSell, callback_data: 'cmd_offers_sell' }
      ],
      [
        { text: tr.btnSpread, callback_data: 'cmd_spread' },
        { text: '🔄 ' + (lang === 'fr' ? 'Actualiser' : lang === 'en' ? 'Refresh' : 'تحديث'), callback_data: 'cmd_prices' }
      ]
    ];

    if (webappUrl) {
      inlineKeyboard.unshift([
        { text: tr.btnLaunchMiniApp, web_app: { url: webappUrl } }
      ]);
    }

    if (loadingMsg) {
      await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: loadingMsg.message_id,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: inlineKeyboard }
      }).catch(async () => {
        await bot.sendMessage(chatId, text, {
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: inlineKeyboard }
        });
      });
    } else {
      await bot.sendMessage(chatId, text, {
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: inlineKeyboard }
      });
    }
  } catch (err) {
    console.error('[Bot Prices Error]', err.message);
    bot.sendMessage(chatId, '❌ Error fetching rates.');
  }
}

/**
 * Send Spread Analysis & Arbitrage breakdown
 */
async function sendSpreadAnalysis(chatId) {
  if (!bot) return;

  const lang = getUserLang(chatId);
  const tr = t(lang);
  bot.sendChatAction(chatId, 'typing').catch(() => {});

  try {
    const [binance, bybit] = await Promise.all([
      getBinanceMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null),
      getBybitMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null)
    ]);

    let text = tr.spreadTitle;

    const bBuy = binance?.bestBuy || 0;
    const bSell = binance?.bestSell || 0;
    const byBuy = bybit?.bestBuy || 0;
    const bySell = bybit?.bestSell || 0;

    text += tr.singleSpread;
    text += `• Binance: *${binance ? binance.spread : '-'} DZD*\n`;
    text += `• Bybit: *${bybit ? bybit.spread : '-'} DZD*\n\n`;

    text += tr.crossCompare;
    if (bBuy && byBuy) {
      const buyDiff = (byBuy - bBuy).toFixed(2);
      text += tr.cheapestBuyNow(bBuy < byBuy ? '🟡 Binance' : '⚫ Bybit', Math.abs(buyDiff));
    }
    if (bSell && bySell) {
      const sellDiff = (bySell - bSell).toFixed(2);
      text += tr.highestSellNow(bySell > bSell ? '⚫ Bybit' : '🟡 Binance', Math.abs(sellDiff));
    }

    text += tr.strategyTitle;
    if (bBuy && bySell) {
      const profit = (bySell - bBuy).toFixed(2);
      const profitPct = ((profit / bBuy) * 100).toFixed(2);
      if (profit > 0) {
        text += tr.strategyProfit(bBuy.toFixed(2), bySell.toFixed(2), profit, profitPct);
      } else {
        text += tr.strategyTight;
      }
    }

    const keyboard = [
      [
        { text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' },
        { text: tr.btnQuickAlert, callback_data: 'cmd_quick_alerts' }
      ],
      [
        { text: tr.btnViewBuy, callback_data: 'cmd_offers_buy' },
        { text: tr.btnLiveRates, callback_data: 'cmd_prices' }
      ]
    ];

    if (getWebappUrl()) {
      keyboard.unshift([
        { text: tr.btnLaunchMiniApp, web_app: { url: getWebappUrl() } }
      ]);
    }

    await bot.sendMessage(chatId, text, {
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: keyboard }
    });
  } catch (err) {
    console.error('[Bot Spread Error]', err.message);
    bot.sendMessage(chatId, '❌ Error analyzing spread.');
  }
}

/**
 * Send interactive Alert Guide with 1-click preset buttons
 */
async function sendCreateAlertGuide(chatId) {
  if (!bot) return;

  const lang = getUserLang(chatId);
  const tr = t(lang);
  bot.sendChatAction(chatId, 'typing').catch(() => {});

  try {
    const binance = await getBinanceMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null);
    const curBuy = binance?.bestBuy || 244.5;
    const curSell = binance?.bestSell || 254.0;

    const quickBuy1 = (Math.floor(curBuy) - 0.5).toFixed(1);
    const quickBuy2 = (Math.floor(curBuy) - 1.5).toFixed(1);
    const quickSell1 = (Math.ceil(curSell) + 1.0).toFixed(1);

    const inlineKeyboard = [
      [
        { text: tr.btnQuickBuyBelow(quickBuy1), callback_data: `quick_alt_binance_BUY_${quickBuy1}` }
      ],
      [
        { text: tr.btnQuickBuyBelow(quickBuy2), callback_data: `quick_alt_binance_BUY_${quickBuy2}` }
      ],
      [
        { text: tr.btnQuickSellAbove(quickSell1), callback_data: `quick_alt_bybit_SELL_${quickSell1}` }
      ]
    ];

    if (getWebappUrl()) {
      inlineKeyboard.unshift([
        { text: tr.btnLaunchMiniApp, web_app: { url: getWebappUrl() } }
      ]);
    }

    inlineKeyboard.push([
      { text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' }
    ]);

    const text = tr.alertGuideTitle + tr.alertGuideBody(quickBuy1, quickSell1, curBuy.toFixed(2));

    await bot.sendMessage(chatId, text, {
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: inlineKeyboard }
    });
  } catch (err) {
    bot.sendMessage(chatId, `⚠️ \`/alert binance BUY 244.0\``);
  }
}

/**
 * Send user's list of active alerts with delete buttons
 */
async function sendUserAlerts(chatId) {
  if (!bot) return;

  const lang = getUserLang(chatId);
  const tr = t(lang);
  bot.sendChatAction(chatId, 'typing').catch(() => {});

  const alerts = alertManager.getAlerts(chatId);
  const maxAlerts = referralManager.getUserMaxAlerts(chatId);
  const info = referralManager.getReferralInfo(chatId);

  if (alerts.length === 0) {
    return bot.sendMessage(chatId, tr.noActiveAlerts(maxAlerts, info.maxAllowed), {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: tr.btnQuickAlert, callback_data: 'cmd_quick_alerts' }],
          [{ text: tr.btnInviteMore, callback_data: 'cmd_invite' }]
        ]
      }
    });
  }

  let text = tr.activeAlertsHeader(alerts.length, maxAlerts);
  const keyboard = [];

  alerts.forEach((alt, idx) => {
    const isBuy = alt.tradeType === 'BUY';
    const targetDesc = alt.condition === 'RANGE' 
      ? `[${alt.minPrice} - ${alt.maxPrice} ${alt.fiat}]` 
      : `${alt.condition === 'BELOW' ? '≤' : '≥'} ${alt.targetPrice} ${alt.fiat}`;

    const qtyStr = alt.targetQuantity ? `${alt.targetQuantity} ${alt.crypto}` : tr.anyQty;
    const trigStr = alt.maxTriggers === 1 ? tr.triggerOnce : alt.maxTriggers > 1 ? `${alt.triggerCount || 0}/${alt.maxTriggers}` : tr.triggerContinuous;
    const isCompleted = alt.maxTriggers > 0 && (alt.triggerCount || 0) >= alt.maxTriggers;

    text += `*${idx + 1}.* \`${alt.exchange.toUpperCase()}\` • \`${isBuy ? 'BUY' : 'SELL'}\`\n`;
    text += `   • الهدف: *${targetDesc}*\n`;
    text += `   • ${tr.targetQtyLabel} *${qtyStr}*\n`;
    text += `   • ${tr.triggerFrequency} *${trigStr}*\n`;
    text += `   • الحالة: ${isCompleted ? tr.alertCompleted : alt.active ? tr.alertStatusActive : tr.alertStatusPaused}\n`;
    if (alt.lastTriggeredAt) {
      text += `   • ${tr.lastTriggeredLabel} _${new Date(alt.lastTriggeredAt).toLocaleTimeString()}_\n`;
    }
    text += `\n`;

    keyboard.push([
      { text: tr.btnDeleteAlert(idx + 1, alt.exchange), callback_data: `del_${alt.id}` }
    ]);
  });

  keyboard.push([
    { text: tr.btnQuickAlert, callback_data: 'cmd_quick_alerts' },
    { text: tr.btnInviteMore, callback_data: 'cmd_invite' }
  ]);

  bot.sendMessage(chatId, text, {
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: keyboard }
  });
}

/**
 * Send Referral & Invite Friends Message
 */
async function sendInviteMessage(chatId) {
  if (!bot) return;

  const lang = getUserLang(chatId);
  const tr = t(lang);
  const info = referralManager.getReferralInfo(chatId);
  const shareText = encodeURIComponent(tr.shareTelegramText);
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(info.referralLink)}&text=${shareText}`;

  const text = tr.inviteHeader(info);

  const inlineKeyboard = [
    [
      { text: tr.btnShareTelegram, url: shareUrl }
    ],
    [
      { text: tr.btnMyAlerts, callback_data: 'cmd_myalerts' },
      { text: tr.btnLiveRates, callback_data: 'cmd_prices' }
    ]
  ];

  bot.sendMessage(chatId, text, {
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: inlineKeyboard }
  });
}

/**
 * Send Help & Commands Guide
 */
async function sendHelpMessage(chatId) {
  if (!bot) return;
  const lang = getUserLang(chatId);
  const tr = t(lang);

  bot.sendMessage(chatId, tr.helpTitle, { parse_mode: 'Markdown' });
}

/**
 * Dispatch triggered alert to user Telegram chat
 */
async function dispatchAlertNotification(alert, triggerInfo) {
  if (!bot) return;

  const lang = getUserLang(alert.chatId);
  const tr = t(lang);
  const isBuy = alert.tradeType === 'BUY';

  const text = tr.alertNotificationTitle + tr.alertNotificationBody(alert, triggerInfo, isBuy);

  const keyboard = [];
  if (getWebappUrl()) {
    keyboard.push([
      { text: tr.btnLaunchMiniApp, web_app: { url: getWebappUrl() } }
    ]);
  }
  keyboard.push([
    { text: isBuy ? tr.btnViewBuy : tr.btnViewSell, callback_data: isBuy ? 'cmd_offers_buy' : 'cmd_offers_sell' },
    { text: tr.btnLiveRates, callback_data: 'cmd_prices' }
  ]);

  try {
    await bot.sendMessage(alert.chatId, text, {
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: keyboard }
    });
    console.log(`[Telegram Bot] Alert notification sent to chat ${alert.chatId} for ${alert.id} (${lang})`);
  } catch (err) {
    console.error(`[Telegram Bot] Failed to send alert to chat ${alert.chatId}:`, err.message);
  }
}

module.exports = {
  initBot,
  dispatchAlertNotification
};
