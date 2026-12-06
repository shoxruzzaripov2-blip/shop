import {
  CakeCategory,
  FulfillmentType,
  Language,
  OrderStatus,
  PaymentMethod,
} from '../types/store';

export interface Translations {
  brandName: string;
  announcement: string;
  nav: {
    menu: string;
    pickup: string;
    deliveries: string;
    myOrders: string;
    atelier: string;
    loginAdmin: string;
    adminBadge: string;
    bag: string;
  };
  hero: {
    locationLine: string;
    title: string;
    subtitle: string;
    browseCta: string;
    pickupCta: string;
    pickupLabel: string;
    pickupValue: string;
    deliveryLabel: string;
    deliveryValue: string;
    deliveryPausedValue: string;
    hoursLabel: string;
    hoursValue: string;
  };
  catalog: {
    heading: string;
    subheading: string;
    all: string;
    categories: Record<CakeCategory, string>;
    addToBag: string;
    addedToBag: string;
    soldOut: string;
    viewDetails: string;
    noCakes: string;
  };
  detail: {
    weight: string;
    fulfillment: string;
    fulfillmentNote: string;
    quantity: string;
    add: string;
    close: string;
  };
  pickupSection: {
    title: string;
    subtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    addressLabel: string;
    addressValue: string;
    deliveryNoticeTitle: string;
    deliveryNoticeDesc: string;
    deliveryPausedTitle: string;
    deliveryPausedDesc: string;
  };
  deliveriesSection: {
    title: string;
    subtitle: string;
    emptyNote: string;
    paidWith: string;
    viaLabel: string;
  };
  atelier: {
    title: string;
    body1: string;
    body2: string;
    stat1Label: string;
    stat1Value: string;
    stat2Label: string;
    stat2Value: string;
    stat3Label: string;
    stat3Value: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    browseBtn: string;
    cakesSubtotal: string;
    deliveryFeeLabel: string;
    freeLabel: string;
    subtotal: string;
    districtCheckLabel: string;
    farPromptTitle: string;
    farPromptDesc: string;
    farPromptDescPickupOnly: string;
    yesCanPickup: string;
    noTooFar: string;
    farConfirmedNote: string;
    farBlockedNote: string;
    farBlockedNotePickupOnly: string;
    fulfillmentLabel: string;
    deliveryPausedBannerTitle: string;
    deliveryPausedBannerDesc: string;
    deliveryDisabledTag: string;
    pickupOption: string;
    pickupOptionSub: string;
    localDeliveryOption: string;
    localDeliveryOptionSub: string;
    uzumTezkorOption: string;
    uzumTezkorOptionSub: string;
    paymentLabel: string;
    cashOption: string;
    cashOptionSub: string;
    cardOption: string;
    cardOptionSub: string;
    fulfillmentShort: Record<FulfillmentType, string>;
    paymentShort: Record<PaymentMethod, string>;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    districtLabel: string;
    addressLabel: string;
    addressPlaceholder: string;
    dateLabel: string;
    timeLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitOrder: string;
    submitting: string;
    errName: string;
    errPhone: string;
    errAddress: string;
    errDate: string;
    errLocation: string;
    errPayment: string;
    errDeliveryOff: string;
    errSubmit: string;
    confirmedTitle: string;
    confirmedDesc: string;
    orderNumber: string;
    pickupPoint: string;
    scheduledTime: string;
    fulfillmentSummaryLabel: string;
    paymentSummaryLabel: string;
    deliveryFeeSummaryLabel: string;
    customerPhone: string;
    customerAddress: string;
    trackOrdersBtn: string;
    doneBtn: string;
  };
  login: {
    backToStore: string;
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    districtLabel: string;
    addressLabel: string;
    addressPlaceholder: string;
    continueGoogleBtn: string;
    saveProfileBtn: string;
    savingProfile: string;
    profileSaved: string;
    signedInAccount: string;
    adminMatchedNotice: string;
    openAdminPanelBtn: string;
    signOutBtn: string;
    errFillInfo: string;
    errPhone: string;
    myOrdersTitle: string;
    myOrdersSubtitle: string;
    noMyOrders: string;
  };
  admin: {
    backToStore: string;
    panelTitle: string;
    signedInAs: string;
    ownerBadge: string;
    adminRoleBadge: string;
    signOut: string;
    ordersTab: string;
    cakesTab: string;
    adminsTab: string;
    searchOrders: string;
    allStatuses: string;
    statuses: Record<OrderStatus, string>;
    noOrders: string;
    colOrder: string;
    colCustomer: string;
    colPhone: string;
    colAddress: string;
    colFulfillment: string;
    colPayment: string;
    colTime: string;
    colTotal: string;
    colStatus: string;
    orderDetailsTitle: string;
    itemsOrdered: string;
    cakesSubtotalRow: string;
    deliveryFeeRow: string;
    customerNote: string;
    copyPhone: string;
    copied: string;
    seedCakesBtn: string;
    seeding: string;
    addCakeBtn: string;
    cakeAvailable: string;
    cakeSoldOut: string;
    deleteCake: string;
    confirmDelete: string;
    cancel: string;
    saveCake: string;
    cakeModalTitle: string;
    cakeNameEn: string;
    cakeNameRu: string;
    cakeNameUz: string;
    cakeDescEn: string;
    cakeDescRu: string;
    cakeDescUz: string;
    cakePrice: string;
    cakeWeight: string;
    cakeCategory: string;
    cakeImage: string;
    totalOrdersStat: string;
    newOrdersStat: string;
    deliveredOrdersStat: string;
    revenueStat: string;
    activeCakesStat: string;
    adminsTitle: string;
    adminsSubtitle: string;
    addAdminBtn: string;
    editAdminTitle: string;
    adminNameLabel: string;
    adminPhoneLabel: string;
    adminEmailLabel: string;
    saveAdminBtn: string;
    ownerLabel: string;
    noExtraAdmins: string;
    editBtn: string;
    removeBtn: string;
    farFromStoreTag: string;
    advanceStatusBtn: string;
    activeFilterLabel: string;
    resetFilterBtn: string;
    orderUpdateErr: string;
    cancelReasonColLabel: string;
    cancelledByCustomer: string;
    cancelledByAdmin: string;
    deliveryToggleLabel: string;
    deliveryOnBadge: string;
    deliveryOffBadge: string;
    deliveryTurnOnBtn: string;
    deliveryTurnOffBtn: string;
    deliveryToggleHintOn: string;
    deliveryToggleHintOff: string;
    deliveryToggleErr: string;
  };
  security: {
    warningBannerTitle: string;
    warningAcknowledgeBtn: string;
    warningModalSubtitle: string;
    warningSourceAuto: string;
    warningSourceOwner: string;
    warningFromStoreLabel: string;
    bannedScreenTitle: string;
    bannedScreenSubtitle: string;
    bannedReasonLabel: string;
    bannedIpLabel: string;
    securityTab: string;
    ownerCommandTitle: string;
    ownerCommandSubtitle: string;
    sendWarningBtn: string;
    banAccountAndIpBtn: string;
    unbanBtn: string;
    manualBanTitle: string;
    banEmailLabel: string;
    banUidLabel: string;
    banIpLabel: string;
    banReasonLabel: string;
    banReasonPlaceholder: string;
    defaultBanReason: string;
    defaultWarnReason: string;
    warnModalTitle: string;
    warnMessageLabel: string;
    warnMessagePlaceholder: string;
    alertsSectionTitle: string;
    noAlerts: string;
    bannedAccountsTitle: string;
    noBannedAccounts: string;
    bannedIpsTitle: string;
    noBannedIps: string;
    customerIpLabel: string;
    warningSentSuccess: string;
    bannedSuccess: string;
    detectedIpsTitle: string;
    detectedIpsSubtitle: string;
    noDetectedIps: string;
    requestsLabel: string;
  };
  ordersTracker: {
    pageTitle: string;
    pageSubtitle: string;
    filterAll: string;
    filterActive: string;
    filterDelivered: string;
    filterCancelled: string;
    signInPromptTitle: string;
    signInPromptDesc: string;
    deliveredItemsHeading: string;
    itemStatusPrefix: string;
    progressReceived: string;
    progressPreparing: string;
    progressOnWay: string;
    progressReady: string;
    progressDelivered: string;
    cancelOrderBtn: string;
    cancelReasonTitle: string;
    cancelReasonSubtitle: string;
    cancelReasonPlaceholder: string;
    quickCancelReasons: string[];
    confirmCancelBtn: string;
    cancellingBtn: string;
    keepOrderBtn: string;
    errCancelReason: string;
    errCancelSubmit: string;
    cancelledByYou: string;
    cancelledByStore: string;
    cancelReasonLabel: string;
    guestOrdersTitle: string;
    guestOrdersDesc: string;
  };
  footer: {
    rights: string;
    city: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Xolidova Shirinliklari',
    announcement:
      "Pastdarg'om & Samarkand · Store Pickup, Local Delivery & Uzum Tezkor · Cash or Card",
    nav: {
      menu: 'Cakes',
      pickup: 'Delivery',
      deliveries: 'Delivered',
      myOrders: 'My Orders',
      atelier: 'Our Craft',
      loginAdmin: 'Login',
      adminBadge: 'Admin Panel',
      bag: 'Bag',
    },
    hero: {
      locationLine: "Pastdarg'om tumani, Samarkand, Uzbekistan",
      title: 'Handcrafted cakes by Xolidova Shirinliklari.',
      subtitle:
        "Baked fresh daily in Pastdarg'om tumani. Choose free store pickup, Pastdarg'om local courier, or Uzum Tezkor delivery across Samarkand.",
      browseCta: 'Browse Cakes',
      pickupCta: 'Delivery Options',
      pickupLabel: 'Store Location',
      pickupValue: "Pastdarg'om tumani, Juma · Samarkand",
      deliveryLabel: 'Delivery Service',
      deliveryValue: 'Local Courier & Uzum Tezkor',
      deliveryPausedValue: 'Store Pickup Only (Delivery Off)',
      hoursLabel: 'Daily Hours',
      hoursValue: '10:00 – 20:00',
    },
    catalog: {
      heading: 'The Cake Collection',
      subheading:
        'Select a cake, choose Store Pickup, Local Delivery, or Uzum Tezkor, and pick Cash or Card payment.',
      all: 'All Cakes',
      categories: {
        classic: 'Classic',
        signature: 'Signature',
        chocolate: 'Chocolate',
        fruit: 'Fruit & Berry',
      },
      addToBag: 'Add to Bag',
      addedToBag: 'Added',
      soldOut: 'Sold Out',
      viewDetails: 'Details',
      noCakes: 'No cakes in this category yet.',
    },
    detail: {
      weight: 'Weight',
      fulfillment: 'Fulfillment',
      fulfillmentNote:
        "Store Pickup (Free) · Pastdarg'om Delivery · Uzum Tezkor",
      quantity: 'Quantity',
      add: 'Add to Bag',
      close: 'Close',
    },
    pickupSection: {
      title: "Delivery, Uzum Tezkor & Store Pickup",
      subtitle:
        "We deliver across Pastdarg'om tumani and ship across Samarkand with Uzum Tezkor. Outside Pastdarg'om, choose Uzum Tezkor or confirm store pickup.",
      step1Title: '01. Choose Your Cake',
      step1Desc:
        'Pick from our daily collection and add any celebration inscription in your bag.',
      step2Title: '02. Pick Delivery & Cash or Card',
      step2Desc:
        'Select free Store Pickup, Pastdarg’om Delivery, or Uzum Tezkor courier, then choose Cash or Card.',
      step3Title: '03. Delivered Fresh on Time',
      step3Desc:
        'Track your order status from baking to hand-off or courier delivery.',
      addressLabel: 'Store Pickup Address',
      addressValue: "Pastdarg'om tumani, Juma Center, Samarkand, Uzbekistan",
      deliveryNoticeTitle: 'Uzum Tezkor & Local Courier Active',
      deliveryNoticeDesc:
        "Pastdarg'om local courier (20,000 UZS) and Uzum Tezkor courier across Samarkand (25,000 UZS) are available every day from 10:00 to 20:00.",
      deliveryPausedTitle: 'Delivery Service Currently Turned Off',
      deliveryPausedDesc:
        "Delivery is paused right now. Customers can place free Store Pickup orders in Pastdarg'om tumani from 10:00 to 20:00.",
    },
    deliveriesSection: {
      title: 'Recently Delivered Cakes',
      subtitle:
        'Completed orders delivered to customers across Pastdarg’om and Samarkand via local courier, Uzum Tezkor, and store pickup.',
      emptyNote:
        'Delivered orders confirmed by Xolidova Shirinliklari will appear here.',
      paidWith: 'Paid by',
      viaLabel: 'via',
    },
    atelier: {
      title: "Fresh artisan sweets made in Pastdarg'om.",
      body1:
        'Every cake at Xolidova Shirinliklari is baked in small batches for the day of your delivery or pickup using mountain honey, roasted pistachios, fresh figs, and dark chocolate.',
      body2:
        'Sign in with your name, phone number, and Gmail to save your contact details, track delivered orders, or open the Admin Panel if your account is an admin.',
      stat1Label: 'Primary Area',
      stat1Value: "Pastdarg'om & Samarkand",
      stat2Label: 'Courier Partners',
      stat2Value: 'Local & Uzum Tezkor',
      stat3Label: 'Payment & Languages',
      stat3Value: 'Cash / Card · UZ · RU · EN',
    },
    cart: {
      title: 'Your Order Bag',
      emptyTitle: 'Your bag is empty',
      emptyDesc:
        'Choose a freshly baked cake from Xolidova Shirinliklari to place an order.',
      browseBtn: 'Explore Cakes',
      cakesSubtotal: 'Cakes Subtotal',
      deliveryFeeLabel: 'Delivery Fee',
      freeLabel: 'Free',
      subtotal: 'Order Total',
      districtCheckLabel: 'Your District / Area',
      farPromptTitle:
        'Can you get it from the store? You seem to live far from store.',
      farPromptDesc:
        "Our bakery is in Pastdarg'om tumani. For addresses outside Pastdarg'om, choose Uzum Tezkor delivery above or confirm if you can pick up from the store.",
      farPromptDescPickupOnly:
        "Our bakery is in Pastdarg'om tumani and delivery is currently turned off. Can you pick up your cake directly from our store?",
      yesCanPickup: 'Yes',
      noTooFar: 'No',
      farConfirmedNote:
        'Confirmed: You will pick up your cake directly from our Pastdarg’om store.',
      farBlockedNote:
        "Please switch to Uzum Tezkor courier above or confirm store pickup to continue.",
      farBlockedNotePickupOnly:
        'Delivery is currently turned off, so store pickup in Pastdarg’om is required to place an order.',
      fulfillmentLabel: 'Delivery or Pickup Method',
      deliveryPausedBannerTitle: 'Delivery service is turned off',
      deliveryPausedBannerDesc:
        'Only free Store Pickup in Pastdarg’om tumani is currently available.',
      deliveryDisabledTag: 'Off',
      pickupOption: 'Store Pickup',
      pickupOptionSub: 'Free · Pastdarg’om Juma',
      localDeliveryOption: "Pastdarg'om Delivery",
      localDeliveryOptionSub: '20,000 UZS · Local courier',
      uzumTezkorOption: 'Uzum Tezkor',
      uzumTezkorOptionSub: '25,000 UZS · Fast courier',
      paymentLabel: 'How would you like to pay? (Cash or Card)',
      cashOption: 'Cash',
      cashOptionSub: 'Pay in cash on delivery or pickup',
      cardOption: 'Card (Uzcard / Humo)',
      cardOptionSub: 'Pay by card transfer or terminal',
      fulfillmentShort: {
        pickup: 'Store Pickup',
        local_delivery: "Pastdarg'om Courier",
        uzum_tezkor: 'Uzum Tezkor',
      },
      paymentShort: {
        cash: 'Cash',
        card: 'Card',
      },
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g. Dilshod Karimov',
      phoneLabel: 'Phone Number (Uzbekistan)',
      phonePlaceholder: '+998 90 123 45 67',
      districtLabel: 'District',
      addressLabel: 'Street / Mahalla & House Address',
      addressPlaceholder: 'Mahalla, street, house or landmark',
      dateLabel: 'Preferred Date',
      timeLabel: 'Preferred Time',
      notesLabel: 'Cake Note (Optional)',
      notesPlaceholder: 'Birthday inscription or special request',
      submitOrder: 'Confirm Order',
      submitting: 'Submitting Order...',
      errName: 'Please enter your full name.',
      errPhone: 'Enter a valid Uzbekistan phone number starting with +998.',
      errAddress: 'Please enter your street or mahalla address.',
      errDate: 'Please select a valid date.',
      errLocation:
        'Please select Uzum Tezkor, choose Pastdarg’om tumani, or confirm store pickup.',
      errPayment: 'Please choose Cash or Card payment.',
      errDeliveryOff:
        'Delivery service is currently turned off. Please choose Store Pickup.',
      errSubmit:
        'Could not place your order. Please check your details and try again.',
      confirmedTitle: 'Order Confirmed',
      confirmedDesc:
        'Thank you! Xolidova Shirinliklari has received your order and will confirm shortly.',
      orderNumber: 'Order ID',
      pickupPoint: 'Store Location',
      scheduledTime: 'Scheduled Time',
      fulfillmentSummaryLabel: 'Fulfillment',
      paymentSummaryLabel: 'Payment Method',
      deliveryFeeSummaryLabel: 'Delivery Fee',
      customerPhone: 'Phone',
      customerAddress: 'Customer Address',
      trackOrdersBtn: 'Track Order & Delivery Status',
      doneBtn: 'Back to Store',
    },
    login: {
      backToStore: 'Back to Storefront',
      title: 'Login & Customer Information',
      subtitle:
        'Fill in your full name, phone number, and Gmail. If your account is registered in the Admin list, you will get access to the Admin Panel.',
      nameLabel: 'Full Name',
      namePlaceholder: 'Your full name',
      phoneLabel: 'Phone Number (+998)',
      phonePlaceholder: '+998 90 123 45 67',
      emailLabel: 'Gmail Address',
      emailPlaceholder: 'name@gmail.com',
      districtLabel: 'District',
      addressLabel: 'Address',
      addressPlaceholder: "Mahalla / street in Pastdarg'om",
      continueGoogleBtn: 'Verify & Sign in with Google',
      saveProfileBtn: 'Save My Information',
      savingProfile: 'Saving...',
      profileSaved: 'Your information is saved and ready for quick checkout.',
      signedInAccount: 'Signed-in Google Account',
      adminMatchedNotice: 'Admin access verified for your account.',
      openAdminPanelBtn: 'Open Admin Panel',
      signOutBtn: 'Sign Out',
      errFillInfo: 'Please fill in your name, phone number, and Gmail first.',
      errPhone: 'Enter a valid Uzbekistan phone number starting with +998.',
      myOrdersTitle: 'Your Orders & Deliveries',
      myOrdersSubtitle:
        'Track your active cakes and completed deliveries for this account.',
      noMyOrders: 'No orders placed under this signed-in account yet.',
    },
    admin: {
      backToStore: 'Back to Storefront',
      panelTitle: 'Xolidova Shirinliklari — Admin Panel',
      signedInAs: 'Signed in as',
      ownerBadge: 'Owner',
      adminRoleBadge: 'Admin',
      signOut: 'Sign Out',
      ordersTab: 'Orders & Deliveries',
      cakesTab: 'Sell & Manage Cakes',
      adminsTab: 'Admins & Team',
      searchOrders: 'Search customer, phone, address, or Uzum Tezkor...',
      allStatuses: 'All',
      statuses: {
        new: 'New',
        preparing: 'Preparing',
        out_for_delivery: 'Out for Delivery',
        ready: 'Ready for Pickup',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
      },
      noOrders: 'No orders found for this filter.',
      colOrder: 'Order',
      colCustomer: 'Customer',
      colPhone: 'Phone',
      colAddress: 'Address',
      colFulfillment: 'Delivery',
      colPayment: 'Payment',
      colTime: 'Time',
      colTotal: 'Total',
      colStatus: 'Status',
      orderDetailsTitle: 'Order Details',
      itemsOrdered: 'Ordered Cakes',
      cakesSubtotalRow: 'Cakes Subtotal',
      deliveryFeeRow: 'Delivery Fee',
      customerNote: 'Customer Note',
      copyPhone: 'Copy',
      copied: 'Copied',
      seedCakesBtn: 'Publish Starter Menu to Database',
      seeding: 'Publishing...',
      addCakeBtn: 'Add New Cake',
      cakeAvailable: 'In Stock',
      cakeSoldOut: 'Sold Out',
      deleteCake: 'Delete',
      confirmDelete: 'Confirm',
      cancel: 'Cancel',
      saveCake: 'Save Cake',
      cakeModalTitle: 'Add Cake to Store',
      cakeNameEn: 'Title (English)',
      cakeNameRu: 'Title (Russian)',
      cakeNameUz: 'Title (Uzbek)',
      cakeDescEn: 'Description (English)',
      cakeDescRu: 'Description (Russian)',
      cakeDescUz: 'Description (Uzbek)',
      cakePrice: 'Price (UZS)',
      cakeWeight: 'Weight (grams)',
      cakeCategory: 'Category',
      cakeImage: 'Photo Preset',
      totalOrdersStat: 'Total Orders',
      newOrdersStat: 'New Orders',
      deliveredOrdersStat: 'Delivered',
      revenueStat: 'Order Volume',
      activeCakesStat: 'Active Cakes',
      adminsTitle: 'Store Administrators',
      adminsSubtitle:
        'As Owner, you can add new admins or edit their name, phone number, and Gmail.',
      addAdminBtn: 'Add Admin',
      editAdminTitle: 'Edit Admin',
      adminNameLabel: 'Admin Name',
      adminPhoneLabel: 'Phone Number (+998)',
      adminEmailLabel: 'Gmail Address',
      saveAdminBtn: 'Save Admin',
      ownerLabel: 'Store Owner (Primary)',
      noExtraAdmins: 'No additional admins added yet.',
      editBtn: 'Edit',
      removeBtn: 'Remove',
      farFromStoreTag: 'Confirmed store pickup (outside Pastdargom)',
      advanceStatusBtn: 'Next',
      activeFilterLabel: 'Active',
      resetFilterBtn: 'Show all orders',
      orderUpdateErr: 'Could not update order status. Please try again.',
      cancelReasonColLabel: 'Cancel reason',
      cancelledByCustomer: 'Cancelled by customer',
      cancelledByAdmin: 'Cancelled by store',
      deliveryToggleLabel: 'Delivery Service',
      deliveryOnBadge: 'ON',
      deliveryOffBadge: 'OFF',
      deliveryTurnOnBtn: 'Turn Delivery On',
      deliveryTurnOffBtn: 'Turn Delivery Off',
      deliveryToggleHintOn:
        'Local courier and Uzum Tezkor delivery are active at checkout.',
      deliveryToggleHintOff:
        'Delivery is paused — customers can only place Store Pickup orders.',
      deliveryToggleErr:
        'Could not update delivery service setting. Please try again.',
    },
    security: {
      warningBannerTitle: 'Unusual Activity Warning',
      warningAcknowledgeBtn: 'I Understand',
      warningModalSubtitle:
        'Notice from Xolidova Shirinliklari store administration. Please read carefully before continuing.',
      warningSourceAuto: 'Automatic security notice',
      warningSourceOwner: 'Message from store owner',
      warningFromStoreLabel: 'Store Warning',
      bannedScreenTitle: 'Access Restricted',
      bannedScreenSubtitle:
        'This account and IP address have been banned by the owner of Xolidova Shirinliklari.',
      bannedReasonLabel: 'Reason',
      bannedIpLabel: 'IP Address',
      securityTab: 'Owner Security & Bans',
      ownerCommandTitle: 'Owner Security & Ban Controls',
      ownerCommandSubtitle:
        'Monitor sudden unusual customer activity, send warnings, and ban accounts together with their IP address.',
      sendWarningBtn: 'Send Warning',
      banAccountAndIpBtn: 'Ban Account & IP',
      unbanBtn: 'Unban',
      manualBanTitle: 'Ban Customer Account & IP',
      banEmailLabel: 'Customer Email (optional)',
      banUidLabel: 'Customer UID (optional)',
      banIpLabel: 'Customer IP Address',
      banReasonLabel: 'Reason',
      banReasonPlaceholder: 'Sudden suspicious orders / spam behavior',
      defaultBanReason: 'Banned by store owner due to sudden suspicious activity.',
      defaultWarnReason:
        'Warning: Unusual sudden activity was detected on your session. Please place normal orders only.',
      warnModalTitle: 'Send Warning to Customer',
      warnMessageLabel: 'Warning Message',
      warnMessagePlaceholder: 'Explain why a warning is being sent...',
      alertsSectionTitle: 'Recent Warnings & Sudden Behavior Alerts',
      noAlerts: 'No unusual activity alerts recorded yet.',
      bannedAccountsTitle: 'Banned Accounts',
      noBannedAccounts: 'No banned customer accounts.',
      bannedIpsTitle: 'Banned IP Addresses',
      noBannedIps: 'No banned IP addresses.',
      customerIpLabel: 'Customer IP',
      warningSentSuccess: 'Warning sent to customer.',
      bannedSuccess: 'Customer account and IP banned.',
      detectedIpsTitle: 'Detected Customer IPs (Live)',
      detectedIpsSubtitle: 'Real-time visitor and customer IP addresses detected by the server.',
      noDetectedIps: 'No customer IP sessions detected yet.',
      requestsLabel: 'events',
    },
    ordersTracker: {
      pageTitle: 'My Orders & Delivery Status',
      pageSubtitle: 'Follow every cake from baking to delivery, view delivered item status, or cancel an active order.',
      filterAll: 'All',
      filterActive: 'Active',
      filterDelivered: 'Delivered',
      filterCancelled: 'Cancelled',
      signInPromptTitle: 'Sign in with Google for live order & cancellation controls',
      signInPromptDesc: 'Signed-in customers can track every item status live and cancel active orders with a reason.',
      deliveredItemsHeading: 'Items & Delivery Status',
      itemStatusPrefix: 'Status',
      progressReceived: 'Received',
      progressPreparing: 'Preparing',
      progressOnWay: 'Out for Delivery',
      progressReady: 'Ready for Pickup',
      progressDelivered: 'Delivered',
      cancelOrderBtn: 'Cancel Order',
      cancelReasonTitle: 'Why are you cancelling this order?',
      cancelReasonSubtitle: 'Please tell us the reason so Xolidova Shirinliklari can improve our service.',
      cancelReasonPlaceholder: 'Write your reason here...',
      quickCancelReasons: [
        'Ordered by mistake',
        'Need a different cake or delivery time',
        'Delivery is taking longer than expected',
        'Plans changed / will pick up later',
      ],
      confirmCancelBtn: 'Confirm Cancellation',
      cancellingBtn: 'Cancelling...',
      keepOrderBtn: 'Keep Order',
      errCancelReason: 'Please tell us why you are cancelling (at least 3 characters).',
      errCancelSubmit: 'Could not cancel this order. Please refresh and try again.',
      cancelledByYou: 'Cancelled by you',
      cancelledByStore: 'Cancelled by store',
      cancelReasonLabel: 'Reason',
      guestOrdersTitle: 'Recent Guest Orders on This Device',
      guestOrdersDesc: 'Orders placed without signing in show delivered status once completed. Sign in above to manage or cancel.',
    },
    footer: {
      rights: 'Xolidova Shirinliklari',
      city: "Pastdarg'om tumani, Samarkand · Store Pickup, Local Delivery & Uzum Tezkor",
    },
  },

  ru: {
    brandName: 'Xolidova Shirinliklari',
    announcement:
      'Пастдаргом и Самарканд · Самовывоз, доставка и Uzum Tezkor · Наличные или карта',
    nav: {
      menu: 'Торты',
      pickup: 'Доставка',
      deliveries: 'Доставлено',
      myOrders: 'Мои заказы',
      atelier: 'О нас',
      loginAdmin: 'Вход',
      adminBadge: 'Админ панель',
      bag: 'Корзина',
    },
    hero: {
      locationLine: 'Пастдаргомский район, Самарканд, Узбекистан',
      title: 'Домашние торты от Xolidova Shirinliklari.',
      subtitle:
        'Свежая выпечка каждый день в Пастдаргомском районе. Доступен бесплатный самовывоз, местная доставка и курьер Uzum Tezkor по Самарканду.',
      browseCta: 'Смотреть торты',
      pickupCta: 'Способы доставки',
      pickupLabel: 'Адрес магазина',
      pickupValue: 'Пастдаргомский район, Джума · Самарканд',
      deliveryLabel: 'Доставка',
      deliveryValue: 'Местный курьер и Uzum Tezkor',
      deliveryPausedValue: 'Только самовывоз (доставка отключена)',
      hoursLabel: 'Часы работы',
      hoursValue: '10:00 – 20:00',
    },
    catalog: {
      heading: 'Коллекция тортов',
      subheading:
        'Выберите торт, способ получения (Самовывоз, Доставка или Uzum Tezkor) и оплату наличными или картой.',
      all: 'Все торты',
      categories: {
        classic: 'Классика',
        signature: 'Фирменные',
        chocolate: 'Шоколадные',
        fruit: 'Ягодные',
      },
      addToBag: 'В корзину',
      addedToBag: 'Добавлено',
      soldOut: 'Нет в наличии',
      viewDetails: 'Подробнее',
      noCakes: 'В этой категории пока нет тортов.',
    },
    detail: {
      weight: 'Вес',
      fulfillment: 'Получение',
      fulfillmentNote:
        'Самовывоз (бесплатно) · Доставка по Пастдаргому · Uzum Tezkor',
      quantity: 'Количество',
      add: 'Добавить в корзину',
      close: 'Закрыть',
    },
    pickupSection: {
      title: 'Доставка, Uzum Tezkor и самовывоз',
      subtitle:
        'Мы доставляем заказы по Пастдаргомскому району и отправляем курьером Uzum Tezkor по Самарканду. Если вы вне Пастдаргома — выберите Uzum Tezkor или самовывоз.',
      step1Title: '01. Выберите торт',
      step1Desc:
        'Добавьте понравившийся торт в корзину и при желании напишите поздравление.',
      step2Title: '02. Выберите доставку и оплату',
      step2Desc:
        'Укажите самовывоз, доставку по Пастдаргому или Uzum Tezkor и выберите оплату: наличные или карта.',
      step3Title: '03. Быстрое получение',
      step3Desc:
        'Следите за статусом заказа от приготовления до вручения курьером.',
      addressLabel: 'Адрес магазина',
      addressValue: 'Пастдаргомский район, центр Джумы, Самарканд, Узбекистан',
      deliveryNoticeTitle: 'Работает доставка и Uzum Tezkor',
      deliveryNoticeDesc:
        'Местная доставка по Пастдаргому (20 000 сум) и курьер Uzum Tezkor по Самарканду (25 000 сум) работают ежедневно с 10:00 до 20:00.',
      deliveryPausedTitle: 'Доставка временно отключена',
      deliveryPausedDesc:
        'Сейчас служба доставки отключена. Заказы принимаются только на бесплатный самовывоз в Пастдаргомском районе (10:00 – 20:00).',
    },
    deliveriesSection: {
      title: 'Недавно доставленные заказы',
      subtitle:
        'Выполненные заказы наших клиентов в Пастдаргоме и Самарканде через Uzum Tezkor, местного курьера и самовывоз.',
      emptyNote:
        'Подтверждённые доставленные заказы скоро появятся здесь.',
      paidWith: 'Оплата',
      viaLabel: 'через',
    },
    atelier: {
      title: 'Свежая авторская выпечка в Пастдаргоме.',
      body1:
        'Каждый торт в Xolidova Shirinliklari выпекается небольшими партиями к дню вашей доставки из горного мёда, фисташки, свежего инжира и шоколада.',
      body2:
        'Войдите и укажите имя, номер телефона и Gmail для быстрого оформления, отслеживания доставленных заказов или доступа к панели администратора.',
      stat1Label: 'Зона работы',
      stat1Value: 'Пастдаргом и Самарканд',
      stat2Label: 'Доставка',
      stat2Value: 'Курьер и Uzum Tezkor',
      stat3Label: 'Оплата и языки',
      stat3Value: 'Наличные / Карта · UZ · RU · EN',
    },
    cart: {
      title: 'Ваша корзина',
      emptyTitle: 'Корзина пуста',
      emptyDesc:
        'Выберите свежий торт в Xolidova Shirinliklari для оформления заказа.',
      browseBtn: 'Перейти к тортам',
      cakesSubtotal: 'Стоимость тортов',
      deliveryFeeLabel: 'Доставка',
      freeLabel: 'Бесплатно',
      subtotal: 'Итого к оплате',
      districtCheckLabel: 'Ваш район проживания',
      farPromptTitle:
        'Сможете ли вы забрать заказ из магазина? Похоже, вы живёте далеко от магазина.',
      farPromptDesc:
        'Магазин находится в Пастдаргомском районе. Для других районов выберите доставку Uzum Tezkor выше или подтвердите самовывоз.',
      farPromptDescPickupOnly:
        'Магазин находится в Пастдаргомском районе, а доставка сейчас отключена. Сможете ли вы забрать торт самостоятельно из магазина?',
      yesCanPickup: 'Да',
      noTooFar: 'Нет',
      farConfirmedNote:
        'Подтверждено: вы заберёте заказ самостоятельно из нашего магазина в Пастдаргоме.',
      farBlockedNote:
        'Выберите доставку Uzum Tezkor выше или подтвердите самовывоз из магазина.',
      farBlockedNotePickupOnly:
        'Доставка сейчас отключена, поэтому для заказа необходим самовывоз из магазина в Пастдаргоме.',
      fulfillmentLabel: 'Способ получения',
      deliveryPausedBannerTitle: 'Служба доставки отключена',
      deliveryPausedBannerDesc:
        'Сейчас доступен только бесплатный самовывоз в Пастдаргомском районе.',
      deliveryDisabledTag: 'Откл.',
      pickupOption: 'Самовывоз из магазина',
      pickupOptionSub: 'Бесплатно · Пастдаргом, Джума',
      localDeliveryOption: 'Доставка по Пастдаргому',
      localDeliveryOptionSub: '20 000 сум · Местный курьер',
      uzumTezkorOption: 'Uzum Tezkor',
      uzumTezkorOptionSub: '25 000 сум · Быстрый курьер',
      paymentLabel: 'Как вы хотите оплатить? (Наличные или карта)',
      cashOption: 'Наличными',
      cashOptionSub: 'Оплата наличными при получении',
      cardOption: 'Картой (Uzcard / Humo)',
      cardOptionSub: 'Перевод на карту или терминал',
      fulfillmentShort: {
        pickup: 'Самовывоз',
        local_delivery: 'Доставка (Пастдаргом)',
        uzum_tezkor: 'Uzum Tezkor',
      },
      paymentShort: {
        cash: 'Наличные',
        card: 'Карта',
      },
      nameLabel: 'Имя и фамилия',
      namePlaceholder: 'Например: Дилшод Каримов',
      phoneLabel: 'Номер телефона (Узбекистан)',
      phonePlaceholder: '+998 90 123 45 67',
      districtLabel: 'Район',
      addressLabel: 'Улица / махалля и дом',
      addressPlaceholder: 'Махалля, улица, дом или ориентир',
      dateLabel: 'Дата получения',
      timeLabel: 'Время получения',
      notesLabel: 'Комментарий к торту (необязательно)',
      notesPlaceholder: 'Надпись или пожелания',
      submitOrder: 'Подтвердить заказ',
      submitting: 'Отправка заказа...',
      errName: 'Введите ваше имя и фамилию.',
      errPhone: 'Введите корректный номер Узбекистана, начиная с +998.',
      errAddress: 'Укажите улицу или махаллю.',
      errDate: 'Выберите дату получения.',
      errLocation:
        'Выберите Uzum Tezkor, Пастдаргомский район или подтвердите самовывоз.',
      errPayment: 'Пожалуйста, выберите оплату наличными или картой.',
      errDeliveryOff:
        'Доставка сейчас отключена. Пожалуйста, выберите самовывоз из магазина.',
      errSubmit:
        'Не удалось отправить заказ. Проверьте данные и попробуйте снова.',
      confirmedTitle: 'Заказ оформлен',
      confirmedDesc:
        'Спасибо! Кондитерская Xolidova Shirinliklari получила заказ и скоро свяжется с вами.',
      orderNumber: 'Номер заказа',
      pickupPoint: 'Адрес магазина',
      scheduledTime: 'Время получения',
      fulfillmentSummaryLabel: 'Способ доставки',
      paymentSummaryLabel: 'Способ оплаты',
      deliveryFeeSummaryLabel: 'Стоимость доставки',
      customerPhone: 'Телефон',
      customerAddress: 'Адрес клиента',
      trackOrdersBtn: 'Статус заказа и доставки',
      doneBtn: 'Вернуться в меню',
    },
    login: {
      backToStore: 'На сайт',
      title: 'Вход и данные клиента',
      subtitle:
        'Заполните имя, номер телефона и Gmail. Если ваши данные есть в списке администраторов, вам откроется панель администратора.',
      nameLabel: 'Имя и фамилия',
      namePlaceholder: 'Ваше имя',
      phoneLabel: 'Номер телефона (+998)',
      phonePlaceholder: '+998 90 123 45 67',
      emailLabel: 'Почта Gmail',
      emailPlaceholder: 'name@gmail.com',
      districtLabel: 'Район',
      addressLabel: 'Адрес',
      addressPlaceholder: 'Махалля / улица в Пастдаргоме',
      continueGoogleBtn: 'Подтвердить и войти через Google',
      saveProfileBtn: 'Сохранить мои данные',
      savingProfile: 'Сохранение...',
      profileSaved: 'Ваши данные сохранены и будут подставляться при заказе.',
      signedInAccount: 'Google-аккаунт',
      adminMatchedNotice: 'Подтверждён доступ администратора.',
      openAdminPanelBtn: 'Открыть админ панель',
      signOutBtn: 'Выйти',
      errFillInfo: 'Пожалуйста, заполните имя, номер телефона и Gmail.',
      errPhone: 'Введите корректный номер Узбекистана, начиная с +998.',
      myOrdersTitle: 'Ваши заказы и доставки',
      myOrdersSubtitle:
        'Отслеживайте текущие заказы и доставленные торты этого аккаунта.',
      noMyOrders: 'В этом аккаунте пока нет оформленных заказов.',
    },
    admin: {
      backToStore: 'На сайт',
      panelTitle: 'Xolidova Shirinliklari — Админ панель',
      signedInAs: 'Вы вошли как',
      ownerBadge: 'Владелец',
      adminRoleBadge: 'Администратор',
      signOut: 'Выйти',
      ordersTab: 'Заказы и доставки',
      cakesTab: 'Управление тортами',
      adminsTab: 'Администраторы',
      searchOrders: 'Поиск по имени, телефону, адресу или Uzum Tezkor...',
      allStatuses: 'Все',
      statuses: {
        new: 'Новый',
        preparing: 'Готовится',
        out_for_delivery: 'В доставке',
        ready: 'Готов к выдаче',
        delivered: 'Доставлен',
        cancelled: 'Отменён',
      },
      noOrders: 'Заказов по этому фильтру нет.',
      colOrder: 'Заказ',
      colCustomer: 'Клиент',
      colPhone: 'Телефон',
      colAddress: 'Адрес',
      colFulfillment: 'Доставка',
      colPayment: 'Оплата',
      colTime: 'Время',
      colTotal: 'Сумма',
      colStatus: 'Статус',
      orderDetailsTitle: 'Детали заказа',
      itemsOrdered: 'Состав заказа',
      cakesSubtotalRow: 'Торты',
      deliveryFeeRow: 'Доставка',
      customerNote: 'Комментарий клиента',
      copyPhone: 'Копировать',
      copied: 'Скопировано',
      seedCakesBtn: 'Загрузить стартовое меню в базу',
      seeding: 'Загрузка...',
      addCakeBtn: 'Добавить торт',
      cakeAvailable: 'В наличии',
      cakeSoldOut: 'Распродано',
      deleteCake: 'Удалить',
      confirmDelete: 'Подтвердить',
      cancel: 'Отмена',
      saveCake: 'Сохранить торт',
      cakeModalTitle: 'Новый торт в каталог',
      cakeNameEn: 'Название (English)',
      cakeNameRu: 'Название (Русский)',
      cakeNameUz: 'Название (O‘zbekcha)',
      cakeDescEn: 'Описание (English)',
      cakeDescRu: 'Описание (Русский)',
      cakeDescUz: 'Описание (O‘zbekcha)',
      cakePrice: 'Цена (сум)',
      cakeWeight: 'Вес (граммы)',
      cakeCategory: 'Категория',
      cakeImage: 'Фотография',
      totalOrdersStat: 'Всего заказов',
      newOrdersStat: 'Новые заказы',
      deliveredOrdersStat: 'Доставлено',
      revenueStat: 'Оборот заказов',
      activeCakesStat: 'Тортов в меню',
      adminsTitle: 'Администраторы магазина',
      adminsSubtitle:
        'Как владелец вы можете добавлять администраторов и менять их имя, номер телефона и Gmail.',
      addAdminBtn: 'Добавить админа',
      editAdminTitle: 'Редактировать админа',
      adminNameLabel: 'Имя администратора',
      adminPhoneLabel: 'Номер телефона (+998)',
      adminEmailLabel: 'Gmail адрес',
      saveAdminBtn: 'Сохранить',
      ownerLabel: 'Владелец магазина (главный)',
      noExtraAdmins: 'Дополнительные администраторы пока не добавлены.',
      editBtn: 'Изменить',
      removeBtn: 'Удалить',
      farFromStoreTag: 'Подтверждён самовывоз (вне Пастдаргома)',
      advanceStatusBtn: 'Далее',
      activeFilterLabel: 'Активные',
      resetFilterBtn: 'Показать все заказы',
      orderUpdateErr: 'Не удалось обновить статус заказа. Попробуйте снова.',
      cancelReasonColLabel: 'Причина отмены',
      cancelledByCustomer: 'Отменён клиентом',
      cancelledByAdmin: 'Отменён магазином',
      deliveryToggleLabel: 'Служба доставки',
      deliveryOnBadge: 'ВКЛ',
      deliveryOffBadge: 'ВЫКЛ',
      deliveryTurnOnBtn: 'Включить доставку',
      deliveryTurnOffBtn: 'Отключить доставку',
      deliveryToggleHintOn:
        'Местная доставка и Uzum Tezkor доступны клиентам при оформлении.',
      deliveryToggleHintOff:
        'Доставка отключена — клиенты могут оформлять только самовывоз.',
      deliveryToggleErr:
        'Не удалось обновить настройку доставки. Попробуйте снова.',
    },
    security: {
      warningBannerTitle: 'Предупреждение о подозрительной активности',
      warningAcknowledgeBtn: 'Понятно',
      warningModalSubtitle:
        'Уведомление от администрации Xolidova Shirinliklari. Пожалуйста, ознакомьтесь перед продолжением.',
      warningSourceAuto: 'Автоматическое предупреждение',
      warningSourceOwner: 'Сообщение от владельца магазина',
      warningFromStoreLabel: 'Предупреждение магазина',
      bannedScreenTitle: 'Доступ заблокирован',
      bannedScreenSubtitle:
        'Этот аккаунт и IP-адрес заблокированы владельцем Xolidova Shirinliklari.',
      bannedReasonLabel: 'Причина',
      bannedIpLabel: 'IP-адрес',
      securityTab: 'Блокировки (Владелец)',
      ownerCommandTitle: 'Контроль безопасности и блокировки',
      ownerCommandSubtitle:
        'Отслеживайте резкое изменение поведения клиентов, отправляйте предупреждения и блокируйте аккаунты вместе с IP-адресом.',
      sendWarningBtn: 'Отправить предупреждение',
      banAccountAndIpBtn: 'Забанить аккаунт и IP',
      unbanBtn: 'Разбанить',
      manualBanTitle: 'Заблокировать аккаунт и IP',
      banEmailLabel: 'Email клиента (необязательно)',
      banUidLabel: 'UID клиента (необязательно)',
      banIpLabel: 'IP-адрес клиента',
      banReasonLabel: 'Причина',
      banReasonPlaceholder: 'Подозрительные заказы / спам',
      defaultBanReason: 'Заблокирован владельцем из-за подозрительной активности.',
      defaultWarnReason:
        'Предупреждение: замечено резкое подозрительное поведение. Пожалуйста, оформляйте заказы корректно.',
      warnModalTitle: 'Отправить предупреждение клиенту',
      warnMessageLabel: 'Текст предупреждения',
      warnMessagePlaceholder: 'Укажите причину предупреждения...',
      alertsSectionTitle: 'Предупреждения и резкое изменение поведения',
      noAlerts: 'Подозрительной активности пока не зафиксировано.',
      bannedAccountsTitle: 'Заблокированные аккаунты',
      noBannedAccounts: 'Заблокированных аккаунтов нет.',
      bannedIpsTitle: 'Заблокированные IP-адреса',
      noBannedIps: 'Заблокированных IP-адресов нет.',
      customerIpLabel: 'IP клиента',
      warningSentSuccess: 'Предупреждение отправлено клиенту.',
      bannedSuccess: 'Аккаунт и IP клиента заблокированы.',
      detectedIpsTitle: 'Обнаруженные IP клиентов (онлайн)',
      detectedIpsSubtitle: 'IP-адреса посетителей и клиентов, определённые сервером.',
      noDetectedIps: 'IP-адреса клиентов пока не зафиксированы.',
      requestsLabel: 'действий',
    },
    ordersTracker: {
      pageTitle: 'Мои заказы и статус доставки',
      pageSubtitle: 'Следите за каждым тортом от выпечки до доставки, просматривайте статус доставленных позиций или отменяйте заказ.',
      filterAll: 'Все',
      filterActive: 'Активные',
      filterDelivered: 'Доставлены',
      filterCancelled: 'Отменены',
      signInPromptTitle: 'Войдите через Google для отслеживания и отмены заказов',
      signInPromptDesc: 'Авторизованные клиенты видят статус каждого товара и могут отменить активный заказ с указанием причины.',
      deliveredItemsHeading: 'Товары и статус доставки',
      itemStatusPrefix: 'Статус',
      progressReceived: 'Принят',
      progressPreparing: 'Готовится',
      progressOnWay: 'В доставке',
      progressReady: 'Готов к выдаче',
      progressDelivered: 'Доставлен',
      cancelOrderBtn: 'Отменить заказ',
      cancelReasonTitle: 'Почему вы отменяете заказ?',
      cancelReasonSubtitle: 'Пожалуйста, укажите причину, чтобы Xolidova Shirinliklari стала ещё лучше.',
      cancelReasonPlaceholder: 'Напишите причину отмены...',
      quickCancelReasons: [
        'Оформил(а) по ошибке',
        'Нужен другой торт или другое время',
        'Доставка занимает больше времени',
        'Изменились планы',
      ],
      confirmCancelBtn: 'Подтвердить отмену',
      cancellingBtn: 'Отмена...',
      keepOrderBtn: 'Не отменять',
      errCancelReason: 'Пожалуйста, укажите причину отмены (минимум 3 символа).',
      errCancelSubmit: 'Не удалось отменить заказ. Обновите страницу и попробуйте снова.',
      cancelledByYou: 'Отменено вами',
      cancelledByStore: 'Отменено магазином',
      cancelReasonLabel: 'Причина',
      guestOrdersTitle: 'Недавние заказы на этом устройстве',
      guestOrdersDesc: 'Заказы без входа показывают статус доставки после выполнения. Войдите выше, чтобы управлять или отменять.',
    },
    footer: {
      rights: 'Xolidova Shirinliklari',
      city: 'Пастдаргомский район, Самарканд · Самовывоз, доставка и Uzum Tezkor',
    },
  },

  uz: {
    brandName: 'Xolidova Shirinliklari',
    announcement:
      'Pastdarg‘om va Samarqand · Olib ketish, yetkazib berish va Uzum Tezkor · Naqd yoki karta',
    nav: {
      menu: 'Tortlar',
      pickup: 'Yetkazish',
      deliveries: 'Yetkazilgan',
      myOrders: 'Buyurtmalarim',
      atelier: 'Biz haqimizda',
      loginAdmin: 'Kirish',
      adminBadge: 'Admin panel',
      bag: 'Savat',
    },
    hero: {
      locationLine: 'Pastdarg‘om tumani, Samarqand, O‘zbekiston',
      title: 'Xolidova Shirinliklari — qo‘lda tayyorlangan nafis tortlar.',
      subtitle:
        'Pastdarg‘om tumanida har kuni yangi pishiriladi. Do‘kondan bepul olib ketish, tuman bo‘ylab kuryer yoki Samarqand bo‘ylab Uzum Tezkor orqali buyurtma bering.',
      browseCta: 'Tortlarni ko‘rish',
      pickupCta: 'Yetkazib berish usullari',
      pickupLabel: 'Do‘kon manzili',
      pickupValue: 'Pastdarg‘om tumani, Juma · Samarqand',
      deliveryLabel: 'Yetkazib berish',
      deliveryValue: 'Mahalliy kuryer va Uzum Tezkor',
      deliveryPausedValue: 'Faqat olib ketish (yetkazish o‘chiq)',
      hoursLabel: 'Ish vaqti',
      hoursValue: '10:00 – 20:00',
    },
    catalog: {
      heading: 'Tortlar to‘plami',
      subheading:
        'Tortni tanlang, olib ketish, mahalliy yetkazish yoki Uzum Tezkor hamda naqd/karta to‘lovini belgilang.',
      all: 'Barcha tortlar',
      categories: {
        classic: 'Klassik',
        signature: 'Maxsus',
        chocolate: 'Shokoladli',
        fruit: 'Mevali',
      },
      addToBag: 'Savatga',
      addedToBag: 'Qo‘shildi',
      soldOut: 'Tugagan',
      viewDetails: 'Batafsil',
      noCakes: 'Bu bo‘limda hozircha tortlar yo‘q.',
    },
    detail: {
      weight: 'Vazni',
      fulfillment: 'Topshirish usuli',
      fulfillmentNote:
        'Do‘kondan olib ketish (Bepul) · Pastdarg‘om kuryeri · Uzum Tezkor',
      quantity: 'Soni',
      add: 'Savatga qo‘shish',
      close: 'Yopish',
    },
    pickupSection: {
      title: 'Yetkazib berish, Uzum Tezkor va olib ketish',
      subtitle:
        'Pastdarg‘om tumani bo‘ylab kuryer orqali, Samarqand bo‘ylab esa Uzum Tezkor xizmati bilan yetkazamiz. Tuman tashqarisida bo‘lsangiz, Uzum Tezkor yoki do‘kondan olib ketishni tanlang.',
      step1Title: '01. Tortni tanlang',
      step1Desc:
        'Katalogdan tort tanlab savatga qo‘shing va bayram tabrigi yozuvini kiriting.',
      step2Title: '02. Yetkazish va to‘lovni tanlang',
      step2Desc:
        'Do‘kondan olib ketish, Pastdarg‘om kuryeri yoki Uzum Tezkor’ni hamda naqd yoki karta to‘lovini tanlang.',
      step3Title: '03. Yangi holda qabul qiling',
      step3Desc:
        'Buyurtmangiz holatini tayyorlanishidan yetkazib berilgunigacha kuzatib boring.',
      addressLabel: 'Do‘kon manzili',
      addressValue: 'Pastdarg‘om tumani, Juma markazi, Samarqand, O‘zbekiston',
      deliveryNoticeTitle: 'Uzum Tezkor va mahalliy kuryer faol',
      deliveryNoticeDesc:
        'Pastdarg‘om bo‘ylab kuryer (20 000 so‘m) va Samarqand bo‘ylab Uzum Tezkor (25 000 so‘m) har kuni 10:00 dan 20:00 gacha ishlaydi.',
      deliveryPausedTitle: 'Yetkazib berish vaqtincha o‘chirilgan',
      deliveryPausedDesc:
        'Hozirda yetkazib berish xizmati o‘chirilgan. Buyurtmalarni Pastdarg‘om tumanidagi do‘kondan bepul olib ketishingiz mumkin (10:00 – 20:00).',
    },
    deliveriesSection: {
      title: 'Yaqinda yetkazilgan tortlar',
      subtitle:
        'Pastdarg‘om va Samarqanddagi mijozlarga Uzum Tezkor, kuryer va do‘kon orqali yetkazib berilgan buyurtmalar.',
      emptyNote:
        'Yetkazib berilgan buyurtmalar tasdiqlangach shu yerda ko‘rinadi.',
      paidWith: 'To‘lov',
      viaLabel: 'orqali',
    },
    atelier: {
      title: 'Pastdarg‘omdagi nafis uy shirinliklari.',
      body1:
        'Xolidova Shirinliklari’da har bir tort sizning buyurtma kuningiz tongida tog‘ asali, pista, yangi anjir va qora shokoladdan tayyorlanadi.',
      body2:
        'Tezkor buyurtma berish va yetkazilgan buyurtmalarni kuzatish uchun ismingiz, telefon raqamingiz va Gmail manzilingiz bilan kiring. Adminlar ro‘yxatidagi hisoblar Admin panelini ochadi.',
      stat1Label: 'Xizmat hududi',
      stat1Value: 'Pastdarg‘om va Samarqand',
      stat2Label: 'Kuryer xizmati',
      stat2Value: 'Mahalliy va Uzum Tezkor',
      stat3Label: 'To‘lov va tillar',
      stat3Value: 'Naqd / Karta · UZ · RU · EN',
    },
    cart: {
      title: 'Buyurtma savati',
      emptyTitle: 'Savat bo‘sh',
      emptyDesc:
        'Buyurtma berish uchun Xolidova Shirinliklari menyusidan tort tanlang.',
      browseBtn: 'Tortlarni ko‘rish',
      cakesSubtotal: 'Tortlar narxi',
      deliveryFeeLabel: 'Yetkazib berish',
      freeLabel: 'Bepul',
      subtotal: 'Jami summa',
      districtCheckLabel: 'Yashash tumaningiz',
      farPromptTitle:
        'Do‘kondan o‘zingiz olib keta olasizmi? Siz do‘kondan uzoqroqda yashaysiz shekilli.',
      farPromptDesc:
        'Do‘konimiz Pastdarg‘om tumanida joylashgan. Tuman tashqarisiga yuqoridan Uzum Tezkor orqali yetkazamiz yoki do‘kondan o‘zingiz olib ketishingiz mumkin.',
      farPromptDescPickupOnly:
        'Do‘konimiz Pastdarg‘om tumanida joylashgan va yetkazib berish hozircha o‘chirilgan. Tortni do‘konimizdan o‘zingiz olib keta olasizmi?',
      yesCanPickup: 'Ha',
      noTooFar: 'Yo‘q',
      farConfirmedNote:
        'Tasdiqlandi: buyurtmangizni Pastdarg‘omdagi do‘konimizdan o‘zingiz olib ketasiz.',
      farBlockedNote:
        'Davom etish uchun yuqorida Uzum Tezkor’ni tanlang yoki do‘kondan olib ketishni tasdiqlang.',
      farBlockedNotePickupOnly:
        'Yetkazib berish hozircha o‘chirilgani sababli buyurtma berish uchun Pastdarg‘omdagi do‘kondan olib ketish talab qilinadi.',
      fulfillmentLabel: 'Yetkazib berish yoki olib ketish',
      deliveryPausedBannerTitle: 'Yetkazib berish xizmati o‘chirilgan',
      deliveryPausedBannerDesc:
        'Hozirda faqat Pastdarg‘om tumanidagi do‘kondan bepul olib ketish mavjud.',
      deliveryDisabledTag: 'O‘chiq',
      pickupOption: 'Do‘kondan olib ketish',
      pickupOptionSub: 'Bepul · Pastdarg‘om, Juma',
      localDeliveryOption: 'Pastdarg‘om kuryeri',
      localDeliveryOptionSub: '20 000 so‘m · Tuman ichida',
      uzumTezkorOption: 'Uzum Tezkor',
      uzumTezkorOptionSub: '25 000 so‘m · Tezkor kuryer',
      paymentLabel: 'Qanday to‘laysiz? (Naqd yoki karta)',
      cashOption: 'Naqd pul',
      cashOptionSub: 'Qabul qilishda naqd to‘lash',
      cardOption: 'Karta (Uzcard / Humo)',
      cardOptionSub: 'Karta o‘tkazmasi yoki terminal',
      fulfillmentShort: {
        pickup: 'Olib ketish',
        local_delivery: 'Pastdarg‘om kuryeri',
        uzum_tezkor: 'Uzum Tezkor',
      },
      paymentShort: {
        cash: 'Naqd',
        card: 'Karta',
      },
      nameLabel: 'Ism va familiya',
      namePlaceholder: 'Masalan: Dilshod Karimov',
      phoneLabel: 'Telefon raqami (O‘zbekiston)',
      phonePlaceholder: '+998 90 123 45 67',
      districtLabel: 'Tuman',
      addressLabel: 'Mahalla, ko‘cha va uy manzili',
      addressPlaceholder: 'Mahalla, ko‘cha, uy raqami yoki mo‘ljal',
      dateLabel: 'Sana',
      timeLabel: 'Vaqt',
      notesLabel: 'Qo‘shimcha izoh (ixtiyoriy)',
      notesPlaceholder: 'Tort ustiga yozuv yoki istaklar',
      submitOrder: 'Buyurtmani tasdiqlash',
      submitting: 'Yuborilmoqda...',
      errName: 'Iltimos, ism va familiyangizni kiriting.',
      errPhone: '+998 bilan boshlanuvchi to‘g‘ri telefon raqamini kiriting.',
      errAddress: 'Iltimos, mahalla yoki ko‘cha manzilingizni kiriting.',
      errDate: 'Sanani tanlang.',
      errLocation:
        'Iltimos, Uzum Tezkor’ni tanlang, Pastdarg‘om tumanini belgilang yoki do‘kondan olib ketishni tasdiqlang.',
      errPayment: 'Iltimos, Naqd yoki Karta to‘lov usulini tanlang.',
      errDeliveryOff:
        'Yetkazib berish hozircha o‘chirilgan. Iltimos, do‘kondan olib ketishni tanlang.',
      errSubmit:
        'Buyurtmani yuborib bo‘lmadi. Ma’lumotlarni tekshirib qayta urining.',
      confirmedTitle: 'Buyurtma qabul qilindi',
      confirmedDesc:
        'Rahmat! Xolidova Shirinliklari buyurtmangizni oldi va tez orada bog‘lanadi.',
      orderNumber: 'Buyurtma raqami',
      pickupPoint: 'Do‘kon manzili',
      scheduledTime: 'Belgilangan vaqt',
      fulfillmentSummaryLabel: 'Yetkazish usuli',
      paymentSummaryLabel: 'To‘lov turi',
      deliveryFeeSummaryLabel: 'Yetkazish haqi',
      customerPhone: 'Telefon',
      customerAddress: 'Mijoz manzili',
      trackOrdersBtn: 'Buyurtma va yetkazish holatini ko‘rish',
      doneBtn: 'Menyuga qaytish',
    },
    login: {
      backToStore: 'Do‘konga qaytish',
      title: 'Kirish va shaxsiy ma’lumotlar',
      subtitle:
        'Ismingiz, telefon raqamingiz va Gmail manzilingizni kiriting. Agar hisobingiz Admin ro‘yxatida bo‘lsa, Admin paneli avtomatik ochiladi.',
      nameLabel: 'Ism va familiya',
      namePlaceholder: 'To‘liq ismingiz',
      phoneLabel: 'Telefon raqami (+998)',
      phonePlaceholder: '+998 90 123 45 67',
      emailLabel: 'Gmail manzili',
      emailPlaceholder: 'name@gmail.com',
      districtLabel: 'Tuman',
      addressLabel: 'Manzil',
      addressPlaceholder: 'Pastdarg‘omdagi mahalla / ko‘cha',
      continueGoogleBtn: 'Google orqali tasdiqlash va kirish',
      saveProfileBtn: 'Ma’lumotlarni saqlash',
      savingProfile: 'Saqlanmoqda...',
      profileSaved:
        'Ma’lumotlaringiz saqlandi va buyurtmada avtomatik to‘ldiriladi.',
      signedInAccount: 'Google hisobi',
      adminMatchedNotice: 'Hisobingiz uchun Admin ruxsati tasdiqlandi.',
      openAdminPanelBtn: 'Admin panelini ochish',
      signOutBtn: 'Chiqish',
      errFillInfo:
        'Avval ismingiz, telefon raqamingiz va Gmail manzilingizni kiriting.',
      errPhone: '+998 bilan boshlanuvchi to‘g‘ri telefon raqamini kiriting.',
      myOrdersTitle: 'Buyurtmalarim va yetkazilganlar',
      myOrdersSubtitle:
        'Ushbu hisob orqali berilgan faol va yetkazilgan buyurtmalaringiz.',
      noMyOrders: 'Ushbu hisobda hozircha buyurtmalar yo‘q.',
    },
    admin: {
      backToStore: 'Do‘konga qaytish',
      panelTitle: 'Xolidova Shirinliklari — Admin paneli',
      signedInAs: 'Kirilgan hisob',
      ownerBadge: 'Egasi (Owner)',
      adminRoleBadge: 'Admin',
      signOut: 'Chiqish',
      ordersTab: 'Buyurtma va yetkazish',
      cakesTab: 'Tortlarni boshqarish',
      adminsTab: 'Adminlar jamoasi',
      searchOrders: 'Ism, telefon, manzil yoki Uzum Tezkor bo‘yicha qidirish...',
      allStatuses: 'Barchasi',
      statuses: {
        new: 'Yangi',
        preparing: 'Tayyorlanmoqda',
        out_for_delivery: 'Yo‘lda (kuryer)',
        ready: 'Olib ketishga tayyor',
        delivered: 'Yetkazildi',
        cancelled: 'Bekor qilindi',
      },
      noOrders: 'Bu filtr bo‘yicha buyurtmalar topilmadi.',
      colOrder: 'Buyurtma',
      colCustomer: 'Mijoz',
      colPhone: 'Telefon',
      colAddress: 'Manzil',
      colFulfillment: 'Yetkazish',
      colPayment: 'To‘lov',
      colTime: 'Vaqt',
      colTotal: 'Summa',
      colStatus: 'Holat',
      orderDetailsTitle: 'Buyurtma tafsilotlari',
      itemsOrdered: 'Buyurtma tarkibi',
      cakesSubtotalRow: 'Tortlar narxi',
      deliveryFeeRow: 'Yetkazib berish',
      customerNote: 'Mijoz izohi',
      copyPhone: 'Nusxa olish',
      copied: 'Nusxalandi',
      seedCakesBtn: 'Boshlang‘ich menyuni bazaga yuklash',
      seeding: 'Yuklanmoqda...',
      addCakeBtn: 'Yangi tort qo‘shish',
      cakeAvailable: 'Sotuvda bor',
      cakeSoldOut: 'Tugagan',
      deleteCake: 'O‘chirish',
      confirmDelete: 'Tasdiqlash',
      cancel: 'Bekor qilish',
      saveCake: 'Tortni saqlash',
      cakeModalTitle: 'Katalogga tort qo‘shish',
      cakeNameEn: 'Nomi (English)',
      cakeNameRu: 'Nomi (Русский)',
      cakeNameUz: 'Nomi (O‘zbekcha)',
      cakeDescEn: 'Tavsif (English)',
      cakeDescRu: 'Tavsif (Русский)',
      cakeDescUz: 'Tavsif (O‘zbekcha)',
      cakePrice: 'Narxi (so‘m)',
      cakeWeight: 'Vazni (gramm)',
      cakeCategory: 'Toifa',
      cakeImage: 'Rasm tanlash',
      totalOrdersStat: 'Jami buyurtmalar',
      newOrdersStat: 'Yangi buyurtmalar',
      deliveredOrdersStat: 'Yetkazilgan',
      revenueStat: 'Buyurtmalar hajmi',
      activeCakesStat: 'Faol tortlar',
      adminsTitle: 'Do‘kon adminlari',
      adminsSubtitle:
        'Do‘kon egasi sifatida yangi adminlar qo‘shishingiz va ularning ismi, telefoni hamda Gmailini tahrirlashingiz mumkin.',
      addAdminBtn: 'Admin qo‘shish',
      editAdminTitle: 'Adminni tahrirlash',
      adminNameLabel: 'Admin ismi',
      adminPhoneLabel: 'Telefon raqami (+998)',
      adminEmailLabel: 'Gmail manzili',
      saveAdminBtn: 'Adminni saqlash',
      ownerLabel: 'Do‘kon egasi (Asosiy)',
      noExtraAdmins: 'Hozircha qo‘shimcha adminlar qo‘shilmagan.',
      editBtn: 'Tahrirlash',
      removeBtn: 'O‘chirish',
      farFromStoreTag: 'Do‘kondan olib ketish tasdiqlangan (tashqarida)',
      advanceStatusBtn: 'Keyingi',
      activeFilterLabel: 'Faol',
      resetFilterBtn: 'Barchasini ko‘rish',
      orderUpdateErr: 'Buyurtma holatini yangilab bo‘lmadi. Qayta urining.',
      cancelReasonColLabel: 'Bekor qilish sababi',
      cancelledByCustomer: 'Mijoz bekor qilgan',
      cancelledByAdmin: 'Do‘kon bekor qilgan',
      deliveryToggleLabel: 'Yetkazib berish xizmati',
      deliveryOnBadge: 'YOQILGAN',
      deliveryOffBadge: 'O‘CHIRILGAN',
      deliveryTurnOnBtn: 'Yetkazishni yoqish',
      deliveryTurnOffBtn: 'Yetkazishni o‘chirish',
      deliveryToggleHintOn:
        'Mahalliy kuryer va Uzum Tezkor mijozlar uchun yoqilgan.',
      deliveryToggleHintOff:
        'Yetkazib berish o‘chirilgan — mijozlar faqat do‘kondan olib ketishga buyurtma bera oladi.',
      deliveryToggleErr:
        'Yetkazib berish holatini o‘zgartirib bo‘lmadi. Qayta urining.',
    },
    security: {
      warningBannerTitle: 'G‘ayrioddiy faollik haqida ogohlantirish',
      warningAcknowledgeBtn: 'Tushunarli',
      warningModalSubtitle:
        'Xolidova Shirinliklari do‘kon ma’muriyatidan ogohlantirish. Davom etishdan oldin diqqat bilan o‘qing.',
      warningSourceAuto: 'Avtomatik xavfsizlik ogohlantirishi',
      warningSourceOwner: 'Do‘kon egasidan xabar',
      warningFromStoreLabel: 'Do‘kon ogohlantirishi',
      bannedScreenTitle: 'Kirish bloklandi',
      bannedScreenSubtitle:
        'Ushbu hisob va IP manzil Xolidova Shirinliklari egasi tomonidan bloklangan.',
      bannedReasonLabel: 'Sabab',
      bannedIpLabel: 'IP manzil',
      securityTab: 'Xavfsizlik va Ban (Egasi)',
      ownerCommandTitle: 'Xavfsizlik va bloklash buyruqlari',
      ownerCommandSubtitle:
        'Mijozlarning keskin o‘zgargan xatti-harakatlarini kuzating, ogohlantirish yuboring hamda hisob va IP manzilini bloklang.',
      sendWarningBtn: 'Ogohlantirish yuborish',
      banAccountAndIpBtn: 'Hisob va IP ni ban qilish',
      unbanBtn: 'Blokdan chiqarish',
      manualBanTitle: 'Mijoz hisobi va IP manzilini ban qilish',
      banEmailLabel: 'Mijoz Gmaili (ixtiyoriy)',
      banUidLabel: 'Mijoz UID (ixtiyoriy)',
      banIpLabel: 'Mijoz IP manzili',
      banReasonLabel: 'Sabab',
      banReasonPlaceholder: 'Shubhali buyurtmalar / spam faoliyat',
      defaultBanReason: 'Shubhali faollik sababli do‘kon egasi tomonidan bloklandi.',
      defaultWarnReason:
        'Ogohlantirish: harakatlaringizda keskin g‘ayrioddiy o‘zgarish aniqlandi. Iltimos, tartibli buyurtma bering.',
      warnModalTitle: 'Mijozga ogohlantirish yuborish',
      warnMessageLabel: 'Ogohlantirish matni',
      warnMessagePlaceholder: 'Ogohlantirish sababini yozing...',
      alertsSectionTitle: 'Ogohlantirishlar va shubhali harakatlar',
      noAlerts: 'Hozircha shubhali harakatlar qayd etilmagan.',
      bannedAccountsTitle: 'Bloklangan hisoblar',
      noBannedAccounts: 'Bloklangan hisoblar yo‘q.',
      bannedIpsTitle: 'Bloklangan IP manzillar',
      noBannedIps: 'Bloklangan IP manzillar yo‘q.',
      customerIpLabel: 'Mijoz IP',
      warningSentSuccess: 'Mijozga ogohlantirish yuborildi.',
      bannedSuccess: 'Mijoz hisobi va IP manzili bloklandi.',
      detectedIpsTitle: 'Aniqlangan mijoz IP manzillari (Jonli)',
      detectedIpsSubtitle: 'Server tomonidan aniqlangan mijozlar va tashrif buyuruvchilar IP manzillari.',
      noDetectedIps: 'Hozircha mijoz IP manzillari aniqlanmadi.',
      requestsLabel: 'amal',
    },
    ordersTracker: {
      pageTitle: 'Buyurtmalarim va yetkazib berish holati',
      pageSubtitle: 'Har bir tortning tayyorlanishidan yetkazilishigacha holatini ko‘ring yoki faol buyurtmani bekor qiling.',
      filterAll: 'Barchasi',
      filterActive: 'Faol',
      filterDelivered: 'Yetkazildi',
      filterCancelled: 'Bekor qilingan',
      signInPromptTitle: 'Jonli kuzatish va bekor qilish uchun Google bilan kiring',
      signInPromptDesc: 'Tizimga kirgan mijozlar har bir mahsulot holatini ko‘rishi va sabab ko‘rsatib buyurtmani bekor qilishi mumkin.',
      deliveredItemsHeading: 'Mahsulotlar va yetkazish holati',
      itemStatusPrefix: 'Holat',
      progressReceived: 'Qabul qilindi',
      progressPreparing: 'Tayyorlanmoqda',
      progressOnWay: 'Yo‘lda',
      progressReady: 'Olib ketishga tayyor',
      progressDelivered: 'Yetkazildi',
      cancelOrderBtn: 'Buyurtmani bekor qilish',
      cancelReasonTitle: 'Nega buyurtmani bekor qilyapsiz?',
      cancelReasonSubtitle: 'Xizmatimizni yaxshilash uchun sababini bizga yozib qoldiring.',
      cancelReasonPlaceholder: 'Bekor qilish sababini yozing...',
      quickCancelReasons: [
        'Adashib buyurtma berdim',
        'Boshqa tort yoki boshqa vaqt kerak',
        'Yetkazib berish uzoq cho‘zilmoqda',
        'Rejalarim o‘zgardi',
      ],
      confirmCancelBtn: 'Bekor qilishni tasdiqlash',
      cancellingBtn: 'Bekor qilinmoqda...',
      keepOrderBtn: 'Bekor qilmaslik',
      errCancelReason: 'Iltimos, bekor qilish sababini yozing (kamida 3 ta belgi).',
      errCancelSubmit: 'Buyurtmani bekor qilib bo‘lmadi. Sahifani yangilab qayta urining.',
      cancelledByYou: 'Siz bekor qildingiz',
      cancelledByStore: 'Do‘kon bekor qildi',
      cancelReasonLabel: 'Sabab',
      guestOrdersTitle: 'Ushbu qurilmadagi so‘nggi buyurtmalar',
      guestOrdersDesc: 'Kirmasdan berilgan buyurtmalar yetkazilgach shu yerda ko‘rinadi. Boshqarish va bekor qilish uchun yuqoridan kiring.',
    },
    footer: {
      rights: 'Xolidova Shirinliklari',
      city: 'Pastdarg‘om tumani, Samarqand · Olib ketish, yetkazish va Uzum Tezkor',
    },
  },
};
