import { z } from "zod";

export const metaEventsSchema = z.object({
  pageView: z.boolean().default(true),
  viewContent: z.boolean().default(true),
  initiateCheckout: z.boolean().default(true),
  purchase: z.boolean().default(true),
});

export const saveMetaTrackingSchema = z.object({
  pixelId: z.string().trim().max(64).default(""),
  capiAccessToken: z.string().trim().max(1000).optional().default(""),
  testEventCode: z.string().trim().max(64).optional().default(""),
  events: metaEventsSchema,
  deduplication: z.boolean().default(true),
});

export type SaveMetaTrackingInput = z.infer<typeof saveMetaTrackingSchema>;

export const publicMetaTrackSchema = z.object({
  pageSlug: z.string().trim().min(1),
  eventName: z.enum(["PageView", "ViewContent", "InitiateCheckout"]),
  eventId: z.string().trim().max(120).optional(),
  sourceUrl: z.string().trim().max(1000).optional(),
  fbp: z.string().trim().max(255).optional(),
  fbc: z.string().trim().max(255).optional(),
  value: z.coerce.number().min(0).optional(),
  contentName: z.string().trim().max(255).optional(),
});

export type PublicMetaTrackInput = z.infer<typeof publicMetaTrackSchema>;
