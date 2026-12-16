import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { updateSiteProfile } from "@/lib/cms";
import { requireAdminApi } from "@/lib/cms-api";
import type { SiteProfile } from "@/types/cms";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = (await request.json()) as Partial<SiteProfile>;

    const profile: SiteProfile = {
      name: asString(raw.name),
      shortName: asString(raw.shortName),
      role: asString(raw.role),
      location: asString(raw.location),
      shortLocation: asString(raw.shortLocation),
      email: asString(raw.email),
      phone: asString(raw.phone),
      domain: asString(raw.domain),
      portraitUrl: asString(raw.portraitUrl, "/images/biraj-portrait.png"),
      cvUrl: asString(raw.cvUrl, "/cv/Biraj_Shrestha_CV.pdf"),
      cvFilename: asString(raw.cvFilename, "Biraj_Shrestha_CV.pdf"),
      socials: {
        github: asString(raw.socials?.github),
        linkedin: asString(raw.socials?.linkedin),
      },
      availabilityText: asString(raw.availabilityText),
      isAvailable: Boolean(raw.isAvailable),
      heroRoles: Array.isArray(raw.heroRoles)
        ? raw.heroRoles
            .filter((item): item is string => typeof item === "string")
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
      heroBio: asString(raw.heroBio),
      heroTrustHighlight: asString(raw.heroTrustHighlight),
      heroTrustSuffix: asString(raw.heroTrustSuffix),
      aboutQuotePrefix: asString(raw.aboutQuotePrefix),
      aboutQuoteEmphasis: asString(raw.aboutQuoteEmphasis),
      aboutQuoteSuffix: asString(raw.aboutQuoteSuffix),
      aboutParagraphs: Array.isArray(raw.aboutParagraphs)
        ? raw.aboutParagraphs
            .filter((item): item is string => typeof item === "string")
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
      stats: Array.isArray(raw.stats)
        ? raw.stats
            .map((s) => ({
              prefix: asString(s?.prefix),
              value: asString(s?.value),
              suffix: asString(s?.suffix),
              label: asString(s?.label),
            }))
            .filter((s) => s.value || s.label)
        : [],
      skills: Array.isArray(raw.skills)
        ? raw.skills
            .map((group) => ({
              group: asString(group?.group),
              items: Array.isArray(group?.items)
                ? group.items
                    .filter((i): i is string => typeof i === "string")
                    .map((i) => i.trim())
                    .filter(Boolean)
                : [],
            }))
            .filter((g) => g.group)
        : [],
    };

    if (!profile.name || !profile.shortName || !profile.email) {
      return NextResponse.json(
        { error: "Name, short name, and email are required." },
        { status: 400 },
      );
    }

    const saved = await updateSiteProfile(profile);
    revalidatePath("/");

    return NextResponse.json({ profile: saved });
  } catch (error) {
    console.error("Failed to update profile:", error);
    return NextResponse.json(
      { error: "Failed to save profile changes." },
      { status: 500 },
    );
  }
}
