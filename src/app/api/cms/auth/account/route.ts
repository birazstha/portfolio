import { NextResponse } from "next/server";
import { updateAdminAccount } from "@/lib/auth";
import { requireAdminApi } from "@/lib/cms-api";

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      currentPassword?: unknown;
      newPassword?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : undefined;
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : undefined;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const result = await updateAdminAccount(auth.admin.id, {
      name,
      email,
      currentPassword,
      newPassword,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ user: result.user });
  } catch (error) {
    console.error("Admin account update error:", error);
    return NextResponse.json(
      { error: "Failed to update account details." },
      { status: 500 },
    );
  }
}
