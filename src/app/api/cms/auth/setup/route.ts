import { NextResponse } from "next/server";
import {
  countAdminUsers,
  createAdminSession,
  createAdminUser,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const existingCount = await countAdminUsers();
    if (existingCount > 0) {
      return NextResponse.json(
        { error: "An admin account already exists. Please sign in instead." },
        { status: 403 },
      );
    }

    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    const user = await createAdminUser({ name, email, password });
    await createAdminSession(user.id);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Admin setup error:", error);
    return NextResponse.json(
      { error: "Could not complete admin setup. Check PostgreSQL connection." },
      { status: 500 },
    );
  }
}
