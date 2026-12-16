"use client";

import { useState } from "react";
import type { AdminUser } from "@/types/cms";

interface AccountSettingsProps {
  user: AdminUser;
  onUpdated: (user: AdminUser) => void;
  onNotify: (message: string, type?: "success" | "error") => void;
}

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0e0e11] border border-[#e4e1db] dark:border-[#28282e] text-[#0e0e0e] dark:text-[#f4f3f0] focus:outline-none focus:border-[#ed403b] transition-colors";

const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5";

export function AccountSettings({
  user,
  onUpdated,
  onNotify,
}: AccountSettingsProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (newPassword && newPassword !== confirmPassword) {
      onNotify("New passwords do not match.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/cms/auth/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        onNotify(data.error || "Failed to update account.", "error");
        return;
      }

      onUpdated(data.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onNotify("Admin account updated.");
    } catch {
      onNotify("Network error while updating account.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-6 sm:p-8 space-y-6"
    >
      <div className="border-b border-[#efede9] dark:border-[#222227] pb-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
          Admin Credentials
        </p>
        <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
          Account &amp; Security
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={LABEL_CLASS}>Display Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Sign-In Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#efede9] dark:border-[#222227] space-y-4">
        <p className="text-xs text-[#6b6b6b] dark:text-[#9e9b95]">
          Leave the password fields blank if you only want to update your name or
          email.
        </p>

        <div>
          <label className={LABEL_CLASS}>Current Password</label>
          <input
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={LABEL_CLASS}>New Password (min 8 chars)</label>
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Confirm New Password</label>
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-7 py-2.5 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? "Saving..." : "Save Account Changes"}
        </button>
      </div>
    </form>
  );
}
