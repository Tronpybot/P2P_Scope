/**
 * Telegram Bot Module - Dual Mode (Chat Bot + Telegram Mini App in Parallel)
 * Fully bilingual (Arabic default + English)
 */

const TelegramBot = require('node-telegram-bot-api');
const config = require('../config');
const { getBinanceMarket } = require('../services/binance');
const { getBybitMarket } = require('../services/bybit');
const { getRedotpayMarket } = require('../services/redotpay');
const { getAvailableOffers } = require('../services/offers');
const alertManager = require('../services/alertManager');
const referralManager = require('../services/referralManager');

let bot = null;

function sanitizeName(name) {
  if (!name) return 'مستخدم';
  return String(name).replace(/[_*`[\]()]/g, ' ');
}

/**
 * Main persistent Reply Keyboard shown at the bottom of Telegram chat
 */
function getMainReplyKeyboard(webappUrl) {
  const keyboard = [
    [
      { text: '📋 تنبيهاتي (My Alerts) 🔔' },
      { text: '🎁 دعوة صديق (+1 تنبيه) 🚀' }
    ],
    [
      { text: '🔥 عروض الشراء (Buy)' },
      { text: '💰 عروض البيع (Sell)' }
    ],
    [
      { text: '⚡ أسعار الصرف (Rates)' },
      { text: '🔔 ضبط تنبيه جديد' }
    ]
  ];

  if (webappUrl && webappUrl.startsWith('https://')) {
    keyboard.push([
      { text: '📱 فتح التطبيق المصغر | Mini App 🚀', web_app: { url: webappUrl } }
    ]);
  }

  return {
    keyboard,
    resize_keyboard: true,
    persistent: true
  };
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
    console.log('✅ [Telegram Bot] Polling started successfully in dual mode!');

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

  const getWebappUrl = () => {
    return config.WEBAPP_URL && config.WEBAPP_URL.startsWith('https://') 
      ? config.WEBAPP_URL 
      : null;
  };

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
      username: msg.from.username
    });

    // Check if user joined via a referral link
    if (startParam && startParam.startsWith('ref_')) {
      const referrerChatId = startParam.replace('ref_', '').trim();
      const refResult = referralManager.processReferral(chatId, referrerChatId, {
        firstName: msg.from.first_name,
        username: msg.from.username
      });

      if (refResult.isNewReferral) {
        safeSendMessage(referrerChatId, 
          `🎉 *مبروك! انضم صديق جديد عبر رابط الدعوة الخاص بك!* 🎁\n\n` +
          `👤 *الصديق:* ${name}\n` +
          `🔓 *تمت ترقية حسابك بنجاح!* أصبح بإمكانك تفعيل حتى *${refResult.newLimit} تنبيهات نشطة* بالتوازي.\n` +
          `📊 إجمالي أصدقائك المدعوين: *${refResult.totalReferrals}*.\n\n` +
          `⚡ شكراً لمشاركتك P2P Scope!`, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '🔔 ضبط تنبيه جديد الآن', callback_data: 'cmd_quick_alerts' }],
              [{ text: '🎁 دعوة المزيد من الأصدقاء', callback_data: 'cmd_invite' }]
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
          text: 'منظار P2P 📱',
          web_app: { url: webappUrl }
        }
      }).catch(() => {});
    }

    const inlineKeyboard = [];

    if (webappUrl) {
      inlineKeyboard.push([
        { text: '📱 فتح التطبيق المصغر | Launch Mini App 🚀', web_app: { url: webappUrl } }
      ]);
    }

    inlineKeyboard.push([
      { text: '📋 تنبيهاتي النشطة (My Alerts) 🔔', callback_data: 'cmd_myalerts' },
      { text: '🎁 دعوة صديق (+1 تنبيه) 🚀', callback_data: 'cmd_invite' }
    ]);

    inlineKeyboard.push([
      { text: '🔔 ضبط تنبيه جديد', callback_data: 'cmd_quick_alerts' },
      { text: '⚡ أسعار الصرف الحية', callback_data: 'cmd_prices' }
    ]);

    inlineKeyboard.push([
      { text: '⚡ أسعار الصرف الحية', callback_data: 'cmd_prices' },
      { text: '📈 تحليل الفروقات', callback_data: 'cmd_spread' }
    ]);

    const welcomeText = `👋 *أهلاً بك يا ${name} في منظار P2P Scope!*
*Welcome to P2P Scope!* 🇩🇿⚡

منصتك الفورية لمتابعة وتداول **USDT مقابل الدينار الجزائري (DZD)** عبر **Binance** و **Bybit** في الوقت الفعلي!

🔄 *يعمل البوت والتطبيق بالتوازي وبشكل متكامل:*
• 💬 *في الدردشة مباشرة:* اضغط على الأزرار أدناه لعرض أرخص العروض بروابط تداول مباشرة 1-Click، معرفة الأسعار، أو ضبط التنبيهات.
• 📱 *أو عبر التطبيق المصغر (Mini App):* اضغط على زر فتح التطبيق لتجربة بصرية كاملة وسلسة.

👇 *اختر ما تريد الآن من الأزرار التفاعلية:*`;

    await safeSendMessage(chatId, welcomeText, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: inlineKeyboard
      }
    });

    // Also send / refresh the main persistent reply keyboard
    await safeSendMessage(chatId, '👇 القائمة السريعة متوفرة دائماً بأسفل الشاشة:', {
      reply_markup: getMainReplyKeyboard(webappUrl)
    });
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

  // 5. /alert command: /alert <exchange> <BUY|SELL> <price>
  bot.onText(/\/alert(?:\s+(binance|bybit|all))?(?:\s+(buy|sell))?(?:\s+([\d.]+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const exchange = match[1];
    const tradeType = match[2];
    const priceStr = match[3];

    if (!exchange || !tradeType || !priceStr) {
      return sendCreateAlertGuide(chatId);
    }

    const price = parseFloat(priceStr);
    if (isNaN(price) || price <= 0) {
      return safeSendMessage(chatId, '❌ سعر غير صالح. يرجى إدخال رقم صحيح مثل `244.5`.', { parse_mode: 'Markdown' });
    }

    const tType = tradeType.toUpperCase();
    const cond = tType === 'BUY' ? 'BELOW' : 'ABOVE';

    try {
      const alert = alertManager.addAlert({
        chatId,
        exchange: exchange.toLowerCase(),
        tradeType: tType,
        condition: cond,
        targetPrice: price,
        fiat: config.DEFAULT_FIAT,
        crypto: config.DEFAULT_CRYPTO
      });

      safeSendMessage(chatId, `✅ *تم تفعيل تنبيه السعر بنجاح!* 🎯\n\n` +
        `• *المنصة:* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *نوع العملية:* \`${alert.tradeType === 'BUY' ? 'شراء USDT' : 'بيع USDT'}\`\n` +
        `• *الشرط:* عندما يكون السعر ${cond === 'BELOW' ? 'أقل من أو يساوي (≤)' : 'أعلى من أو يساوي (≥)'} *${price} ${alert.fiat}*\n` +
        `• *معرف التنبيه:* \`${alert.id}\`\n\n` +
        `⚡ ستتلقى إشعاراً فورياً هنا بمجرد وصول السوق لهذا السعر.`, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: '📋 عرض جميع تنبيهاتي', callback_data: 'cmd_myalerts' }],
            [{ text: '⚡ فحص الأسعار الحالية', callback_data: 'cmd_prices' }]
          ]
        }
      });
    } catch (err) {
      safeSendMessage(chatId, `⚠️ *تعذر إضافة التنبيه:*\n\n${err.message}`, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: '📋 إدارة تنبيهاتي وحذف القديم', callback_data: 'cmd_myalerts' }]
          ]
        }
      });
    }
  });

  // 6. /range command: /range <exchange> <BUY|SELL> <min> <max>
  bot.onText(/\/range(?:\s+(binance|bybit|all))?(?:\s+(buy|sell))?(?:\s+([\d.]+))?(?:\s+([\d.]+))?/i, (msg, match) => {
    const chatId = msg.chat.id;
    const exchange = match[1];
    const tradeType = match[2];
    const minStr = match[3];
    const maxStr = match[4];

    if (!exchange || !tradeType || !minStr || !maxStr) {
      return safeSendMessage(chatId, `⚠️ *طريقة ضبط تنبيه لنطاق سعري:*\n\n` +
        `الصيغة: \`/range <منصة> <BUY|SELL> <أدنى_سعر> <أعلى_سعر>\`\n\n` +
        `*مثال:*\n` +
        `• \`/range binance BUY 242.0 245.0\` (إشعار عندما يكون السعر بين 242 و 245 د.ج)`, {
        parse_mode: 'Markdown'
      });
    }

    const minPrice = parseFloat(minStr);
    const maxPrice = parseFloat(maxStr);

    if (isNaN(minPrice) || isNaN(maxPrice) || minPrice >= maxPrice) {
      return safeSendMessage(chatId, '❌ نطاق غير صالح. يجب أن يكون السعر الأدنى أقل من السعر الأقصى.');
    }

    try {
      const alert = alertManager.addAlert({
        chatId,
        exchange: exchange.toLowerCase(),
        tradeType: tradeType.toUpperCase(),
        condition: 'RANGE',
        minPrice,
        maxPrice,
        fiat: config.DEFAULT_FIAT,
        crypto: config.DEFAULT_CRYPTO
      });

      safeSendMessage(chatId, `✅ *تم تفعيل تنبيه النطاق السعري!* 🎯\n\n` +
        `• *المنصة:* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *نوع العملية:* \`${alert.tradeType}\`\n` +
        `• *النطاق المستهدف:* *${minPrice} - ${maxPrice} ${alert.fiat}*\n` +
        `• *المعرف:* \`${alert.id}\``, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: '📋 عرض جميع تنبيهاتي', callback_data: 'cmd_myalerts' }]
          ]
        }
      });
    } catch (err) {
      safeSendMessage(chatId, `⚠️ *تعذر إضافة التنبيه:*\n\n${err.message}`, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: '📋 إدارة تنبيهاتي وحذف القديم', callback_data: 'cmd_myalerts' }]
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
    const success = alertManager.deleteAlert(alertId, msg.chat.id);
    if (success) {
      safeSendMessage(msg.chat.id, `🗑️ تم حذف التنبيه \`${alertId}\` بنجاح.`, { parse_mode: 'Markdown' });
    } else {
      safeSendMessage(msg.chat.id, `❌ لم يتم العثور على التنبيه أو أنه محذوف مسبقاً.`);
    }
  });

  // 9. /help
  bot.onText(/\/help/i, (msg) => {
    sendHelpMessage(msg.chat.id);
  });

  // 10. General message handler for Reply Keyboard & Text interactions
  bot.on('message', async (msg) => {
    // Ignore commands starting with / because onText handles them
    if (!msg.text || msg.text.startsWith('/')) return;

    const chatId = msg.chat.id;
    const text = msg.text.trim();

    // Matching user selections
    if (/عروض الشراء|أرخص العروض|ar5as|cheapest|buy offers|offers buy/i.test(text)) {
      return await sendCheapestOffers(chatId, 'BUY');
    }

    if (/عروض البيع|أفضل عروض البيع|sell offers|offers sell/i.test(text)) {
      return await sendCheapestOffers(chatId, 'SELL');
    }

    if (/أسعار الصرف|View Prices|أسعار|اسعار|سعر|rates|live rates|prices/i.test(text)) {
      return await sendPriceSummary(chatId);
    }

    if (/تحليل الفروقات|Spread Analysis|فروقات|فارق|spread|arbitrage/i.test(text)) {
      return await sendSpreadAnalysis(chatId);
    }

    if (/ضبط تنبيه|Create Alert|تنبيه جديد|انشاء تنبيه|set alert|alert/i.test(text)) {
      return await sendCreateAlertGuide(chatId);
    }

    if (/تنبيهاتي|My Alerts|تنبيهات|alerts/i.test(text)) {
      return await sendUserAlerts(chatId);
    }

    if (/دعوة صديق|دعوة|احالة|إحالة|invite|referral|share|رابط الدعوة/i.test(text)) {
      return await sendInviteMessage(chatId);
    }

    if (/مساعدة|تعليمات|help/i.test(text)) {
      return await sendHelpMessage(chatId);
    }
  });

  // Handle /invite or /referral commands
  bot.onText(/\/(?:invite|referral|share)/i, (msg) => {
    sendInviteMessage(msg.chat.id);
  });

  // 11. Handle inline keyboard callback queries
  bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;

    try {
      await bot.answerCallbackQuery(query.id).catch(() => {});

      if (data === 'cmd_offers_buy') {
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

            await safeSendMessage(chatId, `✅ *تم تفعيل التنبيه السريع!* 🎯\n\n` +
              `• *المنصة:* \`${ex.toUpperCase()}\`\n` +
              `• *العملية:* \`${tType === 'BUY' ? 'شراء' : 'بيع'}\`\n` +
              `• *الهدف:* السعر ${cond === 'BELOW' ? '≤' : '≥'} *${targetPrice} DZD*\n\n` +
              `⚡ سنخطرك فوراً عندما يتحقق هذا الشرط.`, {
              parse_mode: 'Markdown',
              reply_markup: {
                inline_keyboard: [
                  [{ text: '📋 عرض جميع تنبيهاتي', callback_data: 'cmd_myalerts' }],
                  [{ text: '⚡ أسعار السوق الآن', callback_data: 'cmd_prices' }]
                ]
              }
            });
          } catch (err) {
            await safeSendMessage(chatId, `⚠️ *تعذر إضافة التنبيه:*\n\n${err.message}`, {
              parse_mode: 'Markdown',
              reply_markup: {
                inline_keyboard: [
                  [{ text: '📋 إدارة تنبيهاتي وحذف القديم', callback_data: 'cmd_myalerts' }]
                ]
              }
            });
          }
        }
      } else if (data.startsWith('del_')) {
        const alertId = data.replace('del_', '');
        const deleted = alertManager.deleteAlert(alertId, chatId);
        if (deleted) {
          await safeSendMessage(chatId, `🗑️ تم حذف التنبيه بنجاح.`);
          await sendUserAlerts(chatId);
        } else {
          await safeSendMessage(chatId, '❌ التنبيه محذوف بالفعل أو غير موجود.');
        }
      }
    } catch (e) {
      console.error('[Bot Callback Error]', e.message);
    }
  });
}

/**
 * Send Top Cheapest Available Offers with direct 1-click trade buttons
 */
async function sendCheapestOffers(chatId, tradeType = 'BUY', exchange = 'all') {
  if (!bot) return;

  const isBuy = tradeType === 'BUY';
  const typeLabelAr = isBuy ? 'شراء (أرخص الأسعار)' : 'بيع (أعلى الأسعار)';
  const webappUrl = config.WEBAPP_URL && config.WEBAPP_URL.startsWith('https://') ? config.WEBAPP_URL : null;

  bot.sendChatAction(chatId, 'typing').catch(() => {});

  try {
    const loadingMsg = await bot.sendMessage(
      chatId, 
      `🔄 _جاري فحص وتحديث أفضل عروض الـ ${isBuy ? 'شراء' : 'بيع'} من Binance و Bybit..._`, 
      { parse_mode: 'Markdown' }
    ).catch(() => null);

    const data = await getAvailableOffers(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO, tradeType, exchange);
    const offers = (data.offers || []).slice(0, 5);

    if (offers.length === 0) {
      const emptyText = `❌ لا توجد عروض ${isBuy ? 'شراء' : 'بيع'} متاحة حالياً على المنصات.`;
      if (loadingMsg) {
        return bot.editMessageText(emptyText, { chat_id: chatId, message_id: loadingMsg.message_id });
      }
      return bot.sendMessage(chatId, emptyText);
    }

    const fiat = data.fiat || 'DZD';
    let text = `🔥 *أفضل عروض ${typeLabelAr} (${data.crypto}/${fiat})*\n`;
    text += `_مرتبة حسب أفضل سعر أولاً — اضغط على زر العرض للتداول مباشرة:_\n\n`;

    const inlineKeyboard = [];

    offers.forEach((o, i) => {
      const exBadge = o.exchange === 'binance' ? '🟡 Binance' : '⚫ Bybit';
      const medal = i === 0 ? '🥇 (الأرخص)' : i === 1 ? '🥈 (الثاني)' : i === 2 ? '🥉 (الثالث)' : `#${i + 1}`;
      const merchantClean = sanitizeName(o.merchant.name);
      const payments = (o.paymentMethods || []).map(m => m.name).slice(0, 3).join(', ') || 'BaridiMob / CCP';

      text += `${medal} *${o.price.toFixed(2)} ${fiat}* • ${exBadge}\n`;
      text += `👤 *التاجر:* ${merchantClean} (⭐ ${o.merchant.finishRate}% إتمام • ${o.merchant.orders} طلب)\n`;
      text += `💵 *الحدود:* ${o.minLimit.toLocaleString()} - ${o.maxLimit.toLocaleString()} ${fiat}\n`;
      text += `📦 *المتاح:* ${o.available.toFixed(2)} ${data.crypto}\n`;
      text += `💳 *الدفع:* \`${payments}\`\n`;
      text += `──────────────────\n`;

      // 1-Click Direct Trade Button!
      inlineKeyboard.push([
        { 
          text: `🚀 تداول #${i + 1}: ${o.price.toFixed(2)} ${fiat} (${o.exchange.toUpperCase()}) ↗`, 
          url: o.tradeUrl 
        }
      ]);
    });

    // Action buttons row
    inlineKeyboard.push([
      { text: '📋 تنبيهاتي النشطة', callback_data: 'cmd_myalerts' },
      { text: '🔔 ضبط تنبيه جديد', callback_data: 'cmd_quick_alerts' }
    ]);

    inlineKeyboard.push([
      { 
        text: isBuy ? '🔄 تحديث عروض الشراء' : '🔄 تحديث عروض البيع', 
        callback_data: isBuy ? 'cmd_offers_buy' : 'cmd_offers_sell' 
      },
      { 
        text: isBuy ? '💰 عرض عروض البيع' : '🔥 عرض عروض الشراء', 
        callback_data: isBuy ? 'cmd_offers_sell' : 'cmd_offers_buy' 
      }
    ]);

    // Mini App Full Screen Option
    if (webappUrl) {
      inlineKeyboard.unshift([
        { text: '📱 فتح القائمة الكاملة بالتطبيق المصغر 🚀', web_app: { url: webappUrl } }
      ]);
    }

    if (loadingMsg) {
      await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: loadingMsg.message_id,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: inlineKeyboard }
      }).catch(async () => {
        // Fallback if edit fails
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
    bot.sendMessage(chatId, '❌ حدث خطأ أثناء جلب العروض: ' + err.message);
  }
}

/**
 * Send real-time price summary
 */
async function sendPriceSummary(chatId) {
  if (!bot) return;

  const webappUrl = config.WEBAPP_URL && config.WEBAPP_URL.startsWith('https://') ? config.WEBAPP_URL : null;
  bot.sendChatAction(chatId, 'typing').catch(() => {});

  try {
    const loadingMsg = await bot.sendMessage(
      chatId, 
      '🔄 _جاري جلب أسعار الصرف الحية من Binance و Bybit و RedotPay..._', 
      { parse_mode: 'Markdown' }
    ).catch(() => null);

    const [binance, bybit] = await Promise.all([
      getBinanceMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null),
      getBybitMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null)
    ]);

    const redotpay = await getRedotpayMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO, { binance, bybit });

    let text = `⚡ *أسعار الصرف المباشرة | Live Market Rates*\n`;
    text += `*(USDT / ${config.DEFAULT_FIAT})*\n\n`;

    // Binance
    text += `🟡 *منصة بينانس (Binance P2P)*\n`;
    if (binance && binance.bestBuy) {
      text += `  • أفضل شراء: *${binance.bestBuy.toFixed(2)} DZD*\n`;
      text += `  • أفضل بيع: *${binance.bestSell ? binance.bestSell.toFixed(2) : '-'} DZD*\n`;
      text += `  • الفارق (Spread): *${binance.spread} DZD*\n`;
    } else {
      text += `  • _جاري تحديث البيانات..._\n`;
    }
    text += `\n`;

    // Bybit
    text += `⚫ *منصة بايبيت (Bybit P2P)*\n`;
    if (bybit && bybit.bestBuy) {
      text += `  • أفضل شراء: *${bybit.bestBuy.toFixed(2)} DZD*\n`;
      text += `  • أفضل بيع: *${bybit.bestSell ? bybit.bestSell.toFixed(2) : '-'} DZD*\n`;
      text += `  • الفارق (Spread): *${bybit.spread} DZD*\n`;
    } else {
      text += `  • _جاري تحديث البيانات..._\n`;
    }
    text += `\n`;

    // RedotPay
    text += `🔴 *ريدوت باي (RedotPay)*\n`;
    text += `  • تقدير الشراء: *${redotpay.bestBuy.toFixed(2)} DZD*\n`;
    text += `  • تقدير البيع: *${redotpay.bestSell.toFixed(2)} DZD*\n\n`;

    // Arbitrage opportunity
    if (binance?.bestBuy && bybit?.bestSell) {
      const arb = (bybit.bestSell - binance.bestBuy).toFixed(2);
      const arbPct = ((arb / binance.bestBuy) * 100).toFixed(2);
      text += `💡 *فرصة المراجحة (Arbitrage):*\n`;
      text += `اشترِ من بينانس (${binance.bestBuy.toFixed(2)} د.ج) ➔ بِع على بايبيت (${bybit.bestSell.toFixed(2)} د.ج)\n`;
      text += `الربح المتوقع: *${arb > 0 ? '+' : ''}${arb} د.ج لكل USDT (${arbPct}%)*\n`;
    }

    const inlineKeyboard = [
      [
        { text: '📋 تنبيهاتي النشطة', callback_data: 'cmd_myalerts' },
        { text: '🔔 ضبط تنبيه جديد', callback_data: 'cmd_quick_alerts' }
      ],
      [
        { text: '🔥 أرخص عروض الشراء', callback_data: 'cmd_offers_buy' },
        { text: '💰 أفضل عروض البيع', callback_data: 'cmd_offers_sell' }
      ],
      [
        { text: '📈 تحليل الفروقات', callback_data: 'cmd_spread' },
        { text: '🔄 تحديث الأسعار', callback_data: 'cmd_prices' }
      ]
    ];

    if (webappUrl) {
      inlineKeyboard.unshift([
        { text: '📱 فتح لوحة الأسعار بالتطبيق المصغر 🚀', web_app: { url: webappUrl } }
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
    bot.sendMessage(chatId, '❌ فشل جلب أسعار الصرف، يرجى المحاولة بعد لحظات.');
  }
}

/**
 * Send Spread Analysis & Arbitrage breakdown
 */
async function sendSpreadAnalysis(chatId) {
  if (!bot) return;

  bot.sendChatAction(chatId, 'typing').catch(() => {});

  try {
    const [binance, bybit] = await Promise.all([
      getBinanceMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null),
      getBybitMarket(config.DEFAULT_FIAT, config.DEFAULT_CRYPTO).catch(() => null)
    ]);

    let text = `📈 *تحليل الفروقات والمراجحة (Spread Analysis)* 📊\n\n`;

    const bBuy = binance?.bestBuy || 0;
    const bSell = binance?.bestSell || 0;
    const byBuy = bybit?.bestBuy || 0;
    const bySell = bybit?.bestSell || 0;

    text += `🔹 *فارق المنصة الواحدة:*\n`;
    text += `• بينانس (Binance Spread): *${binance ? binance.spread : '-'} DZD*\n`;
    text += `• بايبيت (Bybit Spread): *${bybit ? bybit.spread : '-'} DZD*\n\n`;

    text += `🔹 *مقارنة بين المنصتين:*\n`;
    if (bBuy && byBuy) {
      const buyDiff = (byBuy - bBuy).toFixed(2);
      text += `• أرخص شراء حالياً: *${bBuy < byBuy ? '🟡 Binance' : '⚫ Bybit'}* (فارق ${Math.abs(buyDiff)} د.ج)\n`;
    }
    if (bSell && bySell) {
      const sellDiff = (bySell - bSell).toFixed(2);
      text += `• أعلى بيع حالياً: *${bySell > bSell ? '⚫ Bybit' : '🟡 Binance'}* (فارق ${Math.abs(sellDiff)} د.ج)\n`;
    }

    text += `\n🎯 *أفضل استراتيجية تداول الآن:*\n`;
    if (bBuy && bySell) {
      const profit = (bySell - bBuy).toFixed(2);
      const profitPct = ((profit / bBuy) * 100).toFixed(2);
      if (profit > 0) {
        text += `✅ *فرصة ربح رابحة:* اشترِ من Binance بسعر *${bBuy.toFixed(2)} د.ج* ثم بِع على Bybit بسعر *${bySell.toFixed(2)} د.ج*.\n`;
        text += `💰 صافي الربح: *+${profit} DZD* لكل 1 USDT (*+${profitPct}%*)\n`;
        text += `💵 تداول 1000 USDT يحقق: *+${(profit * 1000).toLocaleString()} د.ج* تقريباً.`;
      } else {
        text += `ℹ️ السوق متقارب حالياً مع فروقات ضئيلة. تابع التنبيهات لاقتناص الفرص فور حدوثها!`;
      }
    }

    const keyboard = [
      [
        { text: '📋 تنبيهاتي النشطة', callback_data: 'cmd_myalerts' },
        { text: '🔔 ضبط تنبيه جديد', callback_data: 'cmd_quick_alerts' }
      ],
      [
        { text: '🔥 عروض الشراء المتاحة', callback_data: 'cmd_offers_buy' },
        { text: '⚡ تحديث الأسعار', callback_data: 'cmd_prices' }
      ]
    ];

    if (config.WEBAPP_URL && config.WEBAPP_URL.startsWith('https://')) {
      keyboard.unshift([
        { text: '📱 عرض الرسم البياني بالتطبيق المصغر', web_app: { url: config.WEBAPP_URL } }
      ]);
    }

    await bot.sendMessage(chatId, text, {
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: keyboard }
    });
  } catch (err) {
    console.error('[Bot Spread Error]', err.message);
    bot.sendMessage(chatId, '❌ تعذر تحليل الفروقات حالياً.');
  }
}

/**
 * Send interactive Alert Guide with 1-click preset buttons
 */
async function sendCreateAlertGuide(chatId) {
  if (!bot) return;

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
        { text: `🔔 نبهني إذا نزل الشراء ≤ ${quickBuy1} د.ج`, callback_data: `quick_alt_binance_BUY_${quickBuy1}` }
      ],
      [
        { text: `🔔 نبهني إذا نزل الشراء ≤ ${quickBuy2} د.ج`, callback_data: `quick_alt_binance_BUY_${quickBuy2}` }
      ],
      [
        { text: `🔔 نبهني إذا ارتفع البيع ≥ ${quickSell1} د.ج`, callback_data: `quick_alt_bybit_SELL_${quickSell1}` }
      ]
    ];

    if (config.WEBAPP_URL && config.WEBAPP_URL.startsWith('https://')) {
      inlineKeyboard.unshift([
        { text: '📱 ضبط تنبيه مرئي بالسلايدر (Mini App)', web_app: { url: config.WEBAPP_URL } }
      ]);
    }

    inlineKeyboard.push([
      { text: '📋 استعراض تنبيهاتي الحالية', callback_data: 'cmd_myalerts' }
    ]);

    const text = `🔔 *ضبط تنبيهات الأسعار الذكية | Smart Price Alerts* 🎯

يمكنك ضبط التنبيه بسهولة بإحدى الطرق التالية:

1️⃣ *بضغطة واحدة (سريعة):* اختر من الأزرار الجاهزة بالأسفل 👇
2️⃣ *عبر أمر كتابي بالدردشة:*
   • \`/alert binance BUY ${quickBuy1}\`
   • \`/alert bybit SELL ${quickSell1}\`
   • \`/range binance BUY 242 245\`
3️⃣ *أو عبر التطبيق المصغر:* لضبط التنبيه بالسحب السلس وتحديد المنصة.

⚡ *السعر الحالي للشراء التقريبي:* ~${curBuy.toFixed(2)} DZD`;

    await bot.sendMessage(chatId, text, {
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: inlineKeyboard }
    });
  } catch (err) {
    bot.sendMessage(chatId, `⚠️ لضبط تنبيه، أرسل:\n\`/alert binance BUY 244.0\``);
  }
}

/**
 * Send user's list of active alerts with delete buttons
 */
async function sendUserAlerts(chatId) {
  if (!bot) return;

  bot.sendChatAction(chatId, 'typing').catch(() => {});

  const maxAlerts = referralManager.getUserMaxAlerts(chatId);
  const info = referralManager.getReferralInfo(chatId);

  if (alerts.length === 0) {
    return bot.sendMessage(chatId, 
      `📭 *ليس لديك أي تنبيهات نشطة حالياً.*\n` +
      `📊 سعة التنبيهات المتاحة لك: *${maxAlerts} / ${info.maxAllowed}*\n\n` +
      `يمكنك ضبط أول تنبيه لك الآن، أو دعوة أصدقاء لفتح خانات تنبيه إضافية:`, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: '➕ ضبط تنبيه جديد بضغطة واحدة', callback_data: 'cmd_quick_alerts' }],
          [{ text: '🎁 دعوة صديق (+1 تنبيه إضافي) 🚀', callback_data: 'cmd_invite' }]
        ]
      }
    });
  }

  let text = `📋 *قائمة تنبيهاتك النشطة (${alerts.length} / ${maxAlerts}):*\n\n`;
  const keyboard = [];

  alerts.forEach((alt, idx) => {
    const isBuy = alt.tradeType === 'BUY';
    const targetDesc = alt.condition === 'RANGE' 
      ? `[${alt.minPrice} - ${alt.maxPrice} ${alt.fiat}]` 
      : `${alt.condition === 'BELOW' ? 'أقل من أو يساوي (≤)' : 'أعلى من أو يساوي (≥)'} ${alt.targetPrice} ${alt.fiat}`;

    text += `*${idx + 1}.* منصة \`${alt.exchange.toUpperCase()}\` • \`${isBuy ? 'شراء' : 'بيع'}\`\n`;
    text += `   الهدف: *${targetDesc}*\n`;
    text += `   الحالة: ${alt.active ? '🟢 نشط' : '⚪ متوقف'}\n`;
    if (alt.lastTriggeredAt) {
      text += `   آخر إشعار: _${new Date(alt.lastTriggeredAt).toLocaleTimeString()}_\n`;
    }
    text += `\n`;

    keyboard.push([
      { text: `❌ حذف التنبيه رقم #${idx + 1} (${alt.exchange})`, callback_data: `del_${alt.id}` }
    ]);
  });

  keyboard.push([
    { text: '➕ إضافة تنبيه جديد', callback_data: 'cmd_quick_alerts' },
    { text: '🎁 دعوة صديق (+1 تنبيه إضافي) 🚀', callback_data: 'cmd_invite' }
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

  const info = referralManager.getReferralInfo(chatId);
  const shareText = encodeURIComponent('بوت وتطبيق P2P Scope لمراقبة أسعار USDT في الجزائر مع تنبيهات فورية مجاناً! 🇩🇿⚡');
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(info.referralLink)}&text=${shareText}`;

  const text = `🎁 *نظام دعوة الأصدقاء وفتح خانات التنبيه:* 🚀\n\n` +
    `• الحد الافتراضي المجاني: *${info.baseAlerts} تنبيه نشط*.\n` +
    `• لكل صديق ينضم عبر رابطك: *+1 تنبيه إضافي مجاناً!* 🔓\n\n` +
    `📊 *إحصائياتك الحالية:*\n` +
    `• الأصدقاء المدعوون: *${info.referralsCount}* صديق\n` +
    `• سعة التنبيهات المتاحة لك: *${info.maxAlerts} / ${info.maxAllowed} تنبيهات*\n\n` +
    `🔗 *رابط الدعوة الخاص بك:*\n` +
    `\`${info.referralLink}\`\n\n` +
    `_اضغط على الزر بالأسفل لمشاركة الرابط مع أصدقائك أو في المجموعات لفتح خانات تنبيه جديدة فوراً!_`;

  const inlineKeyboard = [
    [
      { text: '📲 مشاركة الرابط مع صديق عبر تليجرام 🚀', url: shareUrl }
    ],
    [
      { text: '📋 تنبيهاتي النشطة', callback_data: 'cmd_myalerts' },
      { text: '⚡ فحص الأسعار الآن', callback_data: 'cmd_prices' }
    ]
  ];

  safeSendMessage(chatId, text, {
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: inlineKeyboard }
  });
}

/**
 * Send Help & Commands Guide
 */
async function sendHelpMessage(chatId) {
  if (!bot) return;

  const text = `📖 *دليل أوامر منظار P2P Scope:*

• الأزرار السريعة بأسفل الشاشة تتيح لك كل شيء بضغطة واحدة!
• \`/offers\` - عرض أفضل 5 عروض P2P مع روابط التداول المباشرة
• \`/prices\` - أسعار الصرف الحية والفوارق على Binance و Bybit و RedotPay
• \`/spread\` - تحليل الفروقات واستراتيجيات المراجحة
• \`/alert <منصة> <BUY|SELL> <سعر>\` - تنبيه لسعر محدد
  _مثال:_ \`/alert binance BUY 244.0\`
• \`/range <منصة> <BUY|SELL> <أدنى> <أعلى>\` - تنبيه لنطاق سعري
  _مثال:_ \`/range bybit BUY 242 245\`
• \`/myalerts\` - استعراض وحذف تنبيهاتك النشطة

💡 يمكنك دائماً فتح التطبيق المصغر للشاشة المرئية الكاملة!`;

  bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
}

/**
 * Dispatch triggered alert to user Telegram chat
 */
async function dispatchAlertNotification(alert, triggerInfo) {
  if (!bot) return;

  const isBuy = alert.tradeType === 'BUY';
  const text = `🚨 *تنبيه سعر P2P تحقق الآن!* 🚨\n\n` +
    `• *المنصة:* \`${triggerInfo.exchange.toUpperCase()}\`\n` +
    `• *الزوج:* *${alert.crypto} / ${alert.fiat}*\n` +
    `• *العملية:* *${isBuy ? 'شراء USDT' : 'بيع USDT'}*\n` +
    `• *السعر الحالي:* 💰 *${triggerInfo.currentPrice.toFixed(2)} ${alert.fiat}*\n` +
    `• *سبب التنبيه:* ${triggerInfo.reason}\n\n` +
    `⚡ اضغط بالأسفل للتداول مباشرة أو فتح العروض!`;

  const keyboard = [];
  if (config.WEBAPP_URL && config.WEBAPP_URL.startsWith('https://')) {
    keyboard.push([
      { text: '📱 فتح التطبيق المصغر', web_app: { url: config.WEBAPP_URL } }
    ]);
  }
  keyboard.push([
    { text: '🔥 استعراض أرخص العروض الآن', callback_data: isBuy ? 'cmd_offers_buy' : 'cmd_offers_sell' },
    { text: '⚡ فحص أسعار السوق', callback_data: 'cmd_prices' }
  ]);

  try {
    await bot.sendMessage(alert.chatId, text, {
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: keyboard }
    });
    console.log(`[Telegram Bot] Alert notification sent to chat ${alert.chatId} for ${alert.id}`);
  } catch (err) {
    console.error(`[Telegram Bot] Failed to send alert to chat ${alert.chatId}:`, err.message);
  }
}

module.exports = {
  initBot,
  dispatchAlertNotification
};
