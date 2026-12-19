export const SECTION_META = {
    hero: {
        label: "Title & Banner",
        shortLabel: "Title + Banner",
        description: "Product headline, hero image, regular vs. offer price",
    },
    cta: {
        label: "Call to Action",
        shortLabel: "CTA Bar",
        description: "High-contrast conversion strip with direct order button",
    },
    benefits: {
        label: "Why Choose Us",
        shortLabel: "Why Choose Us",
        description: "Key product benefits and trust highlights",
    },
    photo_grid: {
        label: "3-Photo Grid",
        shortLabel: "3-Photo Grid",
        description: "Visual showcase of your uploaded product photos",
    },
    pain_points: {
        label: "Pain Points",
        shortLabel: "Pain Points",
        description: "Common buyer problems your product solves",
    },
    reviews: {
        label: "Customer Reviews",
        shortLabel: "Reviews",
        description: "Verified buyer testimonials and star ratings",
    },
    offer_box: {
        label: "Special Offer Box",
        shortLabel: "Offer Box",
        description: "Dashed deal box highlighting bundle savings & COD",
    },
    order_form: {
        label: "COD Order Form",
        shortLabel: "Order Form",
        description: "Cash on Delivery checkout with Dhaka/outside fee logic",
    },
};
export const ALL_SECTIONS = [
    "hero",
    "cta",
    "benefits",
    "photo_grid",
    "pain_points",
    "reviews",
    "offer_box",
    "order_form",
];
export const LAYOUT_TEMPLATES = [
    {
        id: "classic",
        name: "Layout 1 · Classic Direct",
        tag: "Most Popular",
        description: "Title → Banner → CTA → Why Choose Us → 3-Photo Grid → Order Form",
        sections: ["hero", "cta", "benefits", "photo_grid", "order_form"],
    },
    {
        id: "problem_solution",
        name: "Layout 2 · Problem & Proof",
        tag: "Storytelling",
        description: "Title → Pain Points → Why Choose Us → Reviews → Offer → Order Form",
        sections: ["hero", "pain_points", "benefits", "reviews", "offer_box", "order_form"],
    },
    {
        id: "visual_showcase",
        name: "Layout 3 · Visual Showcase",
        tag: "Fashion & Decor",
        description: "Title → 3-Photo Grid → Offer Box → Why Choose Us → Reviews → Order Form",
        sections: ["hero", "photo_grid", "offer_box", "benefits", "reviews", "order_form"],
    },
    {
        id: "fast_conversion",
        name: "Layout 4 · Fast COD",
        tag: "Impulse Buy",
        description: "Title → Offer Box → CTA → 3-Photo Grid → Order Form",
        sections: ["hero", "offer_box", "cta", "photo_grid", "order_form"],
    },
];
export const ACCENT_PRESETS = [
    { name: "Deep Emerald", hex: "#065F46" },
    { name: "Obsidian", hex: "#11181C" },
    { name: "Forest Teal", hex: "#0F766E" },
    { name: "Terracotta", hex: "#9A3412" },
    { name: "Warm Amber", hex: "#B45309" },
    { name: "Slate Navy", hex: "#1E3A5F" },
];
export const FONT_PRESETS = [
    { id: "bangla", label: "Hind Siliguri", sample: "Bangla + English (Default)" },
    { id: "sans", label: "Plus Jakarta Sans", sample: "Modern editorial headings" },
    { id: "body", label: "Inter", sample: "Clean geometric UI font" },
];
/**
 * Local mock AI content generator so users can immediately preview their own
 * product info populated into any of the 4 layouts.
 * TODO: Replace with real POST /api/v1/client/pages/generate-ai response.
 */
export function buildMockAiContent(input) {
    const name = input.productName.trim() || (input.language === "bn" ? "আপনার প্রিমিয়াম পণ্য" : "Your Premium Product");
    const desc = input.description.trim() ||
        (input.language === "bn"
            ? "১০০% আসল ও মানসম্মত পণ্য — ঘরে বসে ক্যাশ অন ডেলিভারিতে অর্ডার করুন।"
            : "Authentic quality delivered straight to your doorstep with Cash on Delivery.");
    if (input.language === "en") {
        return {
            heroBadge: input.offerText.trim() || "Limited Time Offer",
            headline: `${name} — Crafted for Everyday Reliability`,
            subheadline: desc,
            ctaLabel: "Order Now (Cash on Delivery)",
            painPointsTitle: `Why buyers switch to ${name}`,
            painPoints: [
                "Low-grade alternatives wear out within weeks",
                "Hidden delivery fees and zero after-sales support",
                "Product received doesn't match the ad photos",
            ],
            benefitsTitle: "Why Choose Us",
            benefits: [
                { title: "Verified Quality", description: `Every unit of ${name} is quality-checked before dispatch.` },
                { title: "Nationwide COD", description: "Inspect your parcel first, then pay the delivery rider." },
                { title: "Fast 24–72h Delivery", description: "Express delivery inside Dhaka and all 64 districts." },
            ],
            galleryTitle: "Closer Look",
            gallery: ["Front view", "Close-up detail", "Packaging & box"],
            reviewsTitle: "What Customers Say",
            reviews: [
                { name: "Rakib Hasan", location: "Dhanmondi, Dhaka", rating: 5, text: `${name} arrived next day. Quality matched the photos 100%.` },
                { name: "Nusrat Jahan", location: "Chattogram", rating: 5, text: "Smooth COD process and very neat packaging. Recommended." },
            ],
            offerTitle: input.offerText.trim() || "Today's Special Deal",
            offerPoints: [name, "Pay cash only after receiving the parcel", "Easy exchange if anything is damaged"],
            formTitle: "Complete Your Order Below",
            guaranteeText: "Check the product in front of the rider before paying.",
        };
    }
    return {
        heroBadge: input.offerText.trim() || "সীমিত সময়ের অফার",
        headline: `${name} — সেরা মান ও নিশ্চয়তা এখন আপনার হাতের নাগালে`,
        subheadline: desc,
        ctaLabel: "এখনই অর্ডার করুন",
        painPointsTitle: "অনলাইনে কেনাকাটায় আপনিও কি এই সমস্যায় পড়েন?",
        painPoints: [
            "ছবির সাথে আসল পণ্যের মান মেলে না",
            "দাম বেশি দিয়েও আসল জিনিসের নিশ্চয়তা থাকে না",
            "অগ্রিম টাকা দিয়েও সময়মতো ডেলিভারি পাওয়া যায় না",
        ],
        benefitsTitle: "কেন আমাদের কাছ থেকে নেবেন",
        benefits: [
            { title: "১০০% যাচাইকৃত মান", description: `${name} প্রতিটি অর্ডার প্যাক করার আগে মান যাচাই করা হয়।` },
            { title: "অগ্রিম টাকা ছাড়া অর্ডার", description: "পণ্য হাতে পেয়ে দেখে তারপর ডেলিভারি ম্যানকে টাকা দিন।" },
            { title: "দ্রুত হোম ডেলিভারি", description: "ঢাকার ভেতরে ২৪ ঘন্টা এবং সারাদেশে ২–৩ দিনে ডেলিভারি।" },
        ],
        galleryTitle: "পণ্যের ছবি",
        gallery: ["মূল ছবি", "কাছ থেকে বিবরণ", "প্যাকেজিং"],
        reviewsTitle: "গ্রাহকদের মতামত",
        reviews: [
            { name: "নুসরাত জাহান", location: "মিরপুর, ঢাকা", rating: 5, text: `${name} একদম ছবির মতোই পেয়েছি। ডেলিভারিও খুব দ্রুত ছিল।` },
            { name: "তানভীর আহমেদ", location: "আগ্রাবাদ, চট্টগ্রাম", rating: 5, text: "মান আর প্যাকেজিং দুটোই দারুণ। নিশ্চিন্তে অর্ডার করতে পারেন।" },
        ],
        offerTitle: input.offerText.trim() || "আজকের বিশেষ অফার",
        offerPoints: [name, "কোনো অগ্রিম টাকা লাগবে না — ক্যাশ অন ডেলিভারি", "সমস্যা হলে সহজ রিটার্ন ও এক্সচেঞ্জ"],
        formTitle: "অর্ডার করতে নিচের ফর্মটি পূরণ করুন",
        guaranteeText: "পণ্য হাতে পেয়ে চেক করে তারপর মূল্য পরিশোধ করুন।",
    };
}
