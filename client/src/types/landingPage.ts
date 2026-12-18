export type PageStatus = "active" | "paused" | "draft";
export type PageLanguage = "bn" | "en";

export type LayoutTemplateId =
  | "classic"
  | "problem_solution"
  | "visual_showcase"
  | "fast_conversion";

export type SectionType =
  | "hero"
  | "cta"
  | "benefits"
  | "photo_grid"
  | "pain_points"
  | "reviews"
  | "offer_box"
  | "order_form";

export type PageFontId = "bangla" | "sans" | "body";

export interface PageTheme {
  accentColor: string;
  fontFamily: PageFontId;
}

export interface PageReview {
  name: string;
  location: string;
  rating: number; // 1-5
  text: string;
}

export interface PageBenefit {
  title: string;
  description: string;
}

export interface LandingPageContent {
  heroBadge: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  painPointsTitle: string;
  painPoints: string[];
  benefitsTitle: string;
  benefits: PageBenefit[];
  galleryTitle: string;
  gallery: string[]; // captions (image URLs later)
  reviewsTitle: string;
  reviews: PageReview[];
  offerTitle: string;
  offerPoints: string[];
  formTitle: string;
  guaranteeText: string;
}

export interface LandingPage {
  id: string;
  slug: string;
  ownerId: string;
  ownerName: string;
  status: PageStatus;
  language: PageLanguage;
  productName: string;
  description: string;
  regularPrice: number;
  offerPrice: number;
  offerText: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  stock: number;
  whatsappNumber: string;
  ordersCount: number;
  views: number;
  conversionRate: number; // percent
  heroImage?: string;
  galleryImages?: string[];
  layoutId?: LayoutTemplateId;
  sectionOrder?: SectionType[];
  theme?: PageTheme;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  content: LandingPageContent;
}

/** Form payload used by the AI page generator */
export interface PageGeneratorInput {
  productName: string;
  description: string;
  regularPrice: number;
  offerPrice: number;
  offerText: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  language: PageLanguage;
  slug: string;
}
