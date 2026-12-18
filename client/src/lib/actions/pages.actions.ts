import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";
import { MOCK_ALL_PAGES, MOCK_PAGES } from "@/lib/mockData";
import type { LandingPage, PageGeneratorInput } from "@/types/landingPage";

export function getClientPages(): Promise<LandingPage[]> {
  return apiGet<LandingPage[]>("/client/pages", {
    fallback: () => MOCK_PAGES,
  });
}

export function getPageById(pageId: string): Promise<LandingPage | undefined> {
  return apiGet<LandingPage | undefined>(`/client/pages/${pageId}`, {
    fallback: () => MOCK_PAGES.find((page) => page.id === pageId),
  });
}

export function getPublicPageBySlug(slug: string): Promise<LandingPage | undefined> {
  return apiGet<LandingPage | undefined>(`/public/pages/${slug}`, {
    fallback: () => MOCK_ALL_PAGES.find((page) => page.slug === slug),
  });
}

export function generatePageWithAi(input: PageGeneratorInput): Promise<LandingPage> {
  return apiPost<LandingPage>("/client/pages/generate-ai", input, {
    fallback: () => MOCK_PAGES[0],
  });
}

export function createLandingPage(payload: Partial<LandingPage>): Promise<LandingPage> {
  return apiPost<LandingPage>("/client/pages", payload, {
    fallback: () => ({ ...MOCK_PAGES[0], ...payload }),
  });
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
  return apiPatch<LandingPage>(`/client/pages/${pageId}/settings`, payload, {
    fallback: () => ({
      ...(MOCK_PAGES.find((p) => p.id === pageId) ?? MOCK_PAGES[0]),
      ...payload,
    }),
  });
}
