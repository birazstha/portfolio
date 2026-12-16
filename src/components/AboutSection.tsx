import { DEFAULT_PROFILE } from "@/data/portfolio";
import type { SiteProfile } from "@/types/cms";
import { Reveal } from "./Reveal";

export function AboutSection({
  profile = DEFAULT_PROFILE,
}: {
  profile?: SiteProfile;
}) {
  return (
    <section
      id="about"
      className="relative scroll-mt-20 bg-[#f8f7f5]/72 dark:bg-[#121214]/72 border-t border-[#e8e6e3] dark:border-[#232325] py-24 sm:py-32"
    >
      <div className="max-w-[1160px] mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left Editorial Statement */}
          <Reveal className="lg:col-span-5 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ed403b]">
              02 / About &amp; Craft
            </p>
            <h2 className="font-serif text-4xl sm:text-[42px] leading-[1.18] font-normal text-[#0e0e0e] dark:text-[#f4f3f0]">
              {profile.aboutQuotePrefix}{" "}
              {profile.aboutQuoteEmphasis && (
                <em className="italic text-[#ed403b]">
                  {profile.aboutQuoteEmphasis}
                </em>
              )}{" "}
              {profile.aboutQuoteSuffix}
            </h2>
          </Reveal>

          {/* Right Spacious Narrative & Clean 3-Column Stack */}
          <div className="lg:col-span-7 space-y-12">
            <Reveal delay={100}>
              <div className="space-y-6 text-base leading-[1.85] text-[#404040] dark:text-[#b8b5ae] font-light">
                {profile.aboutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </Reveal>

            {/* Borderless Swiss Stack Columns */}
            <div className="pt-10 border-t border-[#e8e6e3] dark:border-[#26262a] grid grid-cols-1 sm:grid-cols-3 gap-10">
              {profile.skills.map((category, idx) => (
                <Reveal key={category.group} delay={140 + idx * 90} y={18}>
                  <div className="space-y-3">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#ed403b]">
                      {category.group}
                    </p>
                    <ul className="space-y-2 text-sm text-[#2b2b2b] dark:text-[#d8d5cf]">
                      {category.items.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
