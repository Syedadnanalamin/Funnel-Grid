import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";
import { MOCK_ALL_PAGES } from "@/lib/mockData";
export function getClientPages() {
    return apiGet("/client/pages");
}
export function getPageById(pageId) {
    return apiGet(`/client/pages/${pageId}`);
}
export async function getPublicPageBySlug(slug) {
    try {
        return await apiGet(`/public/pages/${slug}`);
    }
    catch {
        // Keep sample demo slugs (/p/sundarban-honey, etc.) working alongside real DB pages
        return MOCK_ALL_PAGES.find((page) => page.slug === slug);
    }
}
export function generatePageWithAi(input) {
    return apiPost("/client/pages/generate-ai", input);
}
export function createLandingPage(payload) {
    return apiPost("/client/pages", payload);
}
export function updatePageSettings(pageId, payload) {
    return apiPatch(`/client/pages/${pageId}/settings`, payload);
}
