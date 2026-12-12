import type { ProjectSlug } from "@/data/portfolio";

export function ProjectMockup({ slug }: { slug: ProjectSlug }) {
  switch (slug) {
    case "kothakhali":
      return (
        <svg viewBox="0 0 480 300" className="w-full h-full" aria-hidden="true">
          <rect width="480" height="300" fill="#f5f3ef" />
          <rect
            x="28"
            y="28"
            width="424"
            height="244"
            rx="14"
            fill="#ffffff"
            stroke="#e5e2dc"
          />
          <rect x="28" y="28" width="424" height="34" rx="14" fill="#faf9f7" />
          <circle cx="48" cy="45" r="4" fill="#ed403b" />
          <circle cx="62" cy="45" r="4" fill="#d6d3ce" />
          <circle cx="76" cy="45" r="4" fill="#d6d3ce" />
          <text
            x="240"
            y="49"
            textAnchor="middle"
            fill="#6b6b6b"
            fontSize="12"
            fontFamily="monospace"
          >
            kothakhali.com — Kathmandu
          </text>
          <rect
            x="44"
            y="76"
            width="234"
            height="180"
            rx="10"
            fill="#f3f1ed"
            stroke="#e8e5df"
          />
          <path
            d="M44 126 H278 M44 176 H278 M44 220 H278 M112 76 V256 M192 76 V256"
            stroke="#e4e0d9"
            strokeWidth="1"
          />
          <circle cx="122" cy="144" r="24" fill="#ed403b" fillOpacity="0.14" />
          <circle cx="122" cy="144" r="7" fill="#ed403b" />
          <circle cx="204" cy="188" r="18" fill="#0e0e0e" fillOpacity="0.1" />
          <circle cx="204" cy="188" r="6" fill="#0e0e0e" />
          <rect x="58" y="90" width="98" height="24" rx="12" fill="#0e0e0e" />
          <text
            x="107"
            y="106"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="12"
            fontFamily="sans-serif"
          >
            PostGIS Radius
          </text>
          <rect
            x="292"
            y="76"
            width="144"
            height="82"
            rx="10"
            fill="#faf9f7"
            stroke="#e8e5df"
          />
          <rect x="304" y="88" width="66" height="10" rx="4" fill="#0e0e0e" />
          <rect x="304" y="106" width="114" height="7" rx="3" fill="#b8b4ad" />
          <rect x="304" y="120" width="84" height="7" rx="3" fill="#d6d3ce" />
          <rect x="304" y="136" width="54" height="12" rx="6" fill="#ed403b" />
          <rect
            x="292"
            y="172"
            width="144"
            height="84"
            rx="10"
            fill="#faf9f7"
            stroke="#e8e5df"
          />
          <rect x="304" y="184" width="76" height="10" rx="4" fill="#0e0e0e" />
          <rect x="304" y="202" width="110" height="7" rx="3" fill="#b8b4ad" />
          <rect x="304" y="216" width="90" height="7" rx="3" fill="#d6d3ce" />
          <rect x="304" y="232" width="62" height="12" rx="6" fill="#0e0e0e" />
        </svg>
      );

    case "glamlab":
      return (
        <svg viewBox="0 0 480 300" className="w-full h-full" aria-hidden="true">
          <rect width="480" height="300" fill="#f7f4f2" />
          <rect
            x="28"
            y="28"
            width="424"
            height="244"
            rx="14"
            fill="#ffffff"
            stroke="#e5e2dc"
          />
          <rect x="44" y="44" width="392" height="88" rx="10" fill="#0e0e0e" />
          <text
            x="64"
            y="78"
            fill="#ffffff"
            fontSize="18"
            fontFamily="Georgia, serif"
          >
            Fabulash by Nikita
          </text>
          <text
            x="64"
            y="100"
            fill="#b8b4ad"
            fontSize="12"
            fontFamily="sans-serif"
          >
            Lash &amp; Nail Commerce + Custom CMS
          </text>
          <rect x="334" y="70" width="84" height="30" rx="15" fill="#ed403b" />
          <text
            x="376"
            y="89"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="12"
            fontFamily="sans-serif"
          >
            Shop Now
          </text>
          <rect
            x="44"
            y="148"
            width="122"
            height="108"
            rx="10"
            fill="#f8f7f5"
            stroke="#eae7e1"
          />
          <rect x="56" y="160" width="98" height="52" rx="6" fill="#ebe7e1" />
          <rect x="56" y="222" width="66" height="8" rx="4" fill="#0e0e0e" />
          <rect x="56" y="236" width="40" height="7" rx="3" fill="#ed403b" />

          <rect
            x="179"
            y="148"
            width="122"
            height="108"
            rx="10"
            fill="#f8f7f5"
            stroke="#eae7e1"
          />
          <rect x="191" y="160" width="98" height="52" rx="6" fill="#f2dedd" />
          <rect x="191" y="222" width="74" height="8" rx="4" fill="#0e0e0e" />
          <rect x="191" y="236" width="44" height="7" rx="3" fill="#ed403b" />

          <rect
            x="314"
            y="148"
            width="122"
            height="108"
            rx="10"
            fill="#f8f7f5"
            stroke="#eae7e1"
          />
          <rect x="326" y="160" width="98" height="52" rx="6" fill="#ebe7e1" />
          <rect x="326" y="222" width="60" height="8" rx="4" fill="#0e0e0e" />
          <rect x="326" y="236" width="38" height="7" rx="3" fill="#ed403b" />
        </svg>
      );

    case "erps":
    case "blossoms":
    case "rajphoto":
      return (
        <svg viewBox="0 0 480 300" className="w-full h-full" aria-hidden="true">
          <rect width="480" height="300" fill="#f7f5f2" />
          <rect
            x="28"
            y="28"
            width="424"
            height="244"
            rx="14"
            fill="#ffffff"
            stroke="#e5e2dc"
          />
          <rect x="44" y="46" width="96" height="208" rx="10" fill="#0e0e0e" />
          <rect x="58" y="64" width="52" height="9" rx="4" fill="#ed403b" />
          <rect x="58" y="88" width="66" height="7" rx="3" fill="#525252" />
          <rect x="58" y="106" width="58" height="7" rx="3" fill="#525252" />
          <rect x="58" y="124" width="62" height="7" rx="3" fill="#525252" />
          <rect
            x="154"
            y="46"
            width="282"
            height="208"
            rx="10"
            fill="#faf9f7"
            stroke="#eae7e1"
          />
          <text
            x="174"
            y="76"
            fill="#0e0e0e"
            fontSize="16"
            fontFamily="Georgia, serif"
          >
            Finance &amp; Operations
          </text>
          <text
            x="174"
            y="96"
            fill="#6b6b6b"
            fontSize="12"
            fontFamily="sans-serif"
          >
            Admissions · Billing · GPS Stock
          </text>
          <rect x="182" y="176" width="28" height="56" rx="5" fill="#d6d3ce" />
          <rect x="224" y="150" width="28" height="82" rx="5" fill="#0e0e0e" />
          <rect x="266" y="164" width="28" height="68" rx="5" fill="#d6d3ce" />
          <rect x="308" y="128" width="28" height="104" rx="5" fill="#ed403b" />
          <rect x="350" y="144" width="28" height="88" rx="5" fill="#0e0e0e" />
          <rect x="392" y="116" width="28" height="116" rx="5" fill="#ed403b" />
        </svg>
      );
  }
}
