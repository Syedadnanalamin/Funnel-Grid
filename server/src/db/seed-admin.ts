import { auth } from "../config/auth";
import { pool } from "../config/db";

const ADMIN_NAME = process.env.ADMIN_NAME || "Platform Admin";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@pageflow.app";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@12345";

async function seedAdmin() {
  const existing = await pool.query<{ id: string; role: string }>(
    `SELECT id, role FROM "user" WHERE email = $1 LIMIT 1`,
    [ADMIN_EMAIL],
  );

  if (existing.rowCount && existing.rows[0]) {
    if (existing.rows[0].role !== "admin") {
      await pool.query(`UPDATE "user" SET role = 'admin' WHERE id = $1`, [existing.rows[0].id]);
      console.log(`Promoted existing user ${ADMIN_EMAIL} to admin.`);
    } else {
      console.log(`Admin user ${ADMIN_EMAIL} already exists.`);
    }
    return;
  }

  const created = await auth.api.signUpEmail({
    body: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    },
  });

  await pool.query(`UPDATE "user" SET role = 'admin' WHERE id = $1`, [created.user.id]);
  console.log(`Created admin user: ${ADMIN_EMAIL}`);
}

seedAdmin()
  .catch((error) => {
    console.error("Failed to seed admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
