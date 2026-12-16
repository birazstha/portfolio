-- Portfolio CMS PostgreSQL Schema
-- Automatically applied on first database connection via src/lib/db.ts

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
