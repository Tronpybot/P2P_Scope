/**
 * P2P Scope • Client Logic with Multilingual Support (AR default, EN, FR)
 */

// Multilingual Dictionary
const i18n = {
  ar: {
    dir: 'rtl',
    brandTitle: 'منظار P2P',
    syncStatus: 'عروض مباشرة',
    retryingStatus: 'جاري الاتصال',
    greeting: 'متداول تيليجرام',
    priceAlertBtn: 'تنبيه سعر',
    tabBuyTitle: '🟢 شراء USDT',
    tabBuySub: 'أرخص العروض أولاً',
    tabSellTitle: '🔴 بيع USDT',
    tabSellSub: 'أعلى سعر أولاً',
    exchangeLabel: 'المنصة:',
    allMarkets: 'كل الأسواق',
    binanceName: '🟡 بينانس',
    bybitName: '⚫ باي بيت',
    paymentLabel: 'الدفع:',
    allPayments: 'كل الطرق',
    baridimobName: 'بريدي موب',
    ccpName: 'بريد CCP',
    bankName: 'تحويل بنكي',
    bestOffer: 'أفضل عرض:',
    spread: 'الفارق:',
    arbitrage: 'المراجحة:',
    offersHeadingBuy: 'أرخص عروض الشراء',
    offersHeadingSell: 'أفضل عروض البيع',
    offersSubBuy: 'مرتبة من الأرخص إلى الأعلى سعراً',
    offersSubSell: 'مرتبة من الأعلى إلى الأرخص سعراً',
    loadingOffers: 'جاري جلب أحدث العروض من بينانس وباي بيت...',
    noOffers: 'لا توجد عروض مطابقة للفلاتر الحالية.',
    tryFilterReset: 'جرب اختيار "كل الأسواق" أو "كل الطرق".',
    cheapestBadge: '🥇 الأرخص',
    highestBadge: '🥇 الأعلى',
    orders: 'طلب',
    completion: 'نسبة الإكمال',
    orderLimits: 'حدود الطلب',
    available: 'المتاح',
    tradeOn: '🚀 تداول على',
    alertsHeading: 'تنبيهات الأسعار الخاصة بك',
    alertsSub: 'إشعارات فورية تصلك مباشرة على تيليجرام',
    noAlerts: '🔔 لا توجد تنبيهات نشطة حالياً.',
    noAlertsSub: 'اضغط على "تنبيه سعر" أعلاه لتصلك إشعارات فورية عند توفر أسعار تناسبك.',
    delete: 'حذف',
    modalTitle: 'إنشاء تنبيه سعر',
    targetExchange: 'المنصة المستهدفة',
    anyExchange: 'أي منصة',
    tradeAction: 'نوع العملية',
    buyAction: 'شراء (أريد شراء USDT)',
    sellAction: 'بيع (أريد بيع USDT)',
    alertCondition: 'شرط التنبيه',
    condBelow: 'ينخفض السعر تحت (≤)',
    condAbove: 'يرتفع السعر فوق (≥)',
    condRange: 'ضمن نطاق سعري',
    targetPriceLabel: 'السعر المستهدف',
    useCheapestBtn: 'استخدم الأرخص',
    minPriceLabel: 'الحد الأدنى',
    maxPriceLabel: 'الحد الأقصى',
    chatIdLabel: 'معرف تيليجرام (Chat ID)',
    chatIdHelp: 'معرف تيليجرام يعمل في الخلفية تلقائياً:',
    cancel: 'إلغاء',
    createAlertSubmit: 'إنشاء التنبيه',
    toastAlertCreated: '🎯 تم ضبط تنبيه السعر بنجاح!',
    toastAlertDeleted: '🗑️ تم حذف التنبيه',
    updatedAt: 'تم التحديث:',
    footerText: 'منظار P2P • منصات بينانس وباي بيت المباشرة • تداول بنقرة واحدة',
    myAlertsBtn: 'تنبيهاتي',
    topActiveAlertsTitle: 'تنبيهاتك النشطة',
    manageAlerts: 'إدارة 📋',
    newAlertBtn: '+ جديد',
    modalMyAlertsTitle: '📋 تنبيهاتي النشطة',
    modalMyAlertsSub: 'إشعارات فورية تصلك على تيليجرام',
    addNewAlertQuick: '➕ ضبط تنبيه جديد',
    close: 'إغلاق',
    targetQtyLabel: 'الكمية المطلوبة',
    targetQtyPlaceholder: '> 10 (مثال: 100)',
    targetQtyHint: 'أكبر من 10 USDT (تُستبعد العروض ≤ 10 تلقائياً)',
    errMinQty: '⚠️ الكمية يجب أن تكون أكبر من 10 USDT (تُستبعد العروض ≤ 10 تلقائياً)',
    maxTriggersLabel: 'تكرار الإشعار',
    optTrigRepeat: 'تكرار دائم ♾️',
    optTrigOnce: 'مرة واحدة فقط 🎯',
    optTrig3: '3 مرات كحد أقصى',
    optTrig5: '5 مرات كحد أقصى',
    anyQty: 'أي كمية',
    alertCompleted: 'مكتمل'
  },
  en: {
    dir: 'ltr',
    brandTitle: 'P2P Scope',
    syncStatus: 'LIVE OFFERS',
    retryingStatus: 'RECONNECTING',
    greeting: 'Telegram Trader',
    priceAlertBtn: 'Price Alert',
    tabBuyTitle: '🟢 BUY USDT',
    tabBuySub: 'Cheapest Offers First',
    tabSellTitle: '🔴 SELL USDT',
    tabSellSub: 'Highest Rate First',
    exchangeLabel: 'Exchange:',
    allMarkets: 'All Markets',
    binanceName: '🟡 Binance',
    bybitName: '⚫ Bybit',
    paymentLabel: 'Payment:',
    allPayments: 'All Methods',
    baridimobName: 'BaridiMob',
    ccpName: 'Poste CCP',
    bankName: 'Bank Transfer',
    bestOffer: 'Best Offer:',
    spread: 'Spread:',
    arbitrage: 'Arbitrage:',
    offersHeadingBuy: 'Cheapest BUY Offers',
    offersHeadingSell: 'Best SELL Offers',
    offersSubBuy: 'Sorted by lowest price first',
    offersSubSell: 'Sorted by highest rate first',
    loadingOffers: 'Fetching live offers from Binance & Bybit...',
    noOffers: 'No active offers found matching current filters.',
    tryFilterReset: 'Try selecting "All Markets" or "All Methods".',
    cheapestBadge: '🥇 CHEAPEST',
    highestBadge: '🥇 HIGHEST',
    orders: 'orders',
    completion: 'completion',
    orderLimits: 'Order Limits',
    available: 'Available',
    tradeOn: '🚀 Trade on',
    alertsHeading: 'Your Price Alerts',
    alertsSub: 'Automated Telegram push notifications',
    noAlerts: '🔔 No active alerts yet.',
    noAlertsSub: 'Tap "Price Alert" above to get notified when cheap offers enter your target price range.',
    delete: 'Delete',
    modalTitle: 'Create Price Alert',
    targetExchange: 'Target Exchange',
    anyExchange: 'Any Exchange',
    tradeAction: 'Trade Action',
    buyAction: 'BUY (I want to buy USDT)',
    sellAction: 'SELL (I want to sell USDT)',
    alertCondition: 'Alert Trigger Condition',
    condBelow: 'Price Drops Below (≤)',
    condAbove: 'Price Rises Above (≥)',
    condRange: 'Within Price Range',
    targetPriceLabel: 'Target Price',
    useCheapestBtn: 'Use Cheapest',
    minPriceLabel: 'Min Price',
    maxPriceLabel: 'Max Price',
    chatIdLabel: 'Telegram Chat ID',
    chatIdHelp: 'Telegram ID auto-synced in background:',
    cancel: 'Cancel',
    createAlertSubmit: 'Create Alert',
    toastAlertCreated: '🎯 Price alert set successfully!',
    toastAlertDeleted: '🗑️ Alert removed',
    updatedAt: 'Updated:',
    footerText: 'P2P Scope • Live Binance & Bybit Aggregator • 1-Click Direct Trade',
    myAlertsBtn: 'My Alerts',
    topActiveAlertsTitle: 'Your Active Alerts',
    manageAlerts: 'Manage 📋',
    newAlertBtn: '+ New',
    modalMyAlertsTitle: '📋 My Active Alerts',
    modalMyAlertsSub: 'Real-time Telegram notifications',
    addNewAlertQuick: '➕ Set New Alert',
    close: 'Close',
    targetQtyLabel: 'Target Quantity',
    targetQtyPlaceholder: '> 10 (e.g. 100)',
    targetQtyHint: '> 10 USDT (offers ≤ 10 excluded automatically)',
    errMinQty: '⚠️ Target quantity must be greater than 10 USDT (offers ≤ 10 USDT are excluded)',
    maxTriggersLabel: 'Trigger Frequency',
    optTrigRepeat: 'Continuous ♾️',
    optTrigOnce: 'Once only 🎯',
    optTrig3: 'Max 3 times',
    optTrig5: 'Max 5 times',
    anyQty: 'Any qty',
    alertCompleted: 'Completed'
  },
  fr: {
    dir: 'ltr',
    brandTitle: 'P2P Scope',
    syncStatus: 'OFFRES EN DIRECT',
    retryingStatus: 'CONNEXION',
    greeting: 'Trader Telegram',
    priceAlertBtn: 'Alerte Prix',
    tabBuyTitle: '🟢 ACHETER USDT',
    tabBuySub: 'Moins chers en premier',
    tabSellTitle: '🔴 VENDRE USDT',
    tabSellSub: 'Meilleur taux en premier',
    exchangeLabel: 'Marché:',
    allMarkets: 'Tous les marchés',
    binanceName: '🟡 Binance',
    bybitName: '⚫ Bybit',
    paymentLabel: 'Paiement:',
    allPayments: 'Tous les paiements',
    baridimobName: 'BaridiMob',
    ccpName: 'Poste CCP',
    bankName: 'Virement bancaire',
    bestOffer: 'Meilleure offre:',
    spread: 'Écart (Spread):',
    arbitrage: 'Arbitrage:',
    offersHeadingBuy: 'Offres d\'achat les moins chères',
    offersHeadingSell: 'Meilleures offres de vente',
    offersSubBuy: 'Classées du prix le plus bas au plus haut',
    offersSubSell: 'Classées du prix le plus haut au plus bas',
    loadingOffers: 'Chargement des offres Binance & Bybit...',
    noOffers: 'Aucune offre trouvée avec ces filtres.',
    tryFilterReset: 'Essayez de sélectionner "Tous les marchés" ou "Tous les paiements".',
    cheapestBadge: '🥇 LE MOINS CHER',
    highestBadge: '🥇 LE PLUS HAUT',
    orders: 'ordres',
    completion: 'taux de réussite',
    orderLimits: 'Limites d\'ordre',
    available: 'Disponible',
    tradeOn: '🚀 Trader sur',
    alertsHeading: 'Vos alertes de prix',
    alertsSub: 'Notifications push automatiques sur Telegram',
    noAlerts: '🔔 Aucune alerte active.',
    noAlertsSub: 'Appuyez sur "Alerte Prix" ci-dessus pour recevoir des notifications Telegram.',
    delete: 'Supprimer',
    modalTitle: 'Créer une alerte de prix',
    targetExchange: 'Marché cible',
    anyExchange: 'Tous les marchés',
    tradeAction: 'Type d\'opération',
    buyAction: 'Achat (Je veux acheter des USDT)',
    sellAction: 'Vente (Je veux vendre des USDT)',
    alertCondition: 'Condition de déclenchement',
    condBelow: 'Le prix descend sous (≤)',
    condAbove: 'Le prix monte au-dessus (≥)',
    condRange: 'Dans une fourchette de prix',
    targetPriceLabel: 'Prix cible',
    useCheapestBtn: 'Utiliser le meilleur',
    minPriceLabel: 'Prix minimum',
    maxPriceLabel: 'Prix maximum',
    chatIdLabel: 'ID de discussion Telegram (Chat ID)',
    chatIdHelp: 'ID Telegram synchronisé en arrière-plan :',
    cancel: 'Annuler',
    createAlertSubmit: 'Créer l\'alerte',
    toastAlertCreated: '🎯 Alerte configurée avec succès !',
    toastAlertDeleted: '🗑️ Alerte supprimée',
    updatedAt: 'Mis à jour:',
    footerText: 'P2P Scope • Agrégateur Binance & Bybit en direct • Trade en 1 clic',
    myAlertsBtn: 'Mes Alertes',
    topActiveAlertsTitle: 'Vos alertes actives',
    manageAlerts: 'Gérer 📋',
    newAlertBtn: '+ Nouveau',
    modalMyAlertsTitle: '📋 Mes Alertes Actives',
    modalMyAlertsSub: 'Notifications Telegram en direct',
    addNewAlertQuick: '➕ Nouvelle alerte',
    close: 'Fermer',
    targetQtyLabel: 'Quantité souhaitée',
    targetQtyPlaceholder: '> 10 (ex. 100)',
    targetQtyHint: '> 10 USDT (offres ≤ 10 exclues automatiquement)',
    errMinQty: '⚠️ La quantité doit être supérieure à 10 USDT (les offres ≤ 10 USDT sont exclues)',
    maxTriggersLabel: 'Fréquence d\'alerte',
    optTrigRepeat: 'En continu ♾️',
    optTrigOnce: 'Une seule fois 🎯',
    optTrig3: '3 fois max',
    optTrig5: '5 fois max',
    anyQty: 'Toute quantité',
    alertCompleted: 'Terminé'
  }
};

// Application State
const state = {
  lang: localStorage.getItem('p2p_scope_lang') || 'ar', // ARABIC BY DEFAULT!
  fiat: 'DZD',
  crypto: 'USDT',
  tradeType: 'BUY',
  exchange: 'all',
  payment: 'all',
  chatId: null,
  userName: 'Trader',
  offersData: null,
  alerts: [],
  maxAlerts: 1,
  referralInfo: null,
  pollTimer: null
};

// DOM Elements
const elements = {
  langSelect: document.getElementById('language-select'),
  currencySelect: document.getElementById('currency-select'),
  refreshBtn: document.getElementById('refresh-btn'),
  refreshIcon: document.getElementById('refresh-icon'),
  brandTitle: document.getElementById('brand-title'),
  syncStatus: document.getElementById('sync-status'),
  userName: document.getElementById('user-name'),
  chatIdTag: document.getElementById('chat-id-tag'),
  openAlertModalBtn: document.getElementById('open-alert-modal-btn'),
  lblPriceAlertBtn: document.getElementById('lbl-price-alert-btn'),

  // Tabs
  tabBuy: document.getElementById('tab-buy'),
  lblTabBuy: document.getElementById('lbl-tab-buy'),
  lblTabBuySub: document.getElementById('lbl-tab-buy-sub'),
  tabSell: document.getElementById('tab-sell'),
  lblTabSell: document.getElementById('lbl-tab-sell'),
  lblTabSellSub: document.getElementById('lbl-tab-sell-sub'),

  // Filter Labels
  lblExchangeFilter: document.getElementById('lbl-exchange-filter'),
  exchangePills: document.getElementById('exchange-pills'),
  pillAllEx: document.getElementById('pill-all-ex'),
  lblPaymentFilter: document.getElementById('lbl-payment-filter'),
  paymentPills: document.getElementById('payment-pills'),
  pillAllPm: document.getElementById('pill-all-pm'),
  pillBank: document.getElementById('pill-bank'),

  // Quick Stats
  lblBestOffer: document.getElementById('lbl-best-offer'),
  bestOfferVal: document.getElementById('best-offer-val'),
  lblSpread: document.getElementById('lbl-spread'),
  spreadVal: document.getElementById('spread-val'),
  arbPill: document.getElementById('arb-pill'),
  lblArbitrage: document.getElementById('lbl-arbitrage'),
  arbVal: document.getElementById('arb-val'),

  // Offers Feed
  offersHeading: document.getElementById('offers-heading'),
  offersSub: document.getElementById('offers-sub'),
  offersCountBadge: document.getElementById('offers-count-badge'),
  offersFeed: document.getElementById('offers-feed'),
  lblLoadingOffers: document.getElementById('lbl-loading-offers'),

  // Alerts
  lblAlertsHeading: document.getElementById('lbl-alerts-heading'),
  lblAlertsSub: document.getElementById('lbl-alerts-sub'),
  alertsList: document.getElementById('alerts-list'),
  alertsCountBadge: document.getElementById('alerts-count-badge'),
  lblNoAlerts: document.getElementById('lbl-no-alerts'),
  lblNoAlertsSub: document.getElementById('lbl-no-alerts-sub'),

  // Top My Alerts Button & Ribbon
  openInviteModalBtn: document.getElementById('open-invite-modal-btn'),
  openMyAlertsBtn: document.getElementById('open-my-alerts-btn'),
  lblMyAlertsTop: document.getElementById('lbl-my-alerts-top'),
  topAlertsCount: document.getElementById('top-alerts-count'),
  topActiveAlertsBar: document.getElementById('top-active-alerts-bar'),
  lblTopActiveTitle: document.getElementById('lbl-top-active-title'),
  ribbonAlertsCount: document.getElementById('ribbon-alerts-count'),
  btnManageAlerts: document.getElementById('btn-manage-alerts'),
  topAlertsChips: document.getElementById('top-alerts-chips'),
  btnCreateAlertInline: document.getElementById('btn-create-alert-inline'),

  // Dedicated My Alerts Modal
  myAlertsModal: document.getElementById('my-alerts-modal'),
  lblMyAlertsModalTitle: document.getElementById('lbl-my-alerts-modal-title'),
  lblMyAlertsModalSub: document.getElementById('lbl-my-alerts-modal-sub'),
  closeMyAlertsModalBtn: document.getElementById('close-my-alerts-modal-btn'),
  modalAlertsList: document.getElementById('modal-alerts-list'),
  closeMyAlertsBtnFooter: document.getElementById('close-my-alerts-btn-footer'),
  btnModalAddAlertQuick: document.getElementById('btn-modal-add-alert-quick'),

  // Modal
  alertModal: document.getElementById('alert-modal'),
  lblModalTitle: document.getElementById('lbl-modal-title'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  cancelModalBtn: document.getElementById('cancel-modal-btn'),
  createAlertForm: document.getElementById('create-alert-form'),
  lblTargetExchange: document.getElementById('lbl-target-exchange'),
  lblAnyExchange: document.getElementById('lbl-any-exchange'),
  lblModalTradeAction: document.getElementById('lbl-modal-trade-action'),
  lblModalBuy: document.getElementById('lbl-modal-buy'),
  lblModalSell: document.getElementById('lbl-modal-sell'),
  lblModalCondTitle: document.getElementById('lbl-modal-cond-title'),
  lblCondBelow: document.getElementById('lbl-cond-below'),
  lblCondAbove: document.getElementById('lbl-cond-above'),
  lblCondRange: document.getElementById('lbl-cond-range'),
  groupTargetPrice: document.getElementById('group-target-price'),
  lblTargetPriceTxt: document.getElementById('lbl-target-price-txt'),
  inputTargetPrice: document.getElementById('input-target-price'),
  btnUseCurrent: document.getElementById('btn-use-current'),
  groupRangePrices: document.getElementById('group-range-prices'),
  lblMinPriceTxt: document.getElementById('lbl-min-price-txt'),
  inputMinPrice: document.getElementById('input-min-price'),
  lblMaxPriceTxt: document.getElementById('lbl-max-price-txt'),
  inputMaxPrice: document.getElementById('input-max-price'),
  inputChatId: document.getElementById('input-chat-id'),
  lblChatIdTxt: document.getElementById('lbl-chat-id-txt'),
  lblChatIdHelp: document.getElementById('lbl-chat-id-help'),
  lblTargetQtyTxt: document.getElementById('lbl-target-qty-txt'),
  inputTargetQty: document.getElementById('input-target-qty'),
  hintTargetQty: document.getElementById('hint-target-qty'),
  lblMaxTriggersTxt: document.getElementById('lbl-max-triggers-txt'),
  selectMaxTriggers: document.getElementById('select-max-triggers'),
  optTrigRepeat: document.getElementById('opt-trig-repeat'),
  optTrigOnce: document.getElementById('opt-trig-once'),
  optTrig3: document.getElementById('opt-trig-3'),
  optTrig5: document.getElementById('opt-trig-5'),
  saveAlertBtn: document.getElementById('save-alert-btn'),
  modalFiatLabels: document.querySelectorAll('.modal-fiat-label'),

  // Invite / Referral Modal
  inviteModal: document.getElementById('invite-modal'),
  closeInviteModalBtn: document.getElementById('close-invite-modal-btn'),
  closeInviteBtnFooter: document.getElementById('close-invite-btn-footer'),
  statReferralsCount: document.getElementById('stat-referrals-count'),
  statAllowedAlerts: document.getElementById('stat-allowed-alerts'),
  referralLinkInput: document.getElementById('referral-link-input'),
  btnCopyRefLink: document.getElementById('btn-copy-ref-link'),
  btnShareTelegram: document.getElementById('btn-share-telegram'),

  // Toast & Footer
  toast: document.getElementById('toast'),
  lblFooterText: document.getElementById('lbl-footer-text'),
  lastUpdatedText: document.getElementById('last-updated-text')
};

// Initialize
function initApp() {
  initTelegramWebApp();
  applyLanguage(state.lang);
  setupEventListeners();
  loadData();
  startPolling();
}

/**
 * Apply Language (Arabic RTL, English, French)
 */
function applyLanguage(lang) {
  state.lang = lang;
  localStorage.setItem('p2p_scope_lang', lang);
  const t = i18n[lang] || i18n.ar;

  // Set HTML direction and lang
  document.documentElement.dir = t.dir;
  document.documentElement.lang = lang;
  elements.langSelect.value = lang;

  // Header & Brand
  elements.brandTitle.textContent = t.brandTitle;
  elements.syncStatus.textContent = t.syncStatus;
  elements.lblPriceAlertBtn.textContent = t.priceAlertBtn;

  // Tabs
  elements.lblTabBuy.textContent = t.tabBuyTitle;
  elements.lblTabBuySub.textContent = t.tabBuySub;
  elements.lblTabSell.textContent = t.tabSellTitle;
  elements.lblTabSellSub.textContent = t.tabSellSub;

  // Filters
  elements.lblExchangeFilter.textContent = t.exchangeLabel;
  elements.pillAllEx.textContent = t.allMarkets;
  elements.lblPaymentFilter.textContent = t.paymentLabel;
  elements.pillAllPm.textContent = t.allPayments;
  if (elements.pillBank) elements.pillBank.textContent = t.bankName;

  // Quick Stats
  elements.lblBestOffer.textContent = t.bestOffer;
  elements.lblSpread.textContent = t.spread;
  elements.lblArbitrage.textContent = t.arbitrage;

  // Headings
  if (state.tradeType === 'BUY') {
    elements.offersHeading.textContent = t.offersHeadingBuy;
    elements.offersSub.textContent = t.offersSubBuy;
  } else {
    elements.offersHeading.textContent = t.offersHeadingSell;
    elements.offersSub.textContent = t.offersSubSell;
  }

  // Alerts & Top Bar
  elements.lblAlertsHeading.textContent = t.alertsHeading;
  elements.lblAlertsSub.textContent = t.alertsSub;
  if (elements.lblMyAlertsTop) elements.lblMyAlertsTop.textContent = t.myAlertsBtn;
  if (elements.lblTopActiveTitle) elements.lblTopActiveTitle.textContent = t.topActiveAlertsTitle;
  if (elements.btnManageAlerts) elements.btnManageAlerts.textContent = t.manageAlerts;
  if (elements.btnCreateAlertInline) elements.btnCreateAlertInline.textContent = t.newAlertBtn;
  if (elements.lblMyAlertsModalTitle) elements.lblMyAlertsModalTitle.textContent = t.modalMyAlertsTitle;
  if (elements.lblMyAlertsModalSub) elements.lblMyAlertsModalSub.textContent = t.modalMyAlertsSub;
  if (elements.btnModalAddAlertQuick) elements.btnModalAddAlertQuick.textContent = t.addNewAlertQuick;
  if (elements.closeMyAlertsBtnFooter) elements.closeMyAlertsBtnFooter.textContent = t.close;

  // Modal
  elements.lblModalTitle.textContent = t.modalTitle;
  elements.lblTargetExchange.textContent = t.targetExchange;
  elements.lblAnyExchange.textContent = t.anyExchange;
  elements.lblModalTradeAction.textContent = t.tradeAction;
  elements.lblModalBuy.textContent = t.buyAction;
  elements.lblModalSell.textContent = t.sellAction;
  elements.lblModalCondTitle.textContent = t.alertCondition;
  elements.lblCondBelow.textContent = t.condBelow;
  elements.lblCondAbove.textContent = t.condAbove;
  elements.lblCondRange.textContent = t.condRange;
  elements.lblTargetPriceTxt.textContent = t.targetPriceLabel;
  elements.btnUseCurrent.textContent = t.useCheapestBtn;
  elements.lblMinPriceTxt.textContent = t.minPriceLabel;
  elements.lblMaxPriceTxt.textContent = t.maxPriceLabel;
  if (elements.lblChatIdHelp) elements.lblChatIdHelp.textContent = t.chatIdHelp;
  if (elements.lblTargetQtyTxt) elements.lblTargetQtyTxt.textContent = t.targetQtyLabel;
  if (elements.inputTargetQty) elements.inputTargetQty.placeholder = t.targetQtyPlaceholder;
  if (elements.hintTargetQty) elements.hintTargetQty.textContent = t.targetQtyHint;
  if (elements.lblMaxTriggersTxt) elements.lblMaxTriggersTxt.textContent = t.maxTriggersLabel;
  if (elements.optTrigRepeat) elements.optTrigRepeat.textContent = t.optTrigRepeat;
  if (elements.optTrigOnce) elements.optTrigOnce.textContent = t.optTrigOnce;
  if (elements.optTrig3) elements.optTrig3.textContent = t.optTrig3;
  if (elements.optTrig5) elements.optTrig5.textContent = t.optTrig5;
  elements.cancelModalBtn.textContent = t.cancel;
  elements.saveAlertBtn.textContent = t.createAlertSubmit;

  // Footer
  elements.lblFooterText.textContent = t.footerText;

  // Re-render offers and alerts with new language strings
  if (state.offersData) {
    renderOffers(state.offersData);
  }
  if (state.alerts) {
    renderAlerts(state.alerts);
  }
}

/**
 * Initialize Telegram WebApp SDK
 */
function initTelegramWebApp() {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();

    const user = tg.initDataUnsafe?.user;
    if (user && user.id) {
      state.chatId = String(user.id);
      state.userName = user.username ? user.username.replace('@', '') : (user.first_name || 'Mr_Marlin');
      updateUserDisplay();

      // Sync language from backend if available
      fetch(`/api/user/language?chatId=${state.chatId}`)
        .then(r => r.json())
        .then(d => {
          if (d.success && d.data && d.data.lang && d.data.lang !== state.lang) {
            applyLanguage(d.data.lang);
          }
        }).catch(() => {});
    } else {
      setupFallbackUser();
    }
  } else {
    setupFallbackUser();
  }
}

function setupFallbackUser() {
  const savedId = localStorage.getItem('p2p_scope_chat_id');
  state.chatId = savedId || '748326925';
  state.userName = localStorage.getItem('p2p_scope_user_name') || 'Mr_Marlin';
  updateUserDisplay();
}

function updateUserDisplay() {
  if (elements.userName) elements.userName.textContent = state.userName;
  if (elements.chatIdTag) elements.chatIdTag.textContent = `ID: ${state.chatId}`;
  if (elements.inputChatId) elements.inputChatId.value = state.chatId;
  const modalSyncId = document.getElementById('modal-sync-id-val');
  if (modalSyncId) modalSyncId.textContent = `ID: ${state.chatId}`;
}

/**
 * Event Listeners
 */
function setupEventListeners() {
  // Language Switcher
  elements.langSelect.addEventListener('change', (e) => {
    triggerHaptic();
    const newLang = e.target.value;
    applyLanguage(newLang);
    if (state.chatId) {
      fetch('/api/user/language', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatId: state.chatId, lang: newLang })
      }).catch(() => {});
    }
  });

  // Currency Dropdown
  elements.currencySelect.addEventListener('change', (e) => {
    triggerHaptic();
    state.fiat = e.target.value;
    elements.modalFiatLabels.forEach(el => el.textContent = state.fiat);
    loadData(true);
  });

  // Refresh Button
  elements.refreshBtn.addEventListener('click', () => {
    triggerHaptic();
    loadData(true);
  });

  // BUY Tab
  elements.tabBuy.addEventListener('click', () => {
    if (state.tradeType === 'BUY') return;
    triggerHaptic('medium');
    state.tradeType = 'BUY';
    elements.tabBuy.className = 'side-tab-btn active-buy';
    elements.tabSell.className = 'side-tab-btn';
    const t = i18n[state.lang] || i18n.ar;
    elements.offersHeading.textContent = t.offersHeadingBuy;
    elements.offersSub.textContent = t.offersSubBuy;
    loadOffers();
  });

  // SELL Tab
  elements.tabSell.addEventListener('click', () => {
    if (state.tradeType === 'SELL') return;
    triggerHaptic('medium');
    state.tradeType = 'SELL';
    elements.tabSell.className = 'side-tab-btn active-sell';
    elements.tabBuy.className = 'side-tab-btn';
    const t = i18n[state.lang] || i18n.ar;
    elements.offersHeading.textContent = t.offersHeadingSell;
    elements.offersSub.textContent = t.offersSubSell;
    loadOffers();
  });

  // Exchange Filter Pills
  elements.exchangePills.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      triggerHaptic();
      elements.exchangePills.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.exchange = pill.dataset.exchange;
      loadOffers();
    });
  });

  // Payment Filter Pills
  elements.paymentPills.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      triggerHaptic();
      elements.paymentPills.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.payment = pill.dataset.payment;
      loadOffers();
    });
  });

  // Modal Open/Close
  elements.openAlertModalBtn.addEventListener('click', () => {
    triggerHaptic();
    openModal();
  });
  elements.closeModalBtn.addEventListener('click', closeModal);
  elements.cancelModalBtn.addEventListener('click', closeModal);
  elements.alertModal.addEventListener('click', (e) => {
    if (e.target === elements.alertModal) closeModal();
  });

  // Modal Condition toggle
  const conditionRadios = elements.createAlertForm.querySelectorAll('input[name="modal-condition"]');
  conditionRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      triggerHaptic();
      const val = radio.value;
      if (val === 'RANGE') {
        elements.groupTargetPrice.style.display = 'none';
        elements.groupRangePrices.style.display = 'grid';
        elements.inputTargetPrice.removeAttribute('required');
        elements.inputMinPrice.setAttribute('required', 'true');
        elements.inputMaxPrice.setAttribute('required', 'true');
      } else {
        elements.groupTargetPrice.style.display = 'flex';
        elements.groupRangePrices.style.display = 'none';
        elements.inputTargetPrice.setAttribute('required', 'true');
        elements.inputMinPrice.removeAttribute('required');
        elements.inputMaxPrice.removeAttribute('required');
      }
    });
  });

  // Use Cheapest Price button
  elements.btnUseCurrent.addEventListener('click', () => {
    triggerHaptic('medium');
    const cheapest = state.offersData?.cheapestPrice || 244.5;
    elements.inputTargetPrice.value = cheapest.toFixed(2);
    elements.inputMinPrice.value = (cheapest * 0.98).toFixed(2);
    elements.inputMaxPrice.value = (cheapest * 1.02).toFixed(2);
  });

  // Mobile Thumb-Friendly Quick Delta Price Chips
  document.querySelectorAll('.price-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      triggerHaptic('light');
      const delta = parseFloat(e.currentTarget.dataset.delta);
      const base = parseFloat(elements.inputTargetPrice.value) || state.offersData?.cheapestPrice || 244.5;
      const calculated = Math.max(1, base + delta);
      elements.inputTargetPrice.value = calculated.toFixed(2);
    });
  });

  // Submit Alert
  elements.createAlertForm.addEventListener('submit', handleCreateAlert);

  // My Alerts Modal Listeners (Fast top access)
  if (elements.openMyAlertsBtn) {
    elements.openMyAlertsBtn.addEventListener('click', openMyAlertsModal);
  }
  if (elements.btnManageAlerts) {
    elements.btnManageAlerts.addEventListener('click', openMyAlertsModal);
  }
  if (elements.closeMyAlertsModalBtn) {
    elements.closeMyAlertsModalBtn.addEventListener('click', closeMyAlertsModal);
  }
  if (elements.closeMyAlertsBtnFooter) {
    elements.closeMyAlertsBtnFooter.addEventListener('click', closeMyAlertsModal);
  }
  if (elements.myAlertsModal) {
    elements.myAlertsModal.addEventListener('click', (e) => {
      if (e.target === elements.myAlertsModal) closeMyAlertsModal();
    });
  }
  if (elements.btnModalAddAlertQuick) {
    elements.btnModalAddAlertQuick.addEventListener('click', () => {
      closeMyAlertsModal();
      openModal();
    });
  }
  if (elements.btnCreateAlertInline) {
    elements.btnCreateAlertInline.addEventListener('click', () => {
      triggerHaptic();
      openModal();
    });
  }

  // Invite Modal Listeners
  if (elements.openInviteModalBtn) {
    elements.openInviteModalBtn.addEventListener('click', openInviteModal);
  }
  if (elements.closeInviteModalBtn) {
    elements.closeInviteModalBtn.addEventListener('click', closeInviteModal);
  }
  if (elements.closeInviteBtnFooter) {
    elements.closeInviteBtnFooter.addEventListener('click', closeInviteModal);
  }
  if (elements.inviteModal) {
    elements.inviteModal.addEventListener('click', (e) => {
      if (e.target === elements.inviteModal) closeInviteModal();
    });
  }
  if (elements.btnCopyRefLink) {
    elements.btnCopyRefLink.addEventListener('click', handleCopyRefLink);
  }
  if (elements.btnShareTelegram) {
    elements.btnShareTelegram.addEventListener('click', handleShareTelegram);
  }
}

function triggerHaptic(type = 'light') {
  if (window.Telegram?.WebApp?.HapticFeedback) {
    window.Telegram.WebApp.HapticFeedback.impactOccurred(type);
  }
}

function openModal() {
  elements.modalFiatLabels.forEach(el => el.textContent = state.fiat);
  const cryptoLabels = document.querySelectorAll('.modal-crypto-label');
  cryptoLabels.forEach(el => el.textContent = state.crypto || 'USDT');
  elements.alertModal.classList.add('show');
}

function closeModal() {
  elements.alertModal.classList.remove('show');
}

function openMyAlertsModal() {
  triggerHaptic('light');
  if (elements.myAlertsModal) elements.myAlertsModal.classList.add('show');
}

function closeMyAlertsModal() {
  if (elements.myAlertsModal) elements.myAlertsModal.classList.remove('show');
}

function openInviteModal() {
  triggerHaptic('light');
  loadReferralInfo();
  if (elements.inviteModal) elements.inviteModal.classList.add('show');
}

function closeInviteModal() {
  if (elements.inviteModal) elements.inviteModal.classList.remove('show');
}

function handleCopyRefLink() {
  triggerHaptic('medium');
  if (elements.referralLinkInput) {
    elements.referralLinkInput.select();
    navigator.clipboard.writeText(elements.referralLinkInput.value).then(() => {
      showToast(state.lang === 'ar' ? '📋 تم نسخ رابط الدعوة بنجاح!' : '📋 Referral link copied!');
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
      }
    }).catch(() => {
      showToast(elements.referralLinkInput.value);
    });
  }
}

function handleShareTelegram() {
  triggerHaptic('heavy');
  const link = elements.referralLinkInput ? elements.referralLinkInput.value : '';
  const text = encodeURIComponent(state.lang === 'ar' 
    ? 'تطبيق وبوت P2P Scope لمراقبة أسعار USDT في الجزائر مع تنبيهات فورية مجاناً! 🇩🇿⚡'
    : 'P2P Scope - Live Binance & Bybit Algerian Dinar P2P rates & instant price alerts! 🚀');
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${text}`;

  if (window.Telegram?.WebApp?.openTelegramLink) {
    window.Telegram.WebApp.openTelegramLink(shareUrl);
  } else {
    window.open(shareUrl, '_blank');
  }
}

function showToast(msg) {
  elements.toast.textContent = msg;
  elements.toast.classList.add('show');
  setTimeout(() => elements.toast.classList.remove('show'), 3000);
}

/**
 * Load all data
 */
async function loadData(manual = false) {
  if (manual) {
    elements.refreshIcon.classList.add('spinning');
  }

  const t = i18n[state.lang] || i18n.ar;

  try {
    await Promise.all([
      loadOffers(),
      loadMarketStats(),
      loadAlerts(),
      loadReferralInfo()
    ]);

    elements.lastUpdatedText.textContent = `${t.updatedAt} ${new Date().toLocaleTimeString()}`;
    elements.syncStatus.textContent = t.syncStatus;
  } catch (err) {
    console.error('[loadData error]', err);
    elements.syncStatus.textContent = t.retryingStatus;
  } finally {
    if (manual) {
      setTimeout(() => elements.refreshIcon.classList.remove('spinning'), 500);
    }
  }
}

/**
 * Fetch and render live offers
 */
async function loadOffers() {
  const url = `/api/offers?fiat=${state.fiat}&crypto=${state.crypto}&tradeType=${state.tradeType}&exchange=${state.exchange}&payment=${state.payment}`;
  
  // Show instant skeleton cards if first load or changing side
  if (!state.offersData) {
    elements.offersFeed.innerHTML = `
      <div class="skeleton-card">
        <div class="skeleton-top">
          <div class="skeleton-pill shimmer"></div>
          <div class="skeleton-price shimmer"></div>
        </div>
        <div class="skeleton-line shimmer" style="width: 70%; height: 16px;"></div>
        <div class="skeleton-line shimmer" style="width: 90%; height: 28px;"></div>
        <div class="skeleton-btn shimmer"></div>
      </div>
      <div class="skeleton-card">
        <div class="skeleton-top">
          <div class="skeleton-pill shimmer"></div>
          <div class="skeleton-price shimmer"></div>
        </div>
        <div class="skeleton-line shimmer" style="width: 65%; height: 16px;"></div>
        <div class="skeleton-line shimmer" style="width: 85%; height: 28px;"></div>
        <div class="skeleton-btn shimmer"></div>
      </div>
    `;
  }

  try {
    const res = await fetch(url);
    const json = await res.json();

    if (json.success) {
      state.offersData = json.data;
      renderOffers(json.data);
    }
  } catch (err) {
    const t = i18n[state.lang] || i18n.ar;
    elements.offersFeed.innerHTML = `<div class="empty-offers">❌ ${t.noOffers}</div>`;
  }
}

/**
 * Render the Offers List
 */
function renderOffers(data) {
  const t = i18n[state.lang] || i18n.ar;
  const offers = data.offers || [];
  const fiat = data.fiat;
  const isBuy = data.tradeType === 'BUY';

  elements.offersCountBadge.textContent = `${offers.length} ${offers.length === 1 ? (state.lang === 'ar' ? 'عرض' : 'Offer') : (state.lang === 'ar' ? 'عروض' : 'Offers')}`;

  // Quick stats
  if (data.cheapestPrice) {
    elements.bestOfferVal.textContent = `${data.cheapestPrice.toFixed(2)} ${fiat}`;
  } else {
    elements.bestOfferVal.textContent = '--.-- ' + fiat;
  }

  if (offers.length === 0) {
    elements.offersFeed.innerHTML = `
      <div class="empty-offers">
        <p>${t.noOffers}</p>
        <span style="font-size: 0.75rem; margin-top: 6px; display: block;">${t.tryFilterReset}</span>
      </div>
    `;
    return;
  }

  elements.offersFeed.innerHTML = offers.map(ad => {
    const isFirst = ad.rank === 1;
    const rankText = isFirst ? (isBuy ? t.cheapestBadge : t.highestBadge) : `#${ad.rank}`;
    const rankClass = isFirst ? 'rank-badge cheapest-badge' : 'rank-badge';
    const cardClass = isFirst ? 'offer-card is-cheapest' : 'offer-card';

    // Payment badges
    const paymentBadges = (ad.paymentMethods || []).map(pm => {
      const pmLower = pm.name.toLowerCase();
      let pmClass = 'pm-badge';
      let displayName = pm.name;

      if (pmLower.includes('baridi')) {
        pmClass += ' pm-baridimob';
        if (state.lang === 'ar') displayName = 'بريدي موب';
      } else if (pmLower.includes('ccp')) {
        pmClass += ' pm-ccp';
        if (state.lang === 'ar') displayName = 'بريد CCP';
      } else if (pmLower.includes('bank')) {
        if (state.lang === 'ar') displayName = 'تحويل بنكي';
        if (state.lang === 'fr') displayName = 'Virement';
      }

      return `<span class="${pmClass}">${escapeHtml(displayName)}</span>`;
    }).join(' ');

    const exClass = ad.exchange === 'binance' ? 'exchange-binance' : 'exchange-bybit';
    const exIcon = ad.exchange === 'binance' ? '🟡' : '⚫';
    const exName = ad.exchange === 'binance' ? (state.lang === 'ar' ? 'بينانس' : 'BINANCE') : (state.lang === 'ar' ? 'باي بيت' : 'BYBIT');
    const tradeBtnClass = ad.exchange === 'binance' ? 'trade-action-btn trade-btn-binance' : 'trade-action-btn trade-btn-bybit';

    return `
      <div class="${cardClass} ${isBuy ? 'is-buy' : 'is-sell'}">
        
        <!-- Top Row: Rank, Exchange & Price -->
        <div class="offer-top-row">
          <div class="rank-and-exchange">
            <span class="${rankClass}">${rankText}</span>
            <span class="exchange-tag ${exClass}">${exIcon} ${exName}</span>
          </div>
          <div class="offer-price-col">
            <div class="offer-price">${ad.price.toFixed(2)}</div>
            <div class="offer-currency">${fiat} / ${data.crypto}</div>
          </div>
        </div>

        <!-- Middle: Merchant Info with Visual Trust Metric -->
        <div class="merchant-row">
          <div class="merchant-id">
            <span class="merchant-shield">🛡️</span>
            <span class="merchant-name">${escapeHtml(ad.merchant.name)}</span>
          </div>
          <div class="merchant-stats">
            <strong>${ad.merchant.orders}</strong> ${t.orders} • 
            <span class="merchant-progress-bar-wrap" title="${ad.merchant.finishRate}%">
              <span class="merchant-progress-bar-fill" style="width: ${Math.min(100, Math.max(0, ad.merchant.finishRate))}%;"></span>
            </span>
            <strong>${ad.merchant.finishRate}%</strong> ${t.completion}
          </div>
        </div>

        <!-- Limits & Available -->
        <div class="details-row">
          <div class="detail-item">
            <span>${t.orderLimits}</span>
            <strong>${ad.minLimit.toLocaleString()} - ${ad.maxLimit.toLocaleString()} ${fiat}</strong>
          </div>
          <div class="detail-item">
            <span>${t.available}</span>
            <strong>${ad.available.toLocaleString()} ${data.crypto}</strong>
          </div>
        </div>

        <!-- Payment Methods -->
        <div class="payment-methods-row">
          ${paymentBadges}
        </div>

        <!-- Direct 1-Click Trade Link Button -->
        <a href="${ad.tradeUrl}" target="_blank" rel="noopener noreferrer" class="${tradeBtnClass}" data-url="${ad.tradeUrl}">
          <span>${t.tradeOn} ${ad.exchange.toUpperCase()} (${ad.price.toFixed(2)} ${fiat})</span>
        </a>

      </div>
    `;
  }).join('');

  // Attach direct Telegram WebApp open link handler
  elements.offersFeed.querySelectorAll('.trade-action-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      triggerHaptic('heavy');
      const url = btn.dataset.url;
      const tg = window.Telegram?.WebApp;
      if (tg && typeof tg.openLink === 'function') {
        e.preventDefault();
        tg.openLink(url);
      }
    });
  });
}

/**
 * Load Market Stats & Arbitrage
 */
async function loadMarketStats() {
  try {
    const res = await fetch(`/api/prices?fiat=${state.fiat}&crypto=${state.crypto}`);
    const json = await res.json();
    if (json.success && json.data) {
      const d = json.data;
      if (d.binance?.spread) {
        elements.spreadVal.textContent = `${d.binance.spread} ${state.fiat}`;
      }
      if (d.arbitrage && d.arbitrage.isProfitable) {
        elements.arbVal.textContent = `+${d.arbitrage.spread} ${state.fiat} (${d.arbitrage.profitPercent}%)`;
      } else {
        elements.arbVal.textContent = state.lang === 'ar' ? 'لا يوجد' : 'None';
      }
    }
  } catch (e) {
    // Non-critical
  }
}

/**
 * Load Active Alerts
 */
async function loadAlerts() {
  try {
    const res = await fetch(`/api/alerts?chatId=${state.chatId}`);
    const json = await res.json();
    if (json.success) {
      state.alerts = json.data;
      renderAlerts(json.data);
    }
  } catch (e) {
    console.error('Failed to load alerts:', e);
  }
}

function renderAlerts(alerts) {
  const t = i18n[state.lang] || i18n.ar;
  const count = alerts ? alerts.length : 0;
  const max = state.maxAlerts || 1;

  // 1. Update count badges
  if (elements.topAlertsCount) elements.topAlertsCount.textContent = `${count}/${max}`;
  if (elements.ribbonAlertsCount) elements.ribbonAlertsCount.textContent = `${count}/${max}`;
  if (elements.alertsCountBadge) {
    elements.alertsCountBadge.textContent = `${count}/${max} ${state.lang === 'ar' ? 'تنبيهات نشطة' : 'Active Alerts'}`;
  }

  // 2. Render Top Active Alerts Ribbon (Chips) at the top of the Mini App
  if (elements.topActiveAlertsBar && elements.topAlertsChips) {
    if (count > 0) {
      elements.topActiveAlertsBar.style.display = 'flex';
      elements.topAlertsChips.innerHTML = alerts.map(alt => {
        const isBuy = alt.tradeType === 'BUY';
        const exIcon = alt.exchange === 'binance' ? '🟡' : alt.exchange === 'bybit' ? '⚫' : '🌐';
        let condSnippet = '';
        if (alt.condition === 'RANGE') {
          condSnippet = `[${alt.minPrice}-${alt.maxPrice}]`;
        } else {
          const sym = alt.condition === 'BELOW' ? '≤' : '≥';
          condSnippet = `${sym} ${alt.targetPrice}`;
        }
        const qtySnippet = alt.targetQuantity ? ` • 📦${alt.targetQuantity}` : '';
        const trigSnippet = alt.maxTriggers === 1 ? ' 🎯' : (alt.maxTriggers > 1 ? ` (${alt.triggerCount || 0}/${alt.maxTriggers})` : '');

        return `
          <div class="active-alert-chip ${!alt.active ? 'is-completed' : ''}">
            <span>${exIcon}</span>
            <strong style="color: ${isBuy ? '#10b981' : '#f43f5e'}">${isBuy ? 'BUY' : 'SELL'}</strong>
            <span style="font-family: var(--font-mono); font-size: 0.72rem;">${condSnippet}${qtySnippet}${trigSnippet}</span>
            <button type="button" class="chip-del-btn" data-id="${alt.id}" title="${t.delete}">✕</button>
          </div>
        `;
      }).join('');

      elements.topAlertsChips.querySelectorAll('.chip-del-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          triggerHaptic('medium');
          const id = e.currentTarget.dataset.id;
          await deleteAlert(id);
        });
      });
    } else {
      elements.topActiveAlertsBar.style.display = 'none';
      elements.topAlertsChips.innerHTML = '';
    }
  }

  // 3. Card list for Main Section (above offers) and Dedicated Modal
  const emptyHtml = `
    <div class="no-alerts-placeholder">
      <span>${t.noAlerts}</span>
      <p>${t.noAlertsSub}</p>
    </div>
  `;

  if (!count) {
    if (elements.alertsList) elements.alertsList.innerHTML = emptyHtml;
    if (elements.modalAlertsList) elements.modalAlertsList.innerHTML = emptyHtml;
    return;
  }

  const cardsHtml = alerts.map(alt => {
    let condText = '';
    if (alt.condition === 'RANGE') {
      condText = state.lang === 'ar' 
        ? `بين [${alt.minPrice} - ${alt.maxPrice} ${alt.fiat}]`
        : `Within [${alt.minPrice} - ${alt.maxPrice} ${alt.fiat}]`;
    } else {
      const symbol = alt.condition === 'BELOW' ? '≤' : '≥';
      condText = `${symbol} ${alt.targetPrice} ${alt.fiat}`;
    }

    const exName = alt.exchange === 'binance' ? (state.lang === 'ar' ? 'بينانس' : 'Binance') : alt.exchange === 'bybit' ? (state.lang === 'ar' ? 'باي بيت' : 'Bybit') : (state.lang === 'ar' ? 'الكل' : 'All');
    const isBuy = alt.tradeType === 'BUY';
    const qtyText = alt.targetQuantity ? `📦 ≥ ${alt.targetQuantity} ${alt.crypto || 'USDT'}` : null;
    let trigBadge = '';
    if (alt.maxTriggers === 1) {
      trigBadge = `<span class="alt-trig-tag">${t.optTrigOnce || '🎯 مرة واحدة'}</span>`;
    } else if (alt.maxTriggers > 1) {
      trigBadge = `<span class="alt-trig-tag">🔔 ${alt.triggerCount || 0}/${alt.maxTriggers}</span>`;
    }

    return `
      <div class="alert-card-item ${!alt.active ? 'alert-item-completed' : ''}">
        <div class="alert-info-col">
          <div class="alert-title-row">
            <span class="alt-tag alt-${alt.exchange}">${exName}</span>
            <span class="alt-side" style="color: ${isBuy ? '#10b981' : '#f43f5e'}">${isBuy ? (state.lang === 'ar' ? 'شراء' : 'BUY') : (state.lang === 'ar' ? 'بيع' : 'SELL')}</span>
            ${!alt.active ? `<span class="alt-meta-chip alt-completed-chip">${t.alertCompleted || 'مكتمل'}</span>` : ''}
          </div>
          <div class="alert-price-rule">${condText}</div>
          ${(qtyText || trigBadge) ? `
            <div class="alert-meta-row">
              ${qtyText ? `<span class="alt-meta-chip alt-qty-chip">${qtyText}</span>` : ''}
              ${trigBadge}
            </div>
          ` : ''}
        </div>
        <button class="btn-delete-alert" data-id="${alt.id}">${t.delete}</button>
      </div>
    `;
  }).join('');

  if (elements.alertsList) {
    elements.alertsList.innerHTML = cardsHtml;
    elements.alertsList.querySelectorAll('.btn-delete-alert').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        triggerHaptic('medium');
        const id = e.currentTarget.dataset.id;
        await deleteAlert(id);
      });
    });
  }

  if (elements.modalAlertsList) {
    elements.modalAlertsList.innerHTML = cardsHtml;
    elements.modalAlertsList.querySelectorAll('.btn-delete-alert').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        triggerHaptic('medium');
        const id = e.currentTarget.dataset.id;
        await deleteAlert(id);
      });
    });
  }
}

/**
 * Create Alert
 */
async function handleCreateAlert(e) {
  e.preventDefault();
  triggerHaptic('heavy');
  const t = i18n[state.lang] || i18n.ar;

  const exchange = elements.createAlertForm.querySelector('input[name="modal-exchange"]:checked').value;
  const tradeType = elements.createAlertForm.querySelector('input[name="modal-trade-type"]:checked').value;
  const condition = elements.createAlertForm.querySelector('input[name="modal-condition"]:checked').value;
  const chatId = elements.inputChatId.value.trim() || state.chatId;

  if (chatId) {
    localStorage.setItem('p2p_scope_chat_id', chatId);
    state.chatId = chatId;
    elements.chatIdTag.textContent = `ID: ${chatId}`;
  }

  const payload = {
    chatId,
    exchange,
    tradeType,
    condition,
    fiat: state.fiat,
    crypto: state.crypto
  };

  if (condition === 'RANGE') {
    payload.minPrice = parseFloat(elements.inputMinPrice.value);
    payload.maxPrice = parseFloat(elements.inputMaxPrice.value);
  } else {
    payload.targetPrice = parseFloat(elements.inputTargetPrice.value);
  }

  const targetQtyVal = elements.inputTargetQty && elements.inputTargetQty.value ? parseFloat(elements.inputTargetQty.value) : null;
  const maxTriggersVal = elements.selectMaxTriggers ? parseInt(elements.selectMaxTriggers.value, 10) : 0;

  if (targetQtyVal != null && !isNaN(targetQtyVal)) {
    if (targetQtyVal <= 10) {
      showToast(t.errMinQty || '⚠️ الكمية يجب أن تكون أكبر من 10 USDT');
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('warning');
      }
      return;
    }
    payload.targetQuantity = targetQtyVal;
  }
  if (!isNaN(maxTriggersVal) && maxTriggersVal >= 0) {
    payload.maxTriggers = maxTriggersVal;
  }

  const maxLimit = state.maxAlerts || 1;
  if (state.alerts && state.alerts.filter(a => a.active).length >= maxLimit) {
    const msg = maxLimit === 1
      ? (state.lang === 'ar' ? '⚠️ لديك تنبيه واحد متاح. ادعُ صديقاً لفتح خانات إضافية! 🎁' : '⚠️ Limit of 1 alert reached. Invite a friend to unlock more! 🎁')
      : (state.lang === 'ar' ? `⚠️ بلغت الحد الأقصى (${maxLimit} تنبيهات). ادعُ صديقاً لفتح المزيد! 🎁` : `⚠️ Limit of ${maxLimit} alerts reached. Invite a friend to unlock more! 🎁`);
    showToast(msg);
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('warning');
    }
    closeModal();
    openInviteModal();
    return;
  }

  try {
    const res = await fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();

    if (json.success) {
      closeModal();
      showToast(t.toastAlertCreated);
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
      }
      loadAlerts();
    } else {
      showToast(json.error || 'Failed to create alert');
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('error');
      }
      closeModal();
      openInviteModal();
    }
  } catch (err) {
    showToast(`Failed to save alert: ${err.message}`);
  }
}

/**
 * Load Referral Info & Stats
 */
async function loadReferralInfo() {
  if (!state.chatId) return;
  try {
    const res = await fetch(`/api/referral?chatId=${state.chatId}`);
    const json = await res.json();
    if (json.success && json.data) {
      state.referralInfo = json.data;
      state.maxAlerts = json.data.maxAlerts || 1;

      if (elements.statReferralsCount) elements.statReferralsCount.textContent = json.data.referralsCount || 0;
      if (elements.statAllowedAlerts) elements.statAllowedAlerts.textContent = `${json.data.maxAlerts} / ${json.data.maxAllowed}`;
      if (elements.referralLinkInput) elements.referralLinkInput.value = json.data.referralLink;

      // Update badge dynamically
      const count = state.alerts ? state.alerts.length : 0;
      if (elements.topAlertsCount) elements.topAlertsCount.textContent = `${count}/${state.maxAlerts}`;
      if (elements.ribbonAlertsCount) elements.ribbonAlertsCount.textContent = `${count}/${state.maxAlerts}`;
      if (elements.alertsCountBadge) {
        elements.alertsCountBadge.textContent = `${count}/${state.maxAlerts} ${state.lang === 'ar' ? 'تنبيهات نشطة' : 'Active Alerts'}`;
      }
    }
  } catch (err) {
    console.error('Failed to load referral info:', err);
  }
}

/**
 * Delete Alert
 */
async function deleteAlert(alertId) {
  const t = i18n[state.lang] || i18n.ar;
  try {
    const res = await fetch(`/api/alerts/${alertId}?chatId=${state.chatId}`, {
      method: 'DELETE'
    });
    const json = await res.json();
    if (json.success) {
      showToast(t.toastAlertDeleted);
      loadAlerts();
    }
  } catch (err) {
    console.error('Failed to delete alert:', err);
  }
}

/**
 * Background Polling
 */
function startPolling() {
  if (state.pollTimer) clearInterval(state.pollTimer);
  state.pollTimer = setInterval(() => {
    loadOffers();
  }, 10000);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

document.addEventListener('DOMContentLoaded', initApp);
