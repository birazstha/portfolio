import { Pool, type QueryResult, type QueryResultRow } from "pg";
import {
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_TESTIMONIALS,
} from "@/data/portfolio";
import { hashPassword } from "@/lib/password";

declare global {
  var __cmsPgPool: Pool | undefined;
  var __cmsPgPoolUrl: string | undefined;
  var __cmsDbInitPromise: Promise<void> | undefined;
}

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url && url.length > 0 ? url : null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

export function getPool(): Pool {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (globalThis.__cmsPgPool && globalThis.__cmsPgPoolUrl !== connectionString) {
    void globalThis.__cmsPgPool.end().catch(() => {});
    globalThis.__cmsPgPool = undefined;
    globalThis.__cmsDbInitPromise = undefined;
  }

  if (!globalThis.__cmsPgPool) {
    globalThis.__cmsPgPoolUrl = connectionString;
    globalThis.__cmsPgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 4_000,
    });
  }

  return globalThis.__cmsPgPool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_token_hash ON admin_sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS site_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  role TEXT NOT NULL,
  location TEXT NOT NULL,
  short_location TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  domain TEXT NOT NULL,
  portrait_url TEXT NOT NULL,
  cv_url TEXT NOT NULL,
  cv_filename TEXT NOT NULL,
  github_url TEXT NOT NULL,
  linkedin_url TEXT NOT NULL,
  availability_text TEXT NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  hero_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  hero_bio TEXT NOT NULL,
  hero_trust_highlight TEXT NOT NULL,
  hero_trust_suffix TEXT NOT NULL,
  about_quote_prefix TEXT NOT NULL,
  about_quote_emphasis TEXT NOT NULL,
  about_quote_suffix TEXT NOT NULL,
  about_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
  stats JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  num TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category_label TEXT NOT NULL,
  year TEXT NOT NULL,
  highlight TEXT NOT NULL,
  live_url TEXT,
  display_url TEXT NOT NULL,
  role TEXT NOT NULL,
  stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  summary TEXT NOT NULL,
  challenge TEXT NOT NULL,
  solution TEXT NOT NULL,
  impact TEXT NOT NULL,
  image TEXT,
  image_alt TEXT,
  logo_padding TEXT,
  preview_image TEXT,
  preview_alt TEXT,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_sort_order ON projects(sort_order, id);

CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  project TEXT NOT NULL,
  author TEXT NOT NULL,
  role TEXT NOT NULL,
  quote TEXT NOT NULL,
  initials TEXT NOT NULL,
  avatar TEXT NOT NULL,
  avatar_bg TEXT NOT NULL DEFAULT '#171717',
  avatar_accent TEXT NOT NULL DEFAULT '#ed403b',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_sort_order ON testimonials(sort_order, id);

CREATE TABLE IF NOT EXISTS media_assets (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('image', 'cv')),
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

async function initializeDatabase(): Promise<void> {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(SCHEMA_SQL);

    // Seed site_profile if empty
    const profileCheck = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM site_profile",
    );
    if (Number(profileCheck.rows[0]?.count ?? 0) === 0) {
      const p = DEFAULT_PROFILE;
      await client.query(
        `INSERT INTO site_profile (
          id, name, short_name, role, location, short_location,
          email, phone, domain, portrait_url, cv_url, cv_filename,
          github_url, linkedin_url, availability_text, is_available,
          hero_roles, hero_bio, hero_trust_highlight, hero_trust_suffix,
          about_quote_prefix, about_quote_emphasis, about_quote_suffix,
          about_paragraphs, stats, skills
        ) VALUES (
          1, $1, $2, $3, $4, $5,
          $6, $7, $8, $9, $10, $11,
          $12, $13, $14, $15,
          $16::jsonb, $17, $18, $19,
          $20, $21, $22,
          $23::jsonb, $24::jsonb, $25::jsonb
        ) ON CONFLICT (id) DO NOTHING`,
        [
          p.name,
          p.shortName,
          p.role,
          p.location,
          p.shortLocation,
          p.email,
          p.phone,
          p.domain,
          p.portraitUrl,
          p.cvUrl,
          p.cvFilename,
          p.socials.github,
          p.socials.linkedin,
          p.availabilityText,
          p.isAvailable,
          JSON.stringify(p.heroRoles),
          p.heroBio,
          p.heroTrustHighlight,
          p.heroTrustSuffix,
          p.aboutQuotePrefix,
          p.aboutQuoteEmphasis,
          p.aboutQuoteSuffix,
          JSON.stringify(p.aboutParagraphs),
          JSON.stringify(p.stats),
          JSON.stringify(p.skills),
        ],
      );
    }

    // Seed projects if empty
    const projectCheck = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM projects",
    );
    if (Number(projectCheck.rows[0]?.count ?? 0) === 0) {
      for (const proj of DEFAULT_PROJECTS) {
        await client.query(
          `INSERT INTO projects (
            sort_order, num, slug, title, category_label, year, highlight,
            live_url, display_url, role, stack, summary, challenge, solution,
            impact, image, image_alt, logo_padding, preview_image, preview_alt, published
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11::jsonb, $12, $13, $14,
            $15, $16, $17, $18, $19, $20, $21
          ) ON CONFLICT (slug) DO NOTHING`,
          [
            proj.sortOrder,
            proj.num,
            proj.slug,
            proj.title,
            proj.categoryLabel,
            proj.year,
            proj.highlight,
            proj.liveUrl ?? null,
            proj.displayUrl,
            proj.role,
            JSON.stringify(proj.stack),
            proj.summary,
            proj.challenge,
            proj.solution,
            proj.impact,
            proj.image ?? null,
            proj.imageAlt ?? null,
            proj.logoPadding ?? null,
            proj.previewImage ?? null,
            proj.previewAlt ?? null,
            proj.published,
          ],
        );
      }
    }

    // Seed testimonials if empty
    const testimonialCheck = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM testimonials",
    );
    if (Number(testimonialCheck.rows[0]?.count ?? 0) === 0) {
      for (const t of DEFAULT_TESTIMONIALS) {
        await client.query(
          `INSERT INTO testimonials (
            sort_order, project, author, role, quote,
            initials, avatar, avatar_bg, avatar_accent, published
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            t.sortOrder,
            t.project,
            t.author,
            t.role,
            t.quote,
            t.initials,
            t.avatar,
            t.avatarBg,
            t.avatarAccent,
            t.published,
          ],
        );
      }
    }

    // Optional initial admin user from env vars when admin_users table is empty
    const envEmail = process.env.CMS_ADMIN_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.CMS_ADMIN_PASSWORD?.trim();
    const envName = process.env.CMS_ADMIN_NAME?.trim() || DEFAULT_PROFILE.name;

    if (envEmail && envPassword && envPassword.length >= 8) {
      const adminCheck = await client.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM admin_users",
      );
      if (Number(adminCheck.rows[0]?.count ?? 0) === 0) {
        await client.query(
          `INSERT INTO admin_users (email, name, password_hash)
           VALUES ($1, $2, $3)
           ON CONFLICT (email) DO NOTHING`,
          [envEmail, envName, hashPassword(envPassword)],
        );
      }
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function ensureDatabaseReady(): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!globalThis.__cmsDbInitPromise) {
    globalThis.__cmsDbInitPromise = initializeDatabase().catch((err) => {
      globalThis.__cmsDbInitPromise = undefined;
      throw err;
    });
  }

  return globalThis.__cmsDbInitPromise;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  await ensureDatabaseReady();
  return getPool().query<T>(text, params);
}

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  configured: boolean;
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return {
      connected: false,
      configured: false,
      error: "DATABASE_URL is not set in .env.local.",
    };
  }

  try {
    await ensureDatabaseReady();
    await getPool().query("SELECT 1");
    return { connected: true, configured: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to connect to PostgreSQL.";
    return { connected: false, configured: true, error: message };
  }
}
