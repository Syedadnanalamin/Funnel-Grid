import { pool } from "../../config/db";

export type NotificationType =
  | "new_order"
  | "incomplete_lead"
  | "courier_status"
  | "system";

interface DbNotificationRow {
  id: number;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string | null;
  is_read: boolean;
  created_at: Date;
}

let tableEnsured = false;

async function ensureNotificationsTable() {
  if (tableEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'system',
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      href TEXT,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_user_created
      ON notifications (user_id, created_at DESC);
  `);
  tableEnsured = true;
}

function mapNotification(row: DbNotificationRow) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    href: row.href ?? "/dashboard",
    isRead: row.is_read,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function createNotification(input: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  href?: string;
}) {
  try {
    await ensureNotificationsTable();
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, href)
       VALUES ($1, $2, $3, $4, $5)`,
      [input.userId, input.type, input.title, input.message, input.href ?? "/dashboard"],
    );
  } catch (err) {
    // Notifications must never break primary order/courier flows
    console.warn("Notification insert warning:", err instanceof Error ? err.message : err);
  }
}

export async function listNotifications(userId: string, limit = 25) {
  await ensureNotificationsTable();
  const [listRes, countRes] = await Promise.all([
    pool.query<DbNotificationRow>(
      `SELECT id, user_id, type, title, message, href, is_read, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, Math.min(Math.max(limit, 1), 50)],
    ),
    pool.query<{ unread: string }>(
      `SELECT COUNT(*)::text AS unread
       FROM notifications
       WHERE user_id = $1 AND is_read = FALSE`,
      [userId],
    ),
  ]);

  return {
    notifications: listRes.rows.map(mapNotification),
    unreadCount: Number(countRes.rows[0]?.unread ?? 0),
  };
}

export async function markNotificationRead(userId: string, id: number) {
  await ensureNotificationsTable();
  await pool.query(
    `UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2`,
    [id, userId],
  );
  return { read: true };
}

export async function markAllNotificationsRead(userId: string) {
  await ensureNotificationsTable();
  await pool.query(
    `UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE`,
    [userId],
  );
  return { readAll: true };
}

export async function clearNotifications(userId: string) {
  await ensureNotificationsTable();
  await pool.query(`DELETE FROM notifications WHERE user_id = $1`, [userId]);
  return { cleared: true };
}
