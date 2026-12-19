import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { ensureSubscription } from "../subscriptions/subscriptions.service";
import { generateContentWithGemini } from "./pages.ai";
import type {
  CreatePageInput,
  GenerateAiInput,
  UpdatePageSettingsInput,
} from "./pages.validation";

interface DbLandingPageRow {
  id: number;
  user_id: string;
  owner_name?: string;
  slug: string;
  language: "bn" | "en";
  product_name: string;
  description: string | null;
  regular_price: string;
  offer_price: string;
  offer_text: string | null;
  delivery_inside_dhaka: string;
  delivery_outside_dhaka: string;
  stock: number;
  whatsapp_number: string | null;
  layout_id: string;
  section_order: string[];
  theme: { accentColor: string; fontFamily: "bangla" | "sans" | "body" };
  hero_image: string | null;
  gallery_images: string[];
  content: Record<string, unknown>;
  is_active: boolean;
  status: "draft" | "active" | "paused";
  orders_count?: string;
  created_at: Date;
  updated_at: Date;
}

function mapRow(row: DbLandingPageRow) {
  const ordersCount = Number(row.orders_count ?? 0);
  return {
    id: String(row.id),
    slug: row.slug,
    ownerId: row.user_id,
    ownerName: row.owner_name ?? "Owner",
    status: row.status,
    language: row.language,
    productName: row.product_name,
    description: row.description ?? "",
    regularPrice: Number(row.regular_price),
    offerPrice: Number(row.offer_price),
    offerText: row.offer_text ?? "",
    deliveryInsideDhaka: Number(row.delivery_inside_dhaka),
    deliveryOutsideDhaka: Number(row.delivery_outside_dhaka),
    stock: row.stock,
    whatsappNumber: row.whatsapp_number ?? "",
    layoutId: row.layout_id,
    sectionOrder: row.section_order ?? [],
    theme: row.theme ?? { accentColor: "#065F46", fontFamily: "bangla" },
    heroImage: row.hero_image ?? undefined,
    galleryImages: Array.isArray(row.gallery_images) ? row.gallery_images : [],
    ordersCount,
    views: 0,
    conversionRate: 0,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    content: row.content,
  };
}

export async function generatePageContent(userId: string, input: GenerateAiInput) {
  const sub = await ensureSubscription(userId);

  if (sub.status !== "active") {
    throw new AppError(403, "Your subscription is not active. Please renew to generate AI content.");
  }

  if (sub.ai_gen_used >= sub.ai_gen_limit) {
    throw new AppError(
      403,
      `You have used all ${sub.ai_gen_limit} AI credits for this cycle. Upgrade your plan to get more credits.`,
    );
  }

  try {
    const result = await generateContentWithGemini(input);

    await pool.query(
      `INSERT INTO ai_generation_logs (user_id, model, prompt, response, status, tokens_used)
       VALUES ($1, $2, $3::jsonb, $4::jsonb, 'success', $5)`,
      [userId, result.model, JSON.stringify(input), JSON.stringify(result.content), result.tokensUsed],
    );

    const updatedSub = await pool.query<{ ai_gen_used: number; ai_gen_limit: number }>(
      `UPDATE subscriptions
       SET ai_gen_used = ai_gen_used + 1, updated_at = NOW()
       WHERE user_id = $1
       RETURNING ai_gen_used, ai_gen_limit`,
      [userId],
    );

    return {
      content: result.content,
      aiGenUsed: updatedSub.rows[0]?.ai_gen_used ?? sub.ai_gen_used + 1,
      aiGenLimit: updatedSub.rows[0]?.ai_gen_limit ?? sub.ai_gen_limit,
    };
  } catch (error) {
    await pool
      .query(
        `INSERT INTO ai_generation_logs (user_id, model, prompt, response, status)
         VALUES ($1, $2, $3::jsonb, $4::jsonb, 'failed')`,
        [
          userId,
          "gemini",
          JSON.stringify(input),
          JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
        ],
      )
      .catch(() => {});
    throw error;
  }
}

export async function listClientPages(userId: string) {
  const res = await pool.query<DbLandingPageRow>(
    `SELECT lp.*, u.name AS owner_name,
            (SELECT COUNT(*)::text FROM orders o WHERE o.page_id = lp.id) AS orders_count
     FROM landing_pages lp
     LEFT JOIN "user" u ON u.id = lp.user_id
     WHERE lp.user_id = $1
     ORDER BY lp.updated_at DESC`,
    [userId],
  );
  return res.rows.map(mapRow);
}

export async function getClientPageById(userId: string, pageId: string) {
  const numericId = Number(pageId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new AppError(404, "Landing page not found");
  }

  const res = await pool.query<DbLandingPageRow>(
    `SELECT lp.*, u.name AS owner_name,
            (SELECT COUNT(*)::text FROM orders o WHERE o.page_id = lp.id) AS orders_count
     FROM landing_pages lp
     LEFT JOIN "user" u ON u.id = lp.user_id
     WHERE lp.id = $1 AND lp.user_id = $2
     LIMIT 1`,
    [numericId, userId],
  );

  if (!res.rowCount || !res.rows[0]) {
    throw new AppError(404, "Landing page not found");
  }
  return mapRow(res.rows[0]);
}

export async function createPage(userId: string, input: CreatePageInput) {
  const sub = await ensureSubscription(userId);

  if (input.status === "active") {
    const activeCountRes = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM landing_pages WHERE user_id = $1 AND status = 'active'`,
      [userId],
    );
    const activeCount = Number(activeCountRes.rows[0]?.count ?? 0);
    if (activeCount >= sub.max_active_pages) {
      throw new AppError(
        403,
        `Active page limit reached (${activeCount}/${sub.max_active_pages}). Pause an existing page, save as draft, or upgrade your plan.`,
      );
    }
  }

  const slugExists = await pool.query(`SELECT 1 FROM landing_pages WHERE slug = $1 LIMIT 1`, [input.slug]);
  if (slugExists.rowCount) {
    throw new AppError(409, `The URL slug "/p/${input.slug}" is already taken. Choose another slug.`);
  }

  const isActive = input.status === "active";
  const defaultOrder = ["hero", "cta", "benefits", "photo_grid", "order_form"];
  const defaultTheme = { accentColor: "#065F46", fontFamily: "bangla" };

  const inserted = await pool.query<DbLandingPageRow>(
    `INSERT INTO landing_pages (
       user_id, slug, language, product_name, description,
       regular_price, offer_price, offer_text,
       delivery_inside_dhaka, delivery_outside_dhaka,
       stock, whatsapp_number, layout_id, section_order, theme,
       hero_image, gallery_images, content, is_active, status
     )
     VALUES (
       $1, $2, $3, $4, $5,
       $6, $7, $8,
       $9, $10,
       $11, $12, $13, $14::jsonb, $15::jsonb,
       $16, $17::jsonb, $18::jsonb, $19, $20
     )
     RETURNING *`,
    [
      userId,
      input.slug,
      input.language,
      input.productName,
      input.description,
      input.regularPrice,
      input.offerPrice,
      input.offerText,
      input.deliveryInsideDhaka,
      input.deliveryOutsideDhaka,
      input.stock,
      input.whatsappNumber,
      input.layoutId,
      JSON.stringify(input.sectionOrder ?? defaultOrder),
      JSON.stringify(input.theme ?? defaultTheme),
      input.heroImage ?? null,
      JSON.stringify(input.galleryImages ?? []),
      JSON.stringify(input.content),
      isActive,
      input.status,
    ],
  );

  return mapRow(inserted.rows[0]);
}

export async function updatePageSettings(
  userId: string,
  pageId: string,
  input: UpdatePageSettingsInput,
) {
  const numericId = Number(pageId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new AppError(404, "Landing page not found");
  }

  const existing = await pool.query<DbLandingPageRow>(
    `SELECT * FROM landing_pages WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [numericId, userId],
  );

  if (!existing.rowCount || !existing.rows[0]) {
    throw new AppError(404, "Landing page not found");
  }

  const current = existing.rows[0];

  if (input.status === "active" && current.status !== "active") {
    const sub = await ensureSubscription(userId);
    const activeCountRes = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM landing_pages WHERE user_id = $1 AND status = 'active'`,
      [userId],
    );
    const activeCount = Number(activeCountRes.rows[0]?.count ?? 0);
    if (activeCount >= sub.max_active_pages) {
      throw new AppError(
        403,
        `Active page limit reached (${activeCount}/${sub.max_active_pages}). Pause another page or upgrade your plan.`,
      );
    }
  }

  const nextStatus = input.status ?? current.status;
  const nextIsActive = nextStatus === "active";

  const updated = await pool.query<DbLandingPageRow>(
    `UPDATE landing_pages
     SET regular_price = $1,
         offer_price = $2,
         delivery_inside_dhaka = $3,
         delivery_outside_dhaka = $4,
         stock = $5,
         whatsapp_number = $6,
         status = $7,
         is_active = $8,
         updated_at = NOW()
     WHERE id = $9 AND user_id = $10
     RETURNING *`,
    [
      input.regularPrice ?? Number(current.regular_price),
      input.offerPrice ?? Number(current.offer_price),
      input.deliveryInsideDhaka ?? Number(current.delivery_inside_dhaka),
      input.deliveryOutsideDhaka ?? Number(current.delivery_outside_dhaka),
      input.stock ?? current.stock,
      input.whatsappNumber ?? current.whatsapp_number,
      nextStatus,
      nextIsActive,
      numericId,
      userId,
    ],
  );

  return mapRow(updated.rows[0]);
}

export async function getPublicPageBySlug(slug: string) {
  const res = await pool.query<
    DbLandingPageRow & {
      meta_pixel_id?: string | null;
      meta_events?: { pageView: boolean; viewContent: boolean; initiateCheckout: boolean; purchase: boolean } | null;
      meta_deduplication?: boolean | null;
    }
  >(
    `SELECT lp.*, u.name AS owner_name,
            ci.meta_pixel_id, ci.meta_events, ci.meta_deduplication
     FROM landing_pages lp
     LEFT JOIN "user" u ON u.id = lp.user_id
     LEFT JOIN client_integrations ci ON ci.user_id = lp.user_id
     WHERE lp.slug = $1 AND lp.status = 'active'
     LIMIT 1`,
    [slug],
  );

  if (!res.rowCount || !res.rows[0]) {
    throw new AppError(404, "Landing page not found");
  }

  const row = res.rows[0];
  return {
    ...mapRow(row),
    tracking: row.meta_pixel_id
      ? {
          pixelId: row.meta_pixel_id,
          events: row.meta_events ?? {
            pageView: true,
            viewContent: true,
            initiateCheckout: true,
            purchase: true,
          },
          deduplication: row.meta_deduplication ?? true,
        }
      : null,
  };
}
