import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { deleteTestimonial, updateTestimonial } from "@/lib/cms";
import { requireAdminApi } from "@/lib/cms-api";
import type { TestimonialItem } from "@/types/cms";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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
    return NextResponse.json(
      { error: "Invalid testimonial ID." },
      { status: 400 },
    );
  }

  try {
    const raw = (await request.json()) as Partial<TestimonialItem>;
    const author = asString(raw.author);
    const quote = asString(raw.quote);

    if (!author || !quote) {
      return NextResponse.json(
        { error: "Author name and quote are required." },
        { status: 400 },
      );
    }

    const updated = await updateTestimonial(id, {
      sortOrder: typeof raw.sortOrder === "number" ? raw.sortOrder : 1,
      project: asString(raw.project),
      author,
      role: asString(raw.role),
      quote,
      initials: asString(raw.initials) || deriveInitials(author),
      avatar: asString(raw.avatar),
      avatarBg: asString(raw.avatarBg, "#171717"),
      avatarAccent: asString(raw.avatarAccent, "#ed403b"),
      published: raw.published !== false,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Testimonial not found." },
        { status: 404 },
      );
    }

    revalidatePath("/");
    return NextResponse.json({ testimonial: updated });
  } catch (error) {
    console.error("Failed to update testimonial:", error);
    return NextResponse.json(
      { error: "Failed to update testimonial." },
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
    return NextResponse.json(
      { error: "Invalid testimonial ID." },
      { status: 400 },
    );
  }

  const deleted = await deleteTestimonial(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Testimonial not found." },
      { status: 404 },
    );
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
