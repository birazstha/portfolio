"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import type {
  AdminUser,
  MediaAsset,
  ProjectItem,
  SiteProfile,
  TestimonialItem,
} from "@/types/cms";
import { AboutEditor } from "./AboutEditor";
import { AccountSettings } from "./AccountSettings";
import { MediaLibrary } from "./MediaLibrary";
import { ProfileEditor } from "./ProfileEditor";
import { ProjectsEditor } from "./ProjectsEditor";
import { TestimonialsEditor } from "./TestimonialsEditor";

type TabId =
  | "profile"
  | "about"
  | "projects"
  | "testimonials"
  | "media"
  | "account";

interface AuthStatusResponse {
  dbConnected: boolean;
  dbConfigured: boolean;
  dbError?: string;
  needsSetup: boolean;
  user: AdminUser | null;
}

interface ContentResponse {
  user: AdminUser;
  profile: SiteProfile;
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  media: MediaAsset[];
}

const TABS: { id: TabId; label: string }[] = [
  { id: "profile", label: "Profile & Hero" },
  { id: "about", label: "About & Skills" },
  { id: "projects", label: "Projects" },
  { id: "testimonials", label: "Testimonials" },
  { id: "media", label: "Media" },
  { id: "account", label: "Account" },
];

const INPUT_CLASS =
  "w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-[#0e0e11] border border-[#e4e1db] dark:border-[#28282e] text-[#0e0e0e] dark:text-[#f4f3f0] focus:outline-none focus:border-[#ed403b] transition-colors";

export function AdminShell() {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  // CMS Data
  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);

  // Auth form state
  const [authName, setAuthName] = useState("Biraj Shrestha");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  // Toast notification
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const notify = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      setToast({ message, type });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadContent = useCallback(async () => {
    const res = await fetch("/api/cms/content", { cache: "no-store" });
    if (!res.ok) {
      return false;
    }
    const data = (await res.json()) as ContentResponse;
    setProfile(data.profile);
    setProjects(data.projects);
    setTestimonials(data.testimonials);
    setMedia(data.media);
    return true;
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/cms/auth/status", { cache: "no-store" });
      const data = (await res.json()) as AuthStatusResponse;
      setStatus(data);

      if (data.dbConnected && data.user) {
        await loadContent();
      }
    } catch {
      setStatus({
        dbConnected: false,
        dbConfigured: false,
        dbError: "Unable to reach CMS API.",
        needsSetup: false,
        user: null,
      });
    } finally {
      setLoading(false);
    }
  }, [loadContent]);

  useEffect(() => {
    let active = true;
    fetch("/api/cms/auth/status", { cache: "no-store" })
      .then((res) => res.json() as Promise<AuthStatusResponse>)
      .then(async (data) => {
        if (!active) return;
        setStatus(data);
        if (data.dbConnected && data.user) {
          await loadContent();
        }
      })
      .catch(() => {
        if (!active) return;
        setStatus({
          dbConnected: false,
          dbConfigured: false,
          dbError: "Unable to reach CMS API.",
          needsSetup: false,
          user: null,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadContent]);

  function handleRetryConnection() {
    setLoading(true);
    void fetchStatus();
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    if (authPassword !== authConfirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/cms/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
        }),
      });
      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error || "Setup failed.");
        return;
      }

      setAuthPassword("");
      setAuthConfirmPassword("");
      setStatus({
        dbConnected: true,
        dbConfigured: true,
        needsSetup: false,
        user: data.user,
      });
      await loadContent();
      notify("Admin account created. Welcome to your CMS!");
    } catch {
      setAuthError("Network error during setup.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);

    try {
      const res = await fetch("/api/cms/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
        }),
      });
      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error || "Invalid credentials.");
        return;
      }

      setAuthPassword("");
      setStatus({
        dbConnected: true,
        dbConfigured: true,
        needsSetup: false,
        user: data.user,
      });
      await loadContent();
      notify("Signed in.");
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/cms/auth/logout", { method: "POST" });
    setProfile(null);
    setProjects([]);
    setTestimonials([]);
    setMedia([]);
    setStatus((prev) => (prev ? { ...prev, user: null } : prev));
    notify("Signed out.");
  }

  async function handleSaveProfile(nextProfile: SiteProfile) {
    try {
      const res = await fetch("/api/cms/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProfile),
      });
      const data = (await res.json()) as {
        profile?: SiteProfile;
        error?: string;
      };
      if (!res.ok || !data.profile) {
        notify(data.error || "Failed to save profile.", "error");
        return;
      }
      setProfile(data.profile);
      notify("Changes published to live portfolio.");
    } catch {
      notify("Network error while saving profile.", "error");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf9f7] dark:bg-[#0b0b0c] px-6">
        <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.18em] text-[#6b6b6b] dark:text-[#9e9b95]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ed403b] animate-pulse" />
          Loading CMS...
        </div>
      </div>
    );
  }

  // PostgreSQL Not Connected / Setup Help Screen
  if (!status?.dbConnected) {
    return (
      <div className="min-h-screen bg-[#faf9f7] dark:bg-[#0b0b0c] flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-xl rounded-2xl border border-[#e8e6e3] dark:border-[#242429] bg-white dark:bg-[#121215] p-8 sm:p-10 space-y-6 shadow-[0_18px_50px_rgba(0,0,0,0.06)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#ed403b]">
              PostgreSQL Required
            </span>
            <ThemeToggle variant="icon" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-3xl sm:text-4xl text-[#0e0e0e] dark:text-[#f4f3f0]">
              Connect Your Database
            </h1>
            <p className="text-sm leading-relaxed text-[#555555] dark:text-[#a8a59f]">
              Your public portfolio is still running using its default content,
              but the CMS needs a live PostgreSQL connection to store admin
              accounts and edits.
            </p>
          </div>

          {status?.dbError && (
            <div className="p-3.5 rounded-xl bg-[#fff3f2] dark:bg-[#2a1414] border border-[#f8d0ce] dark:border-[#532120] text-xs font-mono text-[#c42c28] dark:text-[#f48b87] break-words">
              {status.dbError}
            </div>
          )}

          <div className="space-y-3 text-xs text-[#404040] dark:text-[#c7c4bd]">
            <p className="font-mono uppercase tracking-[0.14em] text-[#7a7771]">
              Quick Setup
            </p>
            <ol className="list-decimal list-inside space-y-2 leading-relaxed">
              <li>
                Add{" "}
                <code className="px-1.5 py-0.5 rounded bg-[#f4f2ee] dark:bg-[#1c1c21] font-mono">
                  DATABASE_URL
                </code>{" "}
                to{" "}
                <code className="px-1.5 py-0.5 rounded bg-[#f4f2ee] dark:bg-[#1c1c21] font-mono">
                  .env.local
                </code>{" "}
                (see{" "}
                <code className="px-1.5 py-0.5 rounded bg-[#f4f2ee] dark:bg-[#1c1c21] font-mono">
                  .env.example
                </code>
                ).
              </li>
              <li>
                Start PostgreSQL locally (e.g. Postgres.app) or run{" "}
                <code className="px-1.5 py-0.5 rounded bg-[#f4f2ee] dark:bg-[#1c1c21] font-mono">
                  docker compose up -d postgres
                </code>
                .
              </li>
              <li>
                Tables and your existing portfolio content will be created and
                seeded automatically on first connection.
              </li>
            </ol>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              href="/"
              className="text-xs font-mono uppercase tracking-[0.14em] text-[#6b6b6b] hover:text-[#0e0e0e] dark:hover:text-white"
            >
              ← Back to Portfolio
            </Link>
            <button
              type="button"
              onClick={handleRetryConnection}
              className="px-6 py-2.5 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] transition-colors cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  // First-time Admin Account Creation OR Login Screen
  if (!status.user) {
    const isSetup = status.needsSetup;

    return (
      <div className="min-h-screen bg-[#faf9f7] dark:bg-[#0b0b0c] flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#e8e6e3] dark:border-[#242429] bg-white dark:bg-[#121215] p-8 sm:p-10 space-y-6 shadow-[0_18px_50px_rgba(0,0,0,0.06)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-baseline gap-0.5 text-[#0e0e0e] dark:text-[#f4f3f0]"
            >
              <span className="font-serif text-3xl leading-none">Biraj</span>
              <span className="font-serif text-3xl leading-none text-[#ed403b]">
                .
              </span>
              <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a7771]">
                CMS
              </span>
            </Link>
            <ThemeToggle variant="icon" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-serif text-3xl text-[#0e0e0e] dark:text-[#f4f3f0]">
              {isSetup ? "Create Admin Account" : "Sign In"}
            </h1>
            <p className="text-sm text-[#6b6b6b] dark:text-[#9e9b95]">
              {isSetup
                ? "Set up your first administrator account in PostgreSQL to manage your portfolio."
                : "Sign in to manage projects, testimonials, skills, and media."}
            </p>
          </div>

          <form
            onSubmit={isSetup ? handleSetup : handleLogin}
            className="space-y-4"
          >
            {isSetup && (
              <div>
                <label className="block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="you@domain.com"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete={isSetup ? "new-password" : "current-password"}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder={isSetup ? "At least 8 characters" : "••••••••"}
                className={INPUT_CLASS}
              />
            </div>

            {isSetup && (
              <div>
                <label className="block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={authConfirmPassword}
                  onChange={(e) => setAuthConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className={INPUT_CLASS}
                />
              </div>
            )}

            {authError && (
              <p className="text-xs text-[#ed403b] font-medium">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authSubmitting
                ? isSetup
                  ? "Creating Account..."
                  : "Signing In..."
                : isSetup
                  ? "Create Admin Account"
                  : "Sign In to CMS"}
            </button>
          </form>

          <div className="pt-2 border-t border-[#efede9] dark:border-[#232328] text-center">
            <Link
              href="/"
              className="text-xs font-mono uppercase tracking-[0.14em] text-[#6b6b6b] hover:text-[#0e0e0e] dark:hover:text-white"
            >
              ← Return to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f7] dark:bg-[#0b0b0c] text-[#0e0e0e] dark:text-[#f4f3f0]">
      {/* Top Admin Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0e0e11]/90 backdrop-blur-md border-b border-[#e8e6e3] dark:border-[#232328]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-baseline gap-0.5">
              <span className="font-serif text-2xl leading-none">
                {profile?.shortName || "Biraj"}
              </span>
              <span className="font-serif text-2xl leading-none text-[#ed403b]">
                .
              </span>
            </Link>
            <span className="px-2.5 py-0.5 rounded-full bg-[#fff1f0] dark:bg-[#2a1515] border border-[#fbd5d3] dark:border-[#552220] font-mono text-[10px] uppercase tracking-[0.16em] text-[#ed403b]">
              CMS
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-1.5 rounded-full border border-[#e4e1db] dark:border-[#2a2a30] text-xs font-mono uppercase tracking-[0.12em] text-[#404040] dark:text-[#c7c4bd] hover:border-[#ed403b] hover:text-[#ed403b] transition-colors"
            >
              Live Site ↗
            </Link>
            <ThemeToggle variant="icon" />
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-full bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] text-xs font-mono uppercase tracking-[0.12em] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 overflow-x-auto">
          <nav
            aria-label="CMS sections"
            className="flex items-center gap-6 -mb-px"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 text-xs font-mono uppercase tracking-[0.14em] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#ed403b] text-[#0e0e0e] dark:text-white font-semibold"
                      : "border-transparent text-[#6b6b6b] dark:text-[#9a9791] hover:text-[#0e0e0e] dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {profile && activeTab === "profile" && (
          <ProfileEditor
            profile={profile}
            onSave={handleSaveProfile}
            onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
          />
        )}

        {profile && activeTab === "about" && (
          <AboutEditor profile={profile} onSave={handleSaveProfile} />
        )}

        {activeTab === "projects" && (
          <ProjectsEditor
            projects={projects}
            onChanged={setProjects}
            onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            onNotify={notify}
          />
        )}

        {activeTab === "testimonials" && (
          <TestimonialsEditor
            testimonials={testimonials}
            onChanged={setTestimonials}
            onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            onNotify={notify}
          />
        )}

        {activeTab === "media" && (
          <MediaLibrary
            media={media}
            onChanged={setMedia}
            onNotify={notify}
          />
        )}

        {activeTab === "account" && (
          <AccountSettings
            user={status.user}
            onUpdated={(nextUser) =>
              setStatus((prev) => (prev ? { ...prev, user: nextUser } : prev))
            }
            onNotify={notify}
          />
        )}
      </main>

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full text-xs font-mono tracking-wide shadow-xl border ${
            toast.type === "error"
              ? "bg-[#2a1212] text-[#fca5a5] border-[#6b2220]"
              : "bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] border-white/10 dark:border-black/10"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
