import { cookies } from "next/headers";
import { query } from "@/lib/db";
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "@/lib/password";
import type { AdminUser } from "@/types/cms";

export const SESSION_COOKIE_NAME = "portfolio_cms_session";
const SESSION_TTL_DAYS = 14;

interface AdminUserRow {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  created_at: Date;
}

function toAdminUser(row: {
  id: number;
  email: string;
  name: string;
  created_at: Date;
}): AdminUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: row.created_at.toISOString(),
  };
}

export async function countAdminUsers(): Promise<number> {
  const res = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM admin_users",
  );
  return Number(res.rows[0]?.count ?? 0);
}

export async function createAdminUser(input: {
  email: string;
  name: string;
  password: string;
}): Promise<AdminUser> {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  const passwordHash = hashPassword(input.password);

  const res = await query<{
    id: number;
    email: string;
    name: string;
    created_at: Date;
  }>(
    `INSERT INTO admin_users (email, name, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, email, name, created_at`,
    [email, name, passwordHash],
  );

  return toAdminUser(res.rows[0]);
}

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<AdminUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const res = await query<AdminUserRow>(
    `SELECT id, email, name, password_hash, created_at
     FROM admin_users
     WHERE email = $1
     LIMIT 1`,
    [normalizedEmail],
  );

  const row = res.rows[0];
  if (!row) {
    return null;
  }

  if (!verifyPassword(password, row.password_hash)) {
    return null;
  }

  return toAdminUser(row);
}

export async function createAdminSession(userId: number): Promise<void> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  // Clean up expired sessions opportunistically
  await query("DELETE FROM admin_sessions WHERE expires_at <= NOW()");
  await query(
    `INSERT INTO admin_sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt],
  );

  const cookieStore = await cookies();
  const secureCookie =
    process.env.CMS_COOKIE_SECURE === "true" ||
    (process.env.CMS_COOKIE_SECURE !== "false" &&
      process.env.NODE_ENV === "production");

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookie,
    path: "/",
    expires: expiresAt,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    const tokenHash = hashSessionToken(token);
    await query("DELETE FROM admin_sessions WHERE token_hash = $1", [
      tokenHash,
    ]).catch(() => {});
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const tokenHash = hashSessionToken(token);
  const res = await query<{
    id: number;
    email: string;
    name: string;
    created_at: Date;
  }>(
    `SELECT u.id, u.email, u.name, u.created_at
     FROM admin_sessions s
     INNER JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  );

  const row = res.rows[0];
  return row ? toAdminUser(row) : null;
}

export async function updateAdminAccount(
  userId: number,
  input: {
    name: string;
    email: string;
    currentPassword?: string;
    newPassword?: string;
  },
): Promise<{ user?: AdminUser; error?: string }> {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();

  if (!name || !email) {
    return { error: "Name and email are required." };
  }

  const existing = await query<AdminUserRow>(
    "SELECT id, email, name, password_hash, created_at FROM admin_users WHERE id = $1 LIMIT 1",
    [userId],
  );
  const current = existing.rows[0];
  if (!current) {
    return { error: "Account not found." };
  }

  let nextPasswordHash = current.password_hash;
  let passwordChanged = false;

  if (input.newPassword && input.newPassword.length > 0) {
    if (!input.currentPassword) {
      return { error: "Current password is required to set a new password." };
    }
    if (!verifyPassword(input.currentPassword, current.password_hash)) {
      return { error: "Current password is incorrect." };
    }
    if (input.newPassword.length < 8) {
      return { error: "New password must be at least 8 characters." };
    }
    nextPasswordHash = hashPassword(input.newPassword);
    passwordChanged = true;
  }

  try {
    const updated = await query<{
      id: number;
      email: string;
      name: string;
      created_at: Date;
    }>(
      `UPDATE admin_users
       SET name = $1, email = $2, password_hash = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, email, name, created_at`,
      [name, email, nextPasswordHash, userId],
    );

    if (passwordChanged) {
      // Invalidate all existing sessions and issue a fresh one for the current device
      await query("DELETE FROM admin_sessions WHERE user_id = $1", [userId]);
      await createAdminSession(userId);
    }

    return { user: toAdminUser(updated.rows[0]) };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return { error: "That email address is already in use." };
    }
    throw error;
  }
}
