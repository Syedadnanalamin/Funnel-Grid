import { z } from "zod";

export const sectionTypeSchema = z.enum([
  "hero",
  "cta",
  "benefits",
  "photo_grid",
  "pain_points",
  "reviews",
  "offer_box",
  "order_form",
]);

export const layoutTemplateIdSchema = z.enum([
  "classic",
  "problem_solution",
  "visual_showcase",
  "fast_conversion",
]);

export const pageThemeSchema = z.object({
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Accent color must be a 6-digit hex").default("#065F46"),
  fontFamily: z.enum(["bangla", "sans", "body"]).default("bangla"),
});

export const landingPageContentSchema = z.object({
  heroBadge: z.string().min(1),
  headline: z.string().min(1),
  subheadline: z.string().min(1),
  ctaLabel: z.string().min(1),
  painPointsTitle: z.string().min(1),
  painPoints: z.array(z.string().min(1)).min(2).max(6),
  benefitsTitle: z.string().min(1),
  benefits: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
      }),
    )
    .min(2)
    .max(6),
  galleryTitle: z.string().min(1),
  gallery: z.array(z.string().min(1)).min(2).max(4),
  reviewsTitle: z.string().min(1),
  reviews: z
    .array(
      z.object({
        name: z.string().min(1),
        location: z.string().min(1),
        rating: z.number().int().min(1).max(5),
        text: z.string().min(1),
      }),
    )
    .min(2)
    .max(5),
  offerTitle: z.string().min(1),
  offerPoints: z.array(z.string().min(1)).min(2).max(5),
  formTitle: z.string().min(1),
  guaranteeText: z.string().min(1),
});

export type LandingPageContentInput = z.infer<typeof landingPageContentSchema>;

export const generateAiSchema = z.object({
  productName: z.string().trim().min(2, "Product name is required").max(255),
  description: z.string().trim().min(5, "Short description is required").max(2000),
  regularPrice: z.coerce.number().min(0),
  offerPrice: z.coerce.number().min(0),
  offerText: z.string().trim().max(255).optional().default(""),
  deliveryInsideDhaka: z.coerce.number().min(0).default(70),
  deliveryOutsideDhaka: z.coerce.number().min(0).default(130),
  language: z.enum(["bn", "en"]).default("bn"),
  layoutId: layoutTemplateIdSchema.optional().default("classic"),
});

export type GenerateAiInput = z.infer<typeof generateAiSchema>;

export const createPageSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  language: z.enum(["bn", "en"]).default("bn"),
  productName: z.string().trim().min(2).max(255),
  description: z.string().trim().max(3000).optional().default(""),
  regularPrice: z.coerce.number().min(0),
  offerPrice: z.coerce.number().min(0),
  offerText: z.string().trim().max(255).optional().default(""),
  deliveryInsideDhaka: z.coerce.number().min(0).default(70),
  deliveryOutsideDhaka: z.coerce.number().min(0).default(130),
  stock: z.coerce.number().int().min(0).optional().default(50),
  whatsappNumber: z.string().trim().max(20).optional().default("01700-000000"),
  layoutId: layoutTemplateIdSchema.optional().default("classic"),
  sectionOrder: z.array(sectionTypeSchema).min(1).optional(),
  theme: pageThemeSchema.optional(),
  heroImage: z.string().max(5000).optional().nullable(),
  galleryImages: z.array(z.string().max(5000)).max(4).optional().default([]),
  content: landingPageContentSchema,
  status: z.enum(["draft", "active", "paused"]).default("draft"),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;

export const updatePageSettingsSchema = z.object({
  regularPrice: z.coerce.number().min(0).optional(),
  offerPrice: z.coerce.number().min(0).optional(),
  deliveryInsideDhaka: z.coerce.number().min(0).optional(),
  deliveryOutsideDhaka: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  whatsappNumber: z.string().trim().max(20).optional(),
  status: z.enum(["draft", "active", "paused"]).optional(),
});

export type UpdatePageSettingsInput = z.infer<typeof updatePageSettingsSchema>;
