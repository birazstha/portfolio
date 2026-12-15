import { PROFILE } from "@/data/portfolio";
import { Reveal } from "./Reveal";

export function AboutSection() {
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
              “Good engineering feels{" "}
              <em className="italic text-[#ed403b]">effortless</em> on the
              surface and unbreakable underneath.”
            </h2>
          </Reveal>

          {/* Right Spacious Narrative & Clean 3-Column Stack */}
          <div className="lg:col-span-7 space-y-12">
            <Reveal delay={100}>
              <div className="space-y-6 text-base leading-[1.85] text-[#404040] dark:text-[#b8b5ae] font-light">
                <p>
                  Based in Birmingham, UK, I specialize in owning web products
                  end-to-end — translating client requirements into clean
                  relational schemas, resilient REST APIs, custom CMS workflows,
                  and fast frontends.
                </p>
                <p>
                  My commercial work spans custom beauty eCommerce
                  platforms, Japanese consumer products at Ekbana Solutions, and
                  high-traffic national government systems at Endeavour Nepal.
                  Alongside my MSc Computing degree at University College
                  Birmingham, I founded{" "}
                  <strong className="font-medium text-[#0e0e0e] dark:text-[#f4f3f0]">
                    Kothakhali
                  </strong>{" "}
                  — an ongoing property rental platform bridging room owners and
                  seekers, powered by PostgreSQL &amp; PostGIS.
                </p>
              </div>
            </Reveal>

            {/* Borderless Swiss Stack Columns */}
            <div className="pt-10 border-t border-[#e8e6e3] dark:border-[#26262a] grid grid-cols-1 sm:grid-cols-3 gap-10">
              {PROFILE.skills.map((category, idx) => (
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
