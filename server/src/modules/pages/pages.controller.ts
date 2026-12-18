import { notImplemented } from "../../utils/notImplemented";

// TODO: Query `landing_pages` scoped to req.authUser.id
export const listClientPages = notImplemented("pages.listClientPages");

// TODO: Check subscription AI quota (ai_gen_used < ai_gen_limit), call the AI provider,
// store the generated JSON layout, log to `ai_generation_logs`, increment ai_gen_used.
export const generatePageWithAi = notImplemented("pages.generatePageWithAi");

// TODO: Validate body, enforce max_active_pages, ensure unique slug, insert landing page.
export const createPage = notImplemented("pages.createPage");

// TODO: Verify ownership, update pricing / delivery / stock / whatsapp / is_active.
export const updatePageSettings = notImplemented("pages.updatePageSettings");

// TODO: Fetch an active landing page by slug for the public COD page (no auth).
export const getPublicPageBySlug = notImplemented("pages.getPublicPageBySlug");
