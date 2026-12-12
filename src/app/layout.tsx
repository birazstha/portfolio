import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-hero-serif",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-editorial-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Biraj Shrestha — Full-Stack & Backend Software Engineer",
  description:
    "Full-stack & backend software engineer based in Birmingham, UK with 3+ years of commercial experience building eCommerce platforms, custom CMS solutions, and scalable web applications with Laravel, NestJS, and Next.js.",
  keywords: [
    "Biraj Shrestha",
    "Full-Stack Developer",
    "Backend Engineer",
    "Laravel Developer",
    "Next.js",
    "NestJS",
    "eCommerce Developer UK",
    "Birmingham Software Engineer",
  ],
  authors: [{ name: "Biraj Shrestha", url: "https://birajshrestha.co.uk" }],
  openGraph: {
    title: "Biraj Shrestha — Full-Stack & Backend Software Engineer",
    description:
      "Crafting scalable Laravel, NestJS & Next.js platforms — from solo eCommerce storefronts to national digital infrastructure.",
    type: "website",
    locale: "en_GB",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${cormorantGaramond.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-[#0e0e0e] selection:bg-[#ed403b] selection:text-white">
        {children}
      </body>
    </html>
  );
}
