import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { deleteProject, updateProject } from "@/lib/cms";
import { requireAdminApi, slugify } from "@/lib/cms-api";
import type { ProjectItem } from "@/types/cms";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
  }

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

    const updated = await updateProject(id, {
      sortOrder: typeof raw.sortOrder === "number" ? raw.sortOrder : 1,
      num: asString(raw.num, "01"),
      slug,
      title,
      categoryLabel: asString(raw.categoryLabel),
      year: asString(raw.year),
      highlight: asString(raw.highlight),
      liveUrl: asString(raw.liveUrl) || undefined,
      displayUrl: asString(raw.displayUrl, slug),
      role: asString(raw.role),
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

    if (!updated) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 },
      );
    }

    revalidatePath("/");
    return NextResponse.json({ project: updated });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        { error: "Another project already uses that slug." },
        { status: 409 },
      );
    }
    console.error("Failed to update project:", error);
    return NextResponse.json(
      { error: "Failed to update project." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
  }

  const deleted = await deleteProject(id);
  if (!deleted) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
