import bcrypt from "bcrypt";
import { pool } from "../src/config/db.js";

const seed = async () => {
  try {
    console.log("🌱 Seeding database...");

    /* =========================
       CREATE TENANT
    ========================= */
    const tenantResult = await pool.query(
      `
      INSERT INTO tenants (name, subdomain, status)
      VALUES ($1, $2, 'active')
      ON CONFLICT (subdomain) DO NOTHING
      RETURNING id
      `,
      ["Demo Tenant", "demo"]
    );

    let tenantId;
    if (tenantResult.rows.length > 0) {
      tenantId = tenantResult.rows[0].id;
    } else {
      const existing = await pool.query(
        "SELECT id FROM tenants WHERE subdomain = $1",
        ["demo"]
      );
      tenantId = existing.rows[0].id;
    }

    /* =========================
       COMMON PASSWORD
    ========================= */
    const hashedPassword = await bcrypt.hash("admin123", 10);

    /* =========================
       SUPER ADMIN
    ========================= */
    await pool.query(
      `
      INSERT INTO users (full_name, email, password, role, tenant_id, is_active)
      VALUES ($1, $2, $3, $4, NULL, true)
      ON CONFLICT (email)
      DO UPDATE SET
        password = EXCLUDED.password,
        role = EXCLUDED.role,
        is_active = true
      `,
      [
        "System Super Admin",
        "superadmin@system.com",
        hashedPassword,
        "super_admin",
      ]
    );

    /* =========================
       TENANT ADMIN
    ========================= */
    await pool.query(
      `
      INSERT INTO users (full_name, email, password, role, tenant_id, is_active)
      VALUES ($1, $2, $3, $4, $5, true)
      ON CONFLICT (email)
      DO UPDATE SET
        password = EXCLUDED.password,
        role = EXCLUDED.role,
        tenant_id = EXCLUDED.tenant_id,
        is_active = true
      `,
      [
        "Demo Tenant Admin",
        "admin@demo.com",
        hashedPassword,
        "tenant_admin",
        tenantId,
      ]
    );

    /* =========================
       REGULAR USER
    ========================= */
    await pool.query(
      `
      INSERT INTO users (full_name, email, password, role, tenant_id, is_active)
      VALUES ($1, $2, $3, $4, $5, true)
      ON CONFLICT (email)
      DO UPDATE SET
        password = EXCLUDED.password,
        role = EXCLUDED.role,
        tenant_id = EXCLUDED.tenant_id,
        is_active = true
      `,
      [
        "Demo User",
        "user@demo.com",
        hashedPassword,
        "user",
        tenantId,
      ]
    );

    console.log("✅ Seed completed successfully");
    console.log("👉 Test Credentials:");
    console.log("Super Admin  : superadmin@system.com / admin123");
    console.log("Tenant Admin : admin@demo.com / admin123 (tenant: demo)");
    console.log("User         : user@demo.com / admin123 (tenant: demo)");

    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  }
};

seed();