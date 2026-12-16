import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  createTestimonial,
  listTestimonials,
  reorderTestimonials,
} from "@/lib/cms";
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

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const testimonials = await listTestimonials();
  return NextResponse.json({ testimonials });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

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

    const created = await createTestimonial({
      sortOrder: typeof raw.sortOrder === "number" ? raw.sortOrder : 0,
      project: asString(raw.project, "Client Project"),
      author,
      role: asString(raw.role, "Client"),
      quote,
      initials: asString(raw.initials) || deriveInitials(author),
      avatar: asString(raw.avatar),
      avatarBg: asString(raw.avatarBg, "#171717"),
      avatarAccent: asString(raw.avatarAccent, "#ed403b"),
      published: raw.published !== false,
    });

    revalidatePath("/");
    return NextResponse.json({ testimonial: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create testimonial:", error);
    return NextResponse.json(
      { error: "Failed to create testimonial." },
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
        { error: "orderedIds must be an array of testimonial IDs." },
        { status: 400 },
      );
    }

    await reorderTestimonials(body.orderedIds);
    const testimonials = await listTestimonials();
    revalidatePath("/");
    return NextResponse.json({ testimonials });
  } catch (error) {
    console.error("Failed to reorder testimonials:", error);
    return NextResponse.json(
      { error: "Failed to reorder testimonials." },
      { status: 500 },
    );
  }
}
