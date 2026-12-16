"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { DEFAULT_PROFILE } from "@/data/portfolio";
import type { SiteProfile } from "@/types/cms";
import { Reveal } from "./Reveal";

type FormStatus = "idle" | "submitting" | "success" | "error";

export function ContactSection({
  profile = DEFAULT_PROFILE,
}: {
  profile?: SiteProfile;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);
  const formStartedAtRef = useRef<number>(0);

  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const elapsedMs = formStartedAtRef.current
        ? Date.now() - formStartedAtRef.current
        : 0;

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website, elapsedMs }),
      });

      let data: { message?: string; error?: string } = {};
      try {
        data = (await res.json()) as { message?: string; error?: string };
      } catch {
        // Non-JSON response (e.g. reverse proxy timeout)
      }

      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setFeedback(
        data.message ?? "Thank you — your message has been sent.",
      );
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
      formStartedAtRef.current = Date.now();
    } catch {
      setStatus("error");
      setFeedback("Network error. Please email me directly instead.");
    }
  }

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 bg-[#0e0e0e]/88 dark:bg-[#080809]/85 dark:border-t dark:border-[#232325] text-white py-24 sm:py-32"
    >
      <div className="max-w-[1160px] mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          {/* Left Invitation */}
          <Reveal className="lg:col-span-6 space-y-10">
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ed403b]">
                04 / Contact
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.12] font-normal">
                Let’s build something{" "}
                <em className="italic text-[#ed403b]">worth shipping.</em>
              </h2>
            </div>

            <div className="space-y-5 pt-2">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-white/45 mb-1">
                  Email {copied && "· Copied ✓"}
                </p>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="font-serif text-2xl sm:text-3xl text-white hover:text-[#ed403b] transition-colors text-left cursor-pointer"
                >
                  {profile.email}
                </button>
              </div>
              <div className="flex flex-wrap gap-10 pt-2 text-sm text-white/70">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-white/45 mb-1">
                    Location
                  </p>
                  <p>{profile.location}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-white/45 mb-1">
                    Phone
                  </p>
                  <a
                    href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`}
                    className="hover:text-white transition-colors"
                  >
                    {profile.phone}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Minimal Underline Form */}
          <Reveal delay={130} className="lg:col-span-6 lg:pt-8">
            <form onSubmit={handleSubmit} className="space-y-8 relative">
              {/* Honeypot field — visually hidden from humans, traps automated spam bots */}
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs uppercase tracking-[0.16em] text-white/50 mb-2"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="editorial-input w-full py-3 text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs uppercase tracking-[0.16em] text-white/50 mb-2"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.co.uk"
                  className="editorial-input w-full py-3 text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs uppercase tracking-[0.16em] text-white/50 mb-2"
                >
                  Project or Role Details
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  required
                  maxLength={5000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me what you're building or hiring for..."
                  className="editorial-input w-full py-3 text-base resize-none"
                />
              </div>

              {feedback && (
                <p
                  role="status"
                  className={`text-sm ${
                    status === "error" ? "text-[#ed403b]" : "text-emerald-400"
                  }`}
                >
                  {feedback}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="px-8 py-3.5 rounded-full bg-[#ed403b] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {status === "submitting" ? "Sending..." : "Send Message →"}
                </button>
                <span className="font-mono text-xs text-white/40">
                  Reply within 24h
                </span>
              </div>
            </form>
          </Reveal>
        </div>

        {/* Minimal Footer */}
        <footer className="mt-24 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <p>
            © 2026 {profile.name} · {profile.domain}
          </p>
          <div className="flex items-center gap-8 uppercase tracking-[0.15em]">
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={profile.cvUrl}
              download={profile.cvFilename}
              className="hover:text-[#ed403b] transition-colors"
            >
              Resume
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
