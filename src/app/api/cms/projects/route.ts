import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createProject, listProjects, reorderProjects } from "@/lib/cms";
import { requireAdminApi, slugify } from "@/lib/cms-api";
import type { ProjectItem } from "@/types/cms";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const projects = await listProjects();
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = (await request.json()) as Partial<ProjectItem>;
    const title = asString(raw.title);
    if (!title) {
      return NextResponse.json(
        { error: "Project title is required." },
        { status: 400 },
      );
    }

    const slug = slugify(asString(raw.slug) || title);
    if (!slug) {
      return NextResponse.json(
        { error: "A valid project slug is required." },
        { status: 400 },
      );
    }

    const stack = Array.isArray(raw.stack)
      ? raw.stack
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const created = await createProject({
      sortOrder: typeof raw.sortOrder === "number" ? raw.sortOrder : 0,
      num: asString(raw.num),
      slug,
      title,
      categoryLabel: asString(raw.categoryLabel, "Web Platform"),
      year: asString(raw.year, String(new Date().getFullYear())),
      highlight: asString(raw.highlight, "Full-Stack"),
      liveUrl: asString(raw.liveUrl) || undefined,
      displayUrl: asString(raw.displayUrl, slug),
      role: asString(raw.role, "Full-Stack Developer"),
      stack,
      summary: asString(raw.summary),
      challenge: asString(raw.challenge),
      solution: asString(raw.solution),
      impact: asString(raw.impact),
      image: asString(raw.image) || undefined,
      imageAlt: asString(raw.imageAlt) || undefined,
      logoPadding: asString(raw.logoPadding) || undefined,
      previewImage: asString(raw.previewImage) || undefined,
      previewAlt: asString(raw.previewAlt) || undefined,
      published: raw.published !== false,
    });

    revalidatePath("/");
    return NextResponse.json({ project: created }, { status: 201 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        { error: "A project with this slug already exists." },
        { status: 409 },
      );
    }
    console.error("Failed to create project:", error);
    return NextResponse.json(
      { error: "Failed to create project." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as { orderedIds?: unknown };
    if (
      !Array.isArray(body.orderedIds) ||
      !body.orderedIds.every((id) => typeof id === "number" && Number.isInteger(id))
    ) {
      return NextResponse.json(
        { error: "orderedIds must be an array of project IDs." },
        { status: 400 },
      );
    }

    await reorderProjects(body.orderedIds);
    const projects = await listProjects();
    revalidatePath("/");
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Failed to reorder projects:", error);
    return NextResponse.json(
      { error: "Failed to reorder projects." },
      { status: 500 },
    );
  }
}
