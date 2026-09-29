/**
 * Bot Internationalization (i18n) Module
 * Supports: Arabic (ar), French (fr), English (en)
 */

const translations = {
  ar: {
    langName: '🇩🇿 العربية',
    langSelected: '✅ تم تغيير لغة البوت إلى **العربية** بنجاح! 🇩🇿',
    chooseLang: '🌐 *اختر لغة البوت المفضلة | Choose Bot Language | Choisissez la langue :*',

    // Main persistent keyboard buttons
    kbMyAlerts: '📋 تنبيهاتي (My Alerts) 🔔',
    kbInvite: '🎁 دعوة صديق (+1 تنبيه) 🚀',
    kbBuyOffers: '🔥 عروض الشراء (Buy)',
    kbSellOffers: '💰 عروض البيع (Sell)',
    kbLiveRates: '⚡ أسعار الصرف (Rates)',
    kbNewAlert: '🔔 ضبط تنبيه جديد',
    kbChangeLang: '🌐 تغيير اللغة (Language)',
    kbMiniApp: '📱 فتح التطبيق المصغر | Mini App 🚀',

    // Inline buttons
    btnQuickAlert: '🔔 ضبط تنبيه جديد',
    btnMyAlerts: '📋 تنبيهاتي النشطة',
    btnLiveRates: '⚡ أسعار الصرف الحية',
    btnSpread: '📈 تحليل الفروقات',
    btnInviteMore: '🎁 دعوة المزيد من الأصدقاء',
    btnShareTelegram: '📲 مشاركة الرابط مع صديق عبر تليجرام 🚀',
    btnRefreshBuy: '🔄 تحديث عروض الشراء',
    btnRefreshSell: '🔄 تحديث عروض البيع',
    btnViewSell: '💰 عرض عروض البيع',
    btnViewBuy: '🔥 عرض عروض الشراء',
    btnLaunchMiniApp: '📱 فتح التطبيق المصغر 🚀',
    btnQuickBuyBelow: (p) => `🔔 نبهني إذا نزل الشراء ≤ ${p} د.ج`,
    btnQuickSellAbove: (p) => `🔔 نبهني إذا ارتفع البيع ≥ ${p} د.ج`,
    btnDeleteAlert: (idx, ex) => `❌ حذف التنبيه #${idx} (${ex})`,
    btnTradeDirect: (idx, price, fiat, ex) => `🚀 تداول #${idx}: ${price.toFixed(2)} ${fiat} (${ex.toUpperCase()}) ↗`,

    // Welcome message
    welcomeTitle: (name) => `👋 *أهلاً بك يا ${name} في منظار P2P Scope!* 🇩🇿⚡`,
    welcomeSub: `منصتك الفورية لمتابعة وتداول **USDT مقابل الدينار الجزائري (DZD)** عبر **Binance** و **Bybit** في الوقت الفعلي!`,
    welcomeModeInfo: `🔄 *يعمل البوت والتطبيق بالتوازي وبشكل متكامل:*
• 💬 *في الدردشة مباشرة:* اضغط على الأزرار أدناه لعرض أرخص العروض بروابط تداول مباشرة 1-Click، معرفة الأسعار، أو ضبط التنبيهات.
• 📱 *أو عبر التطبيق المصغر (Mini App):* اضغط على زر فتح التطبيق لتجربة بصرية كاملة وسلسة.

👇 *اختر ما تريد الآن من الأزرار التفاعلية بالأسفل:*`,
    quickMenuTip: '👇 القائمة السريعة متوفرة دائماً بأسفل الشاشة:',

    // Referral messages
    refJoinedNotify: (name, newLimit, total) => 
      `🎉 *مبروك! انضم صديق جديد عبر رابط الدعوة الخاص بك!* 🎁\n\n` +
      `👤 *الصديق:* ${name}\n` +
      `🔓 *تمت ترقية حسابك بنجاح!* أصبح بإمكانك تفعيل حتى *${newLimit} تنبيهات نشطة* بالتوازي.\n` +
      `📊 إجمالي أصدقائك المدعوين: *${total}*.\n\n` +
      `⚡ شكراً لمشاركتك P2P Scope!`,

    inviteHeader: (info) =>
      `🎁 *نظام دعوة الأصدقاء وفتح خانات التنبيه:* 🚀\n\n` +
      `• الحد الافتراضي المجاني: *${info.baseAlerts} تنبيه نشط*.\n` +
      `• لكل صديق ينضم عبر رابطك: *+1 تنبيه إضافي مجاناً!* 🔓\n\n` +
      `📊 *إحصائياتك الحالية:*\n` +
      `• الأصدقاء المدعوون: *${info.referralsCount}* صديق\n` +
      `• سعة التنبيهات المتاحة لك: *${info.maxAlerts} / ${info.maxAllowed} تنبيهات*\n\n` +
      `🔗 *رابط الدعوة الخاص بك:*\n` +
      `\`${info.referralLink}\`\n\n` +
      `_اضغط على الزر بالأسفل لمشاركة الرابط مع أصدقائك لفتح خانات تنبيه جديدة فوراً!_`,
    shareTelegramText: 'بوت وتطبيق P2P Scope لمراقبة أسعار USDT في الجزائر مع تنبيهات فورية مجاناً! 🇩🇿⚡',

    // Offers
    offersChecking: (isBuy) => `🔄 _جاري فحص وتحديث أفضل عروض الـ ${isBuy ? 'شراء' : 'بيع'} من Binance و Bybit..._`,
    offersTitle: (isBuy, crypto, fiat) => `🔥 *أفضل عروض ${isBuy ? 'شراء (أرخص الأسعار)' : 'بيع (أعلى الأسعار)'} (${crypto}/${fiat})*\n_مرتبة حسب أفضل سعر أولاً — اضغط على زر العرض للتداول مباشرة:_\n\n`,
    noOffers: (isBuy) => `❌ لا توجد عروض ${isBuy ? 'شراء' : 'بيع'} متاحة حالياً على المنصات.`,
    merchantLabel: 'التاجر:',
    completionLabel: 'إتمام',
    ordersLabel: 'طلب',
    limitsLabel: 'الحدود:',
    availableLabel: 'المتاح:',
    paymentLabel: 'الدفع:',

    // Prices & Spread
    pricesLoading: '🔄 _جاري جلب أسعار الصرف الحية من Binance و Bybit و RedotPay..._',
    pricesTitle: (fiat) => `⚡ *أسعار الصرف المباشرة | Live Market Rates*\n*(USDT / ${fiat})*\n\n`,
    binanceTitle: '🟡 *منصة بينانس (Binance P2P)*',
    bybitTitle: '⚫ *منصة بايبيت (Bybit P2P)*',
    redotpayTitle: '🔴 *ريدوت باي (RedotPay)*',
    bestBuyLabel: 'أفضل شراء:',
    bestSellLabel: 'أفضل بيع:',
    spreadLabel: 'الفارق (Spread):',
    updatingData: '_جاري تحديث البيانات..._',
    arbitrageTitle: '💡 *فرصة المراجحة (Arbitrage):*',
    arbitrageDesc: (bBuy, bSell, arb, arbPct) => 
      `اشترِ من بينانس (${bBuy} د.ج) ➔ بِع على بايبيت (${bSell} د.ج)\nالربح المتوقع: *${arb > 0 ? '+' : ''}${arb} د.ج لكل USDT (${arbPct}%)*\n`,
    spreadTitle: '📈 *تحليل الفروقات والمراجحة (Spread Analysis)* 📊\n\n',
    singleSpread: '🔹 *فارق المنصة الواحدة:*\n',
    crossCompare: '🔹 *مقارنة بين المنصتين:*\n',
    cheapestBuyNow: (ex, diff) => `• أرخص شراء حالياً: *${ex}* (فارق ${diff} د.ج)\n`,
    highestSellNow: (ex, diff) => `• أعلى بيع حالياً: *${ex}* (فارق ${diff} د.ج)\n`,
    strategyTitle: '\n🎯 *أفضل استراتيجية تداول الآن:*\n',
    strategyProfit: (bBuy, bySell, profit, profitPct) => 
      `✅ *فرصة ربح رابحة:* اشترِ من Binance بسعر *${bBuy} د.ج* ثم بِع على Bybit بسعر *${bySell} د.ج*.\n💰 صافي الربح: *+${profit} DZD* لكل 1 USDT (*+${profitPct}%*)\n💵 تداول 1000 USDT يحقق: *+${(profit * 1000).toLocaleString()} د.ج* تقريباً.`,
    strategyTight: 'ℹ️ السوق متقارب حالياً مع فروقات ضئيلة. تابع التنبيهات لاقتناص الفرص فور حدوثها!',

    // Alerts
    targetQtyLabel: 'الكمية المطلوبة:',
    anyQty: 'أي كمية',
    triggerFrequency: 'التكرار:',
    triggerOnce: 'مرة واحدة فقط 🎯',
    triggerContinuous: 'تكرار دائم ♾️',
    triggerTimes: (count) => `${count} مرات`,
    alertCompleted: '✅ مكتمل',
    alertGuideTitle: '🔔 *ضبط تنبيهات الأسعار والكميات | Price & Quantity Alerts* 🎯\n\n',
    alertGuideBody: (quickBuy1, quickSell1, curBuy) =>
      `يمكنك ضبط التنبيه بالسعر والكمية وتكرار الإشعارات بسهولة:\n\n` +
      `1️⃣ *بضغطة واحدة (سريعة):* اختر من الأزرار الجاهزة بالأسفل 👇\n` +
      `2️⃣ *عبر أمر كتابي بالدردشة:*\n` +
      `   • \`/alert binance BUY ${quickBuy1}\` _(أي كمية، تكرار دائم)_\n` +
      `   • \`/alert binance BUY ${quickBuy1} 100\` _(كمية ≥ 100 USDT)_\n` +
      `   • \`/alert binance BUY ${quickBuy1} 100 1\` _(كمية ≥ 100 USDT، مرة واحدة فقط 🎯)_\n` +
      `   • \`/range binance BUY 242 245 200 1\` _(نطاق مع كمية وتكرار)_\n` +
      `3️⃣ *أو عبر التطبيق المصغر:* لضبط السعر والكمية بدقة وسلاسة.\n\n` +
      `🛡️ _ملاحظة: يتم استبعاد العروض التي تساوي أو تقل عن 10 USDT تلقائياً._\n` +
      `⚡ *السعر الحالي للشراء التقريبي:* ~${curBuy} DZD`,
    alertSuccess: (alert, condText) => {
      const qtyText = alert.targetQuantity ? `${alert.targetQuantity} ${alert.crypto}` : 'أي كمية';
      const trigText = alert.maxTriggers === 1 ? 'مرة واحدة فقط 🎯' : alert.maxTriggers > 1 ? `${alert.maxTriggers} مرات` : 'تكرار دائم ♾️';
      return `✅ *تم تفعيل تنبيه السعر بنجاح!* 🎯\n\n` +
        `• *المنصة:* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *نوع العملية:* \`${alert.tradeType === 'BUY' ? 'شراء USDT' : 'بيع USDT'}\`\n` +
        `• *شرط السعر:* ${condText} *${alert.targetPrice} ${alert.fiat}*\n` +
        `• *الكمية المطلوبة:* *${qtyText}*\n` +
        `• *تكرار الإشعار:* *${trigText}*\n` +
        `• *معرف التنبيه:* \`${alert.id}\`\n\n` +
        `⚡ سنخطرك فوراً عند توفر عروض مطابقة لهذه الشروط.`;
    },
    rangeSuccess: (alert) => {
      const qtyText = alert.targetQuantity ? `${alert.targetQuantity} ${alert.crypto}` : 'أي كمية';
      const trigText = alert.maxTriggers === 1 ? 'مرة واحدة فقط 🎯' : alert.maxTriggers > 1 ? `${alert.maxTriggers} مرات` : 'تكرار دائم ♾️';
      return `✅ *تم تفعيل تنبيه النطاق السعري!* 🎯\n\n` +
        `• *المنصة:* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *نوع العملية:* \`${alert.tradeType === 'BUY' ? 'شراء USDT' : 'بيع USDT'}\`\n` +
        `• *النطاق المستهدف:* *${alert.minPrice} - ${alert.maxPrice} ${alert.fiat}*\n` +
        `• *الكمية المطلوبة:* *${qtyText}*\n` +
        `• *تكرار الإشعار:* *${trigText}*\n` +
        `• *المعرف:* \`${alert.id}\``;
    },
    alertLimitExceeded: (maxLimit) => maxLimit === 1
      ? `لقد بلغت الحد الأقصى (تنبيه نشط واحد). شارك رابط الدعوة مع صديق لفتح تنبيه إضافي مجاناً! 🎁`
      : `لقد بلغت الحد الأقصى الحالي (${maxLimit} تنبيهات نشطة). شارك رابط الدعوة مع أصدقائك لفتح المزيد أو احذف تنبيهاً قديماً! 🎁`,
    invalidPrice: '❌ سعر غير صالح. يرجى إدخال رقم صحيح مثل `244.5`.',
    invalidRange: '❌ نطاق غير صالح. يجب أن يكون السعر الأدنى أقل من السعر الأقصى.',
    rangeGuide: `⚠️ *طريقة ضبط تنبيه لنطاق سعري:*\n\nالصيغة: \`/range <منصة> <BUY|SELL> <أدنى_سعر> <أعلى_سعر> [كمية] [تكرار]\`\n\n*مثال:*\n• \`/range binance BUY 242.0 245.0 100 1\``,
    alertDeleted: (id) => `🗑️ تم حذف التنبيه \`${id}\` بنجاح.`,
    alertNotFound: '❌ لم يتم العثور على التنبيه أو أنه محذوف مسبقاً.',
    noActiveAlerts: (max, maxAllowed) =>
      `📭 *ليس لديك أي تنبيهات نشطة حالياً.*\n` +
      `📊 سعة التنبيهات المتاحة لك: *${max} / ${maxAllowed}*\n\n` +
      `يمكنك ضبط أول تنبيه لك الآن، أو دعوة أصدقاء لفتح خانات تنبيه إضافية:`,
    activeAlertsHeader: (count, max) => `📋 *قائمة تنبيهاتك النشطة (${count} / ${max}):*\n\n`,
    alertStatusActive: '🟢 نشط',
    alertStatusPaused: '⚪ متوقف',
    lastTriggeredLabel: 'آخر إشعار:',

    // Notifications
    alertNotificationTitle: '🚨 *تنبيه سعر وكمية P2P تحقق الآن!* 🚨\n\n',
    alertNotificationBody: (alert, info, isBuy) => {
      let b = `• *المنصة:* \`${info.exchange.toUpperCase()}\`\n` +
        `• *الزوج:* *${alert.crypto} / ${alert.fiat}*\n` +
        `• *العملية:* *${isBuy ? 'شراء USDT' : 'بيع USDT'}*\n` +
        `• *السعر الحالي:* 💰 *${info.currentPrice.toFixed(2)} ${alert.fiat}*\n`;
      if (alert.targetQuantity) {
        b += `• *الكمية المطلوبة:* *${alert.targetQuantity} ${alert.crypto}* ✅\n`;
      }
      if (info.matchedAd?.available) {
        b += `• *الكمية المتاحة لدى التاجر:* *${info.matchedAd.available.toFixed(1)} ${alert.crypto}*\n`;
      }
      b += `• *السبب:* ${info.reason}\n`;
      const trigCount = info.triggerCount || 1;
      const trigMax = alert.maxTriggers;
      if (trigMax > 0) {
        b += `• *الإشعار:* *${trigCount} / ${trigMax}* ${info.isCompleted ? '(اكتمل التنبيه ✅)' : ''}\n\n`;
      } else {
        b += `• *الإشعار:* *#${trigCount}* (تكرار دائم)\n\n`;
      }
      b += `⚡ اضغط بالأسفل للتداول مباشرة أو فتح العروض!`;
      return b;
    },

    // Help
    helpTitle: `📖 *دليل أوامر منظار P2P Scope:*

• الأزرار السريعة بأسفل الشاشة تتيح لك كل شيء بضغطة واحدة!
• \`/offers\` - عرض أفضل 5 عروض P2P مع روابط التداول المباشرة
• \`/prices\` - أسعار الصرف الحية والفوارق على Binance و Bybit و RedotPay
• \`/spread\` - تحليل الفروقات واستراتيجيات المراجحة
• \`/alert <منصة> <BUY|SELL> <سعر> [كمية] [تكرار]\` - تنبيه لسعر وكمية
  _مثال:_ \`/alert binance BUY 244.0 100 1\`
• \`/range <منصة> <BUY|SELL> <أدنى> <أعلى> [كمية] [تكرار]\` - تنبيه لنطاق سعري
  _مثال:_ \`/range bybit BUY 242 245 200 1\`
• \`/myalerts\` - استعراض وحذف تنبيهاتك النشطة
• \`/invite\` - رابط ونظام دعوة الأصدقاء لفتح تنبيهات إضافية
• \`/lang\` - تغيير لغة البوت (العربية / Français / English)

💡 يمكنك دائماً فتح التطبيق المصغر للشاشة المرئية الكاملة!`
  },

  fr: {
    langName: '🇫🇷 Français',
    langSelected: '✅ La langue du bot a été changée en **Français** ! 🇫🇷',
    chooseLang: '🌐 *Choisissez votre langue préférée | Select your language | اختر لغتك :*',

    // Main persistent keyboard buttons
    kbMyAlerts: '📋 Mes Alertes 🔔',
    kbInvite: '🎁 Parrainer un ami (+1) 🚀',
    kbBuyOffers: '🔥 Offres d\'Achat (Buy)',
    kbSellOffers: '💰 Offres de Vente (Sell)',
    kbLiveRates: '⚡ Taux de Change (Rates)',
    kbNewAlert: '🔔 Définir une Alerte',
    kbChangeLang: '🌐 Changer de langue (Lang)',
    kbMiniApp: '📱 Ouvrir la Mini App 🚀',

    // Inline buttons
    btnQuickAlert: '🔔 Définir une Alerte',
    btnMyAlerts: '📋 Mes Alertes Actives',
    btnLiveRates: '⚡ Taux en Direct',
    btnSpread: '📈 Analyse des Écarts',
    btnInviteMore: '🎁 Inviter plus d\'amis',
    btnShareTelegram: '📲 Partager le lien sur Telegram 🚀',
    btnRefreshBuy: '🔄 Actualiser Achats',
    btnRefreshSell: '🔄 Actualiser Ventes',
    btnViewSell: '💰 Voir Offres Vente',
    btnViewBuy: '🔥 Voir Offres Achat',
    btnLaunchMiniApp: '📱 Ouvrir la Mini App 🚀',
    btnQuickBuyBelow: (p) => `🔔 Alerte si Achat ≤ ${p} DZD`,
    btnQuickSellAbove: (p) => `🔔 Alerte si Vente ≥ ${p} DZD`,
    btnDeleteAlert: (idx, ex) => `❌ Supprimer alerte #${idx} (${ex})`,
    btnTradeDirect: (idx, price, fiat, ex) => `🚀 Trader #${idx}: ${price.toFixed(2)} ${fiat} (${ex.toUpperCase()}) ↗`,

    // Welcome message
    welcomeTitle: (name) => `👋 *Bienvenue ${name} sur P2P Scope !* 🇩🇿⚡`,
    welcomeSub: `Votre plateforme instantanée pour suivre et trader **USDT contre Dinar Algérien (DZD)** sur **Binance** et **Bybit** en temps réel !`,
    welcomeModeInfo: `🔄 *Le Bot et la Mini App fonctionnent en parallèle :*
• 💬 *Directement sur le chat :* Utilisez les boutons ci-dessous pour voir les meilleures offres avec liens de trade directs en 1-Clic, les taux, ou créer des alertes.
• 📱 *Via la Mini App :* Cliquez sur "Ouvrir la Mini App" pour une expérience visuelle complète.

👇 *Choisissez une option ci-dessous :*`,
    quickMenuTip: '👇 Le menu rapide est toujours disponible en bas :',

    // Referral messages
    refJoinedNotify: (name, newLimit, total) =>
      `🎉 *Félicitations ! Un nouvel ami a rejoint via votre lien de parrainage !* 🎁\n\n` +
      `👤 *Ami :* ${name}\n` +
      `🔓 *Votre compte a été surclassé !* Vous pouvez maintenant activer jusqu'à *${newLimit} alertes actives* en parallèle.\n` +
      `📊 Total d'amis parrainés : *${total}*.\n\n` +
      `⚡ Merci de partager P2P Scope !`,

    inviteHeader: (info) =>
      `🎁 *Système de Parrainage & Déblocage d'Alertes :* 🚀\n\n` +
      `• Limite de base gratuite : *${info.baseAlerts} alerte active*.\n` +
      `• Pour chaque ami parrainé : *+1 alerte supplémentaire gratuite !* 🔓\n\n` +
      `📊 *Vos Statistiques :*\n` +
      `• Amis invités : *${info.referralsCount}* ami(s)\n` +
      `• Capacité d'alertes : *${info.maxAlerts} / ${info.maxAllowed} alertes*\n\n` +
      `🔗 *Votre Lien d'Invitation :*\n` +
      `\`${info.referralLink}\`\n\n` +
      `_Cliquez sur le bouton ci-dessous pour partager votre lien et débloquer plus d'alertes !_`,
    shareTelegramText: 'Découvrez P2P Scope : Taux USDT/DZD en direct et alertes de prix gratuites en Algérie ! 🇩🇿⚡',

    // Offers
    offersChecking: (isBuy) => `🔄 _Recherche des meilleures offres de ${isBuy ? 'achat' : 'vente'} sur Binance & Bybit..._`,
    offersTitle: (isBuy, crypto, fiat) => `🔥 *Meilleures Offres de ${isBuy ? 'Achat (Moins chères)' : 'Vente (Plus chères)'} (${crypto}/${fiat})*\n_Triées par meilleur prix — Cliquez pour trader directement :_\n\n`,
    noOffers: (isBuy) => `❌ Aucune offre de ${isBuy ? 'achat' : 'vente'} disponible pour le moment.`,
    merchantLabel: 'Marchand :',
    completionLabel: 'taux',
    ordersLabel: 'ordres',
    limitsLabel: 'Limites :',
    availableLabel: 'Disponible :',
    paymentLabel: 'Paiement :',

    // Prices & Spread
    pricesLoading: '🔄 _Récupération des taux en direct de Binance, Bybit et RedotPay..._',
    pricesTitle: (fiat) => `⚡ *Taux de Change en Direct | Live Market Rates*\n*(USDT / ${fiat})*\n\n`,
    binanceTitle: '🟡 *Binance P2P*',
    bybitTitle: '⚫ *Bybit P2P*',
    redotpayTitle: '🔴 *RedotPay*',
    bestBuyLabel: 'Meilleur Achat :',
    bestSellLabel: 'Meilleure Vente :',
    spreadLabel: 'Écart (Spread) :',
    updatingData: '_Mise à jour des données..._',
    arbitrageTitle: '💡 *Opportunité d\'Arbitrage :*',
    arbitrageDesc: (bBuy, bSell, arb, arbPct) =>
      `Achetez sur Binance (${bBuy} DZD) ➔ Vendez sur Bybit (${bSell} DZD)\nProfit estimé : *${arb > 0 ? '+' : ''}${arb} DZD par USDT (${arbPct}%)*\n`,
    spreadTitle: '📈 *Analyse des Écarts & Arbitrage (Spread Analysis)* 📊\n\n',
    singleSpread: '🔹 *Écart par Plateforme :*\n',
    crossCompare: '🔹 *Comparaison Inter-Plateformes :*\n',
    cheapestBuyNow: (ex, diff) => `• Achat le moins cher : *${ex}* (différence de ${diff} DZD)\n`,
    highestSellNow: (ex, diff) => `• Vente la plus haute : *${ex}* (différence de ${diff} DZD)\n`,
    strategyTitle: '\n🎯 *Meilleure Stratégie de Trading :*\n',
    strategyProfit: (bBuy, bySell, profit, profitPct) =>
      `✅ *Opportunité rentable :* Achetez sur Binance à *${bBuy} DZD* et vendez sur Bybit à *${bySell} DZD*.\n💰 Gain net : *+${profit} DZD* par 1 USDT (*+${profitPct}%*)\n💵 Pour 1000 USDT : *+${(profit * 1000).toLocaleString()} DZD* environ.`,
    strategyTight: 'ℹ️ Les cours sont très proches actuellement. Activez vos alertes pour saisir les opportunités !',

    // Alerts
    targetQtyLabel: 'Quantité souhaitée :',
    anyQty: 'Toute quantité',
    triggerFrequency: 'Fréquence :',
    triggerOnce: 'Une seule fois 🎯',
    triggerContinuous: 'Répété en continu ♾️',
    triggerTimes: (count) => `${count} fois`,
    alertCompleted: '✅ Terminé',
    alertGuideTitle: '🔔 *Alertes de Prix & Quantité | Price Alerts* 🎯\n\n',
    alertGuideBody: (quickBuy1, quickSell1, curBuy) =>
      `Vous pouvez configurer une alerte facilement par prix, quantité et fréquence :\n\n` +
      `1️⃣ *En 1 Clic :* Choisissez parmi les boutons ci-dessous 👇\n` +
      `2️⃣ *Par commande texte :*\n` +
      `   • \`/alert binance BUY ${quickBuy1}\` _(toute quantité, continu)_\n` +
      `   • \`/alert binance BUY ${quickBuy1} 100\` _(quantité ≥ 100 USDT)_\n` +
      `   • \`/alert binance BUY ${quickBuy1} 100 1\` _(quantité ≥ 100 USDT, 1 seule fois 🎯)_\n` +
      `   • \`/range binance BUY 242 245 200 1\` _(fourchette, quantité et fréquence)_\n` +
      `3️⃣ *Via la Mini App :* Avec les champs de saisie visuels.\n\n` +
      `🛡️ _Note : Les offres ≤ 10 USDT sont automatiquement exclues._\n` +
      `⚡ *Prix d'achat estimé actuel :* ~${curBuy} DZD`,
    alertSuccess: (alert, condText) => {
      const qtyText = alert.targetQuantity ? `${alert.targetQuantity} ${alert.crypto}` : 'Toute quantité';
      const trigText = alert.maxTriggers === 1 ? 'Une seule fois 🎯' : alert.maxTriggers > 1 ? `${alert.maxTriggers} fois` : 'Répété en continu ♾️';
      return `✅ *Alerte de prix activée avec succès !* 🎯\n\n` +
        `• *Plateforme :* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *Opération :* \`${alert.tradeType === 'BUY' ? 'Achat USDT' : 'Vente USDT'}\`\n` +
        `• *Condition Prix :* ${condText} *${alert.targetPrice} ${alert.fiat}*\n` +
        `• *Quantité ciblée :* *${qtyText}*\n` +
        `• *Fréquence :* *${trigText}*\n` +
        `• *ID Alerte :* \`${alert.id}\`\n\n` +
        `⚡ Vous recevrez une notification instantanée dès qu'une offre correspondante apparaîtra.`;
    },
    rangeSuccess: (alert) => {
      const qtyText = alert.targetQuantity ? `${alert.targetQuantity} ${alert.crypto}` : 'Toute quantité';
      const trigText = alert.maxTriggers === 1 ? 'Une seule fois 🎯' : alert.maxTriggers > 1 ? `${alert.maxTriggers} fois` : 'Répété en continu ♾️';
      return `✅ *Alerte de fourchette activée !* 🎯\n\n` +
        `• *Plateforme :* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *Opération :* \`${alert.tradeType === 'BUY' ? 'Achat USDT' : 'Vente USDT'}\`\n` +
        `• *Fourchette cible :* *${alert.minPrice} - ${alert.maxPrice} ${alert.fiat}*\n` +
        `• *Quantité ciblée :* *${qtyText}*\n` +
        `• *Fréquence :* *${trigText}*\n` +
        `• *ID Alerte :* \`${alert.id}\``;
    },
    alertLimitExceeded: (maxLimit) => maxLimit === 1
      ? `Vous avez atteint la limite (1 alerte active). Partagez votre lien de parrainage avec un ami pour débloquer une alerte supplémentaire gratuite ! 🎁`
      : `Vous avez atteint votre limite actuelle (${maxLimit} alertes actives). Parrainez des amis pour en débloquer davantage ou supprimez une ancienne alerte ! 🎁`,
    invalidPrice: '❌ Prix invalide. Veuillez entrer un nombre valide comme `244.5`.',
    invalidRange: '❌ Fourchette invalide. Le prix minimum doit être inférieur au prix maximum.',
    rangeGuide: `⚠️ *Comment définir une alerte par fourchette :*\n\nSyntaxe : \`/range <plateforme> <BUY|SELL> <prix_min> <prix_max> [quantité] [déclenchements]\`\n\n*Exemple :*\n• \`/range binance BUY 242.0 245.0 100 1\``,
    alertDeleted: (id) => `🗑️ Alerte \`${id}\` supprimée avec succès.`,
    alertNotFound: '❌ Alerte introuvable ou déjà supprimée.',
    noActiveAlerts: (max, maxAllowed) =>
      `📭 *Vous n'avez aucune alerte active pour le moment.*\n` +
      `📊 Capacité d'alertes : *${max} / ${maxAllowed}*\n\n` +
      `Configurez votre première alerte ou invitez des amis pour débloquer des emplacements supplémentaires :`,
    activeAlertsHeader: (count, max) => `📋 *Vos Alertes Actives (${count} / ${max}) :*\n\n`,
    alertStatusActive: '🟢 Active',
    alertStatusPaused: '⚪ En pause',
    lastTriggeredLabel: 'Dernier déclenchement :',

    // Notifications
    alertNotificationTitle: '🚨 *Alerte Prix & Quantité P2P Déclenchée !* 🚨\n\n',
    alertNotificationBody: (alert, info, isBuy) => {
      let b = `• *Plateforme :* \`${info.exchange.toUpperCase()}\`\n` +
        `• *Paire :* *${alert.crypto} / ${alert.fiat}*\n` +
        `• *Opération :* *${isBuy ? 'Achat USDT' : 'Vente USDT'}*\n` +
        `• *Prix Actuel :* 💰 *${info.currentPrice.toFixed(2)} ${alert.fiat}*\n`;
      if (alert.targetQuantity) {
        b += `• *Quantité demandée :* *${alert.targetQuantity} ${alert.crypto}* ✅\n`;
      }
      if (info.matchedAd?.available) {
        b += `• *Quantité dispo chez le marchand :* *${info.matchedAd.available.toFixed(1)} ${alert.crypto}*\n`;
      }
      b += `• *Condition :* ${info.reason}\n`;
      const trigCount = info.triggerCount || 1;
      const trigMax = alert.maxTriggers;
      if (trigMax > 0) {
        b += `• *Déclenchement :* *${trigCount} / ${trigMax}* ${info.isCompleted ? '(Alerte terminée ✅)' : ''}\n\n`;
      } else {
        b += `• *Déclenchement :* *#${trigCount}* (Répété)\n\n`;
      }
      b += `⚡ Cliquez ci-dessous pour trader directement ou voir les offres !`;
      return b;
    },

    // Help
    helpTitle: `📖 *Guide des Commandes P2P Scope :*

• Les boutons au bas de l'écran vous permettent de tout faire en 1 clic !
• \`/offers\` - Top 5 des offres P2P avec liens de trading directs
• \`/prices\` - Taux de change en direct et spreads sur Binance, Bybit et RedotPay
• \`/spread\` - Analyse des écarts et stratégies d'arbitrage
• \`/alert <plateforme> <BUY|SELL> <prix> [quantité] [déclenchements]\` - Alerte sur prix fixe
  _Exemple :_ \`/alert binance BUY 244.0 100 1\`
• \`/range <plateforme> <BUY|SELL> <min> <max> [quantité] [déclenchements]\` - Alerte par fourchette
  _Exemple :_ \`/range bybit BUY 242 245 200 1\`
• \`/myalerts\` - Afficher et supprimer vos alertes actives
• \`/invite\` - Lien et statistiques de parrainage pour débloquer des alertes
• \`/lang\` - Changer la langue du bot (العربية / Français / English)

💡 Vous pouvez toujours ouvrir la Mini App pour l'interface graphique complète !`
  },

  en: {
    langName: '🇬🇧 English',
    langSelected: '✅ Bot language has been switched to **English**! 🇬🇧',
    chooseLang: '🌐 *Choose your preferred bot language | اختر لغتك | Choisissez la langue :*',

    // Main persistent keyboard buttons
    kbMyAlerts: '📋 My Alerts 🔔',
    kbInvite: '🎁 Invite Friend (+1) 🚀',
    kbBuyOffers: '🔥 Buy Offers',
    kbSellOffers: '💰 Sell Offers',
    kbLiveRates: '⚡ Live Rates',
    kbNewAlert: '🔔 Set Price Alert',
    kbChangeLang: '🌐 Change Language',
    kbMiniApp: '📱 Open Mini App 🚀',

    // Inline buttons
    btnQuickAlert: '🔔 Set Price Alert',
    btnMyAlerts: '📋 Active Alerts',
    btnLiveRates: '⚡ Live Rates',
    btnSpread: '📈 Spread Analysis',
    btnInviteMore: '🎁 Invite More Friends',
    btnShareTelegram: '📲 Share Referral on Telegram 🚀',
    btnRefreshBuy: '🔄 Refresh Buy Offers',
    btnRefreshSell: '🔄 Refresh Sell Offers',
    btnViewSell: '💰 View Sell Offers',
    btnViewBuy: '🔥 View Buy Offers',
    btnLaunchMiniApp: '📱 Open Mini App 🚀',
    btnQuickBuyBelow: (p) => `🔔 Alert if Buy ≤ ${p} DZD`,
    btnQuickSellAbove: (p) => `🔔 Alert if Sell ≥ ${p} DZD`,
    btnDeleteAlert: (idx, ex) => `❌ Delete alert #${idx} (${ex})`,
    btnTradeDirect: (idx, price, fiat, ex) => `🚀 Trade #${idx}: ${price.toFixed(2)} ${fiat} (${ex.toUpperCase()}) ↗`,

    // Welcome message
    welcomeTitle: (name) => `👋 *Welcome ${name} to P2P Scope!* 🇩🇿⚡`,
    welcomeSub: `Your real-time platform to monitor and trade **USDT against Algerian Dinar (DZD)** across **Binance** & **Bybit**!`,
    welcomeModeInfo: `🔄 *Bot & Mini App run seamlessly together:*
• 💬 *Directly in Chat:* Tap the buttons below to see top offers with 1-click trade links, live rates, or set price alerts.
• 📱 *Via the Mini App:* Tap "Open Mini App" for the complete visual trading terminal.

👇 *Choose an option from the menu below:*`,
    quickMenuTip: '👇 Quick menu is always available at the bottom:',

    // Referral messages
    refJoinedNotify: (name, newLimit, total) =>
      `🎉 *Congratulations! A friend joined using your referral link!* 🎁\n\n` +
      `👤 *Friend:* ${name}\n` +
      `🔓 *Account upgraded!* You can now run up to *${newLimit} active alerts* simultaneously.\n` +
      `📊 Total friends invited: *${total}*.\n\n` +
      `⚡ Thank you for sharing P2P Scope!`,

    inviteHeader: (info) =>
      `🎁 *Friend Referral & Alert Unlock System:* 🚀\n\n` +
      `• Base free limit: *${info.baseAlerts} active alert*.\n` +
      `• For each referred friend: *+1 extra active alert slot free!* 🔓\n\n` +
      `📊 *Your Current Stats:*\n` +
      `• Friends Invited: *${info.referralsCount}* friend(s)\n` +
      `• Alert Capacity: *${info.maxAlerts} / ${info.maxAllowed} alerts*\n\n` +
      `🔗 *Your Personal Referral Link:*\n` +
      `\`${info.referralLink}\`\n\n` +
      `_Tap the button below to share your link and unlock more alerts instantly!_`,
    shareTelegramText: 'Check out P2P Scope: Live USDT/DZD prices, cheapest offers & instant price alerts in Algeria! 🇩🇿⚡',

    // Offers
    offersChecking: (isBuy) => `🔄 _Fetching best ${isBuy ? 'buy' : 'sell'} offers from Binance & Bybit..._`,
    offersTitle: (isBuy, crypto, fiat) => `🔥 *Best ${isBuy ? 'BUY Offers (Cheapest First)' : 'SELL Offers (Highest Rates)'} (${crypto}/${fiat})*\n_Sorted by best price — Tap trade button to open directly:_\n\n`,
    noOffers: (isBuy) => `❌ No ${isBuy ? 'buy' : 'sell'} offers currently available on the platforms.`,
    merchantLabel: 'Merchant:',
    completionLabel: 'rate',
    ordersLabel: 'orders',
    limitsLabel: 'Limits:',
    availableLabel: 'Available:',
    paymentLabel: 'Payment:',

    // Prices & Spread
    pricesLoading: '🔄 _Fetching live rates from Binance, Bybit & RedotPay..._',
    pricesTitle: (fiat) => `⚡ *Live Market Rates*\n*(USDT / ${fiat})*\n\n`,
    binanceTitle: '🟡 *Binance P2P*',
    bybitTitle: '⚫ *Bybit P2P*',
    redotpayTitle: '🔴 *RedotPay*',
    bestBuyLabel: 'Best Buy:',
    bestSellLabel: 'Best Sell:',
    spreadLabel: 'Spread:',
    updatingData: '_Updating data..._',
    arbitrageTitle: '💡 *Arbitrage Opportunity:*',
    arbitrageDesc: (bBuy, bSell, arb, arbPct) =>
      `Buy on Binance (${bBuy} DZD) ➔ Sell on Bybit (${bSell} DZD)\nEstimated Profit: *${arb > 0 ? '+' : ''}${arb} DZD per USDT (${arbPct}%)*\n`,
    spreadTitle: '📈 *Spread Analysis & Arbitrage* 📊\n\n',
    singleSpread: '🔹 *Exchange Spread:*\n',
    crossCompare: '🔹 *Cross-Exchange Comparison:*\n',
    cheapestBuyNow: (ex, diff) => `• Cheapest Buy Now: *${ex}* (${diff} DZD difference)\n`,
    highestSellNow: (ex, diff) => `• Highest Sell Now: *${ex}* (${diff} DZD difference)\n`,
    strategyTitle: '\n🎯 *Recommended Trading Strategy:*\n',
    strategyProfit: (bBuy, bySell, profit, profitPct) =>
      `✅ *Profitable Trade:* Buy on Binance at *${bBuy} DZD* and sell on Bybit at *${bySell} DZD*.\n💰 Net Spread: *+${profit} DZD* per 1 USDT (*+${profitPct}%*)\n💵 On 1000 USDT: approx. *+${(profit * 1000).toLocaleString()} DZD* profit.`,
    strategyTight: 'ℹ️ Markets are closely matched right now with minimal spread. Watch alerts for upcoming spikes!',

    // Alerts
    targetQtyLabel: 'Target Quantity:',
    anyQty: 'Any quantity',
    triggerFrequency: 'Frequency:',
    triggerOnce: 'Once only 🎯',
    triggerContinuous: 'Continuous ♾️',
    triggerTimes: (count) => `${count} times`,
    alertCompleted: '✅ Completed',
    alertGuideTitle: '🔔 *Price & Quantity Alerts* 🎯\n\n',
    alertGuideBody: (quickBuy1, quickSell1, curBuy) =>
      `You can easily set up an alert with price, quantity, and repeat frequency:\n\n` +
      `1️⃣ *1-Click Preset:* Choose from the ready buttons below 👇\n` +
      `2️⃣ *Via chat command:*\n` +
      `   • \`/alert binance BUY ${quickBuy1}\` _(any quantity, continuous)_\n` +
      `   • \`/alert binance BUY ${quickBuy1} 100\` _(quantity ≥ 100 USDT)_\n` +
      `   • \`/alert binance BUY ${quickBuy1} 100 1\` _(quantity ≥ 100 USDT, once only 🎯)_\n` +
      `   • \`/range binance BUY 242 245 200 1\` _(price range with quantity and triggers)_\n` +
      `3️⃣ *Via Mini App:* Use visual fields with interactive sliders.\n\n` +
      `🛡️ _Note: Offers ≤ 10 USDT are automatically excluded._\n` +
      `⚡ *Current estimated buy price:* ~${curBuy} DZD`,
    alertSuccess: (alert, condText) => {
      const qtyText = alert.targetQuantity ? `${alert.targetQuantity} ${alert.crypto}` : 'Any quantity';
      const trigText = alert.maxTriggers === 1 ? 'Once only 🎯' : alert.maxTriggers > 1 ? `${alert.maxTriggers} times` : 'Continuous ♾️';
      return `✅ *Price Alert Activated Successfully!* 🎯\n\n` +
        `• *Exchange:* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *Action:* \`${alert.tradeType === 'BUY' ? 'Buy USDT' : 'Sell USDT'}\`\n` +
        `• *Price Target:* ${condText} *${alert.targetPrice} ${alert.fiat}*\n` +
        `• *Target Quantity:* *${qtyText}*\n` +
        `• *Frequency:* *${trigText}*\n` +
        `• *Alert ID:* \`${alert.id}\`\n\n` +
        `⚡ You will receive an instant push notification as soon as matching offers are found.`;
    },
    rangeSuccess: (alert) => {
      const qtyText = alert.targetQuantity ? `${alert.targetQuantity} ${alert.crypto}` : 'Any quantity';
      const trigText = alert.maxTriggers === 1 ? 'Once only 🎯' : alert.maxTriggers > 1 ? `${alert.maxTriggers} times` : 'Continuous ♾️';
      return `✅ *Price Range Alert Activated!* 🎯\n\n` +
        `• *Exchange:* \`${alert.exchange.toUpperCase()}\`\n` +
        `• *Action:* \`${alert.tradeType === 'BUY' ? 'Buy USDT' : 'Sell USDT'}\`\n` +
        `• *Target Range:* *${alert.minPrice} - ${alert.maxPrice} ${alert.fiat}*\n` +
        `• *Target Quantity:* *${qtyText}*\n` +
        `• *Frequency:* *${trigText}*\n` +
        `• *Alert ID:* \`${alert.id}\``;
    },
    alertLimitExceeded: (maxLimit) => maxLimit === 1
      ? `You have reached the maximum limit (1 active alert). Share your referral link with a friend to unlock an extra alert for free! 🎁`
      : `You have reached your current limit (${maxLimit} active alerts). Invite friends to unlock more or delete an old alert! 🎁`,
    invalidPrice: '❌ Invalid price. Please enter a valid number such as `244.5`.',
    invalidRange: '❌ Invalid range. Minimum price must be less than maximum price.',
    rangeGuide: `⚠️ *How to set a price range alert:*\n\nFormat: \`/range <exchange> <BUY|SELL> <min_price> <max_price> [quantity] [triggers]\`\n\n*Example:*\n• \`/range binance BUY 242.0 245.0 100 1\``,
    alertDeleted: (id) => `🗑️ Alert \`${id}\` deleted successfully.`,
    alertNotFound: '❌ Alert not found or already deleted.',
    noActiveAlerts: (max, maxAllowed) =>
      `📭 *You do not have any active alerts right now.*\n` +
      `📊 Available alert capacity: *${max} / ${maxAllowed}*\n\n` +
      `Set your first alert now or invite friends to unlock additional slots:`,
    activeAlertsHeader: (count, max) => `📋 *Your Active Alerts (${count} / ${max}):*\n\n`,
    alertStatusActive: '🟢 Active',
    alertStatusPaused: '⚪ Paused',
    lastTriggeredLabel: 'Last triggered:',

    // Notifications
    alertNotificationTitle: '🚨 *P2P Price & Quantity Alert Triggered!* 🚨\n\n',
    alertNotificationBody: (alert, info, isBuy) => {
      let b = `• *Exchange:* \`${info.exchange.toUpperCase()}\`\n` +
        `• *Pair:* *${alert.crypto} / ${alert.fiat}*\n` +
        `• *Action:* *${isBuy ? 'Buy USDT' : 'Sell USDT'}*\n` +
        `• *Current Price:* 💰 *${info.currentPrice.toFixed(2)} ${alert.fiat}*\n`;
      if (alert.targetQuantity) {
        b += `• *Requested Quantity:* *${alert.targetQuantity} ${alert.crypto}* ✅\n`;
      }
      if (info.matchedAd?.available) {
        b += `• *Merchant Available Quantity:* *${info.matchedAd.available.toFixed(1)} ${alert.crypto}*\n`;
      }
      b += `• *Reason:* ${info.reason}\n`;
      const trigCount = info.triggerCount || 1;
      const trigMax = alert.maxTriggers;
      if (trigMax > 0) {
        b += `• *Notification:* *${trigCount} / ${trigMax}* ${info.isCompleted ? '(Alert Completed ✅)' : ''}\n\n`;
      } else {
        b += `• *Notification:* *#${trigCount}* (Continuous)\n\n`;
      }
      b += `⚡ Tap below to trade directly or view live offers!`;
      return b;
    },

    // Help
    helpTitle: `📖 *P2P Scope Bot Commands Guide:*

• Bottom keyboard buttons give you instant access in 1 click!
• \`/offers\` - Top 5 P2P offers with direct trade links
• \`/prices\` - Live market rates & spreads on Binance, Bybit & RedotPay
• \`/spread\` - Spread analysis & arbitrage opportunities
• \`/alert <exchange> <BUY|SELL> <price> [quantity] [triggers]\` - Fixed price & quantity alert
  _Example:_ \`/alert binance BUY 244.0 100 1\`
• \`/range <exchange> <BUY|SELL> <min> <max> [quantity] [triggers]\` - Price range alert
  _Example:_ \`/range bybit BUY 242 245 200 1\`
• \`/myalerts\` - View and delete your active alerts
• \`/invite\` - Friend referral link to unlock more alerts
• \`/lang\` - Switch bot language (العربية / Français / English)

💡 You can always open the Mini App for full visual charts and filters!`
  }
};

/**
 * Get translation dictionary for given language (defaults to 'ar')
 */
function t(lang = 'ar') {
  return translations[lang] || translations.ar;
}

/**
 * Main persistent Reply Keyboard shown at the bottom of Telegram chat
 */
function getMainReplyKeyboard(lang = 'ar', webappUrl = null) {
  const tr = t(lang);
  const keyboard = [
    [
      { text: tr.kbMyAlerts },
      { text: tr.kbInvite }
    ],
    [
      { text: tr.kbBuyOffers },
      { text: tr.kbSellOffers }
    ],
    [
      { text: tr.kbLiveRates },
      { text: tr.kbNewAlert }
    ],
    [
      { text: tr.kbChangeLang }
    ]
  ];

  if (webappUrl && webappUrl.startsWith('https://')) {
    keyboard.push([
      { text: tr.kbMiniApp, web_app: { url: webappUrl } }
    ]);
  }

  return {
    keyboard,
    resize_keyboard: true,
    persistent: true
  };
}

/**
 * Inline keyboard with language choices: AR, FR, EN
 */
function getLanguageInlineKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: '🇩🇿 العربية', callback_data: 'set_lang_ar' },
        { text: '🇫🇷 Français', callback_data: 'set_lang_fr' },
        { text: '🇬🇧 English', callback_data: 'set_lang_en' }
      ]
    ]
  };
}

module.exports = {
  translations,
  t,
  getMainReplyKeyboard,
  getLanguageInlineKeyboard
};
