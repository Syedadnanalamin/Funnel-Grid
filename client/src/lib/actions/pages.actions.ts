import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";
import { MOCK_ALL_PAGES } from "@/lib/mockData";
import type {
  LandingPage,
  LandingPageContent,
  LayoutTemplateId,
  PageLanguage,
  PageTheme,
  SectionType,
} from "@/types/landingPage";

export interface GenerateAiPayload {
  productName: string;
  description: string;
  regularPrice: number;
  offerPrice: number;
  offerText?: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  language: PageLanguage;
  layoutId?: LayoutTemplateId;
}

export interface GenerateAiResult {
  content: LandingPageContent;
  aiGenUsed: number;
  aiGenLimit: number;
}

export interface CreatePagePayload {
  slug: string;
  language: PageLanguage;
  productName: string;
  description: string;
  regularPrice: number;
  offerPrice: number;
  offerText: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  stock?: number;
  whatsappNumber?: string;
  layoutId: LayoutTemplateId;
  sectionOrder: SectionType[];
  theme: PageTheme;
  heroImage?: string | null;
  galleryImages?: string[];
  content: LandingPageContent;
  status: "draft" | "active" | "paused";
}

export function getClientPages(): Promise<LandingPage[]> {
  return apiGet<LandingPage[]>("/client/pages");
}

export function getPageById(pageId: string): Promise<LandingPage> {
  return apiGet<LandingPage>(`/client/pages/${pageId}`);
}

export async function getPublicPageBySlug(slug: string): Promise<LandingPage | undefined> {
  try {
    return await apiGet<LandingPage>(`/public/pages/${slug}`);
  } catch {
    // Keep sample demo slugs (/p/sundarban-honey, etc.) working alongside real DB pages
    return MOCK_ALL_PAGES.find((page) => page.slug === slug);
  }
}

export function generatePageWithAi(input: GenerateAiPayload): Promise<GenerateAiResult> {
  return apiPost<GenerateAiResult>("/client/pages/generate-ai", input);
}

export function createLandingPage(payload: CreatePagePayload): Promise<LandingPage> {
  return apiPost<LandingPage>("/client/pages", payload);
}

export function updatePageSettings(
  pageId: string,
  payload: Partial<
    Pick<
      LandingPage,
      "regularPrice" | "offerPrice" | "deliveryInsideDhaka" | "deliveryOutsideDhaka" | "stock" | "whatsappNumber" | "status"
    >
  >,
): Promise<LandingPage> {
  return apiPatch<LandingPage>(`/client/pages/${pageId}/settings`, payload);
}
