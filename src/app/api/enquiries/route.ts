import { NextResponse } from "next/server";

interface EnquiryPayload {
  name?: string;
  email?: string;
  message?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as EnquiryPayload;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const message = body.message?.trim() ?? "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email, and message." },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    // Optional bridge to NestJS API once deployed (set NEST_API_URL in .env.local)
    const nestApiUrl = process.env.NEST_API_URL;
    if (nestApiUrl) {
      const upstream = await fetch(`${nestApiUrl}/api/v1/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (!upstream.ok) {
        return NextResponse.json(
          { error: "Unable to submit enquiry to backend service." },
          { status: 502 },
        );
      }
    }

    return NextResponse.json(
      {
        ok: true,
        message: "Thank you — your message has been received.",
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }
}
