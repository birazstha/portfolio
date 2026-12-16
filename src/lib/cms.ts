import {
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_TESTIMONIALS,
} from "@/data/portfolio";
import { isDatabaseConfigured, query } from "@/lib/db";
import type {
  MediaAsset,
  PortfolioContent,
  ProfileStat,
  ProjectItem,
  SiteProfile,
  SkillGroup,
  TestimonialItem,
} from "@/types/cms";

interface SiteProfileRow {
  name: string;
  short_name: string;
  role: string;
  location: string;
  short_location: string;
  email: string;
  phone: string;
  domain: string;
  portrait_url: string;
  cv_url: string;
  cv_filename: string;
  github_url: string;
  linkedin_url: string;
  availability_text: string;
  is_available: boolean;
  hero_roles: string[];
  hero_bio: string;
  hero_trust_highlight: string;
  hero_trust_suffix: string;
  about_quote_prefix: string;
  about_quote_emphasis: string;
  about_quote_suffix: string;
  about_paragraphs: string[];
  stats: ProfileStat[];
  skills: SkillGroup[];
}

interface ProjectRow {
  id: number;
  sort_order: number;
  num: string;
  slug: string;
  title: string;
  category_label: string;
  year: string;
  highlight: string;
  live_url: string | null;
  display_url: string;
  role: string;
  stack: string[];
  summary: string;
  challenge: string;
  solution: string;
  impact: string;
  image: string | null;
  image_alt: string | null;
  logo_padding: string | null;
  preview_image: string | null;
  preview_alt: string | null;
  published: boolean;
}

interface TestimonialRow {
  id: number;
  sort_order: number;
  project: string;
  author: string;
  role: string;
  quote: string;
  initials: string;
  avatar: string;
  avatar_bg: string;
  avatar_accent: string;
  published: boolean;
}

interface MediaAssetRow {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  kind: "image" | "cv";
  url: string;
  created_at: Date;
}

function mapProfileRow(row: SiteProfileRow): SiteProfile {
  return {
    name: row.name,
    shortName: row.short_name,
    role: row.role,
    location: row.location,
    shortLocation: row.short_location,
    email: row.email,
    phone: row.phone,
    domain: row.domain,
    portraitUrl: row.portrait_url,
    cvUrl: row.cv_url,
    cvFilename: row.cv_filename,
    socials: {
      github: row.github_url,
      linkedin: row.linkedin_url,
    },
    availabilityText: row.availability_text,
    isAvailable: row.is_available,
    heroRoles: Array.isArray(row.hero_roles) ? row.hero_roles : [],
    heroBio: row.hero_bio,
    heroTrustHighlight: row.hero_trust_highlight,
    heroTrustSuffix: row.hero_trust_suffix,
    aboutQuotePrefix: row.about_quote_prefix,
    aboutQuoteEmphasis: row.about_quote_emphasis,
    aboutQuoteSuffix: row.about_quote_suffix,
    aboutParagraphs: Array.isArray(row.about_paragraphs)
      ? row.about_paragraphs
      : [],
    stats: Array.isArray(row.stats) ? row.stats : [],
    skills: Array.isArray(row.skills) ? row.skills : [],
  };
}

function mapProjectRow(row: ProjectRow): ProjectItem {
  return {
    id: row.id,
    sortOrder: row.sort_order,
    num: row.num,
    slug: row.slug,
    title: row.title,
    categoryLabel: row.category_label,
    year: row.year,
    highlight: row.highlight,
    liveUrl: row.live_url ?? undefined,
    displayUrl: row.display_url,
    role: row.role,
    stack: Array.isArray(row.stack) ? row.stack : [],
    summary: row.summary,
    challenge: row.challenge,
    solution: row.solution,
    impact: row.impact,
    image: row.image ?? undefined,
    imageAlt: row.image_alt ?? undefined,
    logoPadding: row.logo_padding ?? undefined,
    previewImage: row.preview_image ?? undefined,
    previewAlt: row.preview_alt ?? undefined,
    published: row.published,
  };
}

function mapTestimonialRow(row: TestimonialRow): TestimonialItem {
  return {
    id: `t-${row.id}`,
    dbId: row.id,
    sortOrder: row.sort_order,
    project: row.project,
    author: row.author,
    role: row.role,
    quote: row.quote,
    initials: row.initials,
    avatar: row.avatar,
    avatarBg: row.avatar_bg,
    avatarAccent: row.avatar_accent,
    published: row.published,
  };
}

function mapMediaRow(row: MediaAssetRow): MediaAsset {
  return {
    id: row.id,
    filename: row.filename,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    kind: row.kind,
    url: row.url,
    createdAt: row.created_at.toISOString(),
  };
}

export function getFallbackPortfolioContent(): PortfolioContent {
  return {
    profile: DEFAULT_PROFILE,
    projects: DEFAULT_PROJECTS.filter((p) => p.published),
    testimonials: DEFAULT_TESTIMONIALS.filter((t) => t.published),
    source: "fallback",
  };
}

export async function getPortfolioContent(options?: {
  includeDrafts?: boolean;
  strict?: boolean;
}): Promise<PortfolioContent> {
  const includeDrafts = options?.includeDrafts ?? false;
  const strict = options?.strict ?? false;

  if (!isDatabaseConfigured()) {
    if (strict) {
      throw new Error("DATABASE_URL is not configured.");
    }
    return getFallbackPortfolioContent();
  }

  try {
    const [profileRes, projectsRes, testimonialsRes] = await Promise.all([
      query<SiteProfileRow>("SELECT * FROM site_profile WHERE id = 1 LIMIT 1"),
      query<ProjectRow>(
        includeDrafts
          ? "SELECT * FROM projects ORDER BY sort_order ASC, id ASC"
          : "SELECT * FROM projects WHERE published = TRUE ORDER BY sort_order ASC, id ASC",
      ),
      query<TestimonialRow>(
        includeDrafts
          ? "SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC"
          : "SELECT * FROM testimonials WHERE published = TRUE ORDER BY sort_order ASC, id ASC",
      ),
    ]);

    const profile = profileRes.rows[0]
      ? mapProfileRow(profileRes.rows[0])
      : DEFAULT_PROFILE;

    return {
      profile,
      projects: projectsRes.rows.map(mapProjectRow),
      testimonials: testimonialsRes.rows.map(mapTestimonialRow),
      source: "database",
    };
  } catch (error) {
    if (strict) {
      throw error;
    }
    console.warn(
      "CMS falling back to static portfolio content because PostgreSQL was unavailable:",
      error instanceof Error ? error.message : error,
    );
    return getFallbackPortfolioContent();
  }
}

export async function updateSiteProfile(
  profile: SiteProfile,
): Promise<SiteProfile> {
  const res = await query<SiteProfileRow>(
    `INSERT INTO site_profile (
      id, name, short_name, role, location, short_location,
      email, phone, domain, portrait_url, cv_url, cv_filename,
      github_url, linkedin_url, availability_text, is_available,
      hero_roles, hero_bio, hero_trust_highlight, hero_trust_suffix,
      about_quote_prefix, about_quote_emphasis, about_quote_suffix,
      about_paragraphs, stats, skills, updated_at
    ) VALUES (
      1, $1, $2, $3, $4, $5,
      $6, $7, $8, $9, $10, $11,
      $12, $13, $14, $15,
      $16::jsonb, $17, $18, $19,
      $20, $21, $22,
      $23::jsonb, $24::jsonb, $25::jsonb, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      role = EXCLUDED.role,
      location = EXCLUDED.location,
      short_location = EXCLUDED.short_location,
      email = EXCLUDED.email,
      phone = EXCLUDED.phone,
      domain = EXCLUDED.domain,
      portrait_url = EXCLUDED.portrait_url,
      cv_url = EXCLUDED.cv_url,
      cv_filename = EXCLUDED.cv_filename,
      github_url = EXCLUDED.github_url,
      linkedin_url = EXCLUDED.linkedin_url,
      availability_text = EXCLUDED.availability_text,
      is_available = EXCLUDED.is_available,
      hero_roles = EXCLUDED.hero_roles,
      hero_bio = EXCLUDED.hero_bio,
      hero_trust_highlight = EXCLUDED.hero_trust_highlight,
      hero_trust_suffix = EXCLUDED.hero_trust_suffix,
      about_quote_prefix = EXCLUDED.about_quote_prefix,
      about_quote_emphasis = EXCLUDED.about_quote_emphasis,
      about_quote_suffix = EXCLUDED.about_quote_suffix,
      about_paragraphs = EXCLUDED.about_paragraphs,
      stats = EXCLUDED.stats,
      skills = EXCLUDED.skills,
      updated_at = NOW()
    RETURNING *`,
    [
      profile.name,
      profile.shortName,
      profile.role,
      profile.location,
      profile.shortLocation,
      profile.email,
      profile.phone,
      profile.domain,
      profile.portraitUrl,
      profile.cvUrl,
      profile.cvFilename,
      profile.socials.github,
      profile.socials.linkedin,
      profile.availabilityText,
      profile.isAvailable,
      JSON.stringify(profile.heroRoles),
      profile.heroBio,
      profile.heroTrustHighlight,
      profile.heroTrustSuffix,
      profile.aboutQuotePrefix,
      profile.aboutQuoteEmphasis,
      profile.aboutQuoteSuffix,
      JSON.stringify(profile.aboutParagraphs),
      JSON.stringify(profile.stats),
      JSON.stringify(profile.skills),
    ],
  );

  return mapProfileRow(res.rows[0]);
}

export async function listProjects(): Promise<ProjectItem[]> {
  const res = await query<ProjectRow>(
    "SELECT * FROM projects ORDER BY sort_order ASC, id ASC",
  );
  return res.rows.map(mapProjectRow);
}

export async function createProject(
  input: Omit<ProjectItem, "id">,
): Promise<ProjectItem> {
  const maxRes = await query<{ max: number | null }>(
    "SELECT MAX(sort_order) AS max FROM projects",
  );
  const nextOrder =
    input.sortOrder > 0 ? input.sortOrder : (maxRes.rows[0]?.max ?? 0) + 1;
  const num =
    input.num.trim() || String(nextOrder).padStart(2, "0");

  const res = await query<ProjectRow>(
    `INSERT INTO projects (
      sort_order, num, slug, title, category_label, year, highlight,
      live_url, display_url, role, stack, summary, challenge, solution,
      impact, image, image_alt, logo_padding, preview_image, preview_alt, published
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11::jsonb, $12, $13, $14,
      $15, $16, $17, $18, $19, $20, $21
    )
    RETURNING *`,
    [
      nextOrder,
      num,
      input.slug,
      input.title,
      input.categoryLabel,
      input.year,
      input.highlight,
      input.liveUrl?.trim() || null,
      input.displayUrl,
      input.role,
      JSON.stringify(input.stack),
      input.summary,
      input.challenge,
      input.solution,
      input.impact,
      input.image?.trim() || null,
      input.imageAlt?.trim() || null,
      input.logoPadding?.trim() || null,
      input.previewImage?.trim() || null,
      input.previewAlt?.trim() || null,
      input.published,
    ],
  );

  return mapProjectRow(res.rows[0]);
}

export async function updateProject(
  id: number,
  input: Omit<ProjectItem, "id">,
): Promise<ProjectItem | null> {
  const res = await query<ProjectRow>(
    `UPDATE projects SET
      sort_order = $1,
      num = $2,
      slug = $3,
      title = $4,
      category_label = $5,
      year = $6,
      highlight = $7,
      live_url = $8,
      display_url = $9,
      role = $10,
      stack = $11::jsonb,
      summary = $12,
      challenge = $13,
      solution = $14,
      impact = $15,
      image = $16,
      image_alt = $17,
      logo_padding = $18,
      preview_image = $19,
      preview_alt = $20,
      published = $21,
      updated_at = NOW()
    WHERE id = $22
    RETURNING *`,
    [
      input.sortOrder,
      input.num,
      input.slug,
      input.title,
      input.categoryLabel,
      input.year,
      input.highlight,
      input.liveUrl?.trim() || null,
      input.displayUrl,
      input.role,
      JSON.stringify(input.stack),
      input.summary,
      input.challenge,
      input.solution,
      input.impact,
      input.image?.trim() || null,
      input.imageAlt?.trim() || null,
      input.logoPadding?.trim() || null,
      input.previewImage?.trim() || null,
      input.previewAlt?.trim() || null,
      input.published,
      id,
    ],
  );

  return res.rows[0] ? mapProjectRow(res.rows[0]) : null;
}

export async function deleteProject(id: number): Promise<boolean> {
  const res = await query("DELETE FROM projects WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function reorderProjects(orderedIds: number[]): Promise<void> {
  for (let i = 0; i < orderedIds.length; i += 1) {
    const num = String(i + 1).padStart(2, "0");
    await query(
      "UPDATE projects SET sort_order = $1, num = $2, updated_at = NOW() WHERE id = $3",
      [i + 1, num, orderedIds[i]],
    );
  }
}

export async function listTestimonials(): Promise<TestimonialItem[]> {
  const res = await query<TestimonialRow>(
    "SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC",
  );
  return res.rows.map(mapTestimonialRow);
}

export async function createTestimonial(
  input: Omit<TestimonialItem, "id" | "dbId">,
): Promise<TestimonialItem> {
  const maxRes = await query<{ max: number | null }>(
    "SELECT MAX(sort_order) AS max FROM testimonials",
  );
  const nextOrder =
    input.sortOrder > 0 ? input.sortOrder : (maxRes.rows[0]?.max ?? 0) + 1;

  const res = await query<TestimonialRow>(
    `INSERT INTO testimonials (
      sort_order, project, author, role, quote,
      initials, avatar, avatar_bg, avatar_accent, published
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *`,
    [
      nextOrder,
      input.project,
      input.author,
      input.role,
      input.quote,
      input.initials,
      input.avatar,
      input.avatarBg || "#171717",
      input.avatarAccent || "#ed403b",
      input.published,
    ],
  );

  return mapTestimonialRow(res.rows[0]);
}

export async function updateTestimonial(
  id: number,
  input: Omit<TestimonialItem, "id" | "dbId">,
): Promise<TestimonialItem | null> {
  const res = await query<TestimonialRow>(
    `UPDATE testimonials SET
      sort_order = $1,
      project = $2,
      author = $3,
      role = $4,
      quote = $5,
      initials = $6,
      avatar = $7,
      avatar_bg = $8,
      avatar_accent = $9,
      published = $10,
      updated_at = NOW()
    WHERE id = $11
    RETURNING *`,
    [
      input.sortOrder,
      input.project,
      input.author,
      input.role,
      input.quote,
      input.initials,
      input.avatar,
      input.avatarBg || "#171717",
      input.avatarAccent || "#ed403b",
      input.published,
      id,
    ],
  );

  return res.rows[0] ? mapTestimonialRow(res.rows[0]) : null;
}

export async function deleteTestimonial(id: number): Promise<boolean> {
  const res = await query("DELETE FROM testimonials WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function reorderTestimonials(orderedIds: number[]): Promise<void> {
  for (let i = 0; i < orderedIds.length; i += 1) {
    await query(
      "UPDATE testimonials SET sort_order = $1, updated_at = NOW() WHERE id = $2",
      [i + 1, orderedIds[i]],
    );
  }
}

export async function listMediaAssets(): Promise<MediaAsset[]> {
  const res = await query<MediaAssetRow>(
    "SELECT * FROM media_assets ORDER BY created_at DESC, id DESC",
  );
  return res.rows.map(mapMediaRow);
}

export async function recordMediaAsset(input: {
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  kind: "image" | "cv";
  url: string;
}): Promise<MediaAsset> {
  const res = await query<MediaAssetRow>(
    `INSERT INTO media_assets (filename, original_name, mime_type, size_bytes, kind, url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.filename,
      input.originalName,
      input.mimeType,
      input.sizeBytes,
      input.kind,
      input.url,
    ],
  );

  return mapMediaRow(res.rows[0]);
}

export async function deleteMediaAssetById(
  id: number,
): Promise<MediaAsset | null> {
  const res = await query<MediaAssetRow>(
    "DELETE FROM media_assets WHERE id = $1 RETURNING *",
    [id],
  );
  return res.rows[0] ? mapMediaRow(res.rows[0]) : null;
}
