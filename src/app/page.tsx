import { Suspense } from "react";
import { connection } from "next/server";
import { Navbar } from "@/components/Navbar";
import { InteractiveField } from "@/components/InteractiveField";
import { Hero } from "@/components/Hero";
import { PortfolioSection } from "@/components/PortfolioSection";
import { AboutSection } from "@/components/AboutSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";
import { getFallbackPortfolioContent, getPortfolioContent } from "@/lib/cms";
import type { PortfolioContent } from "@/types/cms";

function PortfolioShell({ content }: { content: PortfolioContent }) {
  const { profile, projects, testimonials } = content;

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: `https://${profile.domain}`,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.shortLocation || profile.location,
    },
    sameAs: [profile.socials.github, profile.socials.linkedin].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <InteractiveField />
      <Navbar profile={profile} />
      <main>
        <Hero profile={profile} testimonials={testimonials} />
        <PortfolioSection projects={projects} />
        <AboutSection profile={profile} />
        <TestimonialsSection testimonials={testimonials} />
        <ContactSection profile={profile} />
      </main>
    </>
  );
}

async function LivePortfolio() {
  await connection();
  const content = await getPortfolioContent();
  return <PortfolioShell content={content} />;
}

export default function HomePage() {
  const fallback = getFallbackPortfolioContent();
  return (
    <Suspense fallback={<PortfolioShell content={fallback} />}>
      <LivePortfolio />
    </Suspense>
  );
}
