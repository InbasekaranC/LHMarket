import React, { useState, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  ShoppingBasket,
  MapPin,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  X,
  Sprout,
  Truck,
  Store,
  Clock,
  Phone,
  Menu,
  AlertCircle,
  Languages,
  Upload,
  Image as ImageIcon,
  Scale,
  LayoutGrid,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Pencil,
  Loader2,
  CalendarClock,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  Lock,
  Download,
  Receipt,
} from 'lucide-react';
import {
  fetchProducts,
  fetchFarmers,
  fetchFarmerById,
  registerFarmer,
  createOrder,
  lookupOrder,
  updateProduct,
  deleteProduct,
  fetchAdminStatus,
  claimAdminKey,
  fetchExpiringProducts,
  runCleanup,
} from './api.js';

const TN_HERO_IMAGE = '/assets/aistudio/image_1bb459b5.png';
const TN_FARM_BANNER = '/src/assets/images/tn_farm_landscape_1795673298473.jpg';

const PRODUCT_IMAGES = {
  brinjal: '/assets/products/brinjal.jpg',
  okra: '/assets/products/okra.jpg',
  drumstick: '/assets/products/drumstick.jpg',
  ash_gourd: '/assets/products/ash_gourd.jpg',
  bitter_gourd: '/assets/products/bitter_gourd.jpg',
  ridge_gourd: '/assets/products/ridge_gourd.jpg',
  tomato: '/assets/products/tomato.jpg',
  small_onion: '/assets/products/small_onion.jpg',
  carrot: '/assets/products/carrot.jpg',
  beetroot: '/assets/products/beetroot.jpg',
  salem_mango: '/assets/products/salem_mango.jpg',
  poovan_banana: '/assets/products/poovan_banana.jpg',
  theni_grapes: '/assets/products/theni_grapes.jpg',
  jackfruit: '/assets/products/jackfruit.jpg',
  sapota: '/assets/products/sapota.jpg',
  custard_apple: '/assets/products/custard_apple.jpg',
  pomegranate: '/assets/products/pomegranate.jpg',
  ponni_rice: '/assets/products/ponni_rice.jpg',
  ragi: '/assets/products/ragi.jpg',
  kambu: '/assets/products/kambu.jpg',
  varagu: '/assets/products/varagu.jpg',
  thenai: '/assets/products/thenai.jpg',
  erode_turmeric: '/assets/products/erode_turmeric.jpg',
  groundnut: '/assets/products/groundnut.jpg',
  pollachi_coconut: '/assets/products/pollachi_coconut.jpg',
  nilgiri_honey: '/assets/products/nilgiri_honey.jpg',
  cow_milk: '/assets/products/cow_milk.jpg',
  ghee: '/assets/products/ghee.jpg',
};

const CATEGORY_DEFAULT_IMAGES = {
  vegetables: PRODUCT_IMAGES.brinjal,
  fruits: PRODUCT_IMAGES.salem_mango,
  grains: PRODUCT_IMAGES.ponni_rice,
  others: PRODUCT_IMAGES.erode_turmeric,
};

const FOOD_IMAGE_PRESETS = [
  { label: 'Kathirikai / Brinjal', src: PRODUCT_IMAGES.brinjal },
  { label: 'Vendakkai / Okra', src: PRODUCT_IMAGES.okra },
  { label: 'Murungakkai / Drumstick', src: PRODUCT_IMAGES.drumstick },
  { label: 'Poosanikai / Ash Gourd', src: PRODUCT_IMAGES.ash_gourd },
  { label: 'Pavakkai / Bitter Gourd', src: PRODUCT_IMAGES.bitter_gourd },
  { label: 'Peerkangai / Ridge Gourd', src: PRODUCT_IMAGES.ridge_gourd },
  { label: 'Thakkali / Tomato', src: PRODUCT_IMAGES.tomato },
  { label: 'Chinna Vengayam / Small Onion', src: PRODUCT_IMAGES.small_onion },
  { label: 'Carrot', src: PRODUCT_IMAGES.carrot },
  { label: 'Beetroot', src: PRODUCT_IMAGES.beetroot },
  { label: 'Salem Mampazham / Salem Mango', src: PRODUCT_IMAGES.salem_mango },
  { label: 'Poovan Vazhaipazham / Poovan Banana', src: PRODUCT_IMAGES.poovan_banana },
  { label: 'Theni Thiratchai / Theni Grapes', src: PRODUCT_IMAGES.theni_grapes },
  { label: 'Palapazham / Jackfruit', src: PRODUCT_IMAGES.jackfruit },
  { label: 'Sappotta / Sapota', src: PRODUCT_IMAGES.sapota },
  { label: 'Seethapazham / Custard Apple', src: PRODUCT_IMAGES.custard_apple },
  { label: 'Madhulai / Pomegranate', src: PRODUCT_IMAGES.pomegranate },
  { label: 'Ponni Arisi / Ponni Rice', src: PRODUCT_IMAGES.ponni_rice },
  { label: 'Kelvaragu / Ragi', src: PRODUCT_IMAGES.ragi },
  { label: 'Kambu', src: PRODUCT_IMAGES.kambu },
  { label: 'Varagu', src: PRODUCT_IMAGES.varagu },
  { label: 'Thenai', src: PRODUCT_IMAGES.thenai },
  { label: 'Erode Manjal / Erode Turmeric', src: PRODUCT_IMAGES.erode_turmeric },
  { label: 'Nilakkadalai / Groundnut', src: PRODUCT_IMAGES.groundnut },
  { label: 'Pollachi Thengai / Pollachi Coconut', src: PRODUCT_IMAGES.pollachi_coconut },
  { label: 'Nilgiri Then / Nilgiri Honey', src: PRODUCT_IMAGES.nilgiri_honey },
  { label: 'Pasumpal / Cow Milk', src: PRODUCT_IMAGES.cow_milk },
  { label: 'Pasu Nei / Ghee', src: PRODUCT_IMAGES.ghee },
];

const CATEGORIES = [
  { id: 'all', en: 'All Harvests', ta: 'அனைத்து விளைபொருட்கள்' },
  { id: 'vegetables', en: 'Vegetables', ta: 'காய்கறிகள்' },
  { id: 'fruits', en: 'Fruits', ta: 'பழங்கள்' },
  { id: 'grains', en: 'Grains & Millets', ta: 'தானியங்கள் & சிறுதானியங்கள்' },
  { id: 'others', en: 'Others', ta: 'மற்றவை' },
];

const TN_DISTRICTS = [
  'Ariyalur',
  'Chengalpattu',
  'Chennai',
  'Coimbatore',
  'Cuddalore',
  'Dharmapuri',
  'Dindigul',
  'Erode',
  'Kallakurichi',
  'Kancheepuram',
  'Kanniyakumari',
  'Karur',
  'Krishnagiri',
  'Madurai',
  'Mayiladuthurai',
  'Nagapattinam',
  'Namakkal',
  'Nilgiris',
  'Perambalur',
  'Pudukkottai',
  'Ramanathapuram',
  'Ranipet',
  'Salem',
  'Sivagangai',
  'Tenkasi',
  'Thanjavur',
  'Theni',
  'Thoothukudi',
  'Tiruchirappalli',
  'Tirunelveli',
  'Tirupathur',
  'Tiruppur',
  'Tiruvallur',
  'Tiruvannamalai',
  'Tiruvarur',
  'Vellore',
  'Villupuram',
  'Virudhunagar',
];

const CERTIFICATIONS = [
  { id: 'Organic', en: 'Organic', ta: 'இயற்கை வேளாண்மை' },
  { id: 'Pesticide-Free', en: 'Pesticide-Free', ta: 'பூச்சிக்கொல்லி இல்லாதது' },
  { id: 'Traditional', en: 'Traditional', ta: 'பாரம்பரிய சாகுபடி' },
];

const TIME_SLOTS = [
  {
    id: 'morning',
    en: 'Morning · 6:30 AM – 9:00 AM',
    ta: 'காலை · 6:30 AM – 9:00 AM',
  },
  {
    id: 'midday',
    en: 'Midday · 10:00 AM – 1:00 PM',
    ta: 'மதியம் · 10:00 AM – 1:00 PM',
  },
  {
    id: 'evening',
    en: 'Evening · 4:30 PM – 7:00 PM',
    ta: 'மாலை · 4:30 PM – 7:00 PM',
  },
  {
    id: 'weekend',
    en: 'Weekend Uzhavar Sandhai · 7:00 AM – 11:00 AM',
    ta: 'வார இறுதி உழவர் சந்தை · 7:00 AM – 11:00 AM',
  },
];

const UI_COPY = {
  en: {
    brand: 'Tamil Nadu Farm Market',
    navMarketplace: 'Marketplace',
    navFarms: 'Our Farms',
    navBecomeFarmer: 'Become a Farmer',
    cart: 'Cart',
    heroKicker: 'Direct from Tamil Nadu Uzhavar Farms',
    heroTitle: 'Fresh village harvests, straight from Tamil Nadu farms to your home.',
    heroDesc:
      'Shop directly from smallholders in Salem, Erode, Theni, Thanjavur, Pollachi, and the Nilgiris. Every order supports fair farm-gate pricing without middlemen.',
    heroPrimaryCta: 'Browse Today’s Harvest',
    heroSecondaryCta: 'Register Your Farm',
    statFarms: 'Partner Farms',
    statProducts: 'Harvests Listed',
    statDistricts: 'Districts Covered',
    statDirect: 'Direct-to-Farmer Pay',
    searchPlaceholder:
      'Search local products by name or category (e.g., Mango, Brinjal, Fruits, Vegetables, Grains)...',
    allDistricts: 'All Districts',
    addToCart: 'Add to Cart',
    added: 'Added',
    noResultsTitle: 'No matching produce found',
    noResultsDesc: 'Try another Tamil or English keyword, or reset your district and category filters.',
    resetFilters: 'Reset Filters',
    backToMarket: 'Back to Marketplace',
    farmStoryHeading: 'Farm Story & Soil Heritage',
    certificationsHeading: 'Farming Certifications',
    availableProductsHeading: 'Available Harvests from This Farm',
    visitFarm: 'Visit Farm Profile',
    cartTitle: 'Your Market Basket',
    cartEmptyTitle: 'Your basket is empty',
    cartEmptyDesc: 'Add fresh vegetables, fruits, traditional millets, or honey from Tamil Nadu farms.',
    runningTotal: 'Running Total',
    proceedCheckout: 'Proceed to Payment & Checkout',
    checkoutTitle: 'Checkout & Payment',
    stepDetails: '01. Delivery & Contact',
    stepPayment: '02. Payment Method',
    stepReceipt: '03. Confirmed Receipt',
    continueToPayment: 'Continue to Payment',
    editDetails: 'Edit Details',
    paymentMethodHeading: 'Select Payment Method',
    upiTitle: 'UPI Instant Pay',
    upiDesc: 'Google Pay, PhonePe, BHIM, Paytm, or scan QR',
    cardTitle: 'Debit / Credit Card',
    cardDesc: 'Visa, Mastercard, or RuPay cards',
    netbankingTitle: 'Net Banking',
    netbankingDesc: 'All major Tamil Nadu & Indian banks',
    codTitle: 'Pay on Delivery / Hub Pickup',
    codDesc: 'Pay by cash or UPI when collecting your fresh harvest',
    payNow: 'Pay & Confirm Order',
    confirmCodOrder: 'Confirm Order (Pay on Delivery)',
    paymentStatusLabel: 'Payment Status',
    paymentRefLabel: 'Payment Reference',
    paymentMethodLabel: 'Payment Method',
    paidLabel: 'Paid · Verified',
    pendingCodLabel: 'Pay on Delivery / Pickup',
    downloadReceipt: 'Download Receipt',
    trackOrder: 'Track Order & Receipt',
    fullName: 'Full Name',
    phone: 'Phone Number',
    fulfillment: 'Pickup or Delivery Option',
    pickupTitle: 'Uzhavar Sandhai Pickup',
    pickupDesc: 'Free · Collect at your nearest local farm hub',
    deliveryTitle: 'Doorstep Delivery',
    deliveryDesc: '₹40 courier · Free on orders ₹600+',
    deliveryAddress: 'Delivery Address',
    timeSlot: 'Preferred Time Slot',
    placeOrder: 'Confirm Harvest Order',
    orderConfirmed: 'Harvest Order & Payment Confirmed',
    thankYou: 'Nandri',
    orderConfirmedDesc:
      'Your order has been forwarded directly to the partner farmers for fresh morning packing.',
    orderIdLabel: 'Order ID',
    continueShopping: 'Continue Shopping',
    becomeFarmerKicker: 'Farmer Registration',
    becomeFarmerTitle: 'Join Tamil Nadu Farm Market',
    becomeFarmerDesc:
      'Enter your farm name, district, and fresh produce below. Your listings will appear in the marketplace right away.',
    publishFarm: 'Publish Farm & Products',
    footerTagline: 'Connecting Tamil Nadu growers directly with families',
    compareRatesToggle: 'Show Market Rate Comparison',
    gridView: 'Grid View',
    rateCompareView: 'Rate Comparison',
    ourRate: 'Our Page Rate',
    marketRate: 'Original Market Rate',
    youSave: 'You Save',
    marketTotal: 'Original Market Total',
    totalSavings: 'Total Savings vs. Market',
    avgSavingsLabel: 'Average Savings Below Original Market',
  },
  ta: {
    brand: 'தமிழ்நாடு உழவர் சந்தை',
    navMarketplace: 'சந்தை',
    navFarms: 'பண்ணைகள்',
    navBecomeFarmer: 'விவசாயி சேர்ப்பு',
    cart: 'கூடை',
    heroKicker: 'தமிழ்நாடு விவசாயிகளிடமிருந்து நேரடி விளைபொருட்கள்',
    heroTitle: 'தமிழ்நாட்டின் மண்ணிலிருந்து புத்தம் புதிய அறுவடை உங்கள் இல்லத்திற்கு.',
    heroDesc:
      'சேலம், ஈரோடு, தேனி, தஞ்சாவூர், பொள்ளாச்சி மற்றும் நீலகிரி விவசாயிகளிடமிருந்து இடைத்தரகர்கள் இன்றி நேரடியாக வாங்குங்கள்.',
    heroPrimaryCta: 'இன்றைய அறுவடையை பார்க்க',
    heroSecondaryCta: 'விவசாயியாக இணைய',
    statFarms: 'இணைந்த பண்ணைகள்',
    statProducts: 'விளைபொருட்கள்',
    statDistricts: 'மாவட்டங்கள்',
    statDirect: 'விவசாயிக்கு நேரடி விலை',
    searchPlaceholder:
      'பொருள் பெயர் அல்லது வகை மூலம் தேடுங்கள் (எ.கா., கத்திரிக்காய், பழங்கள், சிறுதானியங்கள்)...',
    allDistricts: 'அனைத்து மாவட்டங்கள்',
    addToCart: 'கூடையில் சேர்',
    added: 'சேர்க்கப்பட்டது',
    noResultsTitle: 'விளைபொருட்கள் எதுவும் கிடைக்கவில்லை',
    noResultsDesc: 'வேறு தமிழ் அல்லது ஆங்கில பெயரைத் தேடுங்கள் அல்லது வடிகட்டிகளை மீட்டமைக்கவும்.',
    resetFilters: 'மீட்டமை',
    backToMarket: 'சந்தைக்குத் திரும்பு',
    farmStoryHeading: 'பண்ணை வரலாறு',
    certificationsHeading: 'சான்றிதழ்கள்',
    availableProductsHeading: 'இந்தப் பண்ணையின் விளைபொருட்கள்',
    visitFarm: 'பண்ணையைப் பார்க்க',
    cartTitle: 'உங்கள் சந்தை கூடை',
    cartEmptyTitle: 'உங்கள் கூடை காலியாக உள்ளது',
    cartEmptyDesc: 'புதிய காய்கறிகள், பழங்கள், சிறுதானியங்கள் அல்லது தேன் சேர்க்கவும்.',
    runningTotal: 'மொத்தத் தொகை',
    proceedCheckout: 'கட்டணம் செலுத்த தொடரவும்',
    checkoutTitle: 'ஆர்டர் & கட்டணம் செலுத்துதல்',
    stepDetails: '01. முகவரி & தொடர்பு',
    stepPayment: '02. கட்டண முறை',
    stepReceipt: '03. ரசீது உறுதி',
    continueToPayment: 'கட்டண முறைக்குச் செல்ல',
    editDetails: 'விவரங்களை மாற்ற',
    paymentMethodHeading: 'கட்டண முறையைத் தேர்ந்தெடுக்கவும்',
    upiTitle: 'UPI உடனடி கட்டணம்',
    upiDesc: 'GPay, PhonePe, BHIM, Paytm அல்லது QR ஸ்கேன்',
    cardTitle: 'டெபிட் / கிரெடிட் கார்டு',
    cardDesc: 'Visa, Mastercard அல்லது RuPay கார்டுகள்',
    netbankingTitle: 'நெட் பேங்கிங்',
    netbankingDesc: 'தமிழ்நாடு மற்றும் இந்திய வங்கிகள்',
    codTitle: 'பொருள் பெறும்போது கட்டணம் (COD)',
    codDesc: 'டெலிவரி அல்லது சந்தையில் பெறும்போது பணம்/UPI செலுத்தலாம்',
    payNow: 'கட்டணம் செலுத்தி உறுதி செய்',
    confirmCodOrder: 'ஆர்டரை உறுதி செய் (COD)',
    paymentStatusLabel: 'கட்டண நிலை',
    paymentRefLabel: 'கட்டண குறிப்பு எண்',
    paymentMethodLabel: 'கட்டண முறை',
    paidLabel: 'செலுத்தப்பட்டது · உறுதி',
    pendingCodLabel: 'பெறும்போது செலுத்தவும்',
    downloadReceipt: 'ரசீதைப் பதிவிறக்க',
    trackOrder: 'ஆர்டர் & ரசீது நிலை',
    fullName: 'முழுப் பெயர்',
    phone: 'தொலைபேசி எண்',
    fulfillment: 'பெறுதல் அல்லது டெலிவரி',
    pickupTitle: 'உழவர் சந்தை பிக்அப்',
    pickupDesc: 'இலவசம் · அருகிலுள்ள சந்தை மையத்தில் பெறலாம்',
    deliveryTitle: 'வீட்டு டெலிவரி',
    deliveryDesc: '₹40 கட்டணம் · ₹600க்கு மேல் இலவசம்',
    deliveryAddress: 'டெலிவரி முகவரி',
    timeSlot: 'விருப்பமான நேரம்',
    placeOrder: 'ஆர்டரை உறுதி செய்',
    orderConfirmed: 'ஆர்டர் மற்றும் கட்டணம் உறுதி செய்யப்பட்டது',
    thankYou: 'நன்றி',
    orderConfirmedDesc:
      'உங்கள் ஆர்டர் நேரடியாக விவசாயிகளுக்கு அனுப்பப்பட்டுள்ளது. புதிதாகப் பேக் செய்யப்படும்.',
    orderIdLabel: 'ஆர்டர் எண்',
    continueShopping: 'மீண்டும் சந்தைக்குச் செல்ல',
    becomeFarmerKicker: 'விவசாயி பதிவு',
    becomeFarmerTitle: 'தமிழ்நாடு உழவர் சந்தையில் இணையுங்கள்',
    becomeFarmerDesc:
      'உங்கள் பண்ணை பெயர், மாவட்டம் மற்றும் விளைபொருட்களை உள்ளிடவும். உடனடியாக சந்தையில் தோன்றும்.',
    publishFarm: 'பண்ணை & பொருட்களை வெளியிடு',
    footerTagline: 'தமிழ்நாடு விவசாயிகளையும் நுகர்வோரையும் நேரடியாக இணைக்கும் தளம்',
    compareRatesToggle: 'சந்தை விலை ஒப்பீட்டைக் காட்டு',
    gridView: 'அட்டை காட்சி',
    rateCompareView: 'விலை ஒப்பீடு',
    ourRate: 'நம் தள விலை',
    marketRate: 'வெளி சந்தை விலை',
    youSave: 'உங்கள் சேமிப்பு',
    marketTotal: 'வெளி சந்தை மொத்தம்',
    totalSavings: 'மொத்த சேமிப்பு',
    avgSavingsLabel: 'வெளி சந்தையை விட சராசரி சேமிப்பு',
  },
};












function getRateComparison(product) {
  const farmRate = Number(product.price) || 0;
  const marketRate = Number(product.marketPrice) || Math.round(farmRate * 1.25);
  const savings = Math.max(0, marketRate - farmRate);
  const percent = marketRate > 0 ? Math.round((savings / marketRate) * 100) : 0;
  return { farmRate, marketRate, savings, percent };
}

function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function normalizeFarmer(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.farm_name || row.name || '',
    tamilName: row.tamil_name || row.tamilName || '',
    district: row.district || '',
    bannerImage: row.banner_image || row.bannerImage || TN_FARM_BANNER,
    certifications: Array.isArray(row.certifications) ? row.certifications : [],
    story: row.story || '',
    contact: row.contact || '',
    activeProductCount:
      row.active_product_count !== undefined ? Number(row.active_product_count) : undefined,
    createdAt: row.created_at || '',
  };
}

function normalizeProduct(row) {
  if (!row) return null;
  const rawTa = (row.name_ta || '').trim();
  let tamilScript = '';
  let tamilName = rawTa || row.name_en || '';
  if (rawTa.includes('/')) {
    const parts = rawTa
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      tamilScript = parts[0];
      tamilName = parts.slice(1).join(' / ');
    }
  }
  const price = Number(row.price) || 0;
  return {
    id: row.id,
    farmId: row.farmer_id || row.farmId,
    district: row.district || '',
    tamilScript,
    tamilName,
    englishName: row.name_en || row.englishName || '',
    category: row.category || 'others',
    price,
    marketPrice: Number(row.market_price) || Math.round(price * 1.25),
    unit: row.unit || 'kg',
    image: row.image || CATEGORY_DEFAULT_IMAGES[row.category] || PRODUCT_IMAGES.brinjal,
    quantity: Number(row.quantity ?? 0),
    harvestedAt: row.harvested_at || '',
    expiresAt: row.expires_at || '',
    status: row.status || 'active',
    warning: Boolean(row.warning),
    hoursRemaining:
      row.hours_remaining !== undefined ? Number(row.hours_remaining) : null,
    farmName: row.farm_name || '',
  };
}

function formatExpiryCountdown(expiresAt, lang = 'en') {
  if (!expiresAt) return '';
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (Number.isNaN(diffMs)) return '';
  if (diffMs <= 0) {
    return lang === 'en' ? 'Expired' : 'காலாவதியானது';
  }
  const totalMinutes = Math.floor(diffMs / (60 * 1000));
  const totalHours = Math.floor(diffMs / (60 * 60 * 1000));
  if (totalHours < 1) {
    const mins = Math.max(1, totalMinutes);
    return lang === 'en'
      ? `Expires in ${mins} ${mins === 1 ? 'minute' : 'minutes'}`
      : `${mins} நிமிடத்தில் காலாவதி`;
  }
  if (totalHours < 48) {
    return lang === 'en'
      ? `Expires in ${totalHours} ${totalHours === 1 ? 'hour' : 'hours'}`
      : `${totalHours} மணி நேரத்தில் காலாவதி`;
  }
  const days = Math.ceil(totalHours / 24);
  return lang === 'en'
    ? `Expires in ${days} ${days === 1 ? 'day' : 'days'}`
    : `${days} நாட்களில் காலாவதி`;
}

function getDefaultExpiryLocal(category = 'vegetables') {
  const hours = category === 'vegetables' ? 48 : category === 'fruits' ? 120 : 336;
  const dt = new Date(Date.now() + hours * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
}

function isoToLocalInputValue(iso) {
  if (!iso) return getDefaultExpiryLocal('vegetables');
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return getDefaultExpiryLocal('vegetables');
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
}

function getBilingualTitle(product, lang) {
  if (lang === 'ta' && product.tamilScript) {
    return `${product.tamilScript} / ${product.englishName}`;
  }
  return product.tamilName === product.englishName
    ? `${product.tamilScript ? `${product.tamilScript} / ` : ''}${product.englishName}`
    : `${product.tamilName} / ${product.englishName}`;
}

function SmartImage({ src, alt, className = '' }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFE6D4] text-[#63564B] p-6 text-center ${className}`}
      >
        <Sprout className="w-8 h-8 mb-2 text-[#23533A]" aria-hidden="true" />
        <span className="text-xs font-medium leading-snug max-w-[18ch]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

function Navbar({ activeView, onNavigate, cartCount, onOpenCart, lang }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = UI_COPY[lang];

  const navItems = [
    { id: 'marketplace', label: t.navMarketplace },
    { id: 'farms', label: t.navFarms },
    { id: 'become-farmer', label: t.navBecomeFarmer },
  ];

  const handleNav = (id) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FCF9F2]/95 backdrop-blur-sm border-b border-[#E6DEC9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('marketplace')}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#221A14] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#23533A] rounded-sm"
        >
          {t.brand}
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id || (item.id === 'farms' && activeView === 'farmer');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#23533A] ${
                  isActive
                    ? 'text-[#221A14] border-[#23533A]'
                    : 'text-[#63564B] border-transparent hover:text-[#221A14] hover:border-[#D6C9AF]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action (Cart trigger) + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`${t.cart} (${cartCount})`}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23533A]"
          >
            <ShoppingBasket className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.cart}</span>
            <span
              className="tabular-nums font-semibold bg-[#D49412] text-[#221A14] px-1.5 py-0.5 rounded text-xs"
              aria-hidden="true"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E6DEC9] text-[#221A14] hover:bg-[#F4EDE0] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E6DEC9] bg-[#FCF9F2] px-4 py-3 flex flex-col gap-1"
        >
          {navItems.map((item) => {
            const isActive =
              activeView === item.id || (item.id === 'farms' && activeView === 'farmer');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F4EDE0] text-[#23533A] font-semibold'
                    : 'text-[#63564B] hover:bg-[#F4EDE0] hover:text-[#221A14]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}

function LanguageBar({ lang, onToggleLang }) {
  return (
    <div className="bg-[#F4EDE0] border-b border-[#E6DEC9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-[#63564B] truncate">
          {lang === 'en'
            ? 'Direct farmer marketplace across 20+ Tamil Nadu districts'
            : 'தமிழ்நாட்டின் 20+ மாவட்ட விவசாயிகளின் நேரடி சந்தை'}
        </p>

        <div
          role="group"
          aria-label="Language toggle"
          className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#E6DEC9] shrink-0"
        >
          <Languages className="w-3.5 h-3.5 text-[#63564B] ml-2 mr-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onToggleLang('en')}
            aria-pressed={lang === 'en'}
            className={`px-3 py-1 min-h-[32px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === 'en'
                ? 'bg-white text-[#221A14] shadow-xs'
                : 'text-[#63564B] hover:text-[#221A14]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onToggleLang('ta')}
            aria-pressed={lang === 'ta'}
            className={`px-3 py-1 min-h-[32px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === 'ta'
                ? 'bg-white text-[#221A14] shadow-xs'
                : 'text-[#63564B] hover:text-[#221A14]'
            }`}
          >
            தமிழ்
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductCard({
  product,
  farm,
  lang,
  onAddToCart,
  onUpdateQuantity,
  onOpenFarmer,
  justAdded,
  showMarketComparison = true,
  cartQuantity = 0,
}) {
  const t = UI_COPY[lang];
  const catObj = CATEGORIES.find((c) => c.id === product.category);
  const categoryLabel = catObj ? catObj[lang] : product.category;
  const title = getBilingualTitle(product, lang);
  const { farmRate, marketRate, savings, percent } = getRateComparison(product);
  const outOfStock = product.quantity <= 0;
  const maxInCart = !outOfStock && cartQuantity >= product.quantity;

  return (
    <article className="group flex flex-col bg-white border border-[#E6DEC9] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#F4EDE0] overflow-hidden">
        <SmartImage
          src={product.image}
          alt={`${product.tamilName} / ${product.englishName} from ${product.district}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#63564B] mb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#B34729] shrink-0">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {product.district}
            </span>
          </div>
          <span className="tabular-nums text-[11px] text-[#63564B] shrink-0">
            {product.quantity > 0
              ? lang === 'en'
                ? `${product.quantity} ${product.unit} left`
                : `${product.quantity} கையிருப்பு`
              : lang === 'en'
              ? 'Sold out'
              : 'விற்றுத் தீர்ந்தது'}
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold text-[#221A14] leading-snug">
          {title}
        </h3>

        <p className="text-xs text-[#63564B] mt-0.5">
          {lang === 'en'
            ? product.tamilScript || product.tamilName
            : `${product.tamilName} · ${product.englishName}`}
        </p>

        {farm && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => onOpenFarmer(farm.id)}
              aria-label={`View profile for ${farm.name}`}
              className="text-sm font-medium text-[#23533A] hover:text-[#193E2B] hover:underline underline-offset-2 transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23533A] rounded-sm"
            >
              {lang === 'ta' && farm.tamilName ? farm.tamilName : farm.name}
            </button>
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-[#E6DEC9] flex items-end justify-between gap-3">
          <div className="tabular-nums">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-base font-semibold text-[#221A14]">
                {formatINR(farmRate)}
              </span>
              <span className="text-xs text-[#63564B]">/ {product.unit}</span>
              {showMarketComparison && savings > 0 && (
                <span
                  className="text-xs text-[#7D7063] line-through"
                  aria-label={`${t.marketRate}: ${formatINR(marketRate)}`}
                >
                  {formatINR(marketRate)}
                </span>
              )}
            </div>
            {showMarketComparison && savings > 0 && (
              <div className="text-xs font-medium text-[#23533A] mt-0.5">
                {lang === 'en'
                  ? `Save ${formatINR(savings)} (${percent}% below market)`
                  : `${formatINR(savings)} சேமிப்பு (${percent}% குறைவு)`}
              </div>
            )}
          </div>

          {cartQuantity > 0 && onUpdateQuantity ? (
            <div className="inline-flex items-center border border-[#23533A] rounded-lg bg-[#F4EDE0] shrink-0">
              <button
                type="button"
                onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                aria-label={`Decrease ${product.englishName} in basket`}
                className="w-9 h-10 inline-flex items-center justify-center text-[#23533A] hover:bg-[#E6DEC9] rounded-l-lg transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span
                className="min-w-[2.25rem] px-1 text-center text-sm font-semibold tabular-nums text-[#221A14]"
                aria-label={`${cartQuantity} in basket`}
              >
                {cartQuantity}
              </span>
              <button
                type="button"
                disabled={maxInCart}
                onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                aria-label={`Increase ${product.englishName} in basket`}
                className="w-9 h-10 inline-flex items-center justify-center text-[#23533A] hover:bg-[#E6DEC9] disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={outOfStock || maxInCart}
              onClick={() => onAddToCart(product)}
              aria-label={`${t.addToCart}: ${product.tamilName} / ${product.englishName}`}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23533A] ${
                outOfStock || maxInCart
                  ? 'bg-[#E6DEC9] text-[#63564B] cursor-not-allowed'
                  : justAdded
                  ? 'bg-[#193E2B] text-[#FCF9F2] cursor-pointer'
                  : 'bg-[#23533A] text-[#FCF9F2] hover:bg-[#193E2B] cursor-pointer'
              }`}
            >
              {outOfStock ? (
                <span>{lang === 'en' ? 'Sold Out' : 'தீர்ந்தது'}</span>
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.added}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.addToCart}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function MarketplaceView({
  products,
  allProducts,
  farmersById,
  farmersCount,
  availableDistricts,
  lang,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDistrict,
  onDistrictChange,
  onAddToCart,
  onOpenFarmer,
  onNavigate,
  recentlyAddedId,
  newFarmerBanner,
  onDismissBanner,
  isLoading,
  isFiltering,
  apiError,
  onRetry,
  cartQuantitiesById,
  cartItems = [],
  cartSubtotal = 0,
  onUpdateQuantity,
  onOpenCart,
  onProceedToCheckout,
}) {
  const t = UI_COPY[lang];
  const catalogRef = React.useRef(null);
  const [displayMode, setDisplayMode] = useState('grid'); // 'grid' | 'compare'
  const [showMarketComparison, setShowMarketComparison] = useState(true);

  const avgSavingsPct = useMemo(() => {
    if (products.length === 0) return 0;
    const totalPct = products.reduce(
      (sum, p) => sum + getRateComparison(p).percent,
      0
    );
    return Math.round(totalPct / products.length);
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts = { all: allProducts.length };
    for (const cat of CATEGORIES) {
      if (cat.id !== 'all') counts[cat.id] = 0;
    }
    for (const item of allProducts) {
      const catKey = (item.category || '').toLowerCase();
      if (counts[catKey] !== undefined) {
        counts[catKey] += 1;
      }
    }
    return counts;
  }, [allProducts]);

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasActiveSearch = searchQuery.trim().length > 0;
  const hasActiveFilter =
    hasActiveSearch || selectedCategory !== 'all' || selectedDistrict !== 'all';

  const activeCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  const resetAllFilters = () => {
    onSearchChange('');
    onCategoryChange('all');
    onDistrictChange('all');
  };

  return (
    <div>
      {newFarmerBanner && (
        <div className="bg-[#23533A] text-[#FCF9F2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm">
              <CheckCircle2 className="w-4 h-4 text-[#D49412] shrink-0" aria-hidden="true" />
              <span>{newFarmerBanner}</span>
            </div>
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss announcement"
              className="p-1.5 rounded hover:bg-[#FCF9F2]/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Top Marketplace Search Bar & Category Filters */}
      <section
        aria-label="Search and filter marketplace products"
        className="bg-[#FCF9F2] border-b border-[#E6DEC9]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-4">
            <div role="search" className="relative flex-1 max-w-2xl">
              <label htmlFor="tn-search" className="sr-only">
                {t.searchPlaceholder}
              </label>
              <Search
                className="w-4 h-4 text-[#63564B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="tn-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full min-h-[46px] pl-10 pr-28 py-2.5 rounded-lg bg-white border border-[#D6C9AF] text-sm text-[#221A14] placeholder:text-[#7D7063] shadow-2xs focus:outline-none focus:border-[#23533A] focus:ring-2 focus:ring-[#23533A]/15"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {isFiltering && (
                  <Loader2
                    className="w-3.5 h-3.5 text-[#23533A] animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span className="text-xs font-medium text-[#63564B] tabular-nums select-none hidden sm:inline">
                  {products.length}{' '}
                  {lang === 'en' ? (products.length === 1 ? 'item' : 'items') : 'பொருட்கள்'}
                </span>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="p-1.5 rounded text-[#63564B] hover:text-[#221A14] hover:bg-[#F4EDE0] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#B34729]" aria-hidden="true" />
                <label htmlFor="district-filter" className="sr-only">
                  Filter by district
                </label>
                <select
                  id="district-filter"
                  value={selectedDistrict}
                  onChange={(e) => onDistrictChange(e.target.value)}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#D6C9AF] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] cursor-pointer"
                >
                  <option value="all">{t.allDistricts}</option>
                  {availableDistricts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              {/* View Mode Switcher: Product Grid vs Side-by-Side Rate Comparison */}
              <div
                role="group"
                aria-label="Display mode"
                className="inline-flex items-center p-1 rounded-lg bg-[#EFE6D4] border border-[#E6DEC9]"
              >
                <button
                  type="button"
                  onClick={() => setDisplayMode('grid')}
                  aria-pressed={displayMode === 'grid'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    displayMode === 'grid'
                      ? 'bg-white text-[#221A14] shadow-xs'
                      : 'text-[#63564B] hover:text-[#221A14]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.gridView}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayMode('compare')}
                  aria-pressed={displayMode === 'compare'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    displayMode === 'compare'
                      ? 'bg-[#23533A] text-[#FCF9F2] shadow-xs'
                      : 'text-[#63564B] hover:text-[#221A14]'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.rateCompareView}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Tabs directly beneath Search Bar (above the fold) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#E6DEC9]">
            <div
              role="tablist"
              aria-label="Product categories"
              className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto"
            >
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category.id;
                const count = categoryCounts[category.id] ?? 0;
                return (
                  <button
                    key={category.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => onCategoryChange(category.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-3 min-h-[44px] text-sm border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23533A] ${
                      isSelected
                        ? 'border-[#B34729] text-[#221A14] font-semibold'
                        : 'border-transparent text-[#63564B] font-medium hover:text-[#221A14] hover:border-[#D6C9AF]'
                    }`}
                  >
                    <span>{category[lang]}</span>
                    <span
                      className={`text-xs tabular-nums ${
                        isSelected ? 'text-[#B34729] font-semibold' : 'text-[#7D7063]'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {displayMode === 'grid' && (
              <label className="inline-flex items-center gap-2 py-2.5 text-xs sm:text-sm text-[#221A14] cursor-pointer shrink-0 select-none">
                <input
                  type="checkbox"
                  checked={showMarketComparison}
                  onChange={(e) => setShowMarketComparison(e.target.checked)}
                  className="w-4 h-4 accent-[#23533A] cursor-pointer"
                />
                <span>{t.compareRatesToggle}</span>
              </label>
            )}
          </div>
        </div>
      </section>

      {/* Hero Section (collapses when search, category, or district filters are active so matching local products appear immediately) */}
      {!hasActiveFilter && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9 pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <p className="text-sm font-semibold text-[#B34729] mb-2.5">{t.heroKicker}</p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#221A14] leading-[1.12] text-balance">
                {t.heroTitle}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#63564B] leading-relaxed max-w-xl">
                {t.heroDesc}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23533A]"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('become-farmer')}
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-[#D49412] bg-[#FCF9F2] text-[#221A14] text-sm font-medium hover:bg-[#F4EDE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23533A]"
                >
                  <span>{t.heroSecondaryCta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[240px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-[#E6DEC9] bg-[#F4EDE0]">
                <SmartImage
                  src={TN_HERO_IMAGE}
                  alt="Fresh Tamil Nadu farm market vegetable harvest display with brinjals, carrots, cauliflower, green beans, bitter gourd, okra, beetroot, and peppers"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column Harvest Overview Strip */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#E6DEC9] py-5">
            <div>
              <div className="font-display text-2xl font-semibold text-[#221A14] tabular-nums">
                {farmersCount}
              </div>
              <div className="text-xs sm:text-sm text-[#63564B]">{t.statFarms}</div>
            </div>
            <div>
              <div className="font-display text-2xl font-semibold text-[#221A14] tabular-nums">
                {allProducts.length}
              </div>
              <div className="text-xs sm:text-sm text-[#63564B]">{t.statProducts}</div>
            </div>
            <div>
              <div className="font-display text-2xl font-semibold text-[#221A14] tabular-nums">
                {availableDistricts.length}
              </div>
              <div className="text-xs sm:text-sm text-[#63564B]">{t.statDistricts}</div>
            </div>
            <div>
              <div className="font-display text-2xl font-semibold text-[#23533A] tabular-nums">
                100%
              </div>
              <div className="text-xs sm:text-sm text-[#63564B]">{t.statDirect}</div>
            </div>
          </div>
        </section>
      )}

      {/* Product Catalog */}
      <section
        ref={catalogRef}
        aria-label="Tamil Nadu produce catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16"
      >
        {hasActiveFilter && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-[#F4EDE0] border border-[#E6DEC9] rounded-xl px-4 py-3">
            <div className="text-sm text-[#221A14]">
              {lang === 'en' ? (
                <>
                  Showing <strong className="tabular-nums">{products.length}</strong> local{' '}
                  {products.length === 1 ? 'product' : 'products'}
                  {selectedCategory !== 'all' && activeCategoryObj
                    ? ` in ${activeCategoryObj.en}`
                    : ''}
                  {selectedDistrict !== 'all' ? ` from ${selectedDistrict}` : ''}
                  {hasActiveSearch ? ` matching “${searchQuery.trim()}”` : ''}
                </>
              ) : (
                <>
                  <strong className="tabular-nums">{products.length}</strong> உள்ளூர் விளைபொருட்கள்
                  {selectedCategory !== 'all' && activeCategoryObj
                    ? ` · ${activeCategoryObj.ta}`
                    : ''}
                  {selectedDistrict !== 'all' ? ` · ${selectedDistrict}` : ''}
                  {hasActiveSearch ? ` · “${searchQuery.trim()}”` : ''}
                </>
              )}
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B34729] hover:text-[#221A14] underline underline-offset-4 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.resetFilters}</span>
            </button>
          </div>
        )}

        {cartItems.length > 0 && (() => {
          const selectedBasketItems = cartItems.filter((item) => item.selected !== false);
          const activeItems = selectedBasketItems.length > 0 ? selectedBasketItems : cartItems;
          const totalUnits = activeItems.reduce((sum, item) => sum + item.quantity, 0);
          const farmCount = new Set(activeItems.map((item) => item.product.farmId)).size;
          const activeSubtotal = activeItems.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0
          );
          const singleDeliveryFee = activeSubtotal > 0 && activeSubtotal < 600 ? 40 : 0;

          return (
            <div className="mb-6 bg-white border border-[#23533A]/35 rounded-xl px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#221A14]">
                  {lang === 'en' ? (
                    <>
                      <span className="tabular-nums">{activeItems.length}</span>{' '}
                      {activeItems.length === 1 ? 'product' : 'products'} (
                      <span className="tabular-nums">{totalUnits}</span>{' '}
                      {totalUnits === 1 ? 'unit' : 'units'} ·{' '}
                      <span className="tabular-nums">{farmCount}</span>{' '}
                      {farmCount === 1 ? 'farm' : 'farms'}) ready for 1 combined payment
                    </>
                  ) : (
                    <>
                      <span className="tabular-nums">{activeItems.length}</span> பொருட்கள் (
                      <span className="tabular-nums">{farmCount}</span> பண்ணைகள்) · ஒரே கட்டணத்தில் வாங்க தயார்
                    </>
                  )}
                </div>
                <p className="text-xs text-[#63564B] mt-0.5 tabular-nums">
                  {lang === 'en'
                    ? `Subtotal ${formatINR(activeSubtotal)} · Single delivery charge: ${
                        singleDeliveryFee === 0 ? 'Free (₹600+ or Pickup)' : '₹40 once for all items'
                      }`
                    : `பொருட்கள் ${formatINR(activeSubtotal)} · ஒரே டெலிவரி கட்டணம்: ${
                        singleDeliveryFee === 0 ? 'இலவசம்' : '₹40 (அனைத்திற்கும் சேர்த்து)'
                      }`}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-xs font-medium text-[#221A14] hover:bg-[#F4EDE0] whitespace-nowrap cursor-pointer"
                >
                  {lang === 'en' ? 'Review Basket' : 'கூடையை பார்க்க'}
                </button>
                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="px-4 py-2 min-h-[40px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-xs font-medium hover:bg-[#193E2B] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {lang === 'en'
                      ? `Pay Once for All · ${formatINR(activeSubtotal)}`
                      : `ஒரே கட்டணம் செலுத்து · ${formatINR(activeSubtotal)}`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })()}

        <div className="sr-only" aria-live="polite">
          Showing {products.length} products
        </div>

        {apiError ? (
          <div
            role="alert"
            className="bg-[#FDF2F0] border border-[#E2B5AE] rounded-xl p-8 text-center max-w-lg mx-auto my-8"
          >
            <AlertCircle className="w-8 h-8 text-[#B91C1C] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#221A14]">
              {lang === 'en' ? 'Unable to load farm harvests' : 'விளைபொருட்களை ஏற்ற முடியவில்லை'}
            </h2>
            <p className="mt-2 text-sm text-[#7A1F1C]">{apiError}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Retry Connection' : 'மீண்டும் முயற்சி'}</span>
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white border border-[#E6DEC9] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EFE6D4]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-28 bg-[#EFE6D4] rounded" />
                  <div className="h-5 w-48 bg-[#EFE6D4] rounded" />
                  <div className="h-3 w-36 bg-[#EFE6D4] rounded" />
                  <div className="pt-4 border-t border-[#E6DEC9] flex justify-between items-center">
                    <div className="h-5 w-20 bg-[#EFE6D4] rounded" />
                    <div className="h-9 w-28 bg-[#EFE6D4] rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-[#E6DEC9] rounded-xl p-10 text-center max-w-lg mx-auto my-8">
            <Sprout className="w-8 h-8 text-[#23533A] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#221A14]">
              {t.noResultsTitle}
            </h2>
            <p className="mt-2 text-sm text-[#63564B]">{t.noResultsDesc}</p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('all');
                onDistrictChange('all');
              }}
              className="mt-5 px-5 py-2.5 min-h-[40px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors cursor-pointer"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : displayMode === 'compare' ? (
          <div className="space-y-4">
            <div className="bg-[#F4EDE0] border border-[#E6DEC9] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#221A14]">
                  {lang === 'en'
                    ? 'Our Farm-Direct Rate vs. Original City Market Rate'
                    : 'நம் தள நேரடி விலை vs. வெளி சந்தை விலை ஒப்பீடு'}
                </h2>
                <p className="text-xs sm:text-sm text-[#63564B] mt-0.5">
                  {lang === 'en'
                    ? 'Compare farmer-direct pricing against standard retail markets across Tamil Nadu.'
                    : 'தமிழ்நாடு சில்லறைச் சந்தை விலையுடன் நேரடி விவசாயி விலையை ஒப்பிட்டுப் பாருங்கள்.'}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <div className="text-xs text-[#63564B]">{t.avgSavingsLabel}</div>
                <div className="font-display text-2xl font-semibold text-[#23533A] tabular-nums">
                  {avgSavingsPct}%
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E6DEC9] rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#E6DEC9] bg-[#FCF9F2] text-xs font-semibold text-[#63564B]">
                    <th className="py-3.5 px-4">{lang === 'en' ? 'Product' : 'பொருள்'}</th>
                    <th className="py-3.5 px-4">{lang === 'en' ? 'District & Farm' : 'மாவட்டம் & பண்ணை'}</th>
                    <th className="py-3.5 px-4 text-right">{t.ourRate}</th>
                    <th className="py-3.5 px-4 text-right">{t.marketRate}</th>
                    <th className="py-3.5 px-4 text-right">{t.youSave}</th>
                    <th className="py-3.5 px-4 text-right">{lang === 'en' ? 'Action' : 'சேர்க்க'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DEC9] text-sm">
                  {products.map((product) => {
                    const farm = farmersById[product.farmId];
                    const { farmRate, marketRate, savings, percent } =
                      getRateComparison(product);
                    const justAdded = recentlyAddedId === product.id;
                    const inCartQty = cartQuantitiesById[product.id] || 0;
                    const disabled = product.quantity <= 0 || inCartQty >= product.quantity;
                    return (
                      <tr key={product.id} className="hover:bg-[#FCF9F2] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-10 rounded-md overflow-hidden bg-[#F4EDE0] border border-[#E6DEC9] shrink-0">
                              <SmartImage
                                src={product.image}
                                alt={product.englishName}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <div className="font-semibold text-[#221A14]">
                                {getBilingualTitle(product, lang)}
                              </div>
                              <div className="text-xs text-[#63564B]">
                                {lang === 'en' ? product.tamilScript || product.tamilName : product.tamilName} · /{' '}
                                {product.unit} · {product.quantity} left
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-xs font-medium text-[#B34729]">
                            {product.district}
                          </div>
                          {farm && (
                            <button
                              type="button"
                              onClick={() => onOpenFarmer(farm.id)}
                              className="text-xs text-[#23533A] hover:underline text-left cursor-pointer"
                            >
                              {farm.name}
                            </button>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-[#23533A] tabular-nums">
                          {formatINR(farmRate)}
                          <span className="text-xs font-normal text-[#63564B]">
                            {' '}
                            / {product.unit}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right text-[#7D7063] line-through tabular-nums">
                          {formatINR(marketRate)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-[#221A14] tabular-nums">
                          {savings > 0 ? (
                            <span>
                              {formatINR(savings)}{' '}
                              <span className="text-xs font-medium text-[#23533A]">
                                ({percent}%)
                              </span>
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onAddToCart(product)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                              disabled
                                ? 'bg-[#E6DEC9] text-[#63564B] cursor-not-allowed'
                                : 'bg-[#23533A] text-[#FCF9F2] hover:bg-[#193E2B] cursor-pointer'
                            }`}
                          >
                            {justAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.added}</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.addToCart}</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                farm={farmersById[product.farmId]}
                lang={lang}
                onAddToCart={onAddToCart}
                onUpdateQuantity={onUpdateQuantity}
                onOpenFarmer={onOpenFarmer}
                justAdded={recentlyAddedId === product.id}
                showMarketComparison={showMarketComparison}
                cartQuantity={cartQuantitiesById[product.id] || 0}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function FarmsDirectoryView({ farmers, products, lang, onOpenFarmer, onNavigate }) {
  const t = UI_COPY[lang];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6DEC9]">
        <div>
          <p className="text-sm font-semibold text-[#B34729] mb-2">
            {lang === 'en' ? 'Tamil Nadu Growers' : 'தமிழ்நாடு விவசாயிகள்'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#221A14] text-balance">
            {lang === 'en'
              ? 'Meet the farms behind your daily harvest'
              : 'உங்கள் அன்றாட உணவை விளைவிக்கும் பண்ணைகள்'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('become-farmer')}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.heroSecondaryCta}</span>
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-7">
        {farmers.map((farm) => {
          const farmProducts = products.filter((p) => p.farmId === farm.id);
          return (
            <article
              key={farm.id}
              className="bg-white border border-[#E6DEC9] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] bg-[#F4EDE0] overflow-hidden">
                <SmartImage
                  src={farm.bannerImage}
                  alt={`${farm.name} in ${farm.district}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-xs text-[#63564B] mb-1.5">
                  <span className="inline-flex items-center gap-1 font-medium text-[#B34729]">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {farm.district}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {farmProducts.length}{' '}
                    {lang === 'en'
                      ? farmProducts.length === 1
                        ? 'product'
                        : 'products'
                      : 'பொருட்கள்'}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#221A14]">
                  {lang === 'ta' && farm.tamilName ? farm.tamilName : farm.name}
                </h2>
                <p className="mt-2.5 text-sm text-[#63564B] leading-relaxed flex-1">
                  {farm.story}
                </p>

                {farm.certifications.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-[#23533A]">
                    {farm.certifications.map((cert) => {
                      const certObj = CERTIFICATIONS.find((c) => c.id === cert);
                      return (
                        <span key={cert} className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {certObj ? certObj[lang] : cert}
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-[#E6DEC9]">
                  <button
                    type="button"
                    onClick={() => onOpenFarmer(farm.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors cursor-pointer"
                  >
                    <span>{t.visitFarm}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function FarmerProfileView({
  farmerId,
  allFarmers,
  lang,
  onBack,
  onSelectFarmer,
  onAddToCart,
  recentlyAddedId,
  cartQuantitiesById,
  adminKey,
  onSetAdminKey,
  onMarketplaceRefresh,
}) {
  const t = UI_COPY[lang];
  const [farmerDetail, setFarmerDetail] = useState(null);
  const [farmProducts, setFarmProducts] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQty, setEditQty] = useState('');
  const [editExpiresAt, setEditExpiresAt] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyProductId, setBusyProductId] = useState(null);

  // Admin status & 48h expiry monitoring controls
  const [adminStatus, setAdminStatus] = useState({ configured: false, source: 'unclaimed' });
  const [keyInput, setKeyInput] = useState('');
  const [expiring48h, setExpiring48h] = useState([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [cleanupNotice, setCleanupNotice] = useState('');

  const loadFarmerProfile = React.useCallback(async () => {
    if (!farmerId) return;
    setLoadingProfile(true);
    setProfileError('');
    try {
      const data = await fetchFarmerById(farmerId);
      setFarmerDetail(normalizeFarmer(data.farmer));
      setFarmProducts((data.products || []).map(normalizeProduct));
    } catch (err) {
      setProfileError(err.message || 'Failed to load farmer dashboard.');
    } finally {
      setLoadingProfile(false);
    }
  }, [farmerId]);

  const loadAdminInfo = React.useCallback(async () => {
    try {
      const st = await fetchAdminStatus();
      setAdminStatus(st);
      if (adminKey) {
        const list = await fetchExpiringProducts(adminKey);
        setExpiring48h(list.map(normalizeProduct));
      }
    } catch {
      // Keep quiet on passive status check
    }
  }, [adminKey]);

  useEffect(() => {
    loadFarmerProfile();
  }, [loadFarmerProfile]);

  useEffect(() => {
    loadAdminInfo();
  }, [loadAdminInfo]);

  const startEditing = (prod) => {
    setEditingId(prod.id);
    setEditPrice(String(prod.price));
    setEditQty(String(prod.quantity));
    setEditExpiresAt(isoToLocalInputValue(prod.expiresAt));
    setActionError('');
    setActionMsg('');
  };

  const handleSaveProduct = async (productId) => {
    if (!adminKey) {
      setActionError(
        lang === 'en'
          ? 'Enter or claim the Admin Key below before editing or deleting listings.'
          : 'பொருட்களை மாற்ற அல்லது நீக்க கீழே நிர்வாக திறவுகோலை உள்ளிடவும்.'
      );
      return;
    }
    setBusyProductId(productId);
    setActionError('');
    setActionMsg('');
    try {
      const isoDate = new Date(editExpiresAt).toISOString();
      await updateProduct(
        productId,
        {
          price: Number(editPrice),
          quantity: Number(editQty),
          expires_at: isoDate,
        },
        adminKey
      );
      setEditingId(null);
      setActionMsg(
        lang === 'en'
          ? 'Product rate, quantity, and expiry deadline updated.'
          : 'விலை, அளவு மற்றும் காலாவதி நேரம் புதுப்பிக்கப்பட்டது.'
      );
      await loadFarmerProfile();
      await onMarketplaceRefresh();
      if (adminKey) {
        const list = await fetchExpiringProducts(adminKey);
        setExpiring48h(list.map(normalizeProduct));
      }
    } catch (err) {
      setActionError(err.message || 'Failed to update product.');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleDeleteProduct = async (productId, name) => {
    if (!adminKey) {
      setActionError(
        lang === 'en'
          ? 'Enter or claim the Admin Key below before deleting a product.'
          : 'பொருளை நீக்க கீழே நிர்வாக திறவுகோலை உள்ளிடவும்.'
      );
      return;
    }
    setBusyProductId(productId);
    setActionError('');
    setActionMsg('');
    try {
      await deleteProduct(productId, adminKey);
      setActionMsg(`Removed "${name}" from live listings.`);
      await loadFarmerProfile();
      await onMarketplaceRefresh();
      const list = await fetchExpiringProducts(adminKey);
      setExpiring48h(list.map(normalizeProduct));
    } catch (err) {
      setActionError(err.message || 'Failed to delete product.');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleAdminUnlockOrClaim = async (e) => {
    e.preventDefault();
    const candidate = keyInput.trim();
    if (!candidate) return;
    setLoadingAdmin(true);
    setActionError('');
    setCleanupNotice('');
    try {
      if (adminStatus.source === 'unclaimed') {
        await claimAdminKey(candidate);
        setAdminStatus({ configured: true, source: 'claimed' });
      }
      const list = await fetchExpiringProducts(candidate);
      onSetAdminKey(candidate);
      setExpiring48h(list.map(normalizeProduct));
      setKeyInput('');
    } catch (err) {
      setActionError(err.message || 'Unable to verify Admin Key.');
    } finally {
      setLoadingAdmin(false);
    }
  };

  const handleRunCleanupNow = async () => {
    if (!adminKey) return;
    setLoadingAdmin(true);
    setActionError('');
    setCleanupNotice('');
    try {
      const stats = await runCleanup(adminKey);
      setCleanupNotice(
        `Cleanup finished: ${stats.archivedCount} product(s) archived (${stats.expiredCount} expired, ${stats.soldOutCount} sold out).`
      );
      const list = await fetchExpiringProducts(adminKey);
      setExpiring48h(list.map(normalizeProduct));
      await loadFarmerProfile();
      await onMarketplaceRefresh();
    } catch (err) {
      setActionError(err.message || 'Cleanup failed.');
    } finally {
      setLoadingAdmin(false);
    }
  };

  if (loadingProfile && !farmerDetail) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <Loader2 className="w-8 h-8 text-[#23533A] animate-spin mx-auto mb-3" aria-hidden="true" />
        <p className="text-sm text-[#63564B]">
          {lang === 'en' ? 'Loading farmer dashboard...' : 'பண்ணை விவரங்கள் ஏற்றப்படுகின்றன...'}
        </p>
      </section>
    );
  }

  if (profileError || !farmerDetail) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#221A14]">
          {profileError || 'Farm not found'}
        </h1>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-5 py-2.5 rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium cursor-pointer"
        >
          {t.backToMarket}
        </button>
      </div>
    );
  }

  const warningCount = farmProducts.filter((p) => p.warning).length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E6DEC9]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#23533A] hover:text-[#193E2B] min-h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.backToMarket}</span>
        </button>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {allFarmers.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onSelectFarmer(f.id)}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                f.id === farmerDetail.id
                  ? 'bg-[#23533A] text-[#FCF9F2]'
                  : 'bg-[#F4EDE0] text-[#63564B] hover:text-[#221A14]'
              }`}
            >
              {f.district} · {f.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6">
          <div className="h-full min-h-[250px] sm:min-h-[330px] rounded-2xl overflow-hidden border border-[#E6DEC9] bg-[#F4EDE0]">
            <SmartImage
              src={farmerDetail.bannerImage}
              alt={`${farmerDetail.name} in ${farmerDetail.district}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center bg-white border border-[#E6DEC9] rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-medium text-[#B34729] mb-2">
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{farmerDetail.district} District, Tamil Nadu</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#221A14] text-balance">
            {lang === 'ta' && farmerDetail.tamilName
              ? farmerDetail.tamilName
              : farmerDetail.name}
          </h1>
          {farmerDetail.tamilName && (
            <p className="text-sm text-[#63564B] mt-1">
              {lang === 'ta' ? farmerDetail.name : farmerDetail.tamilName}
            </p>
          )}
          {farmerDetail.contact && (
            <p className="text-xs text-[#63564B] mt-1.5 inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#23533A]" aria-hidden="true" />
              <span>{farmerDetail.contact}</span>
            </p>
          )}

          <div className="mt-5">
            <h2 className="text-sm font-semibold text-[#221A14] mb-1.5">
              {t.farmStoryHeading}
            </h2>
            <p className="text-base text-[#63564B] leading-relaxed">{farmerDetail.story}</p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E6DEC9]">
            <h2 className="text-sm font-semibold text-[#221A14] mb-3">
              {t.certificationsHeading}
            </h2>
            {farmerDetail.certifications.length > 0 ? (
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {farmerDetail.certifications.map((cert) => {
                  const certObj = CERTIFICATIONS.find((c) => c.id === cert);
                  return (
                    <li
                      key={cert}
                      className="flex items-center gap-2 text-sm font-medium text-[#23533A]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#D49412] shrink-0" aria-hidden="true" />
                      <span>{certObj ? certObj[lang] : cert}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-[#63564B]">Direct village farmstead</p>
            )}
          </div>
        </div>
      </div>

      {/* Farmer Expiry & Inventory Dashboard */}
      <div className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#221A14]">
              {lang === 'en'
                ? 'Farmer Dashboard & Shelf-Life Monitor'
                : 'விவசாயி பலகை & அறுவடை காலாவதி கண்காணிப்பு'}
            </h2>
            <p className="text-xs sm:text-sm text-[#63564B] mt-0.5">
              {lang === 'en'
                ? 'Live stock and harvest deadlines. Items within 24 hours of expiry show a red warning badge.'
                : 'நேரடி கையிருப்பு மற்றும் காலாவதி நேரம். 24 மணி நேரத்திற்குள் காலாவதியாகும் பொருட்கள் சிவப்பு எச்சரிக்கையுடன் காட்டப்படும்.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {warningCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FDF2F0] text-[#B91C1C] border border-[#F5C2C0] text-xs font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {warningCount}{' '}
                  {lang === 'en' ? 'expiring within 24h' : '24 மணி நேரத்தில் காலாவதி'}
                </span>
              </span>
            )}
            <span className="text-sm text-[#63564B] tabular-nums">
              {farmProducts.length} {lang === 'en' ? 'listings' : 'பொருட்கள்'}
            </span>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FDF2F0] border border-[#E2B5AE] text-[#7A1F1C] text-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        {actionMsg && (
          <div className="mb-4 flex items-center gap-2.5 p-3.5 rounded-lg bg-[#F4EDE0] border border-[#23533A]/30 text-[#23533A] text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{actionMsg}</span>
          </div>
        )}

        <div className="space-y-4">
          {farmProducts.map((product) => {
            const countdownLabel = formatExpiryCountdown(product.expiresAt, lang);
            const isEditing = editingId === product.id;
            const inCartQty = cartQuantitiesById[product.id] || 0;
            const addDisabled = product.quantity <= 0 || inCartQty >= product.quantity;

            return (
              <article
                key={product.id}
                className="bg-white border border-[#E6DEC9] rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#F4EDE0] border border-[#E6DEC9] shrink-0">
                    <SmartImage
                      src={product.image}
                      alt={product.englishName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-[#B34729]">
                        {product.district}
                      </span>
                      <span aria-hidden="true" className="text-[#D6C9AF]">
                        ·
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${
                          product.warning
                            ? 'bg-[#FDF2F0] text-[#B91C1C] border-[#F5C2C0]'
                            : 'bg-[#FCF9F2] text-[#63564B] border-[#E6DEC9]'
                        }`}
                      >
                        <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{countdownLabel}</span>
                      </span>

                      {product.warning && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded bg-[#B91C1C] text-white">
                          <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'en' ? 'Expiring soon' : 'விரைவில் காலாவதி'}
                          </span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[#221A14]">
                      {getBilingualTitle(product, lang)}
                    </h3>
                    <p className="text-xs text-[#63564B] tabular-nums mt-0.5">
                      {formatINR(product.price)} / {product.unit} ·{' '}
                      {lang === 'en'
                        ? `Stock: ${product.quantity} ${product.unit}`
                        : `கையிருப்பு: ${product.quantity}`}{' '}
                      · Status: {product.status}
                    </p>
                  </div>
                </div>

                {isEditing ? (
                  <div className="flex flex-wrap items-end gap-3 bg-[#FCF9F2] p-3.5 rounded-lg border border-[#E6DEC9]">
                    <div>
                      <label className="block text-[11px] font-medium text-[#63564B] mb-1">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-24 min-h-[38px] px-2.5 py-1.5 rounded border border-[#D6C9AF] bg-white text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#63564B] mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={editQty}
                        onChange={(e) => setEditQty(e.target.value)}
                        className="w-24 min-h-[38px] px-2.5 py-1.5 rounded border border-[#D6C9AF] bg-white text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#63564B] mb-1">
                        Expires At
                      </label>
                      <input
                        type="datetime-local"
                        value={editExpiresAt}
                        onChange={(e) => setEditExpiresAt(e.target.value)}
                        className="min-h-[38px] px-2.5 py-1.5 rounded border border-[#D6C9AF] bg-white text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyProductId === product.id}
                        onClick={() => handleSaveProduct(product.id)}
                        className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-xs font-medium hover:bg-[#193E2B] cursor-pointer"
                      >
                        {busyProductId === product.id ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-2 min-h-[38px] rounded-lg border border-[#D6C9AF] text-xs text-[#221A14] hover:bg-[#F4EDE0] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      disabled={addDisabled}
                      onClick={() => onAddToCart(product)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                        addDisabled
                          ? 'bg-[#E6DEC9] text-[#63564B] cursor-not-allowed'
                          : 'bg-[#23533A] text-[#FCF9F2] hover:bg-[#193E2B] cursor-pointer'
                      }`}
                    >
                      {recentlyAddedId === product.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.added}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.addToCart}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => startEditing(product)}
                      className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-xs font-medium text-[#221A14] hover:bg-[#F4EDE0] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Edit' : 'திருத்து'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyProductId === product.id}
                      onClick={() => handleDeleteProduct(product.id, product.englishName)}
                      className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-lg border border-[#E2B5AE] bg-[#FDF2F0] text-xs font-medium text-[#B91C1C] hover:bg-[#FADBD8] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Delete' : 'நீக்கு'}</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Admin Key & Automated Cleanup Monitor */}
        <div className="mt-10 bg-white border border-[#E6DEC9] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6DEC9]">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#23533A] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-semibold text-[#221A14]">
                  {lang === 'en'
                    ? 'Farm Manager & Expiry Cleanup Controls'
                    : 'பண்ணை மேலாளர் & காலாவதி நீக்கக் கட்டுப்பாடுகள்'}
                </h3>
                <p className="text-xs text-[#63564B] mt-0.5">
                  {adminStatus.source === 'unclaimed'
                    ? 'No ADMIN_KEY set on server yet — create an initial admin key below to unlock edits, deletions, 48h expiry checks, and manual cleanup.'
                    : adminKey
                    ? 'Admin controls unlocked for this session.'
                    : 'Enter your server ADMIN_KEY to edit/delete listings, inspect products expiring within 48 hours, or run cleanup.'}
                </p>
              </div>
            </div>

            {adminKey && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={loadingAdmin}
                  onClick={handleRunCleanupNow}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-lg bg-[#B34729] text-white text-xs font-medium hover:bg-[#94381E] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{loadingAdmin ? 'Running...' : 'Run Cleanup Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetAdminKey('');
                    setExpiring48h([]);
                  }}
                  className="px-3 py-2 min-h-[38px] rounded-lg border border-[#D6C9AF] text-xs text-[#63564B] hover:bg-[#F4EDE0] cursor-pointer"
                >
                  Lock
                </button>
              </div>
            )}
          </div>

          {!adminKey ? (
            <form onSubmit={handleAdminUnlockOrClaim} className="flex flex-wrap items-center gap-3">
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder={
                  adminStatus.source === 'unclaimed'
                    ? 'Choose initial admin key (min 6 chars)...'
                    : 'Enter ADMIN_KEY...'
                }
                className="flex-1 min-w-[220px] min-h-[40px] px-3.5 py-2 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A]"
              />
              <button
                type="submit"
                disabled={loadingAdmin || !keyInput.trim()}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors cursor-pointer"
              >
                {adminStatus.source === 'unclaimed' ? 'Claim & Unlock' : 'Unlock Controls'}
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              {cleanupNotice && (
                <div className="p-3 rounded-lg bg-[#F4EDE0] border border-[#23533A]/30 text-xs font-medium text-[#23533A]">
                  {cleanupNotice}
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#63564B] mb-2">
                  Expiring Across All Farms Within 48 Hours ({expiring48h.length})
                </h4>
                {expiring48h.length === 0 ? (
                  <p className="text-xs text-[#63564B]">
                    No active products are due to expire in the next 48 hours.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E6DEC9] border border-[#E6DEC9] rounded-lg bg-[#FCF9F2]">
                    {expiring48h.map((item) => (
                      <li
                        key={item.id}
                        className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="font-medium text-[#221A14]">
                          {item.englishName} ({item.district}) — {item.farmName}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#63564B] tabular-nums">
                            {formatExpiryCountdown(item.expiresAt, lang)}
                          </span>
                          {item.warning && (
                            <span className="px-2 py-0.5 rounded bg-[#B91C1C] text-white font-semibold">
                              Warning (&le;24h)
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  farmersById,
  lang,
  onUpdateQuantity,
  onToggleItem,
  onSelectAll,
  onRemoveItem,
  onProceedToCheckout,
}) {
  const t = UI_COPY[lang];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const selectedItems = cartItems.filter((item) => item.selected !== false);
  const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length;
  const selectedUnits = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const selectedSubtotal = selectedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const distinctFarmCount = new Set(selectedItems.map((item) => item.product.farmId)).size;
  const singleDeliveryFee = selectedSubtotal > 0 && selectedSubtotal < 600 ? 40 : 0;
  const freeDeliveryRemaining = selectedSubtotal > 0 && selectedSubtotal < 600 ? 600 - selectedSubtotal : 0;
  const singlePaymentWithDelivery = selectedSubtotal + singleDeliveryFee;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tn-cart-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#221A14]/45"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#FCF9F2] h-full shadow-2xl border-l border-[#E6DEC9] flex flex-col"
          >
            <div className="px-6 py-5 border-b border-[#E6DEC9] flex items-center justify-between gap-4 bg-white">
              <div>
                <h2
                  id="tn-cart-title"
                  className="font-display text-xl font-semibold text-[#221A14]"
                >
                  {t.cartTitle}
                </h2>
                <p className="text-xs text-[#63564B] mt-0.5 tabular-nums">
                  {cartItems.length === 0
                    ? `0 ${lang === 'en' ? 'items' : 'பொருட்கள்'}`
                    : lang === 'en'
                    ? `${selectedItems.length} of ${cartItems.length} products selected (${selectedUnits} units · ${distinctFarmCount} ${distinctFarmCount === 1 ? 'farm' : 'farms'})`
                    : `${cartItems.length} பொருட்களில் ${selectedItems.length} தேர்வு (${distinctFarmCount} பண்ணைகள்)`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E6DEC9] text-[#221A14] hover:bg-[#F4EDE0] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {cartItems.length > 0 && (
              <div className="px-6 py-2.5 bg-[#F4EDE0] border-b border-[#E6DEC9] flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-[#23533A]">
                  {lang === 'en'
                    ? 'Single checkout · 1 payment & 1 delivery charge for all selected'
                    : 'ஒரே செக்அவுட் · அனைத்து பொருட்களுக்கும் 1 கட்டணம் & 1 டெலிவரி'}
                </span>
                {cartItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onSelectAll(!allSelected)}
                    className="font-semibold text-[#23533A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {allSelected
                      ? lang === 'en'
                        ? 'Deselect All'
                        : 'அனைத்தையும் நீக்கு'
                      : lang === 'en'
                      ? 'Select All'
                      : 'அனைத்தையும் தேர்ந்தெடு'}
                  </button>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBasket className="w-10 h-10 text-[#B34729] mb-3" aria-hidden="true" />
                  <h3 className="font-display text-lg font-semibold text-[#221A14]">
                    {t.cartEmptyTitle}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#63564B] max-w-xs">{t.cartEmptyDesc}</p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 min-h-[40px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors cursor-pointer"
                  >
                    {t.heroPrimaryCta}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E6DEC9]">
                  {cartItems.map((item) => {
                    const farm = farmersById[item.product.farmId];
                    const isSelected = item.selected !== false;
                    return (
                      <li
                        key={item.product.id}
                        className={`py-4 flex gap-3 transition-opacity ${
                          isSelected ? 'opacity-100' : 'opacity-60'
                        }`}
                      >
                        <div className="pt-1 shrink-0">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onToggleItem(item.product.id)}
                            aria-label={`Include ${item.product.englishName} in single checkout`}
                            className="w-4 h-4 accent-[#23533A] cursor-pointer"
                          />
                        </div>

                        <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F4EDE0] border border-[#E6DEC9] shrink-0">
                          <SmartImage
                            src={item.product.image}
                            alt={item.product.englishName}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold text-[#221A14] leading-snug">
                                {getBilingualTitle(item.product, lang)}
                              </h3>
                              <p className="text-xs text-[#63564B]">
                                {item.product.district}
                                {farm ? ` · ${farm.name}` : ''}
                              </p>
                              <p className="text-xs text-[#63564B] tabular-nums">
                                {formatINR(item.product.price)} / {item.product.unit}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.product.id)}
                              aria-label={`Remove ${item.product.englishName}`}
                              className="p-1.5 text-[#63564B] hover:text-[#B34729] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="inline-flex items-center border border-[#D6C9AF] rounded-lg bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(item.product.id, item.quantity - 1)
                                }
                                aria-label={`Decrease ${item.product.englishName}`}
                                className="w-9 h-9 inline-flex items-center justify-center text-[#221A14] hover:bg-[#F4EDE0] rounded-l-lg transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <span
                                className="w-9 text-center text-sm font-medium tabular-nums text-[#221A14]"
                                aria-label={`Quantity ${item.quantity}`}
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={item.quantity >= item.product.quantity}
                                onClick={() =>
                                  onUpdateQuantity(item.product.id, item.quantity + 1)
                                }
                                aria-label={`Increase ${item.product.englishName}`}
                                className="w-9 h-9 inline-flex items-center justify-center text-[#221A14] hover:bg-[#F4EDE0] disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="text-sm font-semibold text-[#221A14] tabular-nums">
                              {formatINR(item.product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {cartItems.length > 0 && (() => {
              const marketSubtotal = selectedItems.reduce(
                (sum, item) => sum + getRateComparison(item.product).marketRate * item.quantity,
                0
              );
              const totalSavings = Math.max(0, marketSubtotal - selectedSubtotal);
              return (
                <div className="p-6 border-t border-[#E6DEC9] bg-white">
                  {totalSavings > 0 && (
                    <div className="space-y-1 text-xs mb-3 pb-3 border-b border-[#E6DEC9]">
                      <div className="flex justify-between text-[#63564B]">
                        <span>{t.marketTotal}</span>
                        <span className="line-through tabular-nums">
                          {formatINR(marketSubtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between font-semibold text-[#23533A]">
                        <span>{t.totalSavings}</span>
                        <span className="tabular-nums">{formatINR(totalSavings)}</span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs mb-3">
                    <div className="flex items-center justify-between text-[#63564B]">
                      <span>
                        {lang === 'en'
                          ? `Produce Subtotal (${selectedItems.length} ${
                              selectedItems.length === 1 ? 'product' : 'products'
                            })`
                          : `பொருட்கள் தொகை (${selectedItems.length})`}
                      </span>
                      <span className="tabular-nums font-medium text-[#221A14]">
                        {formatINR(selectedSubtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#63564B]">
                      <span>
                        {lang === 'en'
                          ? 'Single Delivery Charge (all items, 1×)'
                          : 'ஒரே டெலிவரி கட்டணம் (அனைத்திற்கும் 1×)'}
                      </span>
                      <span className="tabular-nums font-medium text-[#221A14]">
                        {selectedItems.length === 0
                          ? '—'
                          : singleDeliveryFee === 0
                          ? lang === 'en'
                            ? 'Free'
                            : 'இலவசம்'
                          : formatINR(singleDeliveryFee)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-base font-semibold text-[#221A14] pt-2.5 border-t border-[#E6DEC9] mb-1">
                    <span>
                      {lang === 'en' ? 'Single Payment Total' : 'ஒரே மொத்தக் கட்டணம்'}
                    </span>
                    <span className="tabular-nums">{formatINR(singlePaymentWithDelivery)}</span>
                  </div>
                  <p className="text-xs text-[#63564B] mb-4">
                    {freeDeliveryRemaining > 0
                      ? lang === 'en'
                        ? `Add ${formatINR(freeDeliveryRemaining)} more for free delivery, or choose Free Uzhavar Sandhai Pickup at checkout.`
                        : `இலவச டெலிவரிக்கு மேலும் ${formatINR(freeDeliveryRemaining)} சேர்க்கவும், அல்லது உழவர் சந்தையில் இலவசமாகப் பெறவும்.`
                      : lang === 'en'
                      ? 'One combined payment covers all selected products with zero extra delivery fees.'
                      : 'தேர்ந்தெடுத்த அனைத்து பொருட்களுக்கும் ஒரே கட்டணம் · கூடுதல் டெலிவரி கட்டணம் இல்லை.'}
                  </p>
                  <button
                    type="button"
                    disabled={selectedItems.length === 0}
                    onClick={onProceedToCheckout}
                    className="w-full py-3 px-5 min-h-[44px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {lang === 'en'
                        ? `Pay Once for ${selectedItems.length} ${
                            selectedItems.length === 1 ? 'Product' : 'Products'
                          }`
                        : `${selectedItems.length} பொருட்களுக்கு ஒரே கட்டணம்`}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })()}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

const UPI_APPS = ['GPay', 'PhonePe', 'BHIM', 'Paytm'];

const NETBANKING_BANKS = [
  'State Bank of India',
  'Indian Bank',
  'Karur Vysya Bank',
  'Tamilnad Mercantile Bank',
  'HDFC Bank',
  'ICICI Bank',
  'Canara Bank',
  'Axis Bank',
  'Indian Overseas Bank',
];

function formatCardNumberDisplay(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiryInput(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function detectCardBrandClient(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  return 'Card';
}

function passesCardLuhn(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function isValidFutureExpiryClient(expiry) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(expiry || '').trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

function buildOrderReceiptText(order) {
  const lines = [
    '==========================================',
    '        TAMIL NADU FARM MARKET            ',
    '     Direct Farm-to-Home Tax Receipt      ',
    '==========================================',
    `Order ID         : ${order.orderId}`,
    `Order Date       : ${order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : new Date().toLocaleString('en-IN')}`,
    `Customer         : ${order.customerName}`,
    `Phone            : ${order.phone}`,
    `Fulfillment      : ${order.fulfillment === 'pickup' ? 'Uzhavar Sandhai Pickup' : 'Doorstep Delivery'}`,
    `Address / Hub    : ${order.address}`,
    `Time Slot        : ${order.timeSlot}`,
    '------------------------------------------',
    `Payment Method   : ${order.paymentSummary || order.paymentMethod || 'COD'}`,
    `Payment Status   : ${order.paymentStatus === 'paid' ? 'PAID (Verified)' : 'PAY ON DELIVERY'}`,
    ...(order.paymentReference ? [`Payment Ref      : ${order.paymentReference}`] : []),
    '------------------------------------------',
    'ITEMS:',
    ...(order.items || []).map(
      (item) =>
        `- ${item.title} (${item.quantity} x ${formatINR(item.price)} / ${item.unit}) = ${formatINR(item.price * item.quantity)}`
    ),
    '------------------------------------------',
    `Delivery / Hub   : ${order.deliveryFee === 0 ? 'Free' : formatINR(order.deliveryFee)}`,
    `TOTAL            : ${formatINR(order.total)}`,
    '==========================================',
    'Nandri! Supporting Tamil Nadu smallholders.',
  ];
  return lines.join('\n');
}

function triggerReceiptDownload(order) {
  const content = buildOrderReceiptText(order);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${order.orderId || 'TNF-Receipt'}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function UpiQrGraphic({ amount }) {
  // Deterministic crisp SVG QR pattern representing a merchant UPI payload
  const cells = [
    '1111111010101111111',
    '1000001001101000001',
    '1011101011001011101',
    '1011101000101011101',
    '1011101010101011101',
    '1000001011001000001',
    '1111111010101111111',
    '0000000011000000000',
    '1011011100110101101',
    '0100100110011010010',
    '1101011011001110110',
    '0000000010110010011',
    '1111111001011011101',
    '1000001011100100100',
    '1011101010011011011',
    '1011101001101000110',
    '1011101011010111001',
    '1000001000110100100',
    '1111111011001011011',
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-white border border-[#E6DEC9]">
      <div className="p-2.5 bg-white border border-[#E6DEC9] rounded-lg shrink-0">
        <svg
          width="114"
          height="114"
          viewBox="0 0 19 19"
          role="img"
          aria-label={`UPI QR Code for ${formatINR(amount)}`}
          className="block"
        >
          <rect width="19" height="19" fill="#FFFFFF" />
          {cells.map((row, y) =>
            row.split('').map((bit, x) =>
              bit === '1' ? (
                <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#221A14" />
              ) : null
            )
          )}
        </svg>
      </div>
      <div className="text-xs text-[#63564B] space-y-1 text-center sm:text-left">
        <div className="font-semibold text-sm text-[#221A14]">
          Tamil Nadu Farm Market · {formatINR(amount)}
        </div>
        <p>Scan using Google Pay, PhonePe, BHIM, or any UPI app on your phone.</p>
        <p className="font-mono text-[11px] text-[#23533A]">Merchant VPA: tnfarmmarket@oksbi</p>
      </div>
    </div>
  );
}

function CheckoutView({
  cartItems,
  farmersById,
  subtotal,
  lang,
  onUpdateQuantity,
  onBack,
  onPlaceOrder,
}) {
  const t = UI_COPY[lang];
  const [step, setStep] = useState('details'); // 'details' | 'payment'
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [fulfillment, setFulfillment] = useState('pickup');
  const [address, setAddress] = useState('');
  const [deliveryDistrict, setDeliveryDistrict] = useState('Coimbatore');
  const [pincode, setPincode] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0].id);

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiApp, setUpiApp] = useState('GPay');
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState(NETBANKING_BANKS[0]);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = fulfillment === 'delivery' && subtotal > 0 && subtotal < 600 ? 40 : 0;
  const grandTotal = subtotal + deliveryFee;
  const detectedBrand = detectCardBrandClient(cardNumber);

  const validateDetailsStep = () => {
    if (!customerName.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter your full name.'
          : 'உங்கள் முழுப் பெயரை உள்ளிடவும்.'
      );
      return false;
    }
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setError(
        lang === 'en'
          ? 'Please enter a valid 10-digit mobile number.'
          : 'சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.'
      );
      return false;
    }
    if (fulfillment === 'delivery') {
      if (!address.trim()) {
        setError(
          lang === 'en'
            ? 'Please enter your street address for doorstep delivery.'
            : 'உங்கள் டெலிவரி முகவரியை உள்ளிடவும்.'
        );
        return false;
      }
      if (!/^\d{6}$/.test(pincode.trim())) {
        setError(
          lang === 'en'
            ? 'Please enter a valid 6-digit Tamil Nadu PIN code.'
            : 'சரியான 6 இலக்க அஞ்சல் குறியீட்டை (PIN) உள்ளிடவும்.'
        );
        return false;
      }
    }
    return true;
  };

  const handleContinueToPayment = (e) => {
    e.preventDefault();
    if (!validateDetailsStep()) return;
    setError('');
    setStep('payment');
  };

  const handleVerifyUpi = () => {
    const trimmed = upiId.trim();
    if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(trimmed)) {
      setUpiVerified(false);
      setError(
        lang === 'en'
          ? 'Enter a valid UPI ID such as name@oksbi or number@ybl.'
          : 'சரியான UPI ID-ஐ உள்ளிடவும் (எ.கா. name@oksbi).'
      );
      return;
    }
    setError('');
    setUpiVerified(true);
  };

  const validatePaymentStep = () => {
    if (paymentMethod === 'upi') {
      const trimmedUpi = upiId.trim();
      if (trimmedUpi && !/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(trimmedUpi)) {
        setError(
          lang === 'en'
            ? 'Enter a valid UPI ID (for example, name@oksbi) or clear it to pay via QR / App.'
            : 'சரியான UPI ID-ஐ உள்ளிடவும் அல்லது QR மூலம் செலுத்தவும்.'
        );
        return false;
      }
      return true;
    }

    if (paymentMethod === 'card') {
      if (!cardHolder.trim() || cardHolder.trim().length < 2) {
        setError(
          lang === 'en'
            ? 'Please enter the cardholder name printed on the card.'
            : 'கார்டில் உள்ள பெயரை உள்ளிடவும்.'
        );
        return false;
      }
      const digits = cardNumber.replace(/\D/g, '');
      if (!passesCardLuhn(digits)) {
        setError(
          lang === 'en'
            ? 'Please enter a valid 13–19 digit debit or credit card number.'
            : 'சரியான டெபிட் அல்லது கிரெடிட் கார்டு எண்ணை உள்ளிடவும்.'
        );
        return false;
      }
      if (!isValidFutureExpiryClient(cardExpiry)) {
        setError(
          lang === 'en'
            ? 'Please enter a valid future expiry date (MM/YY).'
            : 'சரியான காலாவதி தேதியை (MM/YY) உள்ளிடவும்.'
        );
        return false;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setError(
          lang === 'en'
            ? 'Please enter the 3 or 4 digit CVV security code.'
            : 'சரியான 3 அல்லது 4 இலக்க CVV எண்ணை உள்ளிடவும்.'
        );
        return false;
      }
      return true;
    }

    if (paymentMethod === 'netbanking') {
      if (!NETBANKING_BANKS.includes(bankName)) {
        setError(
          lang === 'en'
            ? 'Please select your bank to proceed with Net Banking.'
            : 'நெட் பேங்கிங்கிற்கு உங்கள் வங்கியைத் தேர்ந்தெடுக்கவும்.'
        );
        return false;
      }
      return true;
    }

    return true;
  };

  const handleConfirmPaymentAndOrder = async (e) => {
    e.preventDefault();
    if (!validateDetailsStep()) {
      setStep('details');
      return;
    }
    if (!validatePaymentStep()) return;

    const slotObj = TIME_SLOTS.find((s) => s.id === timeSlot) || TIME_SLOTS[0];
    const fullDeliveryAddress =
      fulfillment === 'delivery'
        ? `${address.trim()}, ${deliveryDistrict} - ${pincode.trim()}`
        : lang === 'en'
        ? 'Nearest Uzhavar Sandhai Hub'
        : 'அருகிலுள்ள உழவர் சந்தை மையம்';

    let paymentDetails = {};
    if (paymentMethod === 'upi') {
      paymentDetails = {
        upi_app: upiApp,
        ...(upiId.trim() ? { upi_id: upiId.trim() } : {}),
      };
    } else if (paymentMethod === 'card') {
      const cleanDigits = cardNumber.replace(/\D/g, '');
      // Send only tokenized/non-sensitive metadata (never transmit CVV or raw card PAN for storage)
      paymentDetails = {
        card_holder: cardHolder.trim(),
        card_last4: cleanDigits.slice(-4),
        card_brand: detectCardBrandClient(cleanDigits),
        card_expiry: cardExpiry.trim(),
      };
    } else if (paymentMethod === 'netbanking') {
      paymentDetails = { bank_name: bankName };
    }

    setError('');
    setSubmitting(true);
    try {
      if (paymentMethod !== 'cod') {
        await new Promise((resolve) => setTimeout(resolve, 550));
      }
      await onPlaceOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        fulfillment,
        address: fullDeliveryAddress,
        timeSlot: slotObj[lang],
        paymentMethod,
        paymentDetails,
      });
    } catch (err) {
      setError(err.message || 'Failed to process payment and place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <ShoppingBasket className="w-10 h-10 text-[#B34729] mx-auto mb-3" aria-hidden="true" />
        <h1 className="font-display text-2xl font-semibold text-[#221A14]">
          {t.cartEmptyTitle}
        </h1>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] cursor-pointer"
        >
          {t.backToMarket}
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={step === 'payment' ? () => setStep('details') : onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#23533A] hover:text-[#193E2B] mb-6 min-h-[40px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>
          {step === 'payment'
            ? lang === 'en'
              ? 'Back to Delivery Details'
              : 'முகவரி விவரங்களுக்குத் திரும்பு'
            : t.backToMarket}
        </span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#E6DEC9]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#221A14]">
            {t.checkoutTitle}
          </h1>
        </div>

        <nav aria-label="Checkout steps" className="flex items-center gap-4 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => setStep('details')}
            className={`font-medium whitespace-nowrap cursor-pointer ${
              step === 'details'
                ? 'text-[#23533A] font-semibold underline underline-offset-4'
                : 'text-[#63564B] hover:text-[#221A14]'
            }`}
          >
            {t.stepDetails}
          </button>
          <span className="text-[#D6C9AF]" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            onClick={() => {
              if (validateDetailsStep()) {
                setError('');
                setStep('payment');
              }
            }}
            className={`font-medium whitespace-nowrap cursor-pointer ${
              step === 'payment'
                ? 'text-[#23533A] font-semibold underline underline-offset-4'
                : 'text-[#63564B] hover:text-[#221A14]'
            }`}
          >
            {t.stepPayment}
          </button>
          <span className="text-[#D6C9AF]" aria-hidden="true">
            /
          </span>
          <span className="text-[#9B8D7E] whitespace-nowrap">{t.stepReceipt}</span>
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {step === 'details' ? (
          <form
            onSubmit={handleContinueToPayment}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E6DEC9] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FDF2F0] border border-[#E2B5AE] text-[#7A1F1C] text-sm"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="tn-checkout-name"
                  className="block text-sm font-medium text-[#221A14] mb-1.5"
                >
                  {t.fullName} <span className="text-[#B34729]">*</span>
                </label>
                <input
                  id="tn-checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Karthikeyan Sundaram"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="tn-checkout-phone"
                  className="block text-sm font-medium text-[#221A14] mb-1.5"
                >
                  {t.phone} <span className="text-[#B34729]">*</span>
                </label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 text-[#63564B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="tn-checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98400 12345"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] tabular-nums focus:outline-none focus:border-[#23533A] focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <fieldset>
              <legend className="text-sm font-medium text-[#221A14] mb-2.5">
                {t.fulfillment} <span className="text-[#B34729]">*</span>
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    fulfillment === 'pickup'
                      ? 'border-[#23533A] bg-[#F4EDE0]'
                      : 'border-[#E6DEC9] bg-white hover:bg-[#FCF9F2]'
                  }`}
                >
                  <input
                    type="radio"
                    name="fulfillment"
                    value="pickup"
                    checked={fulfillment === 'pickup'}
                    onChange={() => setFulfillment('pickup')}
                    className="mt-1 accent-[#23533A]"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#221A14]">
                      <Store className="w-4 h-4 text-[#23533A]" aria-hidden="true" />
                      <span>{t.pickupTitle}</span>
                    </div>
                    <p className="text-xs text-[#63564B] mt-1">{t.pickupDesc}</p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    fulfillment === 'delivery'
                      ? 'border-[#23533A] bg-[#F4EDE0]'
                      : 'border-[#E6DEC9] bg-white hover:bg-[#FCF9F2]'
                  }`}
                >
                  <input
                    type="radio"
                    name="fulfillment"
                    value="delivery"
                    checked={fulfillment === 'delivery'}
                    onChange={() => setFulfillment('delivery')}
                    className="mt-1 accent-[#23533A]"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#221A14]">
                      <Truck className="w-4 h-4 text-[#23533A]" aria-hidden="true" />
                      <span>{t.deliveryTitle}</span>
                    </div>
                    <p className="text-xs text-[#63564B] mt-1">{t.deliveryDesc}</p>
                  </div>
                </label>
              </div>
            </fieldset>

            {fulfillment === 'delivery' && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="tn-checkout-address"
                    className="block text-sm font-medium text-[#221A14] mb-1.5"
                  >
                    {t.deliveryAddress} <span className="text-[#B34729]">*</span>
                  </label>
                  <input
                    id="tn-checkout-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="14 Gandhi Road, R.S. Puram"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="tn-checkout-district"
                      className="block text-sm font-medium text-[#221A14] mb-1.5"
                    >
                      {lang === 'en' ? 'District' : 'மாவட்டம்'} <span className="text-[#B34729]">*</span>
                    </label>
                    <select
                      id="tn-checkout-district"
                      value={deliveryDistrict}
                      onChange={(e) => setDeliveryDistrict(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] focus:bg-white cursor-pointer"
                    >
                      {TN_DISTRICTS.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tn-checkout-pincode"
                      className="block text-sm font-medium text-[#221A14] mb-1.5"
                    >
                      {lang === 'en' ? 'PIN Code' : 'அஞ்சல் குறியீடு'} <span className="text-[#B34729]">*</span>
                    </label>
                    <input
                      id="tn-checkout-pincode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="641002"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] tabular-nums focus:outline-none focus:border-[#23533A] focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="tn-checkout-slot"
                className="block text-sm font-medium text-[#221A14] mb-1.5"
              >
                {t.timeSlot} <span className="text-[#B34729]">*</span>
              </label>
              <div className="relative">
                <Clock
                  className="w-4 h-4 text-[#63564B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="tn-checkout-slot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] focus:bg-white cursor-pointer"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot[lang]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 min-h-[48px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {t.continueToPayment} · {formatINR(grandTotal)}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleConfirmPaymentAndOrder}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E6DEC9] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FCF9F2] border border-[#E6DEC9] text-sm">
              <div className="min-w-0">
                <div className="font-semibold text-[#221A14]">
                  {customerName} · <span className="tabular-nums">{phone}</span>
                </div>
                <div className="text-xs text-[#63564B] mt-0.5">
                  {fulfillment === 'pickup'
                    ? `${t.pickupTitle} · ${TIME_SLOTS.find((s) => s.id === timeSlot)?.[lang]}`
                    : `${address}, ${deliveryDistrict} - ${pincode}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep('details')}
                className="text-xs font-semibold text-[#23533A] hover:underline whitespace-nowrap cursor-pointer"
              >
                {t.editDetails}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FDF2F0] border border-[#E2B5AE] text-[#7A1F1C] text-sm"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <fieldset className="space-y-3">
              <legend className="text-base font-display font-semibold text-[#221A14] mb-1">
                {t.paymentMethodHeading}
              </legend>

              {/* 1. UPI */}
              <div
                className={`rounded-xl border transition-colors ${
                  paymentMethod === 'upi'
                    ? 'border-[#23533A] bg-[#FCF9F2]'
                    : 'border-[#E6DEC9] bg-white'
                }`}
              >
                <label className="flex items-start gap-3 p-4 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => {
                      setPaymentMethod('upi');
                      setError('');
                    }}
                    className="mt-1 accent-[#23533A]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#221A14]">
                      <Smartphone className="w-4 h-4 text-[#23533A]" aria-hidden="true" />
                      <span>{t.upiTitle}</span>
                    </div>
                    <p className="text-xs text-[#63564B] mt-0.5">{t.upiDesc}</p>
                  </div>
                </label>

                {paymentMethod === 'upi' && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#E6DEC9] space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {UPI_APPS.map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setUpiApp(app)}
                          className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                            upiApp === app
                              ? 'bg-[#23533A] text-[#FCF9F2] border-[#23533A]'
                              : 'bg-white text-[#221A14] border-[#D6C9AF] hover:bg-[#F4EDE0]'
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label
                        htmlFor="tn-upi-id"
                        className="block text-xs font-medium text-[#221A14] mb-1.5"
                      >
                        {lang === 'en'
                          ? 'Enter UPI ID (Optional if scanning QR below)'
                          : 'UPI ID உள்ளிடவும் (அல்லது கீழே உள்ள QR-ஐ ஸ்கேன் செய்யவும்)'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="tn-upi-id"
                          type="text"
                          value={upiId}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            setUpiVerified(false);
                          }}
                          placeholder="karthik@oksbi"
                          className="flex-1 min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A]"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyUpi}
                          className="px-4 py-2 min-h-[42px] rounded-lg border border-[#23533A] text-xs font-semibold text-[#23533A] hover:bg-[#F4EDE0] whitespace-nowrap cursor-pointer"
                        >
                          {upiVerified
                            ? lang === 'en'
                              ? 'Verified'
                              : 'உறுதி'
                            : lang === 'en'
                            ? 'Verify ID'
                            : 'சரிபார்'}
                        </button>
                      </div>
                      {upiVerified && (
                        <p className="mt-1.5 text-xs font-medium text-[#23533A] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'en'
                              ? 'UPI ID verified and ready for instant payment.'
                              : 'UPI ID உறுதி செய்யப்பட்டது.'}
                          </span>
                        </p>
                      )}
                    </div>

                    <UpiQrGraphic amount={grandTotal} />
                  </div>
                )}
              </div>

              {/* 2. Debit / Credit Card */}
              <div
                className={`rounded-xl border transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-[#23533A] bg-[#FCF9F2]'
                    : 'border-[#E6DEC9] bg-white'
                }`}
              >
                <label className="flex items-start gap-3 p-4 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => {
                      setPaymentMethod('card');
                      setError('');
                    }}
                    className="mt-1 accent-[#23533A]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#221A14]">
                      <CreditCard className="w-4 h-4 text-[#23533A]" aria-hidden="true" />
                      <span>{t.cardTitle}</span>
                    </div>
                    <p className="text-xs text-[#63564B] mt-0.5">{t.cardDesc}</p>
                  </div>
                </label>

                {paymentMethod === 'card' && (
                  <div className="px-4 pb-4 pt-3 border-t border-[#E6DEC9] space-y-4">
                    <div>
                      <label
                        htmlFor="tn-card-holder"
                        className="block text-xs font-medium text-[#221A14] mb-1.5"
                      >
                        {lang === 'en' ? 'Cardholder Name' : 'கார்டுதாரர் பெயர்'}
                      </label>
                      <input
                        id="tn-card-holder"
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="KARTHIKEYAN S"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="tn-card-number"
                          className="text-xs font-medium text-[#221A14]"
                        >
                          {lang === 'en' ? 'Card Number' : 'கார்டு எண்'}
                        </label>
                        {cardNumber.replace(/\D/g, '').length >= 4 && (
                          <span className="text-xs font-semibold text-[#23533A]">
                            {detectedBrand}
                          </span>
                        )}
                      </div>
                      <input
                        id="tn-card-number"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumberDisplay(e.target.value))}
                        placeholder="4532 0155 1234 5678"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] font-mono tabular-nums focus:outline-none focus:border-[#23533A]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="tn-card-expiry"
                          className="block text-xs font-medium text-[#221A14] mb-1.5"
                        >
                          {lang === 'en' ? 'Expiry (MM/YY)' : 'காலாவதி (MM/YY)'}
                        </label>
                        <input
                          id="tn-card-expiry"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                          placeholder="08/29"
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] font-mono tabular-nums focus:outline-none focus:border-[#23533A]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="tn-card-cvv"
                          className="block text-xs font-medium text-[#221A14] mb-1.5"
                        >
                          CVV
                        </label>
                        <input
                          id="tn-card-cvv"
                          type="password"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) =>
                            setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          placeholder="•••"
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] font-mono tabular-nums focus:outline-none focus:border-[#23533A]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Net Banking */}
              <div
                className={`rounded-xl border transition-colors ${
                  paymentMethod === 'netbanking'
                    ? 'border-[#23533A] bg-[#FCF9F2]'
                    : 'border-[#E6DEC9] bg-white'
                }`}
              >
                <label className="flex items-start gap-3 p-4 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="netbanking"
                    checked={paymentMethod === 'netbanking'}
                    onChange={() => {
                      setPaymentMethod('netbanking');
                      setError('');
                    }}
                    className="mt-1 accent-[#23533A]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#221A14]">
                      <Landmark className="w-4 h-4 text-[#23533A]" aria-hidden="true" />
                      <span>{t.netbankingTitle}</span>
                    </div>
                    <p className="text-xs text-[#63564B] mt-0.5">{t.netbankingDesc}</p>
                  </div>
                </label>

                {paymentMethod === 'netbanking' && (
                  <div className="px-4 pb-4 pt-3 border-t border-[#E6DEC9]">
                    <label
                      htmlFor="tn-bank-select"
                      className="block text-xs font-medium text-[#221A14] mb-1.5"
                    >
                      {lang === 'en' ? 'Choose Your Bank' : 'உங்கள் வங்கியைத் தேர்ந்தெடுக்கவும்'}
                    </label>
                    <select
                      id="tn-bank-select"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] cursor-pointer"
                    >
                      {NETBANKING_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* 4. Cash / UPI on Delivery */}
              <div
                className={`rounded-xl border transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#23533A] bg-[#FCF9F2]'
                    : 'border-[#E6DEC9] bg-white'
                }`}
              >
                <label className="flex items-start gap-3 p-4 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => {
                      setPaymentMethod('cod');
                      setError('');
                    }}
                    className="mt-1 accent-[#23533A]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#221A14]">
                      <Banknote className="w-4 h-4 text-[#23533A]" aria-hidden="true" />
                      <span>{t.codTitle}</span>
                    </div>
                    <p className="text-xs text-[#63564B] mt-0.5">{t.codDesc}</p>
                  </div>
                </label>
              </div>
            </fieldset>

            <div className="flex items-center gap-2 text-xs text-[#63564B]">
              <Lock className="w-3.5 h-3.5 text-[#23533A] shrink-0" aria-hidden="true" />
              <span>
                {lang === 'en'
                  ? 'Order stock and payment are verified together atomically. Card CVV is never stored.'
                  : 'உங்கள் ஆர்டரும் கட்டணமும் பாதுகாப்பாக உறுதிப்படுத்தப்படும்.'}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 min-h-[48px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>
                    {paymentMethod === 'cod'
                      ? lang === 'en'
                        ? 'Confirming Order...'
                        : 'ஆர்டர் உறுதிப்படுத்தப்படுகிறது...'
                      : lang === 'en'
                      ? 'Authorizing Payment...'
                      : 'கட்டணம் சரிபார்க்கப்படுகிறது...'}
                  </span>
                </>
              ) : (
                <span>
                  {paymentMethod === 'cod'
                    ? `${t.confirmCodOrder} · ${formatINR(grandTotal)}`
                    : `${t.payNow} · ${formatINR(grandTotal)}`}
                </span>
              )}
            </button>
          </form>
        )}

        <aside
          aria-label="Order summary"
          className="lg:col-span-5 bg-white border border-[#E6DEC9] rounded-2xl p-6 sm:p-7"
        >
          <div className="pb-4 border-b border-[#E6DEC9]">
            <h2 className="font-display text-xl font-semibold text-[#221A14]">
              {lang === 'en' ? 'Combined Order Summary' : 'ஒருங்கிணைந்த ஆர்டர் சுருக்கம்'}
            </h2>
            <p className="text-xs text-[#23533A] font-medium mt-1 tabular-nums">
              {lang === 'en'
                ? `${cartItems.length} ${cartItems.length === 1 ? 'product' : 'products'} · ${
                    new Set(cartItems.map((i) => i.product.farmId)).size
                  } ${
                    new Set(cartItems.map((i) => i.product.farmId)).size === 1 ? 'farm' : 'farms'
                  } · 1 payment & 1 delivery charge`
                : `${cartItems.length} பொருட்கள் · ${
                    new Set(cartItems.map((i) => i.product.farmId)).size
                  } பண்ணைகள் · 1 கட்டணம் & 1 டெலிவரி`}
            </p>
          </div>

          <ul className="divide-y divide-[#E6DEC9]">
            {cartItems.map((item) => {
              const farm = farmersById[item.product.farmId];
              return (
                <li
                  key={item.product.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#221A14] truncate">
                      {getBilingualTitle(item.product, lang)}
                    </div>
                    <div className="text-xs text-[#63564B]">
                      {item.product.district}
                      {farm ? ` · ${farm.name}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex items-center border border-[#E6DEC9] rounded-md">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                        aria-label={`Decrease ${item.product.englishName}`}
                        className="w-7 h-7 inline-flex items-center justify-center text-[#63564B] hover:bg-[#F4EDE0] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center text-xs tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.product.quantity}
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                        aria-label={`Increase ${item.product.englishName}`}
                        className="w-7 h-7 inline-flex items-center justify-center text-[#63564B] hover:bg-[#F4EDE0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#221A14] tabular-nums w-16 text-right">
                      {formatINR(item.product.price * item.quantity)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 pt-4 border-t border-[#E6DEC9] space-y-2 text-sm">
            {(() => {
              const marketSubtotal = cartItems.reduce(
                (sum, item) => sum + getRateComparison(item.product).marketRate * item.quantity,
                0
              );
              const totalSavings = Math.max(0, marketSubtotal - subtotal);
              if (totalSavings <= 0) return null;
              return (
                <>
                  <div className="flex justify-between text-[#63564B]">
                    <span>{t.marketTotal}</span>
                    <span className="line-through tabular-nums">{formatINR(marketSubtotal)}</span>
                  </div>
                  <div className="flex justify-between font-medium text-[#23533A]">
                    <span>{t.totalSavings}</span>
                    <span className="tabular-nums">−{formatINR(totalSavings)}</span>
                  </div>
                </>
              );
            })()}
            <div className="flex justify-between text-[#63564B]">
              <span>{lang === 'en' ? 'Produce Subtotal' : 'பொருட்கள் தொகை'}</span>
              <span className="tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#63564B]">
              <span>
                {fulfillment === 'pickup'
                  ? t.pickupTitle
                  : lang === 'en'
                  ? 'Single Delivery Charge (all items)'
                  : 'ஒரே டெலிவரி கட்டணம் (அனைத்திற்கும்)'}
              </span>
              <span className="tabular-nums">
                {deliveryFee === 0
                  ? lang === 'en'
                    ? 'Free'
                    : 'இலவசம்'
                  : formatINR(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#221A14] pt-3 border-t border-[#E6DEC9]">
              <span>{lang === 'en' ? 'Single Payment Total' : 'ஒரே மொத்தக் கட்டணம்'}</span>
              <span className="tabular-nums">{formatINR(grandTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ConfirmationView({ order, lang, onContinueShopping }) {
  const t = UI_COPY[lang];
  if (!order) return null;

  const isPaid = order.paymentStatus === 'paid';

  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white border border-[#E6DEC9] rounded-2xl p-6 sm:p-10">
        <div className="flex items-center gap-3 text-[#23533A] mb-4">
          <CheckCircle2 className="w-7 h-7 text-[#D49412] shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold">{t.orderConfirmed}</span>
        </div>

        <h1 className="font-display text-3xl font-semibold text-[#221A14]">
          {t.thankYou}, {order.customerName}!
        </h1>
        <p className="mt-2 text-sm text-[#63564B] leading-relaxed">{t.orderConfirmedDesc}</p>

        <div className="mt-6 p-4 rounded-xl bg-[#F4EDE0] border border-[#E6DEC9] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-[#63564B]">{t.orderIdLabel}</div>
            <div className="font-semibold text-[#221A14] tabular-nums mt-0.5">
              {order.orderId}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#63564B]">{t.phone}</div>
            <div className="font-semibold text-[#221A14] tabular-nums mt-0.5">
              {order.phone}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#63564B]">{t.timeSlot}</div>
            <div className="font-semibold text-[#221A14] mt-0.5">{order.timeSlot}</div>
          </div>
          <div>
            <div className="text-xs text-[#63564B]">{t.fulfillment}</div>
            <div className="font-semibold text-[#221A14] mt-0.5">
              {order.fulfillment === 'pickup' ? t.pickupTitle : t.deliveryTitle} · {order.address}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#63564B]">{t.paymentMethodLabel}</div>
            <div className="font-semibold text-[#221A14] mt-0.5">
              {order.paymentSummary || t.codTitle}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#63564B]">{t.paymentStatusLabel}</div>
            <div
              className={`font-semibold mt-0.5 inline-flex items-center gap-1.5 ${
                isPaid ? 'text-[#23533A]' : 'text-[#8C5A08]'
              }`}
            >
              {isPaid ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Banknote className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isPaid ? t.paidLabel : t.pendingCodLabel}</span>
            </div>
            {order.paymentReference && (
              <div className="text-xs text-[#63564B] font-mono mt-0.5">
                {t.paymentRefLabel}: {order.paymentReference}
              </div>
            )}
          </div>
        </div>

        <div className="mt-7">
          <h2 className="font-display text-lg font-semibold text-[#221A14] pb-3 border-b border-[#E6DEC9]">
            {lang === 'en' ? 'Order & Payment Summary' : 'ஆர்டர் & கட்டண சுருக்கம்'}
          </h2>
          <ul className="divide-y divide-[#E6DEC9]">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <span className="font-medium text-[#221A14]">{item.title}</span>
                  <div className="text-xs text-[#63564B]">
                    {item.district} · {item.farmName} ·{' '}
                    <span className="tabular-nums">
                      {item.quantity} × {formatINR(item.price)} / {item.unit}
                    </span>
                  </div>
                </div>
                <span className="font-semibold text-[#221A14] tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-[#E6DEC9] space-y-1.5 text-sm">
            <div className="flex justify-between text-[#63564B]">
              <span>{lang === 'en' ? 'Courier / Pickup' : 'டெலிவரி / பிக்அப்'}</span>
              <span className="tabular-nums">
                {order.deliveryFee === 0
                  ? lang === 'en'
                    ? 'Free'
                    : 'இலவசம்'
                  : formatINR(order.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#221A14] pt-2">
              <span>{isPaid ? (lang === 'en' ? 'Total Paid' : 'செலுத்திய தொகை') : t.runningTotal}</span>
              <span className="tabular-nums">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => triggerReceiptDownload(order)}
            className="px-5 py-3 min-h-[44px] rounded-lg border border-[#23533A] text-[#23533A] text-sm font-medium hover:bg-[#F4EDE0] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t.downloadReceipt}</span>
          </button>
          <button
            type="button"
            onClick={onContinueShopping}
            className="px-6 py-3 min-h-[44px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] transition-colors cursor-pointer"
          >
            {t.continueShopping}
          </button>
        </div>
      </div>
    </section>
  );
}

function TrackOrderModal({ isOpen, onClose, lang }) {
  const t = UI_COPY[lang];
  const [orderIdInput, setOrderIdInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [foundOrder, setFoundOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    setFoundOrder(null);
    setLoading(true);
    try {
      const res = await lookupOrder(orderIdInput, phoneInput);
      const o = res.order;
      setFoundOrder({
        orderId: o.id,
        customerName: o.name,
        phone: o.phone,
        fulfillment: o.fulfilment,
        address: o.address,
        timeSlot: o.time_slot,
        deliveryFee: o.delivery_fee,
        total: o.total,
        status: o.status,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        paymentReference: o.payment_reference,
        paymentSummary: o.payment_summary,
        createdAt: o.created_at,
        items: (o.items || []).map((item) => ({
          productId: item.product_id,
          title: lang === 'ta' ? item.name_ta : `${item.name_ta} / ${item.name_en}`,
          district: item.district,
          farmName: item.farm_name || 'Tamil Nadu Farm',
          price: item.unit_price,
          unit: item.unit,
          quantity: item.quantity,
        })),
      });
    } catch (err) {
      setError(err.message || 'Unable to find order.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tn-track-order-title"
    >
      <div onClick={onClose} className="fixed inset-0 bg-[#221A14]/50" />
      <div className="relative z-10 w-full max-w-lg bg-[#FCF9F2] border border-[#E6DEC9] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-white border-b border-[#E6DEC9] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#23533A]" aria-hidden="true" />
            <h2 id="tn-track-order-title" className="font-display text-lg font-semibold text-[#221A14]">
              {t.trackOrder}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close track order"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E6DEC9] text-[#221A14] hover:bg-[#F4EDE0] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <form onSubmit={handleLookup} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="tn-lookup-id"
                  className="block text-xs font-medium text-[#221A14] mb-1"
                >
                  {t.orderIdLabel}
                </label>
                <input
                  id="tn-lookup-id"
                  type="text"
                  required
                  value={orderIdInput}
                  onChange={(e) => setOrderIdInput(e.target.value.toUpperCase())}
                  placeholder="TNF-123456"
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] font-mono focus:outline-none focus:border-[#23533A]"
                />
              </div>
              <div>
                <label
                  htmlFor="tn-lookup-phone"
                  className="block text-xs font-medium text-[#221A14] mb-1"
                >
                  {t.phone}
                </label>
                <input
                  id="tn-lookup-phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="98400 12345"
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] tabular-nums focus:outline-none focus:border-[#23533A]"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-lg bg-[#FDF2F0] border border-[#E2B5AE] text-[#7A1F1C] text-xs"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 min-h-[42px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? lang === 'en'
                  ? 'Checking Order...'
                  : 'சரிபார்க்கப்படுகிறது...'
                : lang === 'en'
                ? 'View Order & Payment Receipt'
                : 'ஆர்டர் & கட்டண ரசீதைப் பார்க்க'}
            </button>
          </form>

          {foundOrder && (
            <div className="p-4 rounded-xl bg-white border border-[#E6DEC9] space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E6DEC9]">
                <div>
                  <div className="font-semibold text-[#221A14] tabular-nums">
                    {foundOrder.orderId}
                  </div>
                  <div className="text-xs text-[#63564B]">{foundOrder.customerName}</div>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    foundOrder.paymentStatus === 'paid' ? 'text-[#23533A]' : 'text-[#8C5A08]'
                  }`}
                >
                  {foundOrder.paymentStatus === 'paid' ? t.paidLabel : t.pendingCodLabel}
                </span>
              </div>

              <div className="text-xs text-[#63564B] space-y-1">
                <div>
                  {t.paymentMethodLabel}:{' '}
                  <span className="font-medium text-[#221A14]">{foundOrder.paymentSummary}</span>
                </div>
                {foundOrder.paymentReference && (
                  <div>
                    {t.paymentRefLabel}:{' '}
                    <span className="font-mono text-[#221A14]">{foundOrder.paymentReference}</span>
                  </div>
                )}
                <div>
                  {t.fulfillment}:{' '}
                  <span className="text-[#221A14]">
                    {foundOrder.fulfillment === 'pickup' ? t.pickupTitle : t.deliveryTitle} ·{' '}
                    {foundOrder.address}
                  </span>
                </div>
              </div>

              <ul className="divide-y divide-[#E6DEC9] pt-1">
                {foundOrder.items.map((item) => (
                  <li key={item.productId} className="py-2 flex justify-between gap-2 text-xs">
                    <span className="text-[#221A14]">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums text-[#221A14]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 border-t border-[#E6DEC9] flex items-center justify-between font-semibold text-[#221A14]">
                <span>{t.runningTotal}</span>
                <span className="tabular-nums">{formatINR(foundOrder.total)}</span>
              </div>

              <button
                type="button"
                onClick={() => triggerReceiptDownload(foundOrder)}
                className="w-full py-2 px-3 min-h-[38px] rounded-lg border border-[#23533A] text-xs font-medium text-[#23533A] hover:bg-[#F4EDE0] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.downloadReceipt}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BecomeFarmerView({ lang, onAddFarmerAndProducts, onBack }) {
  const t = UI_COPY[lang];
  const [farmName, setFarmName] = useState('');
  const [district, setDistrict] = useState('Salem');
  const [contact, setContact] = useState('');
  const [story, setStory] = useState('');
  const [farmBanner, setFarmBanner] = useState(TN_FARM_BANNER);
  const [certifications, setCertifications] = useState(['Traditional']);
  const [productDrafts, setProductDrafts] = useState([
    {
      tamilName: '',
      englishName: '',
      category: 'vegetables',
      price: '',
      marketPrice: '',
      unit: 'kg',
      quantity: '25',
      expiresAt: getDefaultExpiryLocal('vegetables'),
      image: CATEGORY_DEFAULT_IMAGES.vegetables,
      customImageSelected: false,
      imageUrlInput: '',
    },
  ]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleCertification = (certId) => {
    setCertifications((prev) =>
      prev.includes(certId) ? prev.filter((item) => item !== certId) : [...prev, certId]
    );
  };

  const updateDraft = (index, field, value) => {
    setProductDrafts((prev) =>
      prev.map((draft, i) => {
        if (i !== index) return draft;
        const next = { ...draft, [field]: value };
        if (field === 'category') {
          if (!draft.customImageSelected) {
            next.image = CATEGORY_DEFAULT_IMAGES[value] || PRODUCT_IMAGES.brinjal;
          }
          next.expiresAt = getDefaultExpiryLocal(value);
        }
        return next;
      })
    );
  };

  const applyShelfLifeHours = (index, hours) => {
    const dt = new Date(Date.now() + hours * 60 * 60 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const localStr = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(
      dt.getDate()
    )}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    updateDraft(index, 'expiresAt', localStr);
  };

  const handleProductFileUpload = (index, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(
        lang === 'en'
          ? 'Please select a valid image file (JPG, PNG, or WebP).'
          : 'சரியான புகைப்படக் கோப்பைத் தேர்ந்தெடுக்கவும்.'
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(
        lang === 'en'
          ? 'Please choose an image smaller than 5 MB.'
          : '5 MB-க்கும் குறைவான அளவுள்ள படத்தைத் தேர்ந்தெடுக்கவும்.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setError('');
        setProductDrafts((prev) =>
          prev.map((draft, i) =>
            i === index
              ? {
                  ...draft,
                  image: reader.result,
                  customImageSelected: true,
                  imageUrlInput: '',
                }
              : draft
          )
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProductPresetSelect = (index, src) => {
    setProductDrafts((prev) =>
      prev.map((draft, i) =>
        i === index
          ? {
              ...draft,
              image: src,
              customImageSelected: true,
              imageUrlInput: '',
            }
          : draft
      )
    );
  };

  const handleProductUrlChange = (index, url) => {
    const trimmed = url.trim();
    setProductDrafts((prev) =>
      prev.map((draft, i) => {
        if (i !== index) return draft;
        return {
          ...draft,
          imageUrlInput: url,
          image:
            trimmed ||
            CATEGORY_DEFAULT_IMAGES[draft.category] ||
            PRODUCT_IMAGES.brinjal,
          customImageSelected: Boolean(trimmed),
        };
      })
    );
  };

  const handleResetProductImage = (index) => {
    setProductDrafts((prev) =>
      prev.map((draft, i) =>
        i === index
          ? {
              ...draft,
              image:
                CATEGORY_DEFAULT_IMAGES[draft.category] ||
                PRODUCT_IMAGES.brinjal,
              customImageSelected: false,
              imageUrlInput: '',
            }
          : draft
      )
    );
  };

  const handleFarmBannerUpload = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFarmBanner(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addDraftRow = () => {
    setProductDrafts((prev) => [
      ...prev,
      {
        tamilName: '',
        englishName: '',
        category: 'vegetables',
        price: '',
        marketPrice: '',
        unit: 'kg',
        quantity: '25',
        expiresAt: getDefaultExpiryLocal('vegetables'),
        image: CATEGORY_DEFAULT_IMAGES.vegetables,
        customImageSelected: false,
        imageUrlInput: '',
      },
    ]);
  };

  const removeDraftRow = (index) => {
    if (productDrafts.length === 1) return;
    setProductDrafts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!farmName.trim()) {
      setError(
        lang === 'en' ? 'Please enter your farm name.' : 'உங்கள் பண்ணை பெயரை உள்ளிடவும்.'
      );
      return;
    }

    const validProducts = [];
    for (let i = 0; i < productDrafts.length; i += 1) {
      const draft = productDrafts[i];
      const parsedPrice = parseFloat(draft.price);
      const parsedQty = parseInt(draft.quantity, 10);
      const expiresMs = draft.expiresAt ? new Date(draft.expiresAt).getTime() : NaN;

      if (
        !draft.englishName.trim() ||
        Number.isNaN(parsedPrice) ||
        parsedPrice <= 0 ||
        !draft.unit.trim()
      ) {
        setError(
          `Please complete product #${i + 1} with an English name, valid ₹ price, and unit.`
        );
        return;
      }
      if (!Number.isInteger(parsedQty) || parsedQty < 1) {
        setError(`Product #${i + 1}: Please enter a valid stock quantity (at least 1).`);
        return;
      }
      if (Number.isNaN(expiresMs) || expiresMs <= Date.now()) {
        setError(`Product #${i + 1}: Shelf-life expiry date must be in the future.`);
        return;
      }

      const parsedMarketPrice = parseFloat(draft.marketPrice);
      validProducts.push({
        name_en: draft.englishName.trim(),
        name_ta: draft.tamilName.trim() || draft.englishName.trim(),
        category: draft.category,
        price: parsedPrice,
        market_price:
          !Number.isNaN(parsedMarketPrice) && parsedMarketPrice >= parsedPrice
            ? parsedMarketPrice
            : Math.round(parsedPrice * 1.25),
        unit: draft.unit.trim(),
        quantity: parsedQty,
        expires_at: new Date(expiresMs).toISOString(),
        image:
          draft.image ||
          CATEGORY_DEFAULT_IMAGES[draft.category] ||
          PRODUCT_IMAGES.brinjal,
      });
    }

    setError('');
    setSubmitting(true);
    try {
      await onAddFarmerAndProducts({
        farm_name: farmName.trim(),
        district,
        contact: contact.trim(),
        banner_image: farmBanner,
        story:
          story.trim() ||
          `${farmName.trim()} is a local family farmstead in ${district} district growing fresh seasonal produce directly for Tamil Nadu households.`,
        certifications,
        products: validProducts,
      });
    } catch (err) {
      setError(err.message || 'Failed to register farm and products.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#23533A] hover:text-[#193E2B] mb-6 min-h-[40px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t.backToMarket}</span>
      </button>

      <div className="mb-8">
        <p className="text-sm font-semibold text-[#B34729] mb-2">{t.becomeFarmerKicker}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#221A14] text-balance">
          {t.becomeFarmerTitle}
        </h1>
        <p className="mt-2.5 text-base text-[#63564B] max-w-2xl">{t.becomeFarmerDesc}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-[#E6DEC9] rounded-2xl p-6 sm:p-8 space-y-8"
      >
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FDF2F0] border border-[#E2B5AE] text-[#7A1F1C] text-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#221A14] pb-2 border-b border-[#E6DEC9]">
            {lang === 'en' ? '1. Farm Information' : '1. பண்ணை விவரங்கள்'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label
                htmlFor="tn-farm-name"
                className="block text-sm font-medium text-[#221A14] mb-1.5"
              >
                {lang === 'en' ? 'Farm Name' : 'பண்ணை பெயர்'}{' '}
                <span className="text-[#B34729]">*</span>
              </label>
              <input
                id="tn-farm-name"
                type="text"
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="Vellimalai Organic Farm"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="tn-farm-district"
                className="block text-sm font-medium text-[#221A14] mb-1.5"
              >
                {lang === 'en' ? 'District' : 'மாவட்டம்'}{' '}
                <span className="text-[#B34729]">*</span>
              </label>
              <select
                id="tn-farm-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] focus:bg-white cursor-pointer"
              >
                {TN_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tn-farm-contact"
                className="block text-sm font-medium text-[#221A14] mb-1.5"
              >
                {lang === 'en' ? 'Farmer Contact / Phone' : 'தொடர்பு எண்'}
              </label>
              <input
                id="tn-farm-contact"
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+91 98422 12345"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] tabular-nums focus:outline-none focus:border-[#23533A] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="tn-farm-story"
              className="block text-sm font-medium text-[#221A14] mb-1.5"
            >
              {lang === 'en' ? 'Farm Story' : 'பண்ணை குறிப்பு'}
            </label>
            <textarea
              id="tn-farm-story"
              rows={2}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Share your soil practices, traditional crops, and harvest schedule..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <div className="w-28 h-20 rounded-lg overflow-hidden border border-[#E6DEC9] bg-[#F4EDE0] shrink-0">
              <SmartImage
                src={farmBanner}
                alt="Farm cover preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="block text-sm font-medium text-[#221A14] mb-1.5">
                {lang === 'en' ? 'Farm Cover Photo (Optional)' : 'பண்ணை முகப்பு படம் (விருப்பம்)'}
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-[#D6C9AF] bg-[#FCF9F2] text-xs font-medium text-[#221A14] hover:bg-[#F4EDE0] transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#23533A]" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Upload Farm Photo' : 'பண்ணை படம் பதிவேற்று'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFarmBannerUpload(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {farmBanner !== TN_FARM_BANNER && (
                  <button
                    type="button"
                    onClick={() => setFarmBanner(TN_FARM_BANNER)}
                    className="text-xs text-[#B34729] hover:underline cursor-pointer"
                  >
                    {lang === 'en' ? 'Use default' : 'இயல்புநிலை'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-[#221A14] mb-2.5">
              {t.certificationsHeading}
            </legend>
            <div className="flex flex-wrap gap-3">
              {CERTIFICATIONS.map((cert) => {
                const checked = certifications.includes(cert.id);
                return (
                  <label
                    key={cert.id}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border text-sm cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#23533A] bg-[#F4EDE0] text-[#221A14] font-medium'
                        : 'border-[#E6DEC9] bg-white text-[#63564B] hover:bg-[#FCF9F2]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCertification(cert.id)}
                      className="accent-[#23533A]"
                    />
                    <span>{cert[lang]}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4 pb-2 border-b border-[#E6DEC9]">
            <h2 className="font-display text-xl font-semibold text-[#221A14]">
              {lang === 'en' ? '2. Products to List' : '2. விளைபொருட்கள்'}
            </h2>
            <button
              type="button"
              onClick={addDraftRow}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-lg border border-[#D6C9AF] text-xs font-medium text-[#221A14] hover:bg-[#F4EDE0] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Add Another Product' : 'மேலும் சேர்க்க'}</span>
            </button>
          </div>

          <div className="space-y-5">
            {productDrafts.map((draft, index) => (
              <div
                key={index}
                className="p-4 sm:p-5 rounded-xl bg-[#FCF9F2] border border-[#E6DEC9] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#221A14]">
                    {lang === 'en' ? `Product #${index + 1}` : `பொருள் #${index + 1}`}
                  </span>
                  {productDrafts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDraftRow(index)}
                      className="inline-flex items-center gap-1 text-xs text-[#B34729] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Remove' : 'நீக்கு'}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                  <div>
                    <label
                      htmlFor={`draft-tamil-${index}`}
                      className="block text-xs font-medium text-[#63564B] mb-1"
                    >
                      Tamil Name
                    </label>
                    <input
                      id={`draft-tamil-${index}`}
                      type="text"
                      value={draft.tamilName}
                      onChange={(e) => updateDraft(index, 'tamilName', e.target.value)}
                      placeholder="Karuppu Kavuni"
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`draft-english-${index}`}
                      className="block text-xs font-medium text-[#63564B] mb-1"
                    >
                      English Name <span className="text-[#B34729]">*</span>
                    </label>
                    <input
                      id={`draft-english-${index}`}
                      type="text"
                      required
                      value={draft.englishName}
                      onChange={(e) => updateDraft(index, 'englishName', e.target.value)}
                      placeholder="Black Rice"
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`draft-category-${index}`}
                      className="block text-xs font-medium text-[#63564B] mb-1"
                    >
                      Category
                    </label>
                    <select
                      id={`draft-category-${index}`}
                      value={draft.category}
                      onChange={(e) => updateDraft(index, 'category', e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A] cursor-pointer"
                    >
                      <option value="vegetables">Vegetables</option>
                      <option value="fruits">Fruits</option>
                      <option value="grains">Grains &amp; Millets</option>
                      <option value="others">Others</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`draft-price-${index}`}
                      className="block text-xs font-medium text-[#63564B] mb-1"
                    >
                      Farm Price (₹) <span className="text-[#B34729]">*</span>
                    </label>
                    <input
                      id={`draft-price-${index}`}
                      type="number"
                      step="1"
                      min="1"
                      required
                      value={draft.price}
                      onChange={(e) => updateDraft(index, 'price', e.target.value)}
                      placeholder="160"
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] tabular-nums focus:outline-none focus:border-[#23533A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`draft-market-price-${index}`}
                      className="block text-xs font-medium text-[#63564B] mb-1"
                    >
                      Market Rate (₹)
                    </label>
                    <input
                      id={`draft-market-price-${index}`}
                      type="number"
                      step="1"
                      min="1"
                      value={draft.marketPrice}
                      onChange={(e) => updateDraft(index, 'marketPrice', e.target.value)}
                      placeholder="200"
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] tabular-nums focus:outline-none focus:border-[#23533A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`draft-unit-${index}`}
                      className="block text-xs font-medium text-[#63564B] mb-1"
                    >
                      Unit <span className="text-[#B34729]">*</span>
                    </label>
                    <input
                      id={`draft-unit-${index}`}
                      type="text"
                      required
                      value={draft.unit}
                      onChange={(e) => updateDraft(index, 'unit', e.target.value)}
                      placeholder="kg"
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A]"
                    />
                  </div>
                </div>

                {/* Stock Quantity & Shelf-Life Expiry Deadline */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E6DEC9]">
                  <div>
                    <label
                      htmlFor={`draft-qty-${index}`}
                      className="block text-xs font-medium text-[#63564B] mb-1"
                    >
                      Available Stock Quantity <span className="text-[#B34729]">*</span>
                    </label>
                    <input
                      id={`draft-qty-${index}`}
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={draft.quantity}
                      onChange={(e) => updateDraft(index, 'quantity', e.target.value)}
                      placeholder="25"
                      className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] tabular-nums focus:outline-none focus:border-[#23533A]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor={`draft-expires-${index}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#63564B]"
                      >
                        <CalendarClock className="w-3.5 h-3.5 text-[#23533A]" aria-hidden="true" />
                        <span>
                          Shelf-Life Expiry Deadline <span className="text-[#B34729]">*</span>
                        </span>
                      </label>
                      <div className="flex items-center gap-1.5 text-[11px]">
                        {[
                          { label: '24h (Dairy)', hours: 24 },
                          { label: '48h (Veggies)', hours: 48 },
                          { label: '5d (Fruits)', hours: 120 },
                          { label: '14d (Grains)', hours: 336 },
                        ].map((preset) => (
                          <button
                            key={preset.hours}
                            type="button"
                            onClick={() => applyShelfLifeHours(index, preset.hours)}
                            className="px-2 py-0.5 rounded bg-[#EFE6D4] hover:bg-[#E6DEC9] text-[#221A14] font-medium cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      id={`draft-expires-${index}`}
                      type="datetime-local"
                      required
                      value={draft.expiresAt}
                      onChange={(e) => updateDraft(index, 'expiresAt', e.target.value)}
                      className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-sm text-[#221A14] focus:outline-none focus:border-[#23533A]"
                    />
                  </div>
                </div>

                {/* Food / Product Image Upload & Picker */}
                <div className="pt-3 border-t border-[#E6DEC9] flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-32 aspect-[4/3] rounded-lg overflow-hidden border border-[#D6C9AF] bg-[#F4EDE0] shrink-0">
                    <SmartImage
                      src={draft.image}
                      alt={
                        draft.englishName
                          ? `${draft.englishName} preview`
                          : `Product #${index + 1} image preview`
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#221A14]">
                        {lang === 'en' ? 'Food / Product Image' : 'விளைபொருள் புகைப்படம்'}
                      </span>
                      {draft.customImageSelected && (
                        <button
                          type="button"
                          onClick={() => handleResetProductImage(index)}
                          className="text-xs text-[#B34729] hover:underline cursor-pointer"
                        >
                          {lang === 'en' ? 'Reset to category photo' : 'இயல்புநிலை படம்'}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#23533A] bg-white text-xs font-medium text-[#23533A] hover:bg-[#F4EDE0] transition-colors cursor-pointer whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{lang === 'en' ? 'Upload Food Photo' : 'படம் பதிவேற்று'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          aria-label={`Upload food photo for product #${index + 1}`}
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleProductFileUpload(index, file);
                            e.target.value = '';
                          }}
                        />
                      </label>

                      <div className="relative">
                        <ImageIcon
                          className="w-3.5 h-3.5 text-[#63564B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <select
                          aria-label={`Choose sample harvest photo for product #${index + 1}`}
                          value={
                            FOOD_IMAGE_PRESETS.some((p) => p.src === draft.image)
                              ? draft.image
                              : ''
                          }
                          onChange={(e) => {
                            if (e.target.value) {
                              handleProductPresetSelect(index, e.target.value);
                            }
                          }}
                          className="w-full min-h-[40px] pl-8 pr-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-xs text-[#221A14] focus:outline-none focus:border-[#23533A] cursor-pointer"
                        >
                          <option value="">
                            {lang === 'en' ? 'Pick harvest photo...' : 'மாதிரி படம் தேர்வு...'}
                          </option>
                          {FOOD_IMAGE_PRESETS.map((preset) => (
                            <option key={preset.src} value={preset.src}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="url"
                        aria-label={`Or paste image URL for product #${index + 1}`}
                        value={draft.imageUrlInput}
                        onChange={(e) => handleProductUrlChange(index, e.target.value)}
                        placeholder={
                          lang === 'en' ? 'Or paste image URL...' : 'அல்லது படத்தின் URL...'
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D6C9AF] bg-white text-xs text-[#221A14] placeholder:text-[#7D7063] focus:outline-none focus:border-[#23533A]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-end gap-4">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-3 min-h-[44px] rounded-lg border border-[#D6C9AF] text-sm font-medium text-[#221A14] hover:bg-[#F4EDE0] transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'Cancel' : 'ரத்து செய்'}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 min-h-[44px] rounded-lg bg-[#23533A] text-[#FCF9F2] text-sm font-medium hover:bg-[#193E2B] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? lang === 'en'
                ? 'Publishing...'
                : 'வெளியிடப்படுகிறது...'
              : t.publishFarm}
          </button>
        </div>
      </form>
    </section>
  );
}

export default function App() {
  const [farmers, setFarmers] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [apiError, setApiError] = useState('');
  const didMountFilterRef = React.useRef(false);

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [lang, setLang] = useState('en');
  const [activeView, setActiveView] = useState('marketplace');
  const [selectedFarmerId, setSelectedFarmerId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [newFarmerBanner, setNewFarmerBanner] = useState('');
  const [adminKey, setAdminKey] = useState('');

  const t = UI_COPY[lang];

  const loadInitialMarketplace = React.useCallback(async () => {
    setIsLoading(true);
    setApiError('');
    try {
      const [farmersRows, productRows] = await Promise.all([
        fetchFarmers(),
        fetchProducts(),
      ]);
      const normalizedFarmers = farmersRows.map(normalizeFarmer);
      const normalizedProducts = productRows.map(normalizeProduct);
      setFarmers(normalizedFarmers);
      setAllProducts(normalizedProducts);
      setProducts(normalizedProducts);
      setSelectedFarmerId((prev) => prev || normalizedFarmers[0]?.id || '');
    } catch (err) {
      setApiError(
        err.message || 'Could not reach Tamil Nadu Farm Market API on port 3000.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshFilteredProducts = React.useCallback(
    async ({ category = selectedCategory, district = selectedDistrict, search = searchQuery } = {}) => {
      try {
        const [allRows, filteredRows] = await Promise.all([
          fetchProducts(),
          fetchProducts({ category, district, search }),
        ]);
        setAllProducts(allRows.map(normalizeProduct));
        setProducts(filteredRows.map(normalizeProduct));
        setApiError('');
      } catch (err) {
        setApiError(err.message || 'Failed to refresh marketplace listings.');
      }
    },
    [selectedCategory, selectedDistrict, searchQuery]
  );

  // Initial load from SQLite backend
  useEffect(() => {
    loadInitialMarketplace();
  }, [loadInitialMarketplace]);

  // Query backend when category, district, or debounced search changes
  useEffect(() => {
    if (!didMountFilterRef.current) {
      didMountFilterRef.current = true;
      return;
    }

    let cancelled = false;
    setIsFiltering(true);
    const timer = window.setTimeout(() => {
      fetchProducts({
        category: selectedCategory,
        district: selectedDistrict,
        search: searchQuery,
      })
        .then((rows) => {
          if (cancelled) return;
          setProducts(rows.map(normalizeProduct));
          setApiError('');
        })
        .catch((err) => {
          if (cancelled) return;
          setApiError(err.message || 'Failed to filter marketplace products.');
        })
        .finally(() => {
          if (!cancelled) setIsFiltering(false);
        });
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selectedCategory, selectedDistrict, searchQuery]);

  // Auto-refresh marketplace every 5 minutes so expired items disappear automatically
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      refreshFilteredProducts();
      fetchFarmers()
        .then((rows) => setFarmers(rows.map(normalizeFarmer)))
        .catch(() => {});
    }, 5 * 60 * 1000);

    return () => window.clearInterval(intervalId);
  }, [refreshFilteredProducts]);

  const farmersById = useMemo(() => {
    const map = {};
    farmers.forEach((f) => {
      map[f.id] = f;
    });
    return map;
  }, [farmers]);

  const availableDistricts = useMemo(() => {
    const set = new Set([...TN_DISTRICTS, ...allProducts.map((p) => p.district)]);
    return Array.from(set).sort();
  }, [allProducts]);

  const cartQuantitiesById = useMemo(() => {
    const map = {};
    cart.forEach((item) => {
      map[item.product.id] = item.quantity;
    });
    return map;
  }, [cart]);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const checkoutItems = useMemo(() => {
    const selected = cart.filter((item) => item.selected !== false);
    return selected.length > 0 ? selected : cart;
  }, [cart]);

  const checkoutSubtotal = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [checkoutItems]
  );

  const handleNavigate = (view) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFarmer = (farmerId) => {
    setSelectedFarmerId(farmerId);
    setActiveView('farmer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product) => {
    if (product.quantity <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1, selected: true }
            : item
        );
      }
      return [...prev, { product, quantity: 1, selected: true }];
    });
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1200);
  };

  const handleUpdateQuantity = (productId, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;
        const capped = Math.min(nextQty, Math.max(1, item.product.quantity || nextQty));
        return { ...item, quantity: capped };
      })
    );
  };

  const handleToggleCartItem = (productId) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, selected: item.selected === false }
          : item
      )
    );
  };

  const handleSelectAllCart = (selectedBool) => {
    setCart((prev) => prev.map((item) => ({ ...item, selected: selectedBool })));
  };

  const handleRemoveItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleProceedToCheckout = () => {
    setCart((prev) => {
      const anySelected = prev.some((item) => item.selected !== false);
      return anySelected ? prev : prev.map((item) => ({ ...item, selected: true }));
    });
    setIsCartOpen(false);
    handleNavigate('checkout');
  };

  const [isTrackOrderOpen, setIsTrackOrderOpen] = useState(false);

  const handlePlaceOrder = async (details) => {
    const itemsToPurchase = checkoutItems;
    const response = await createOrder({
      name: details.customerName,
      phone: details.phone,
      fulfilment: details.fulfillment,
      address: details.address,
      time_slot: details.timeSlot,
      payment_method: details.paymentMethod,
      payment_details: details.paymentDetails,
      items: itemsToPurchase.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      })),
    });

    const serverOrder = response.order;
    const confirmed = {
      orderId: serverOrder.id,
      customerName: serverOrder.name,
      phone: serverOrder.phone,
      fulfillment: serverOrder.fulfilment,
      address: serverOrder.address || details.address,
      timeSlot: serverOrder.time_slot,
      deliveryFee: serverOrder.delivery_fee,
      total: serverOrder.total,
      paymentMethod: serverOrder.payment_method,
      paymentStatus: serverOrder.payment_status,
      paymentReference: serverOrder.payment_reference,
      paymentSummary: serverOrder.payment_summary,
      createdAt: serverOrder.created_at,
      items: (serverOrder.items || []).map((item) => ({
        productId: item.product_id,
        title: lang === 'ta' ? item.name_ta : `${item.name_ta} / ${item.name_en}`,
        district: item.district,
        farmName: item.farm_name || 'Tamil Nadu Farm',
        price: item.unit_price,
        unit: item.unit,
        quantity: item.quantity,
      })),
    };

    const purchasedIds = new Set(itemsToPurchase.map((item) => item.product.id));
    setConfirmedOrder(confirmed);
    setCart((prev) => prev.filter((item) => !purchasedIds.has(item.product.id)));
    await refreshFilteredProducts();
    handleNavigate('confirmation');
  };

  const handleAddFarmerAndProducts = async (payload) => {
    const result = await registerFarmer(payload);
    const createdFarmer = normalizeFarmer(result.farmer);
    const createdProducts = (result.products || []).map(normalizeProduct);

    await Promise.all([
      fetchFarmers().then((rows) => setFarmers(rows.map(normalizeFarmer))),
      refreshFilteredProducts({ category: 'all', district: 'all', search: '' }),
    ]);

    setSelectedCategory('all');
    setSelectedDistrict('all');
    setSearchQuery('');
    setSelectedFarmerId(createdFarmer.id);
    setNewFarmerBanner(
      `${createdFarmer.name} (${createdFarmer.district}) has been registered with ${
        createdProducts.length
      } ${createdProducts.length === 1 ? 'listing' : 'listings'}.`
    );
    handleNavigate('marketplace');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F2] text-[#221A14]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        cartCount={cartItemCount}
        onOpenCart={() => setIsCartOpen(true)}
        lang={lang}
      />

      <LanguageBar lang={lang} onToggleLang={setLang} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeView}-${activeView === 'farmer' ? selectedFarmerId : ''}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeView === 'marketplace' && (
              <MarketplaceView
                products={products}
                allProducts={allProducts}
                farmersById={farmersById}
                farmersCount={farmers.length}
                availableDistricts={availableDistricts}
                lang={lang}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                selectedDistrict={selectedDistrict}
                onDistrictChange={setSelectedDistrict}
                onAddToCart={handleAddToCart}
                onOpenFarmer={handleOpenFarmer}
                onNavigate={handleNavigate}
                recentlyAddedId={recentlyAddedId}
                newFarmerBanner={newFarmerBanner}
                onDismissBanner={() => setNewFarmerBanner('')}
                isLoading={isLoading}
                isFiltering={isFiltering}
                apiError={apiError}
                onRetry={loadInitialMarketplace}
                cartQuantitiesById={cartQuantitiesById}
                cartItems={cart}
                cartSubtotal={cartSubtotal}
                onUpdateQuantity={handleUpdateQuantity}
                onOpenCart={() => setIsCartOpen(true)}
                onProceedToCheckout={handleProceedToCheckout}
              />
            )}

            {activeView === 'farms' && (
              <FarmsDirectoryView
                farmers={farmers}
                products={allProducts}
                lang={lang}
                onOpenFarmer={handleOpenFarmer}
                onNavigate={handleNavigate}
              />
            )}

            {activeView === 'farmer' && (
              <FarmerProfileView
                farmerId={selectedFarmerId}
                allFarmers={farmers}
                lang={lang}
                onBack={() => handleNavigate('marketplace')}
                onSelectFarmer={handleOpenFarmer}
                onAddToCart={handleAddToCart}
                recentlyAddedId={recentlyAddedId}
                cartQuantitiesById={cartQuantitiesById}
                adminKey={adminKey}
                onSetAdminKey={setAdminKey}
                onMarketplaceRefresh={refreshFilteredProducts}
              />
            )}

            {activeView === 'checkout' && (
              <CheckoutView
                cartItems={checkoutItems}
                farmersById={farmersById}
                subtotal={checkoutSubtotal}
                lang={lang}
                onUpdateQuantity={handleUpdateQuantity}
                onBack={() => handleNavigate('marketplace')}
                onPlaceOrder={handlePlaceOrder}
              />
            )}

            {activeView === 'confirmation' && (
              <ConfirmationView
                order={confirmedOrder}
                lang={lang}
                onContinueShopping={() => handleNavigate('marketplace')}
              />
            )}

            {activeView === 'become-farmer' && (
              <BecomeFarmerView
                lang={lang}
                onAddFarmerAndProducts={handleAddFarmerAndProducts}
                onBack={() => handleNavigate('marketplace')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-[#E6DEC9] bg-[#F4EDE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#63564B]">
          <div>
            <span className="font-display font-semibold text-[#221A14]">{t.brand}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{t.footerTagline}</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('marketplace')}
              className="hover:text-[#221A14] transition-colors cursor-pointer"
            >
              {t.navMarketplace}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('farms')}
              className="hover:text-[#221A14] transition-colors cursor-pointer"
            >
              {t.navFarms}
            </button>
            <button
              type="button"
              onClick={() => setIsTrackOrderOpen(true)}
              className="hover:text-[#221A14] transition-colors cursor-pointer"
            >
              {t.trackOrder}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('become-farmer')}
              className="hover:text-[#221A14] transition-colors cursor-pointer"
            >
              {t.navBecomeFarmer}
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        farmersById={farmersById}
        lang={lang}
        onUpdateQuantity={handleUpdateQuantity}
        onToggleItem={handleToggleCartItem}
        onSelectAll={handleSelectAllCart}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <TrackOrderModal
        isOpen={isTrackOrderOpen}
        onClose={() => setIsTrackOrderOpen(false)}
        lang={lang}
      />
    </div>
  );
}
