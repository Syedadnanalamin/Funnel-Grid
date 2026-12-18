import type { LandingPage, LandingPageContent } from "@/types/landingPage";
import type { DailyOrderStat, Order } from "@/types/order";
import type { AdminClientRow, Plan, UsageSummary } from "@/types/user";

/* -------------------------------------------------------------------------- */
/*                                   Plans                                    */
/* -------------------------------------------------------------------------- */

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    priceBdt: 990,
    maxActivePages: 1,
    aiGenLimit: 3,
    description: "For new sellers testing their first product.",
    features: ["1 active landing page", "3 AI generations / month", "COD order form", "Incomplete lead capture"],
  },
  {
    id: "growth",
    name: "Growth",
    priceBdt: 2490,
    maxActivePages: 3,
    aiGenLimit: 10,
    description: "For growing brands running multiple campaigns.",
    features: [
      "3 active landing pages",
      "10 AI generations / month",
      "Steadfast courier sync",
      "Fake order blocking",
      "Meta Pixel + CAPI ready",
    ],
    highlighted: true,
  },
  {
    id: "pro",
    name: "Pro",
    priceBdt: 5990,
    maxActivePages: 10,
    aiGenLimit: 30,
    description: "For established sellers scaling ad spend.",
    features: [
      "10 active landing pages",
      "30 AI generations / month",
      "Everything in Growth",
      "Priority support",
      "Custom domain (soon)",
    ],
  },
];

export const MOCK_USAGE: UsageSummary = {
  plan: "growth",
  activePagesUsed: 1,
  maxActivePages: 3,
  aiGenUsed: 2,
  aiGenLimit: 10,
  renewsAt: "2027-01-12T00:00:00Z",
  aiCycleResetAt: "2027-01-12T00:00:00Z",
};

/* -------------------------------------------------------------------------- */
/*                               Landing pages                                */
/* -------------------------------------------------------------------------- */

const honeyContent: LandingPageContent = {
  heroBadge: "সীমিত সময়ের অফার",
  headline: "সুন্দরবনের খাঁটি চাকের মধু — সরাসরি মৌয়ালদের কাছ থেকে",
  subheadline:
    "কোনো চিনি বা কেমিক্যাল মেশানো নেই। ল্যাব টেস্টেড, প্রাকৃতিক উপায়ে সংগ্রহ করা ১০০% খাঁটি মধু, ঘরে বসে ক্যাশ অন ডেলিভারিতে।",
  ctaLabel: "এখনই অর্ডার করুন",
  painPointsTitle: "বাজারের মধু নিয়ে আপনিও কি চিন্তিত?",
  painPoints: [
    "বাজারের বেশিরভাগ মধুতে চিনি ও গুড় মেশানো থাকে",
    "আসল আর নকল মধু চেনা খুব কঠিন",
    "দাম বেশি দিয়েও খাঁটি জিনিস পাওয়ার নিশ্চয়তা নেই",
    "শিশু ও বয়স্কদের জন্য ভেজাল মধু স্বাস্থ্যঝুঁকি তৈরি করে",
  ],
  benefitsTitle: "কেন আমাদের মধু আলাদা",
  benefits: [
    { title: "সরাসরি সুন্দরবন থেকে", description: "অভিজ্ঞ মৌয়ালদের হাতে প্রাকৃতিক চাক থেকে সংগ্রহ করা।" },
    { title: "ল্যাব টেস্টেড", description: "প্রতিটি ব্যাচ BCSIR ল্যাবে মান যাচাই করা হয়।" },
    { title: "রোগ প্রতিরোধ ক্ষমতা বাড়ায়", description: "নিয়মিত খেলে সর্দি-কাশি ও ঠান্ডা থেকে সুরক্ষা দেয়।" },
    { title: "ফুড-গ্রেড প্যাকেজিং", description: "লিক-প্রুফ জারে নিরাপদে আপনার দরজায় পৌঁছে যায়।" },
  ],
  galleryTitle: "আমাদের মধু সংগ্রহের ছবি",
  gallery: ["চাক থেকে সংগ্রহ", "প্রাকৃতিক ফিল্টারিং", "১ কেজি জার", "ডেলিভারি প্যাকেজিং"],
  reviewsTitle: "গ্রাহকদের মতামত",
  reviews: [
    { name: "নুসরাত জাহান", location: "মিরপুর, ঢাকা", rating: 5, text: "মধুর ঘ্রাণ আর স্বাদ একদম আসল। বাচ্চারা খুব পছন্দ করেছে।" },
    { name: "তানভীর আহমেদ", location: "আগ্রাবাদ, চট্টগ্রাম", rating: 5, text: "দুইবার অর্ডার করলাম, দুইবারই সময়মতো ডেলিভারি পেয়েছি।" },
    { name: "সাবরিনা ইসলাম", location: "জিন্দাবাজার, সিলেট", rating: 4, text: "প্যাকেজিং খুব ভালো ছিল। দাম অনুযায়ী মান অসাধারণ।" },
  ],
  offerTitle: "আজকের বিশেষ অফার",
  offerPoints: ["১ কেজি খাঁটি সুন্দরবনের মধু", "ঢাকার ভেতরে ডেলিভারি মাত্র ৳৬০", "পণ্য হাতে পেয়ে মূল্য পরিশোধ"],
  formTitle: "অর্ডার করতে নিচের ফর্মটি পূরণ করুন",
  guaranteeText: "পণ্য পছন্দ না হলে ডেলিভারি ম্যানকে ফেরত দিতে পারবেন।",
};

const threePieceContent: LandingPageContent = {
  heroBadge: "ঈদ কালেকশন ২০২৬",
  headline: "প্রিমিয়াম সুতি থ্রি-পিস — গরমেও আরাম, স্টাইলেও সেরা",
  subheadline: "১০০% কটন ফেব্রিক, হাতের কাজের এমব্রয়ডারি এবং কালার গ্যারান্টি। সারাদেশে ক্যাশ অন ডেলিভারি।",
  ctaLabel: "অর্ডার কনফার্ম করুন",
  painPointsTitle: "অনলাইনে জামা কিনে ঠকেছেন?",
  painPoints: ["ছবির সাথে আসল পণ্যের মিল থাকে না", "এক ধোয়াতেই রং উঠে যায়", "সাইজ ঠিক না হলে ফেরত দেওয়ার উপায় নেই"],
  benefitsTitle: "আমাদের থ্রি-পিস কেন নেবেন",
  benefits: [
    { title: "১০০% কটন", description: "নরম ও আরামদায়ক, সারাদিন পরার উপযোগী।" },
    { title: "কালার গ্যারান্টি", description: "বারবার ধোয়ার পরও রং থাকবে আগের মতো।" },
    { title: "ফ্রি সাইজ এক্সচেঞ্জ", description: "সাইজ না মিললে ৩ দিনের মধ্যে এক্সচেঞ্জ।" },
  ],
  galleryTitle: "কালেকশনের ছবি",
  gallery: ["মিন্ট গ্রিন", "মেরুন", "অফ হোয়াইট", "নেভি ব্লু"],
  reviewsTitle: "ক্রেতাদের রিভিউ",
  reviews: [
    { name: "ফারহানা আক্তার", location: "উত্তরা, ঢাকা", rating: 5, text: "কাপড়ের মান ছবির চেয়েও ভালো। আবার নেব।" },
    { name: "রুমানা হক", location: "রাজশাহী সদর", rating: 5, text: "এমব্রয়ডারির কাজ খুব সুন্দর, সবাই প্রশংসা করেছে।" },
  ],
  offerTitle: "ঈদ স্পেশাল অফার",
  offerPoints: ["প্রিমিয়াম সুতি থ্রি-পিস", "২টি নিলে ডেলিভারি চার্জ ফ্রি", "হাতে পেয়ে মূল্য পরিশোধ"],
  formTitle: "আপনার তথ্য দিয়ে অর্ডার করুন",
  guaranteeText: "সাইজ না মিললে ফ্রি এক্সচেঞ্জ সুবিধা।",
};

const watchContent: LandingPageContent = {
  heroBadge: "New arrival",
  headline: "X9 Pro Smart Watch — calls, health tracking & 7-day battery",
  subheadline:
    "Bluetooth calling, heart-rate and SpO2 monitoring, and an AMOLED display that stays readable in the sun. Cash on delivery across Bangladesh.",
  ctaLabel: "Order now",
  painPointsTitle: "Tired of cheap watches that die in a day?",
  painPoints: [
    "Battery barely lasts until evening",
    "Screens you can't read outdoors",
    "No warranty once the seller disappears",
  ],
  benefitsTitle: "Why sellers love the X9 Pro",
  benefits: [
    { title: "7-day battery", description: "Magnetic fast charging, full in 90 minutes." },
    { title: "Bluetooth calling", description: "Answer calls from your wrist with a built-in mic." },
    { title: "6-month warranty", description: "Local replacement warranty from our Dhaka office." },
  ],
  galleryTitle: "Product gallery",
  gallery: ["Midnight black", "Silver mesh strap", "Health dashboard", "Box contents"],
  reviewsTitle: "Customer reviews",
  reviews: [
    { name: "Rakib Hasan", location: "Dhanmondi, Dhaka", rating: 5, text: "Battery easily lasts 6 days for me. Calling works great." },
    { name: "Imran Chowdhury", location: "Khulna", rating: 4, text: "Solid build quality for the price. Delivery took 2 days." },
  ],
  offerTitle: "Launch offer",
  offerPoints: ["X9 Pro Smart Watch + extra strap", "6-month replacement warranty", "Pay when you receive it"],
  formTitle: "Fill in your details to order",
  guaranteeText: "Check the product before paying the delivery rider.",
};

export const MOCK_PAGES: LandingPage[] = [
  {
    id: "pg_01",
    slug: "sundarban-honey",
    ownerId: "usr_client_01",
    ownerName: "Rahim Uddin",
    status: "active",
    language: "bn",
    productName: "সুন্দরবনের খাঁটি মধু (১ কেজি)",
    description: "সরাসরি সুন্দরবন থেকে সংগ্রহ করা ১০০% খাঁটি চাকের মধু।",
    regularPrice: 1450,
    offerPrice: 1090,
    offerText: "আজই অর্ডার করলে ২৫% ছাড়",
    deliveryInsideDhaka: 60,
    deliveryOutsideDhaka: 120,
    stock: 84,
    whatsappNumber: "01711-224466",
    ordersCount: 342,
    views: 9840,
    conversionRate: 3.5,
    createdAt: "2026-11-02T09:30:00Z",
    updatedAt: "2026-12-16T14:10:00Z",
    content: honeyContent,
  },
  {
    id: "pg_02",
    slug: "cotton-three-piece",
    ownerId: "usr_client_01",
    ownerName: "Rahim Uddin",
    status: "paused",
    language: "bn",
    productName: "প্রিমিয়াম সুতি থ্রি-পিস",
    description: "১০০% কটন ফেব্রিক, হাতের কাজের এমব্রয়ডারি।",
    regularPrice: 2200,
    offerPrice: 1650,
    offerText: "ঈদ উপলক্ষে বিশেষ ছাড়",
    deliveryInsideDhaka: 70,
    deliveryOutsideDhaka: 130,
    stock: 46,
    whatsappNumber: "01711-224466",
    ordersCount: 128,
    views: 4210,
    conversionRate: 3.0,
    createdAt: "2026-10-18T11:00:00Z",
    updatedAt: "2026-12-02T08:45:00Z",
    content: threePieceContent,
  },
  {
    id: "pg_03",
    slug: "x9-pro-smart-watch",
    ownerId: "usr_client_01",
    ownerName: "Rahim Uddin",
    status: "draft",
    language: "en",
    productName: "X9 Pro Smart Watch",
    description: "Bluetooth calling smart watch with 7-day battery and AMOLED display.",
    regularPrice: 3990,
    offerPrice: 2790,
    offerText: "Launch week: save 30%",
    deliveryInsideDhaka: 70,
    deliveryOutsideDhaka: 130,
    stock: 120,
    whatsappNumber: "01711-224466",
    ordersCount: 0,
    views: 0,
    conversionRate: 0,
    createdAt: "2026-12-15T16:20:00Z",
    updatedAt: "2026-12-15T16:20:00Z",
    content: watchContent,
  },
];

/** Pages from other tenants — used in the admin "All Pages" table. */
export const MOCK_ALL_PAGES: LandingPage[] = [
  ...MOCK_PAGES,
  {
    ...MOCK_PAGES[1],
    id: "pg_04",
    slug: "kashmiri-shawl",
    ownerId: "usr_client_02",
    ownerName: "Nusrat Jahan",
    status: "active",
    productName: "কাশ্মীরি পশমিনা শাল",
    ordersCount: 211,
    views: 6120,
  },
  {
    ...MOCK_PAGES[0],
    id: "pg_05",
    slug: "mustard-oil-5l",
    ownerId: "usr_client_03",
    ownerName: "Tanvir Ahmed",
    status: "active",
    productName: "ঘানি ভাঙা সরিষার তেল (৫ লিটার)",
    ordersCount: 518,
    views: 12450,
  },
  {
    ...MOCK_PAGES[2],
    id: "pg_06",
    slug: "trimmer-pro-kit",
    ownerId: "usr_client_04",
    ownerName: "Sabbir Hossain",
    status: "paused",
    productName: "Trimmer Pro Grooming Kit",
    ordersCount: 64,
    views: 2310,
  },
  {
    ...MOCK_PAGES[0],
    id: "pg_07",
    slug: "dates-ajwa-1kg",
    ownerId: "usr_client_05",
    ownerName: "Farhana Akter",
    status: "active",
    productName: "আজওয়া খেজুর (১ কেজি)",
    ordersCount: 389,
    views: 10120,
  },
];

/** Sample layout rendered by the AI generator preview until the backend is connected. */
export const SAMPLE_GENERATED_PAGE: LandingPage = MOCK_PAGES[0];

/* -------------------------------------------------------------------------- */
/*                                   Orders                                   */
/* -------------------------------------------------------------------------- */

export const MOCK_ORDERS: Order[] = [
  { id: "PF-10248", pageId: "pg_01", pageSlug: "sundarban-honey", productName: "সুন্দরবনের খাঁটি মধু", customerName: "Nusrat Jahan", customerPhone: "01712-345678", customerAddress: "House 12, Road 7, Mirpur 10, Dhaka", deliveryZone: "inside_dhaka", quantity: 2, unitPrice: 1090, deliveryFee: 60, total: 2240, status: "pending", createdAt: "2026-12-18T10:42:00Z" },
  { id: "PF-10247", pageId: "pg_01", pageSlug: "sundarban-honey", productName: "সুন্দরবনের খাঁটি মধু", customerName: "Tanvir Ahmed", customerPhone: "01819-876543", customerAddress: "Agrabad C/A, Chattogram", deliveryZone: "outside_dhaka", quantity: 1, unitPrice: 1090, deliveryFee: 120, total: 1210, status: "confirmed", createdAt: "2026-12-18T09:15:00Z" },
  { id: "PF-10246", pageId: "pg_01", pageSlug: "sundarban-honey", productName: "সুন্দরবনের খাঁটি মধু", customerName: "Sabrina Islam", customerPhone: "01911-223344", customerAddress: "Zindabazar, Sylhet", deliveryZone: "outside_dhaka", quantity: 1, unitPrice: 1090, deliveryFee: 120, total: 1210, status: "shipped", trackingCode: "SF-88231940", createdAt: "2026-12-17T18:30:00Z" },
  { id: "PF-10245", pageId: "pg_02", pageSlug: "cotton-three-piece", productName: "প্রিমিয়াম সুতি থ্রি-পিস", customerName: "Farhana Akter", customerPhone: "01556-778899", customerAddress: "Sector 4, Uttara, Dhaka", deliveryZone: "inside_dhaka", quantity: 2, unitPrice: 1650, deliveryFee: 0, total: 3300, status: "confirmed", createdAt: "2026-12-17T15:05:00Z" },
  { id: "PF-10244", pageId: "pg_01", pageSlug: "sundarban-honey", productName: "সুন্দরবনের খাঁটি মধু", customerName: "Md. Kamal Hossain", customerPhone: "01611-445566", customerAddress: "", deliveryZone: "inside_dhaka", quantity: 1, unitPrice: 1090, deliveryFee: 60, total: 1150, status: "incomplete", createdAt: "2026-12-17T13:48:00Z" },
  { id: "PF-10243", pageId: "pg_01", pageSlug: "sundarban-honey", productName: "সুন্দরবনের খাঁটি মধু", customerName: "Rumana Haque", customerPhone: "01722-998877", customerAddress: "Shaheb Bazar, Rajshahi", deliveryZone: "outside_dhaka", quantity: 3, unitPrice: 1090, deliveryFee: 120, total: 3390, status: "pending", createdAt: "2026-12-17T11:20:00Z" },
  { id: "PF-10242", pageId: "pg_02", pageSlug: "cotton-three-piece", productName: "প্রিমিয়াম সুতি থ্রি-পিস", customerName: "Rakib Hasan", customerPhone: "01313-667788", customerAddress: "Road 27, Dhanmondi, Dhaka", deliveryZone: "inside_dhaka", quantity: 1, unitPrice: 1650, deliveryFee: 70, total: 1720, status: "cancelled", createdAt: "2026-12-16T20:10:00Z" },
  { id: "PF-10241", pageId: "pg_01", pageSlug: "sundarban-honey", productName: "সুন্দরবনের খাঁটি মধু", customerName: "Imran Chowdhury", customerPhone: "01815-112233", customerAddress: "Sonadanga, Khulna", deliveryZone: "outside_dhaka", quantity: 2, unitPrice: 1090, deliveryFee: 120, total: 2300, status: "shipped", trackingCode: "SF-88231877", createdAt: "2026-12-16T16:55:00Z" },
  { id: "PF-10240", pageId: "pg_01", pageSlug: "sundarban-honey", productName: "সুন্দরবনের খাঁটি মধু", customerName: "Shirin Akter", customerPhone: "01977-334455", customerAddress: "", deliveryZone: "outside_dhaka", quantity: 1, unitPrice: 1090, deliveryFee: 120, total: 1210, status: "incomplete", createdAt: "2026-12-16T12:40:00Z" },
  { id: "PF-10239", pageId: "pg_02", pageSlug: "cotton-three-piece", productName: "প্রিমিয়াম সুতি থ্রি-পিস", customerName: "Mahmudul Hasan", customerPhone: "01734-556677", customerAddress: "Kandirpar, Cumilla", deliveryZone: "outside_dhaka", quantity: 1, unitPrice: 1650, deliveryFee: 130, total: 1780, status: "confirmed", createdAt: "2026-12-15T19:25:00Z" },
];

export const MOCK_DAILY_ORDERS: DailyOrderStat[] = [
  { day: "Sat", date: "12 Dec", orders: 18, confirmed: 13 },
  { day: "Sun", date: "13 Dec", orders: 24, confirmed: 19 },
  { day: "Mon", date: "14 Dec", orders: 21, confirmed: 15 },
  { day: "Tue", date: "15 Dec", orders: 32, confirmed: 26 },
  { day: "Wed", date: "16 Dec", orders: 27, confirmed: 22 },
  { day: "Thu", date: "17 Dec", orders: 38, confirmed: 29 },
  { day: "Fri", date: "18 Dec", orders: 29, confirmed: 17 },
];

export const MOCK_DASHBOARD_KPIS = {
  todaysOrders: { value: 29, delta: 12.4 },
  incompleteLeads: { value: 7, delta: -8.1 },
  confirmedOrders: { value: 141, delta: 9.6 },
  aiCreditsLeft: { value: 8, total: 10 },
};

/* -------------------------------------------------------------------------- */
/*                                   Admin                                    */
/* -------------------------------------------------------------------------- */

export const MOCK_CLIENTS: AdminClientRow[] = [
  { id: "usr_client_01", name: "Rahim Uddin", businessName: "Madhu Bari", email: "rahim@madhubari.com", phone: "01711-224466", plan: "growth", pagesUsed: 1, maxPages: 3, aiUsed: 2, aiLimit: 10, expiresAt: "2027-01-12T00:00:00Z", status: "active" },
  { id: "usr_client_02", name: "Nusrat Jahan", businessName: "Shawl House BD", email: "nusrat@shawlhouse.bd", phone: "01819-334455", plan: "pro", pagesUsed: 6, maxPages: 10, aiUsed: 21, aiLimit: 30, expiresAt: "2026-12-22T00:00:00Z", status: "expiring" },
  { id: "usr_client_03", name: "Tanvir Ahmed", businessName: "Ghani Fresh", email: "tanvir@ghanifresh.com", phone: "01911-556677", plan: "growth", pagesUsed: 3, maxPages: 3, aiUsed: 10, aiLimit: 10, expiresAt: "2027-01-03T00:00:00Z", status: "active" },
  { id: "usr_client_04", name: "Sabbir Hossain", businessName: "Gadget Corner", email: "sabbir@gadgetcorner.bd", phone: "01556-112233", plan: "starter", pagesUsed: 1, maxPages: 1, aiUsed: 3, aiLimit: 3, expiresAt: "2026-12-10T00:00:00Z", status: "expired" },
  { id: "usr_client_05", name: "Farhana Akter", businessName: "Khejur Bazar", email: "farhana@khejurbazar.com", phone: "01611-778899", plan: "pro", pagesUsed: 4, maxPages: 10, aiUsed: 9, aiLimit: 30, expiresAt: "2027-02-01T00:00:00Z", status: "active" },
  { id: "usr_client_06", name: "Arif Mahmud", businessName: "Trendy Threads", email: "arif@trendythreads.bd", phone: "01722-445566", plan: "starter", pagesUsed: 0, maxPages: 1, aiUsed: 1, aiLimit: 3, expiresAt: "2026-12-20T00:00:00Z", status: "suspended" },
];

export const MOCK_ADMIN_KPIS = {
  totalClients: { value: 128, delta: 6.2 },
  activePages: { value: 214, delta: 4.8 },
  expiringSoon: { value: 9, delta: 2 },
  monthlyRevenue: { value: 312480, delta: 11.3 },
};

export const MOCK_REVENUE_BY_PLAN = [
  { plan: "Starter", clients: 54, revenue: 53460 },
  { plan: "Growth", clients: 58, revenue: 144420 },
  { plan: "Pro", clients: 16, revenue: 95840 },
];

export const MOCK_ADMIN_ACTIVITY = [
  { id: "a1", text: "Nusrat Jahan upgraded to Pro", meta: "Shawl House BD", time: "2026-12-18T09:40:00Z" },
  { id: "a2", text: "Tanvir Ahmed used all 10 AI credits", meta: "Ghani Fresh", time: "2026-12-18T08:12:00Z" },
  { id: "a3", text: "New client registered", meta: "Arif Mahmud · Trendy Threads", time: "2026-12-17T21:05:00Z" },
  { id: "a4", text: "Subscription expired", meta: "Gadget Corner · Starter", time: "2026-12-17T00:00:00Z" },
];
