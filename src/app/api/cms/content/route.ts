import { NextResponse } from "next/server";
import { getPortfolioContent, listMediaAssets } from "@/lib/cms";
import { requireAdminApi } from "@/lib/cms-api";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const [content, media] = await Promise.all([
      getPortfolioContent({ includeDrafts: true, strict: true }),
      listMediaAssets(),
    ]);

    return NextResponse.json({
      user: auth.admin,
      profile: content.profile,
      projects: content.projects,
      testimonials: content.testimonials,
      media,
    });
  } catch (error) {
    console.error("Failed to fetch CMS content:", error);
    return NextResponse.json(
      { error: "Failed to load CMS content from PostgreSQL." },
      { status: 500 },
    );
  }
}
