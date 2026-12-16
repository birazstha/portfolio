import type { ProjectItem, SiteProfile, TestimonialItem } from "@/types/cms";

export type { ProjectItem, SiteProfile, TestimonialItem };

export type ProjectSlug = string;

export const DEFAULT_PROFILE: SiteProfile = {
  name: "Biraj Shrestha",
  shortName: "Biraj",
  role: "Full-Stack & Backend Engineer",
  location: "Birmingham, United Kingdom",
  shortLocation: "Birmingham, UK",
  email: "birajshrestha51@gmail.com",
  phone: "(+44) 7771 772026",
  domain: "birajshrestha.co.uk",
  portraitUrl: "/images/biraj-portrait.png",
  cvUrl: "/cv/Biraj_Shrestha_CV.pdf",
  cvFilename: "Biraj_Shrestha_CV.pdf",
  socials: {
    github: "https://github.com/birazstha",
    linkedin: "https://linkedin.com/in/birazstha",
  },
  availabilityText: "Available for new opportunities",
  isAvailable: true,
  heroRoles: [
    "Software Engineer",
    "Full-Stack Developer",
    "Backend Architect",
    "Product Builder",
  ],
  heroBio:
    "passionate about engineering scalable web platforms that connect users with real value.",
  heroTrustHighlight: "13+ shipped products",
  heroTrustSuffix: "for UK & international clients.",
  aboutQuotePrefix: "“Good engineering feels",
  aboutQuoteEmphasis: "effortless",
  aboutQuoteSuffix: "on the surface and unbreakable underneath.”",
  aboutParagraphs: [
    "Based in Birmingham, UK, I specialize in owning web products end-to-end — translating client requirements into clean relational schemas, resilient REST APIs, custom CMS workflows, and fast frontends.",
    "My commercial work spans custom beauty eCommerce platforms, Japanese consumer products at Ekbana Solutions, and high-traffic national government systems at Endeavour Nepal. Alongside my MSc Computing degree at University College Birmingham, I founded Kothakhali — an ongoing property rental platform bridging room owners and seekers, powered by PostgreSQL & PostGIS.",
  ],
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
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    sortOrder: 1,
    num: "01",
    slug: "kothakhali",
    title: "Kothakhali Rental Solutions",
    categoryLabel: "Founder & Product",
    year: "2025 — Present",
    highlight: "In Development · PostGIS",
    liveUrl: "https://kothakhali.com",
    displayUrl: "kothakhali.com",
    role: "Founder & Full-Stack Engineer",
    stack: ["React.js", "Node.js", "PostgreSQL", "PostGIS"],
    summary:
      "An ongoing location-based room rental platform bridging room owners and seekers while tackling digital trust in Nepal’s urban rental market, backed by MSc Computing dissertation research.",
    challenge:
      "Urban room seekers rely on fragmented social groups with unverified listings and zero spatial clarity, while room owners struggle to connect with genuine tenants.",
    solution:
      "Designing and building a PostGIS-powered geospatial search architecture and structured verification signals to bridge room owners directly with seekers, informed by pre-launch validation surveys.",
    impact:
      "Currently in active development — registered Kothakhali Rental Solutions Pvt. Ltd. and validated product-market fit alongside postgraduate research at University College Birmingham.",
    image: "/images/projects/kothakhali.png",
    imageAlt: "Kothakhali Rental Solutions logo",
    logoPadding: "px-2.5 py-2",
    previewImage: "/images/projects/preview-kothakhali.png",
    previewAlt: "Kothakhali Rental Solutions live website preview",
    published: true,
  },
  {
    sortOrder: 2,
    num: "02",
    slug: "glamlab",
    title: "Glamlab Nepal (Fabulash)",
    categoryLabel: "eCommerce & Custom CMS",
    year: "Freelance",
    highlight: "Backend · eCommerce · CMS",
    liveUrl: "https://glamlab.com.np",
    displayUrl: "glamlab.com.np",
    role: "Lead Full-Stack & Backend Developer",
    stack: ["Laravel", "Vue / JS", "MySQL", "Custom CMS"],
    summary:
      "Complete beauty eCommerce platform for lash & nail extensions with a bespoke admin CMS enabling non-technical staff to manage catalogues, stock, and orders.",
    challenge:
      "Needed to replace manual DM orders with a polished online shopping experience without relying on developers for daily inventory updates.",
    solution:
      "Collaborated with a UI designer and an HTML/CSS developer, then owned all remaining engineering — transforming static markup into a full Laravel & MySQL eCommerce platform with interactive shopping flows, custom CMS admin dashboard, testing, deployment, and client handover.",
    impact:
      "Successfully launched Glamlab Nepal online, streamlining order processing and directly helping grow brand reach and online sales.",
    image: "/images/projects/fabulash.png",
    imageAlt: "Fabulash by Nikita — Glamlab Nepal logo",
    logoPadding: "px-2.5 py-1.5",
    previewImage: "/images/projects/preview-glamlab.png",
    previewAlt: "Glamlab Nepal (Fabulash) live eCommerce storefront preview",
    published: true,
  },
  {
    sortOrder: 3,
    num: "03",
    slug: "blossoms",
    title: "Blossoms Beauty & Nails",
    categoryLabel: "UK Salon Booking & CMS",
    year: "UK Client",
    highlight: "Booking · CMS · Payments",
    liveUrl: "https://dev.blossomsbeauty.co.uk/",
    displayUrl: "dev.blossomsbeauty.co.uk",
    role: "Full-Stack Developer",
    stack: ["Online Booking", "Custom CMS", "Payments", "Responsive UI", "SEO"],
    summary:
      "Complete booking and business platform for a UK beauty & holistic wellness salon in Stoke-on-Trent — enabling customers to book appointments and pay online while the client manages bookings through a custom CMS.",
    challenge:
      "Needed an inviting, mobile-first salon platform that reflects the brand’s refined aesthetic while replacing manual appointment scheduling and streamlining customer payments.",
    solution:
      "Built and launched a full-stack salon platform featuring online appointment booking, integrated payment collection, and a dedicated CMS dashboard for managing appointments, treatments, and packages alongside clean local SEO.",
    impact:
      "Delivered a complete UK production platform automating appointment bookings, online payments, and day-to-day salon management across Newcastle-under-Lyme and Stoke-on-Trent.",
    image: "/images/projects/blossoms-hd.jpg",
    imageAlt: "Blossoms Beauty & Nails logo",
    logoPadding: "px-2 py-0.5",
    previewImage: "/images/projects/preview-blossoms-dev.png",
    previewAlt: "Blossoms Beauty & Nails UK live booking website preview",
    published: true,
  },
  {
    sortOrder: 4,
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
    logoPadding: "px-2 py-1",
    published: true,
  },
  {
    sortOrder: 5,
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
    logoPadding: "px-2 py-0.5",
    published: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    sortOrder: 1,
    project: "Glamlab Nepal (Fabulash)",
    author: "Siddhanta Gurung",
    role: "Co-Founder, Fabulash",
    quote:
      "He was instrumental in taking Glamlab Nepal online. He developed our eCommerce site and crafted a professional company profile that helped us grow our brand and boost sales. His support and dedication truly made a difference.",
    initials: "SG",
    avatar: "/images/testimonials/siddhanta-gurung.jpg",
    avatarBg: "#0e0e0e",
    avatarAccent: "#ed403b",
    published: true,
  },
  {
    id: "t2",
    sortOrder: 2,
    project: "Raj Photo Pasal",
    author: "Raj Shrestha",
    role: "Proprietor, Raj Photo Pasal",
    quote:
      "He delivered exactly what we needed for our photo studio. The billing and accounting software he built makes it easy to track income, expenses, and manage finances. He is reliable, skilled, and truly understands what a business needs.",
    initials: "RS",
    avatar: "/images/testimonials/raj-shrestha.jpg",
    avatarBg: "#ed403b",
    avatarAccent: "#0e0e0e",
    published: true,
  },
  {
    id: "t3",
    sortOrder: 3,
    project: "Surya Kiran Driving School",
    author: "Bhojraj Shrestha",
    role: "Proprietor, SKDS",
    quote:
      "He is a very passionate developer. His management application has genuinely streamlined our admissions, student attendance, and financial reporting in the office.",
    initials: "BS",
    avatar: "/images/testimonials/bhojraj-shrestha.jpg",
    avatarBg: "#262626",
    avatarAccent: "#ed403b",
    published: true,
  },
  {
    id: "t4",
    sortOrder: 4,
    project: "Blossoms Beauty & Nails",
    author: "Sabina Shrestha",
    role: "Founder, Blossoms Beauty & Nails",
    quote:
      "Biraj created a refined, welcoming website that truly reflects our salon’s aesthetic. Our clients can now browse treatments and packages effortlessly on mobile, elevating our online presence across Stoke-on-Trent.",
    initials: "SS",
    avatar: "/images/testimonials/sabina-shrestha.jpg",
    avatarBg: "#171717",
    avatarAccent: "#ed403b",
    published: true,
  },
];

// Legacy aliases kept for backwards compatibility
export const PROFILE = DEFAULT_PROFILE;
export const PROJECTS = DEFAULT_PROJECTS;
export const TESTIMONIALS = DEFAULT_TESTIMONIALS;
