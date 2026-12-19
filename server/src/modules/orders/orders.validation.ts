import { z } from "zod";

export function normalizeBdPhone(raw: string): string {
  return raw.replace(/[\s-]/g, "").replace(/^\+?88/, "");
}

const bdPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeBdPhone)
  .refine((val) => /^01[3-9]\d{8}$/.test(val), "Enter a valid 11-digit Bangladesh mobile number (01XXXXXXXXX)");

export const createPublicOrderSchema = z.object({
  pageSlug: z.string().trim().min(1, "Page slug is required"),
  customerName: z.string().trim().min(2, "Customer name is required").max(120),
  customerPhone: bdPhoneSchema,
  customerAddress: z.string().trim().min(5, "Full delivery address is required").max(500),
  deliveryZone: z.enum(["inside_dhaka", "outside_dhaka"]).default("inside_dhaka"),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
  // Optional Meta Pixel + CAPI deduplication fields
  eventId: z.string().trim().max(120).optional(),
  fbp: z.string().trim().max(255).optional(),
  fbc: z.string().trim().max(255).optional(),
  sourceUrl: z.string().trim().max(1000).optional(),
});

export type CreatePublicOrderInput = z.infer<typeof createPublicOrderSchema>;

export const captureIncompleteOrderSchema = z.object({
  pageSlug: z.string().trim().min(1),
  customerName: z.string().trim().max(120).optional().default(""),
  customerPhone: bdPhoneSchema,
  customerAddress: z.string().trim().max(500).optional().default(""),
  deliveryZone: z.enum(["inside_dhaka", "outside_dhaka"]).optional().default("inside_dhaka"),
  quantity: z.coerce.number().int().min(1).max(20).optional().default(1),
});

export type CaptureIncompleteOrderInput = z.infer<typeof captureIncompleteOrderSchema>;

export const updateOrderStatusSchema = z.object({
  status: z.enum(["incomplete", "pending", "confirmed", "shipped", "delivered", "cancelled", "returned"]),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const blockEntitySchema = z.object({
  type: z.enum(["phone", "ip"]).default("phone"),
  value: z.string().trim().min(3).max(64),
  reason: z.string().trim().max(255).optional().default("Blocked from orders dashboard"),
});

export type BlockEntityInput = z.infer<typeof blockEntitySchema>;

export const unblockEntitySchema = z.object({
  type: z.enum(["phone", "ip"]).default("phone"),
  value: z.string().trim().min(3).max(64),
});

export type UnblockEntityInput = z.infer<typeof unblockEntitySchema>;
