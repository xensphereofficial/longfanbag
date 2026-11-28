import type { LanguageCode } from '../types/baglongfan';
import { AR_LOCALE, ES_LOCALE, FR_LOCALE, RU_LOCALE, ZH_LOCALE } from './locales';
import { FA_LOCALE, HI_LOCALE, UR_LOCALE } from './localesSouthAsiaMiddleEast';
import { DE_LOCALE, ID_LOCALE, MS_LOCALE, TH_LOCALE } from './localesEuropeSeAsia';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  country?: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', dir: 'ltr', country: 'Global' },
  { code: 'zh', label: '中文', shortLabel: '中文', dir: 'ltr', country: 'China' },
  { code: 'hi', label: 'हिन्दी', shortLabel: 'HI', dir: 'ltr', country: 'India' },
  { code: 'ur', label: 'اردو', shortLabel: 'UR', dir: 'rtl', country: 'Pakistan' },
  { code: 'fa', label: 'دری / فارسی', shortLabel: 'FA', dir: 'rtl', country: 'Afghanistan' },
  { code: 'ar', label: 'العربية', shortLabel: 'AR', dir: 'rtl', country: 'Egypt' },
  { code: 'es', label: 'Español', shortLabel: 'ES', dir: 'ltr', country: 'Spain' },
  { code: 'de', label: 'Deutsch', shortLabel: 'DE', dir: 'ltr', country: 'Germany' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', dir: 'ltr', country: 'France' },
  { code: 'id', label: 'Bahasa Indonesia', shortLabel: 'ID', dir: 'ltr', country: 'Indonesia' },
  { code: 'th', label: 'ไทย', shortLabel: 'TH', dir: 'ltr', country: 'Thailand' },
  { code: 'ms', label: 'Bahasa Melayu', shortLabel: 'MS', dir: 'ltr', country: 'Malaysia' },
  { code: 'ru', label: 'Русский', shortLabel: 'RU', dir: 'ltr', country: 'Russia' },
];

export interface UiStrings {
  navHome: string;
  navResources: string;
  mobileGetQuote: string;
  chatOnWhatsApp: string;
  topBarTagline: string;
  quickLinks: string;
  wechatLabel: string;
  followUs: string;
  exploreProducts: string;
  way2Note: string;
  viewAllModels: string;
  aboutBrand: string;
  processSubtext: string;
  swipeSteps: string;
  learnMoreProcess: string;
  customDevHeading: string;
  exploreCapabilities: string;
  destEyebrow: string;
  destHeading: string;
  destSubtext: string;
  destLink: string;
  guidesEyebrow: string;
  guidesHeading: string;
  guidesSubtext: string;
  swipeGuides: string;
  viewAllArticles: string;
  readArticle: string;
  viewAllFaqs: string;
  ctaBannerHeading: string;
  ctaBannerBody: string;
  ctaTrust1: string;
  ctaTrust2: string;
  ctaTrust3: string;
  showingStylesPrefix: string;
  showingStylesSuffix: string;
  searchPlaceholder: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  noMatchesPrefix: string;
  noMatchesHint: string;
  resetFilters: string;
  customBannerEyebrow: string;
  customBannerHeading: string;
  customBannerBody: string;
  viewSpecSheet: string;
  allReferenceStyles: string;
  pdfCatalogShort: string;
  indicativeWholesalePrice: string;
  askOnWhatsApp: string;
  customLogoFabricOption: string;
  sampleAvailableOption: string;
  specSheetTitle: string;
  refColoursLabel: string;
  configurableFabricsLabel: string;
  logoBrandingLabel: string;
  exportPackagingLabel: string;
  typicalMarketUseLabel: string;
  moqLeadTimeLabel: string;
  defaultMoqNote: string;
  otherReferenceSilhouettes: string;
  referenceStyleFallback: string;
  studioCards: Array<{ label: string; title: string; body: string }>;
  whyUsBottomHeading: string;
  whyUsBottomBody: string;
  whyUsBullet1: string;
  whyUsBullet2: string;
  processEyebrow: string;
  processPageSubtext: string;
  stageLabel: string;
  processDeliverables: string[][];
  processBottomPrompt: string;
  resourcesHeading: string;
  resourcesSubtext: string;
  allGuides: string;
  keyBuyerTakeaways: string;
  guideCtaPrompt: string;
  destSectionHeading: string;
  destSectionSubtext: string;
  requestQuoteForPrefix: string;
  faqEyebrow: string;
  faqPageSubtext: string;
  extraFaqs: Array<{ q: string; a: string }>;
  faqBottomHeading: string;
  faqBottomSubtext: string;
  contactEyebrow: string;
  contactTitle: string;
  contactSubtitle: string;
  officeShowroomLabel: string;
  phoneLabel: string;
  emailLabel: string;
  businessHoursLabel: string;
  chatDirectlyWhatsApp: string;
  contactFormHeading: string;
  contactSuccessTitle: string;
  contactSuccessBody: string;
  sendAnotherMessage: string;
  fieldSubject: string;
  subjectPlaceholder: string;
  contactMessagePlaceholder: string;
  sendingBtn: string;
  sendMessageBtn: string;
  quoteEyebrow: string;
  browseProducts: string;
  quoteIncludesHeading: string;
  quoteIncludesPoints: string[];
  directWhatsAppHeading: string;
  chooseFilesBtn: string;
  placeholderBagType: string;
  placeholderMaterial: string;
  placeholderSize: string;
  placeholderColors: string;
  placeholderLogo: string;
  placeholderTargetPrice: string;
  placeholderMarket: string;
  placeholderModNotes: string;
  placeholderQty: string;
  placeholderCompany: string;
  placeholderFullName: string;
  placeholderMessage: string;
}

export interface TranslationDict {
  navProducts: string;
  navWhyUs: string;
  navProcess: string;
  navFaq: string;
  navContact: string;
  headerWhatsApp: string;
  headerRequestQuote: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtext: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroCatalogCta: string;
  heroNoCartNote: string;
  valueProps: string[];
  twoWaysEyebrow: string;
  twoWaysHeading: string;
  twoWaysSubtext: string;
  way1Index: string;
  way1Tag: string;
  way1Title: string;
  way1Points: string[];
  way1Cta: string;
  way2Index: string;
  way2Tag: string;
  way2Title: string;
  way2Points: string[];
  way2Cta: string;
  collectionEyebrow: string;
  collectionHeading: string;
  collectionSubtext: string;
  collectionNotice: string;
  downloadCatalogBtn: string;
  startingFrom: string;
  dimensionsLabel: string;
  coloursLabel: string;
  getQuoteForStyle: string;
  partnerEyebrow: string;
  partnerHeading: string;
  partnerIntro: string;
  processHeading: string;
  processSteps: Array<{ num: string; title: string; desc: string }>;
  capabilitiesEyebrow: string;
  capabilitiesHeading: string;
  capabilitiesSubtext: string;
  capabilities: Array<{ title: string; desc: string }>;
  briefEyebrow: string;
  briefHeading: string;
  briefSubtext: string;
  briefQuestions: Array<{ num: string; question: string; helper: string }>;
  briefCustomBtn: string;
  briefUploadBtn: string;
  faqHeading: string;
  faqs: Array<{ q: string; a: string }>;
  contactDirectTitle: string;
  contactAddressPlaceholder: string;
  contactPhonePlaceholder: string;
  contactEmailPlaceholder: string;
  footerTagline: string;
  footerCopyright: string;
  footerOwnerAdmin: string;
  quoteModalTitle: string;
  quoteModalSubtitle: string;
  tabReference: string;
  tabCustom: string;
  tabUpload: string;
  fieldSelectModel: string;
  fieldSelectColour: string;
  fieldBagType: string;
  fieldMaterial: string;
  fieldSize: string;
  fieldColours: string;
  fieldLogoBranding: string;
  fieldTargetPrice: string;
  fieldDestinationMarket: string;
  fieldUploadFiles: string;
  fieldUploadHint: string;
  fieldModificationNotes: string;
  fieldQuantity: string;
  fieldCompany: string;
  fieldYourName: string;
  fieldWhatsApp: string;
  fieldEmail: string;
  fieldMessage: string;
  closeBtn: string;
  submitQuoteBtn: string;
  submittingBtn: string;
  quoteSuccessTitle: string;
  quoteSuccessRef: string;
  quoteSuccessBody: string;
  continueWhatsAppBtn: string;
  submitAnotherBtn: string;
  products: Record<string, { name: string; category: string; note: string }>;
  colors: Record<string, string>;
  ui: UiStrings;
}

export const EN: TranslationDict = {
  navProducts: 'Products',
  navWhyUs: 'Why Us',
  navProcess: 'Process',
  navFaq: 'FAQ',
  navContact: 'Contact',
  headerWhatsApp: 'WhatsApp',
  headerRequestQuote: 'Request a Quote',
  heroEyebrow: 'GLOBAL BAG SOURCING PARTNER',
  heroHeadline: 'Bespoke Backpacks & Bags Sourced in China for Global Brands',
  heroSubtext:
    'Baglongfan works directly with international brands, importers, and wholesalers. Request a custom-made bag from your brief or upload photos of bags you like — we reply with a detailed quote covering unit pricing, MOQ, sampling, production lead time, and global shipping.',
  heroPrimaryCta: 'Request a Quote',
  heroSecondaryCta: 'Upload Bags You Like',
  heroCatalogCta: 'Download PDF Catalog',
  heroNoCartNote:
    'Quote-based B2B wholesale only — no online checkout. Orders are confirmed directly with our owner on WhatsApp after quotation.',
  valueProps: [
    'Global Sourcing from China',
    'OEM & ODM',
    'Customization',
    'Quality Planning for Each Order',
    'Delivery Planning Worldwide',
    'Supplier Coordination',
  ],
  twoWaysEyebrow: 'HOW TO START',
  twoWaysHeading: 'Two Ways to Begin',
  twoWaysSubtext:
    'Whether you want to adapt one of our reference silhouettes or build a new bag from your own tech pack or inspiration photos, every order begins with a clear wholesale quotation.',
  way1Index: '01',
  way1Tag: 'Reference Collection',
  way1Title: 'Source an existing style',
  way1Points: [
    'Browse reference bag photos and model codes below',
    'Pick a starting silhouette that fits your market',
    'Share your preferred colours, logo needs, and target quantities',
    'Receive a full quote and confirm directly on WhatsApp',
  ],
  way1Cta: 'Browse Reference Styles',
  way2Index: '02',
  way2Tag: 'Custom Development',
  way2Title: 'Create a bag for your brand',
  way2Points: [
    'Define your end buyer, carry function, and retail channel',
    'Send a sketch, tech pack, or photos of bags you like',
    'Review fabric, hardware, and branding options with our team',
    'Approve a physical pre-production sample before bulk production',
  ],
  way2Cta: 'Start Custom Request',
  collectionEyebrow: 'REFERENCE COLLECTION',
  collectionHeading: 'Example Bag Silhouettes',
  collectionSubtext:
    'These reference styles illustrate starting wholesale price points and core structures. Fabrics, dimensions, compartments, and branding can be tailored per project.',
  collectionNotice:
    'Reference models are starting points for quotation, not stocked retail items. Starting prices are indicative wholesale references.',
  downloadCatalogBtn: 'Download PDF Catalog',
  startingFrom: 'From',
  dimensionsLabel: 'Dimensions',
  coloursLabel: 'Colours',
  getQuoteForStyle: 'Get a Quote for This Style',
  partnerEyebrow: 'WHY BAGLONGFAN',
  partnerHeading: 'Your Sourcing Partner in China',
  partnerIntro:
    'Baglongfan coordinates bag sourcing, custom OEM/ODM development, and export preparation directly on the ground in China. Because we focus on project-based wholesale rather than clearing fixed warehouse stock, we match each buyer’s specification, budget target, and destination requirements with the right production setup.',
  processHeading: 'Five-Step Sourcing Process',
  processSteps: [
    {
      num: '01',
      title: 'Share Your Needs',
      desc: 'Select a reference style, submit a custom brief, or upload photos of bags you want to source along with target quantity and destination market.',
    },
    {
      num: '02',
      title: 'Design & Sample Development',
      desc: 'We review materials, hardware, dimensions, and logo placement, send a detailed quote, and prepare a physical sample for your evaluation.',
    },
    {
      num: '03',
      title: 'Confirmation & Production',
      desc: 'Once the sample and quote are approved on WhatsApp, bulk materials are booked and production runs according to the confirmed spec sheet.',
    },
    {
      num: '04',
      title: 'Quality Inspection',
      desc: 'Each order follows a dedicated inspection plan checking stitching, zippers, measurements, branding accuracy, and packing durability.',
    },
    {
      num: '05',
      title: 'Packaging & Shipping',
      desc: 'Custom hangtags, polybags, and export cartons are packed to your instructions and dispatched via air, sea, or express courier worldwide.',
    },
  ],
  capabilitiesEyebrow: 'CAPABILITIES',
  capabilitiesHeading: 'End-to-End OEM & ODM Bag Coordination',
  capabilitiesSubtext:
    'Structured coordination from raw fabric selection through export carton dispatch.',
  capabilities: [
    {
      title: 'Material Sourcing',
      desc: 'Nylon, polyester, Oxford cloth, canvas, PU, recycled textiles, custom linings, zippers, and matte or metal hardware matched to your target cost.',
    },
    {
      title: 'OEM & ODM Development',
      desc: 'Develop original silhouettes from sketches and tech packs, or adapt existing reference bag structures with updated pockets, straps, and sizing.',
    },
    {
      title: 'Custom Branding & Packaging',
      desc: 'Woven labels, screen printing, embroidery, rubber patches, debossed PU tags, branded zipper pulls, hangtags, and retail-ready packaging.',
    },
    {
      title: 'Quality Control & Inspection',
      desc: 'Order-specific inspection planning across incoming materials, in-line sewing checkpoints, and pre-shipment review before release.',
    },
    {
      title: 'Global Logistics Support',
      desc: 'Flexible international delivery planning via express courier, air freight, or ocean freight tailored to your schedule and destination port.',
    },
  ],
  briefEyebrow: 'START WITH A USEFUL BRIEF',
  briefHeading: 'Three Questions That Speed Up Your Quote',
  briefSubtext:
    'You do not need a finished CAD drawing to begin. Sharing clear answers to these three points helps us quote accurately from day one.',
  briefQuestions: [
    {
      num: '01',
      question: 'Who will use the bag?',
      helper:
        'Commuters, students, frequent travellers, promotional event guests, or lifestyle retail shoppers.',
    },
    {
      num: '02',
      question: 'What should it carry?',
      helper:
        'Laptop size, daily essentials, gym gear, lightweight groceries, or weekend clothing — this guides structure and fabric weight.',
    },
    {
      num: '03',
      question: 'Where will it be sold?',
      helper:
        'Destination country, online marketplace, retail store, or corporate gifting — this informs target price and shipping planning.',
    },
  ],
  briefCustomBtn: 'Request Custom-Made Bag',
  briefUploadBtn: 'Upload Bags You Like',
  faqHeading: 'Common Wholesale & Sourcing Questions',
  faqs: [
    {
      q: 'What is the Minimum Order Quantity (MOQ)?',
      a: 'MOQ depends on the bag style, fabric availability, colourway count, and custom branding method. We confirm the exact MOQ for your specific brief in our written quote rather than forcing a one-size-fits-all number.',
    },
    {
      q: 'Can Baglongfan manufacture custom designs from sketches or reference photos?',
      a: 'Yes. Upload photos of bags you like, rough sketches, or a full tech pack. We advise on practical construction, fabrics, and cost tiers, then produce a physical sample for your review.',
    },
    {
      q: 'How long does sample development take?',
      a: 'Typical physical sample turnaround is 7–14 days once materials and artwork are confirmed, depending on fabric sourcing and custom logo tooling.',
    },
    {
      q: 'What international shipping options do you coordinate?',
      a: 'We plan express courier (DHL/FedEx/UPS) for urgent or smaller batches, air freight for mid-size drops, and LCL/FCL ocean freight for bulk container shipments worldwide.',
    },
    {
      q: 'How is quality inspection handled on bulk orders?',
      a: 'Every bulk order follows a written quality plan checking fabric feel, stitching density, smooth zipper glide, dimensions, logo placement, and carton durability before release.',
    },
  ],
  contactDirectTitle: 'Owner Contact Details',
  contactAddressPlaceholder: 'Guangzhou / China Sourcing Desk (Set in Admin)',
  contactPhonePlaceholder: 'Direct Phone (Set in Admin)',
  contactEmailPlaceholder: 'Business Email (Set in Admin)',
  footerTagline:
    'China-based B2B wholesale bag sourcing partner — OEM, ODM, and custom production planning worldwide.',
  footerCopyright:
    'Baglongfan. All wholesale pricing is indicative and subject to formal quotation.',
  footerOwnerAdmin: 'Owner Admin Portal',
  quoteModalTitle: 'Request a Wholesale Quote',
  quoteModalSubtitle:
    'No checkout or payment required. Receive pricing, MOQ, sample timeline, and shipping options.',
  tabReference: 'Reference Style',
  tabCustom: 'Custom-Made Bag',
  tabUpload: 'Upload Bags You Like',
  fieldSelectModel: 'Reference Style',
  fieldSelectColour: 'Preferred Colour',
  fieldBagType: 'Bag Type / Silhouette',
  fieldMaterial: 'Preferred Fabric / Material',
  fieldSize: 'Target Dimensions',
  fieldColours: 'Colours Requested',
  fieldLogoBranding: 'Logo / Custom Branding',
  fieldTargetPrice: 'Target Unit Price (Optional)',
  fieldDestinationMarket: 'Destination Country / Market',
  fieldUploadFiles: 'Upload Reference Photos or Tech Pack (Max 5 files)',
  fieldUploadHint: 'JPG, PNG, WEBP, or PDF up to 10 MB per file',
  fieldModificationNotes: 'Modification & Style Notes',
  fieldQuantity: 'Estimated Quantity',
  fieldCompany: 'Company / Brand Name (Optional)',
  fieldYourName: 'Your Name',
  fieldWhatsApp: 'WhatsApp Number (with country code)',
  fieldEmail: 'Email Address',
  fieldMessage: 'Additional Notes / Message',
  closeBtn: 'Close',
  submitQuoteBtn: 'Submit Quote Request',
  submittingBtn: 'Submitting...',
  quoteSuccessTitle: 'Quote Request Received',
  quoteSuccessRef: 'Reference Code',
  quoteSuccessBody:
    'Thank you. Our sourcing desk will review your brief and reply with itemized wholesale pricing, MOQ, sample lead time, and shipping options.',
  continueWhatsAppBtn: 'Continue on WhatsApp',
  submitAnotherBtn: 'Submit Another Request',
  products: {
    'drawstring-backpack': {
      name: 'Drawstring Backpack',
      category: 'Lightweight Carry',
      note: 'Adaptable cord-closure silhouette suitable for events, sports, and retail capsule lines.',
    },
    'triangle-tote-pouch': {
      name: 'Triangle Tote Bag with Pouch',
      category: 'Tote & Accessory Set',
      note: 'Geometric everyday tote paired with a matching detachable zip pouch.',
    },
    'mini-backpack': {
      name: 'Mini Backpack',
      category: 'Compact Daypack',
      note: 'Compact urban daypack structure with front organizer pocket and clean profile.',
    },
    'travel-backpack': {
      name: 'Travel Backpack',
      category: 'Carry-On & Transit',
      note: 'Structured rectangular volume built for short-haul travel and daily laptop carry.',
    },
    'front-zip-backpack': {
      name: 'Front-Zip Backpack',
      category: 'Everyday Commuter',
      note: 'Streamlined commuter silhouette featuring quick-access horizontal front zip storage.',
    },
    'buckle-backpack': {
      name: 'Buckle Backpack',
      category: 'Structured Flap Pack',
      note: 'Top-flap closure with dual vertical strap buckles for a utilitarian retail look.',
    },
    'rolltop-commuter-pack': {
      name: 'Roll-Top Commuter Backpack',
      category: 'Weather-Ready Commuter',
      note: 'Expandable roll-top commuter silhouette with side-access laptop sleeve and weather-resistant base.',
    },
    'ergonomic-school-pack': {
      name: 'Ergonomic School Backpack',
      category: 'Student & Ergonomic',
      note: 'Structured back-panel school pack with breathable mesh straps, dual bottle sleeves, and reflective accents.',
    },
    'cabin-weekender-duffel': {
      name: 'Cabin Weekender Duffel',
      category: 'Weekender & Gym Duffel',
      note: 'Structured carry-on duffel with detachable shoulder strap, separate shoe pocket, and trolley pass-through.',
    },
    'convertible-laptop-pack': {
      name: 'Convertible Laptop Pack',
      category: '3-Way Business Carry',
      note: 'Stowable backpack straps convert smoothly into a horizontal briefcase or shoulder bag for business travel.',
    },
    'slim-laptop-backpack': {
      name: 'Slim Laptop Backpack',
      category: 'Minimalist Tech Pack',
      note: 'Low-profile architectural laptop backpack designed for modern commuters and corporate programs.',
    },
    'school-campus-backpack': {
      name: 'Campus Multi-Pocket Backpack',
      category: 'Campus & Everyday',
      note: 'High-capacity multi-compartment student backpack built for textbooks, binders, and daily electronics.',
    },
  },
  colors: {
    Black: 'Black',
    White: 'White',
    Olive: 'Olive',
    Beige: 'Beige',
    Cream: 'Cream',
    Grey: 'Grey',
    Blue: 'Blue',
    Red: 'Red',
    Orange: 'Orange',
    Lavender: 'Lavender',
    'Dark Green': 'Dark Green',
    Navy: 'Navy',
  },
  ui: {
    navHome: 'Home',
    navResources: 'Resources',
    mobileGetQuote: 'Get Quote',
    chatOnWhatsApp: 'Chat on WhatsApp',
    topBarTagline: 'GLOBAL BAG SOURCING PARTNER · China OEM & ODM Sourcing',
    quickLinks: 'Quick Links',
    wechatLabel: 'WeChat ID',
    followUs: 'Connect With Us',
    exploreProducts: 'Explore Products',
    way2Note: 'MOQ, sample charges, and production timelines are confirmed per project quotation.',
    viewAllModels: 'View All Models',
    aboutBrand: 'About Baglongfan',
    processSubtext: 'A clear, structured sequence from initial brief to international delivery.',
    swipeSteps: 'Swipe 01–05 →',
    learnMoreProcess: 'Learn More About Our Process',
    customDevHeading: 'Custom Bag Development — Turn Your Ideas Into Reality',
    exploreCapabilities: 'Explore Our Capabilities',
    destEyebrow: 'WORLDWIDE EXPORT COORDINATION',
    destHeading: 'Plan for Your Destination',
    destSubtext:
      'Export packing, retail labeling, and air or sea freight planned around your destination market from the first quotation.',
    destLink: 'Destination Planning',
    guidesEyebrow: 'BUYER KNOWLEDGE BASE',
    guidesHeading: 'Insights & Sourcing Guides',
    guidesSubtext:
      'Practical playbooks covering fabrics, custom development milestones, and preparing an actionable quotation brief.',
    swipeGuides: 'Swipe Guides →',
    viewAllArticles: 'View All Articles',
    readArticle: 'Read Article',
    viewAllFaqs: 'View All FAQs',
    ctaBannerHeading: 'Let’s Build Your Next Successful Bag Collection',
    ctaBannerBody:
      'Share your target specs, upload bags you like, or select a reference model. We reply with a complete wholesale quotation and confirm every order directly on WhatsApp.',
    ctaTrust1: 'Project Review',
    ctaTrust2: 'Direct WhatsApp Confirmation',
    ctaTrust3: 'No Obligation',
    showingStylesPrefix: 'Showing',
    showingStylesSuffix: 'reference styles',
    searchPlaceholder: 'Search model code, style, colour...',
    sortFeatured: 'Sort: Featured Order',
    sortPriceAsc: 'Starting Price: Low to High',
    sortPriceDesc: 'Starting Price: High to Low',
    noMatchesPrefix: 'No reference models match',
    noMatchesHint:
      'Try clearing your search or upload photos of the exact bag style you want quoted.',
    resetFilters: 'Reset Filters',
    customBannerEyebrow: 'CUSTOM OEM & ODM SOURCING',
    customBannerHeading: 'Need a Silhouette Not Shown in Our Reference Collection?',
    customBannerBody:
      'Our reference catalog is only a starting point. Send your own sketch, tech pack, or photos of bags you like — we source materials and quote custom production directly from China.',
    viewSpecSheet: 'View Specification Sheet',
    allReferenceStyles: 'All Reference Styles',
    pdfCatalogShort: 'PDF Catalog',
    indicativeWholesalePrice: 'Indicative Wholesale Price',
    askOnWhatsApp: 'Ask on WhatsApp',
    customLogoFabricOption: 'Custom logo & fabric options',
    sampleAvailableOption: 'Pre-production sample available',
    specSheetTitle: 'Reference Specification Sheet',
    refColoursLabel: 'Reference Colours',
    configurableFabricsLabel: 'Configurable Fabrics',
    logoBrandingLabel: 'Logo & Branding Options',
    exportPackagingLabel: 'Export Packaging',
    typicalMarketUseLabel: 'Typical Market Use',
    moqLeadTimeLabel: 'MOQ & Lead Time',
    defaultMoqNote: 'Confirmed per project quote based on fabric, colourway, and branding.',
    otherReferenceSilhouettes: 'Other Reference Silhouettes',
    referenceStyleFallback: 'Reference Style',
    studioCards: [
      {
        label: '01 / MATERIAL SELECTION',
        title: 'Curated Textiles & Hardware',
        body: 'Access 210D–900D polyester, matte nylon, recycled RPET, heavy canvas, and custom matte or metal trims matched to your landed unit cost target.',
      },
      {
        label: '02 / OEM & ODM DEVELOPMENT',
        title: 'Pattern & Sample Precision',
        body: 'Turn inspiration photos, sketches, or tech packs into balanced, durable physical samples before committing to bulk fabric cutting.',
      },
      {
        label: '03 / INSPECTION & EXPORT',
        title: 'Order-Specific QC Plans',
        body: 'Structured stitching, hardware pull, measurement, and carton checks tailored to your retail channel before release from China.',
      },
    ],
    whyUsBottomHeading: 'Ready to Source Your Next Bag Program?',
    whyUsBottomBody:
      'Share your target specs or upload photos of styles you want quoted. Every order is confirmed directly with our owner on WhatsApp after quotation.',
    whyUsBullet1: 'Direct China Coordination',
    whyUsBullet2: 'Transparent Itemized Quotes',
    processEyebrow: 'HOW WE WORK',
    processPageSubtext:
      'From your first brief or reference photo to pre-shipment inspection and global freight delivery — every stage is structured for B2B buyers.',
    stageLabel: 'Stage',
    processDeliverables: [
      [
        'Reference model code or uploaded photos',
        'Target quantity, fabrics & branding notes',
        'Written itemized wholesale quote',
      ],
      [
        'Fabric & trim confirmation',
        'Physical pre-production sample cutting',
        'Fit, stitch & logo review before bulk',
      ],
      [
        'Direct WhatsApp order sign-off',
        'Bulk fabric & hardware booking',
        'In-line production milestones',
      ],
      [
        'Stitching, zipper & load checks',
        'Logo placement & dimension verification',
        'Export carton & barcode check',
      ],
      [
        'Individual polybag & hangtag packing',
        'Commercial invoice & packing list',
        'Express, air, or ocean freight dispatch',
      ],
    ],
    processBottomPrompt:
      'Ready to start Stage 01? Send a custom brief or upload reference bag photos.',
    resourcesHeading: 'Sourcing Guides & Destination Planning',
    resourcesSubtext:
      'Practical B2B playbooks on bag materials, tech-pack briefs, and export freight coordination for global markets.',
    allGuides: 'All Guides',
    keyBuyerTakeaways: 'Key Buyer Takeaways',
    guideCtaPrompt: 'Want pricing and lead-time estimates for your own bag collection?',
    destSectionHeading: 'Destination Market Freight & Packing Plans',
    destSectionSubtext:
      'Select your destination region to pre-fill a custom sourcing brief tailored to your local labeling and shipping route.',
    requestQuoteForPrefix: 'Request a Quote for',
    faqEyebrow: 'FREQUENTLY ASKED QUESTIONS',
    faqPageSubtext:
      'Clear answers covering MOQ, sample development, custom OEM/ODM briefs, inspection, and global shipping.',
    extraFaqs: [
      {
        q: 'Do I pay online on this website?',
        a: 'No. Baglongfan operates strictly as a quote-based B2B wholesale sourcing partner. There is no online cart or checkout — all pricing, MOQ, sampling, and bulk orders are confirmed directly with our owner via written quote and WhatsApp.',
      },
      {
        q: 'Can you add our private-label logo and retail packaging?',
        a: 'Yes. We coordinate woven labels, screen printing, embroidery, rubber patches, debossed PU tags, custom zipper pullers, barcode stickers, hangtags, and custom export cartons.',
      },
    ],
    faqBottomHeading: 'Still have a project question?',
    faqBottomSubtext:
      'Message our sourcing desk on WhatsApp or request a tailored wholesale quote.',
    contactEyebrow: 'DIRECT SOURCING DESK',
    contactTitle: 'Contact Baglongfan',
    contactSubtitle:
      'Reach our China sourcing desk on WhatsApp or send a message below. Every wholesale inquiry is reviewed directly by our team.',
    officeShowroomLabel: 'Office / Showroom',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    businessHoursLabel: 'Business Hours',
    chatDirectlyWhatsApp: 'Chat Directly on WhatsApp',
    contactFormHeading: 'Send a Message',
    contactSuccessTitle: 'Message Sent',
    contactSuccessBody:
      'Thank you for contacting Baglongfan. Our sourcing desk will reply via email or WhatsApp shortly.',
    sendAnotherMessage: 'Send Another Message',
    fieldSubject: 'Subject',
    subjectPlaceholder: 'e.g. Custom backpack OEM inquiry',
    contactMessagePlaceholder:
      'Tell us about your target bag styles, estimated volume, and destination market...',
    sendingBtn: 'Sending...',
    sendMessageBtn: 'Send Message',
    quoteEyebrow: 'WHOLESALE SOURCING DESK',
    browseProducts: 'Browse Products',
    quoteIncludesHeading: 'What Every Baglongfan Quote Includes',
    quoteIncludesPoints: [
      'Itemized wholesale unit pricing based on your fabric & branding choices',
      'Project-specific Minimum Order Quantity (MOQ) per style and colourway',
      'Physical pre-production sample cost and turnaround schedule',
      'Bulk production lead time after sample confirmation',
      'Express courier, air freight, and sea freight shipping options',
    ],
    directWhatsAppHeading: 'Direct Owner Confirmation on WhatsApp',
    chooseFilesBtn: 'Choose Images or Tech Pack Files',
    placeholderBagType: 'e.g. Commuter Laptop Backpack, Weekender Duffel, Canvas Tote',
    placeholderMaterial: 'e.g. 600D Nylon, RPET, Cotton Canvas',
    placeholderSize: 'e.g. 42 × 30 × 15 cm',
    placeholderColors: 'e.g. Matte Black, Olive, Sand',
    placeholderLogo: 'e.g. Woven patch + custom zipper pulls',
    placeholderTargetPrice: 'e.g. $3.50 - $4.50 USD',
    placeholderMarket: 'e.g. Germany, UAE, USA, Brazil',
    placeholderModNotes:
      'Tell us which elements to keep, what to adjust (size, fabric, hardware, pockets), and logo placement...',
    placeholderQty: 'e.g. 500 pcs',
    placeholderCompany: 'Brand or trading company',
    placeholderFullName: 'Your full name',
    placeholderMessage: 'Target delivery date, packing requirements, or any other details...',
  },
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: EN,
  zh: ZH_LOCALE,
  hi: HI_LOCALE,
  ur: UR_LOCALE,
  fa: FA_LOCALE,
  ar: AR_LOCALE,
  es: ES_LOCALE,
  de: DE_LOCALE,
  fr: FR_LOCALE,
  id: ID_LOCALE,
  th: TH_LOCALE,
  ms: MS_LOCALE,
  ru: RU_LOCALE,
};
