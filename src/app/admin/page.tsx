import type { Metadata } from "next";
import { AdminShell } from "@/components/cms/AdminShell";

export const metadata: Metadata = {
  title: "Portfolio CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminShell />;
}
