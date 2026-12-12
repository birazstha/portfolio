export type ProjectSlug =
  | "kothakhali"
  | "glamlab"
  | "blossoms"
  | "erps"
  | "rajphoto";

export interface ProjectItem {
  num: string;
  slug: ProjectSlug;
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
  imagePadding?: string;
}

export interface TestimonialItem {
  id: string;
  project: string;
  author: string;
  role: string;
  quote: string;
  initials: string;
  avatar: string;
  avatarBg: string;
  avatarAccent: string;
}

export const PROFILE = {
  name: "Biraj Shrestha",
  shortName: "Biraj",
  role: "Full-Stack & Backend Engineer",
  location: "Birmingham, United Kingdom",
  shortLocation: "Birmingham, UK",
  email: "birajshrestha51@gmail.com",
  phone: "(+44) 7771 772026",
  domain: "birajshrestha.co.uk",
  cvUrl: "/cv/Biraj_Shrestha_CV.pdf",
  cvFilename: "Biraj_Shrestha_CV.pdf",
  socials: {
    github: "https://github.com/birazstha",
    linkedin: "https://linkedin.com/in/birazstha",
  },
  stats: [
    { prefix: "", value: "3", suffix: "+", label: "Years Commercial" },
    { prefix: "", value: "13", suffix: "+", label: "Shipped Products" },
    { prefix: "+", value: "20%", suffix: "", label: "Retention Uplift" },
    { prefix: "", value: "MSc", suffix: "", label: "Computing · UCB ’26" },
  ],
  skills: [
    {
      group: "Backend",
      items: [
        "PHP & Laravel",
        "NestJS & Node.js",
        "RESTful API Design",
        "PostgreSQL & PostGIS",
        "MySQL Optimization",
      ],
    },
    {
      group: "Frontend",
      items: [
        "Next.js & React",
        "Vue.js",
        "TypeScript / ES6+",
        "Tailwind CSS",
        "Custom Admin CMS",
      ],
    },
    {
      group: "Delivery",
      items: [
        "Docker & Linux",
        "DigitalOcean",
        "GitHub Actions CI/CD",
        "Third-Party APIs",
        "Code Review & Mentoring",
      ],
    },
  ],
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    num: "01",
    slug: "kothakhali",
    title: "Kothakhali Rental Solutions",
    categoryLabel: "Founder & Product",
    year: "2025 — 2026",
    highlight: "Bilingual EN/NP · PostGIS",
    liveUrl: "https://kothakhali.com",
    displayUrl: "kothakhali.com",
    role: "Founder & Full-Stack Engineer",
    stack: ["React.js", "Node.js", "PostgreSQL", "PostGIS"],
    summary:
      "A bilingual location-based property rental marketplace tackling digital trust in Nepal’s urban room rental market, backed by MSc Computing dissertation research.",
    challenge:
      "Urban renters rely on fragmented social groups with unverified listings and zero spatial clarity, while landlords struggle to qualify genuine tenants.",
    solution:
      "Designed a PostGIS-powered geospatial search architecture, structured listing verification signals, and ran tenant/landlord pre-launch validation surveys.",
    impact:
      "Registered Kothakhali Rental Solutions Pvt. Ltd. and validated product-market fit alongside postgraduate research at University College Birmingham.",
    image: "/images/projects/kothakhali.png",
    imageAlt: "Kothakhali Rental Solutions logo",
  },
  {
    num: "02",
    slug: "glamlab",
    title: "Glamlab Nepal (Fabulash)",
    categoryLabel: "eCommerce & Custom CMS",
    year: "Freelance",
    highlight: "Full Lifecycle Delivery",
    liveUrl: "https://glamlab.com.np",
    displayUrl: "glamlab.com.np",
    role: "Solo Full-Stack Developer",
    stack: ["Laravel", "Vue / JS", "MySQL", "Custom CMS"],
    summary:
      "Complete beauty eCommerce platform for lash & nail extensions with a bespoke admin CMS enabling non-technical staff to manage catalogues, stock, and orders.",
    challenge:
      "Needed to replace manual DM orders with a polished online shopping experience without relying on developers for daily inventory updates.",
    solution:
      "Owned every phase from requirements and UI collaboration to full shopping journey, custom CMS admin dashboard, testing, deployment, and client handover.",
    impact:
      "Successfully launched Glamlab Nepal online, streamlining order processing and directly helping grow brand reach and online sales.",
    image: "/images/projects/fabulash.png",
    imageAlt: "Fabulash by Nikita — Glamlab Nepal logo",
  },
  {
    num: "03",
    slug: "blossoms",
    title: "Blossoms Beauty & Nails",
    categoryLabel: "UK Salon & Wellness Website",
    year: "UK Client",
    highlight: "UK Production Launch",
    liveUrl: "https://blossomsbeauty.co.uk/",
    displayUrl: "blossomsbeauty.co.uk",
    role: "Full-Stack Developer",
    stack: ["Web Development", "Responsive UI", "SEO", "CMS"],
    summary:
      "Refined digital storefront for a UK beauty & holistic wellness salon in Stoke-on-Trent, showcasing facial therapies, manicures, lashes, and curated treatment packages.",
    challenge:
      "Needed an inviting, mobile-first online presence that reflects the salon’s refined aesthetic while making treatment menus, packages, and enquiries effortless for local UK clients.",
    solution:
      "Designed and launched a responsive, fast-loading website structured around clear treatment categories (holistic & facial therapies, nails, eyes & lashes, and packages) with clean local SEO.",
    impact:
      "Established a polished UK digital storefront elevating brand credibility and simplifying client discovery across Newcastle-under-Lyme and Stoke-on-Trent.",
    image: "/images/projects/blossoms-hd.jpg",
    imageAlt: "Blossoms Beauty & Nails logo",
    imagePadding: "p-3 sm:p-4",
  },
  {
    num: "04",
    slug: "erps",
    title: "Surya Kiran Driving School",
    categoryLabel: "Business Management System",
    year: "Freelance",
    highlight: "Admissions · Finance · Ops",
    liveUrl: "https://skds.com.np",
    displayUrl: "skds.com.np",
    role: "Full-Stack Developer (Freelance)",
    stack: ["Laravel", "MySQL", "Admin Dashboard", "Financial Reporting"],
    summary:
      "All-in-one management web application automating student admissions, attendance tracking, income & expenses, and operational financial reporting.",
    challenge:
      "Manual ledgers and scattered spreadsheets made it difficult to track student schedules, fee instalments, and daily income/expense balances accurately.",
    solution:
      "Designed and shipped a tailored Laravel management platform with role-based workflows, attendance logs, alert features, and real-time financial reporting.",
    impact:
      "Eliminated manual office bottlenecks and gave management instant operational and financial clarity across daily operations.",
    image: "/images/projects/skds.jpg",
    imageAlt: "Surya Kiran Driving School logo",
  },
  {
    num: "05",
    slug: "rajphoto",
    title: "Raj Photo Pasal",
    categoryLabel: "Studio Accounting & Billing ERP",
    year: "Freelance",
    highlight: "Billing · Accounting · CRM",
    liveUrl: "https://rajphotostudio.com.np/system/login",
    displayUrl: "rajphotostudio.com.np",
    role: "Full-Stack Developer (Freelance)",
    stack: ["Laravel", "MySQL", "Accounting & Billing", "Reporting"],
    summary:
      "Bespoke photo studio accounting and operations software streamlining customer records, invoicing & billing, income/expense ledgers, and hardware-integrated studio workflows.",
    challenge:
      "High daily studio footfall with custom print orders, partial advance payments, and recurring expenses made manual bookkeeping error-prone and slow to reconcile.",
    solution:
      "Engineered a tailored billing and accounting web platform covering customer management, invoice generation, payment tracking, income/expense ledgers, and financial analytics.",
    impact:
      "Replaced manual paper books with real-time financial visibility—helping the studio track profitability, customer balances, and daily billing effortlessly.",
    image: "/images/projects/rajphoto.jpg",
    imageAlt: "Raj Photo Pasal logo",
    imagePadding: "p-3 sm:p-4",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    project: "Glamlab Nepal (Fabulash)",
    author: "Siddhanta Gurung",
    role: "Co-Founder, Fabulash",
    quote:
      "He was instrumental in taking Glamlab Nepal online. He developed our eCommerce site and crafted a professional company profile that helped us grow our brand and boost sales. His support and dedication truly made a difference.",
    initials: "SG",
    avatar: "/images/testimonials/siddhanta-gurung.jpg",
    avatarBg: "#0e0e0e",
    avatarAccent: "#ed403b",
  },
  {
    id: "t2",
    project: "Raj Photo Pasal",
    author: "Raj Shrestha",
    role: "Proprietor, Raj Photo Pasal",
    quote:
      "He delivered exactly what we needed for our photo studio. The billing and accounting software he built makes it easy to track income, expenses, and manage finances. He is reliable, skilled, and truly understands what a business needs.",
    initials: "RS",
    avatar: "/images/testimonials/raj-shrestha.jpg",
    avatarBg: "#ed403b",
    avatarAccent: "#0e0e0e",
  },
  {
    id: "t3",
    project: "Surya Kiran Driving School",
    author: "Bhojraj Shrestha",
    role: "Proprietor, SKDS",
    quote:
      "He is a very passionate developer. His management application has genuinely streamlined our admissions, student attendance, and financial reporting in the office.",
    initials: "BS",
    avatar: "/images/testimonials/bhojraj-shrestha.jpg",
    avatarBg: "#262626",
    avatarAccent: "#ed403b",
  },
  {
    id: "t4",
    project: "Blossoms Beauty & Nails",
    author: "Sabina Shrestha",
    role: "Founder, Blossoms Beauty & Nails",
    quote:
      "Biraj created a refined, welcoming website that truly reflects our salon’s aesthetic. Our clients can now browse treatments and packages effortlessly on mobile, elevating our online presence across Stoke-on-Trent.",
    initials: "SS",
    avatar: "/images/testimonials/sabina-shrestha.jpg",
    avatarBg: "#171717",
    avatarAccent: "#ed403b",
  },
];
