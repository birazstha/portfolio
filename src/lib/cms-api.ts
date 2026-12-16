import { unstable_rethrow } from "next/navigation";
import { connection, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import type { AdminUser } from "@/types/cms";

export async function requireAdminApi(): Promise<
  { admin: AdminUser; errorResponse?: never } | { admin?: never; errorResponse: NextResponse }
> {
  await connection();

  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return {
        errorResponse: NextResponse.json(
          { error: "Authentication required." },
          { status: 401 },
        ),
      };
    }
    return { admin };
  } catch (error) {
    unstable_rethrow(error);
    console.error("CMS auth check failed:", error);
    return {
      errorResponse: NextResponse.json(
        { error: "Database connection error." },
        { status: 503 },
      ),
    };
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
