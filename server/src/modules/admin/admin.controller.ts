import type { NextFunction, Request, Response } from "express";
import { pool } from "../../config/db";
import { notImplemented } from "../../utils/notImplemented";

// TODO: Join "user" (role = 'client') with subscriptions + page / AI usage counts.
export const listClients = notImplemented("admin.listClients");

interface AdminPageRow {
  id: number;
  user_id: string;
  owner_name: string | null;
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
  status: "draft" | "active" | "paused";
  orders_count: string;
  created_at: Date;
  updated_at: Date;
  content: Record<string, unknown>;
}

/** GET /api/v1/admin/pages — returns all tenant landing pages with owner info */
export async function listAllPages(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await pool.query<AdminPageRow>(
      `SELECT lp.id, lp.user_id, u.name AS owner_name, lp.slug, lp.language,
              lp.product_name, lp.description, lp.regular_price, lp.offer_price,
              lp.offer_text, lp.delivery_inside_dhaka, lp.delivery_outside_dhaka,
              lp.stock, lp.whatsapp_number, lp.status, lp.content,
              lp.created_at, lp.updated_at,
              (SELECT COUNT(*)::text FROM orders o WHERE o.page_id = lp.id) AS orders_count
       FROM landing_pages lp
       LEFT JOIN "user" u ON u.id = lp.user_id
       ORDER BY lp.updated_at DESC`,
    );

    const data = result.rows.map((row) => ({
      id: String(row.id),
      slug: row.slug,
      ownerId: row.user_id,
      ownerName: row.owner_name ?? "Unknown",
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
      ordersCount: Number(row.orders_count ?? 0),
      views: 0,
      conversionRate: 0,
      createdAt: new Date(row.created_at).toISOString(),
      updatedAt: new Date(row.updated_at).toISOString(),
      content: row.content,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
