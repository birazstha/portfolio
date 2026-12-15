import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
  checkGlobalEmailCap,
  checkIpRateLimit,
  getClientIp,
  isAllowedOrigin,
  isDuplicateSubmission,
  isSubmissionTooFast,
  MAX_PAYLOAD_BYTES,
  recordGlobalEmailSent,
  recordSubmission,
} from "@/lib/enquiry-guard";

const DEFAULT_RECEIVER_EMAIL = "birajshrestha51@gmail.com";

interface EnquiryPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot field
  elapsedMs?: unknown; // Client-side time spent on form before submit
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json(
      { error: "Forbidden request origin." },
      { status: 403 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_PAYLOAD_BYTES) {
    return NextResponse.json(
      { error: "Request payload is too large." },
      { status: 413 },
    );
  }

  let body: EnquiryPayload;
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Request payload is too large." },
        { status: 413 },
      );
    }
    body = JSON.parse(rawBody) as EnquiryPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  // Silently accept honeypot hits so automated bots don't adapt
  const honeypot = typeof body.website === "string" ? body.website.trim() : "";
  if (honeypot.length > 0) {
    return NextResponse.json(
      {
        ok: true,
        message: "Thank you — your message has been sent.",
      },
      { status: 201 },
    );
  }

  const clientIp = getClientIp(request);
  const ipLimit = checkIpRateLimit(clientIp);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many messages sent recently. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
      },
    );
  }

  if (isSubmissionTooFast(body.elapsedMs)) {
    return NextResponse.json(
      { error: "Please take a moment before submitting the form." },
      { status: 429 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Please fill in your name, email, and message." },
      { status: 400 },
    );
  }

  if (name.length > 120 || email.length > 254 || message.length > 5000) {
    return NextResponse.json(
      { error: "One or more fields exceed the allowed length." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  if (isDuplicateSubmission(email, message)) {
    return NextResponse.json(
      {
        error:
          "You recently sent this message. Please wait a few minutes before sending it again.",
      },
      { status: 429 },
    );
  }

  const globalCap = checkGlobalEmailCap();
  if (!globalCap.allowed) {
    return NextResponse.json(
      {
        error: `The contact form is temporarily busy. Please email ${DEFAULT_RECEIVER_EMAIL} directly.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(globalCap.retryAfterSeconds) },
      },
    );
  }

  const receiverEmail =
    process.env.CONTACT_RECEIVER_EMAIL?.trim() || DEFAULT_RECEIVER_EMAIL;
  const resendApiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const resendFromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Portfolio Contact <onboarding@resend.dev>";
  const gmailUser = process.env.GMAIL_USER?.trim() || receiverEmail;
  const gmailAppPassword =
    process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "") ?? "";

  if (!resendApiKey && !gmailAppPassword) {
    console.error(
      "Contact form error: neither RESEND_API_KEY nor GMAIL_APP_PASSWORD is set.",
    );
    return NextResponse.json(
      {
        error: `Email service is not configured yet. Please email ${receiverEmail} directly.`,
      },
      { status: 503 },
    );
  }

  const safeName = sanitizeHeaderValue(name);
  const safeEmail = sanitizeHeaderValue(email);
  const subject = `Portfolio Enquiry from ${safeName}`;
  const textBody = [
    "You received a new message from your portfolio contact form.",
    "",
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    "",
    "Message:",
    message,
  ].join("\n");
  const htmlBody = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #171717; line-height: 1.6;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.16em; color: #ed403b; margin: 0 0 8px;">
            Portfolio Enquiry
          </p>
          <h2 style="margin: 0 0 20px; font-size: 22px; font-weight: 600;">
            New message from ${escapeHtml(safeName)}
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e5e5; color: #666; width: 90px;">Name</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e5e5; font-weight: 500;">${escapeHtml(safeName)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e5e5; color: #666;">Email</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e5e5;">
                <a href="mailto:${escapeHtml(safeEmail)}" style="color: #ed403b; text-decoration: none;">${escapeHtml(safeEmail)}</a>
              </td>
            </tr>
          </table>
          <div style="background: #f7f7f7; border-left: 3px solid #ed403b; padding: 16px; white-space: pre-wrap;">${escapeHtml(message)}</div>
          <p style="margin-top: 20px; font-size: 12px; color: #737373;">
            Hit reply to respond directly to ${escapeHtml(safeName)} (${escapeHtml(safeEmail)}).
          </p>
        </div>
      `;

  try {
    if (resendApiKey) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFromEmail,
          to: [receiverEmail],
          reply_to: safeEmail,
          subject,
          text: textBody,
          html: htmlBody,
        }),
        signal: AbortSignal.timeout(12_000),
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        throw new Error(
          `Resend API error (${resendRes.status}): ${errText.slice(0, 300)}`,
        );
      }
    } else {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailAppPassword,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      });

      await transporter.sendMail({
        from: {
          name: `${safeName} (Portfolio Contact)`,
          address: gmailUser,
        },
        to: receiverEmail,
        replyTo: {
          name: safeName,
          address: safeEmail,
        },
        subject,
        text: textBody,
        html: htmlBody,
      });
    }

    recordGlobalEmailSent();
    recordSubmission(email, message);
  } catch (error) {
    console.error("Failed to send enquiry email:", error);
    return NextResponse.json(
      {
        error: `Unable to send your message right now. Please email ${receiverEmail} directly.`,
      },
      { status: 500 },
    );
  }

  // Optional bridge to NestJS API once deployed (set NEST_API_URL in .env.local)
  const nestApiUrl = process.env.NEST_API_URL;
  if (nestApiUrl) {
    try {
      const upstream = await fetch(`${nestApiUrl}/api/v1/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (!upstream.ok) {
        console.error(
          `Upstream NestJS enquiry API returned status ${upstream.status}`,
        );
      }
    } catch (error) {
      console.error("Failed to forward enquiry to NestJS API:", error);
    }
  }

  return NextResponse.json(
    {
      ok: true,
      message: "Thank you — your message has been sent.",
    },
    { status: 201 },
  );
}
