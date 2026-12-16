export interface ProfileStat {
  prefix: string;
  value: string;
  suffix: string;
  label: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface SiteProfile {
  name: string;
  shortName: string;
  role: string;
  location: string;
  shortLocation: string;
  email: string;
  phone: string;
  domain: string;
  portraitUrl: string;
  cvUrl: string;
  cvFilename: string;
  socials: {
    github: string;
    linkedin: string;
  };
  availabilityText: string;
  isAvailable: boolean;
  heroRoles: string[];
  heroBio: string;
  heroTrustHighlight: string;
  heroTrustSuffix: string;
  aboutQuotePrefix: string;
  aboutQuoteEmphasis: string;
  aboutQuoteSuffix: string;
  aboutParagraphs: string[];
  stats: ProfileStat[];
  skills: SkillGroup[];
}

export interface ProjectItem {
  id?: number;
  sortOrder: number;
  num: string;
  slug: string;
  title: string;
  categoryLabel: string;
  year: string;
  highlight: string;
  liveUrl?: string;
  displayUrl: string;
  role: string;
  stack: string[];
  summary: string;
  challenge: string;
  solution: string;
  impact: string;
  image?: string;
  imageAlt?: string;
  logoPadding?: string;
  previewImage?: string;
  previewAlt?: string;
  published: boolean;
}

export interface TestimonialItem {
  id: string;
  dbId?: number;
  sortOrder: number;
  project: string;
  author: string;
  role: string;
  quote: string;
  initials: string;
  avatar: string;
  avatarBg: string;
  avatarAccent: string;
  published: boolean;
}

export interface MediaAsset {
  id: number;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  kind: "image" | "cv";
  url: string;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  createdAt: string;
}

export interface PortfolioContent {
  profile: SiteProfile;
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  source: "database" | "fallback";
}
