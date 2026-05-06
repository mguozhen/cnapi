// Magic link helpers — signs short-lived JWT, emails or logs the link.
import { SignJWT, jwtVerify } from "jose";
import crypto from "crypto";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-only-change-this-in-production"
);

export interface MagicLinkPayload {
  email: string;
  flow: "signup" | "login";
}

export async function signMagicLink(payload: MagicLinkPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(JWT_SECRET);
}

export async function verifyMagicLink(token: string): Promise<MagicLinkPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      email: payload.email as string,
      flow: payload.flow as "signup" | "login",
    };
  } catch {
    return null;
  }
}

// Deterministic password derived from email. User never sees this — used
// internally to log in to one-api on their behalf.
export function deterministicPassword(email: string): string {
  const secret = process.env.JWT_SECRET || "change-me";
  return crypto
    .createHash("sha256")
    .update(email.toLowerCase() + secret)
    .digest("hex")
    .slice(0, 20);
}

// Send the magic link. Uses Resend if RESEND_API_KEY is set, otherwise logs
// to console (visible in Vercel function logs) for dev/preview.
export async function sendMagicLink(email: string, link: string, flow: "signup" | "login") {
  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const FROM = process.env.RESEND_FROM || "CNAPI <onboarding@resend.dev>";

  const subject = flow === "signup" ? "Welcome to CNAPI — verify your email" : "Log in to CNAPI";
  const html = renderEmail(link, flow);
  const text = renderText(link, flow);

  if (!RESEND_API_KEY) {
    console.log(`[MAGIC_LINK_STUB] to=${email} flow=${flow} link=${link}`);
    return { stubbed: true, reason: "no_api_key" };
  }

  const { Resend } = await import("resend");
  const resend = new Resend(RESEND_API_KEY);
  const result = await resend.emails.send({ from: FROM, to: email, subject, html, text });

  if (result.error) {
    // Graceful fallback: if Resend rejects (e.g. unverified domain → restricted recipients),
    // log to console and surface the link to the caller so the user can still sign in.
    console.warn(`[MAGIC_LINK_FALLBACK] to=${email} reason=${result.error.message}`);
    return { stubbed: true, reason: result.error.message };
  }
  return { stubbed: false, id: result.data?.id };
}

function renderEmail(link: string, flow: "signup" | "login"): string {
  const greeting = flow === "signup" ? "Welcome to CNAPI." : "Welcome back.";
  return `<!DOCTYPE html>
<html><body style="font-family:system-ui,sans-serif;background:#f9fafb;margin:0;padding:48px 24px">
<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:48px 32px;box-shadow:0 4px 24px rgba(0,0,0,.06)">
  <div style="display:flex;align-items:center;gap:8px;margin-bottom:32px">
    <div style="width:32px;height:32px;background:#1d4ed8;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px">CN</div>
    <span style="font-weight:700;font-size:18px;color:#111827">CNAPI</span>
  </div>
  <h1 style="font-size:24px;font-weight:700;color:#111827;margin:0 0 12px">${greeting}</h1>
  <p style="color:#4b5563;font-size:15px;line-height:1.6;margin:0 0 24px">
    Click the button below to ${flow === "signup" ? "complete signup" : "log in"}.
    The link expires in 15 minutes.
  </p>
  <a href="${link}" style="display:inline-block;background:#1d4ed8;color:#fff;text-decoration:none;font-weight:600;padding:14px 32px;border-radius:10px">
    ${flow === "signup" ? "Verify email →" : "Log in →"}
  </a>
  <p style="color:#9ca3af;font-size:13px;margin:32px 0 0;line-height:1.6">
    Or copy this link:<br>
    <span style="font-family:monospace;font-size:11px;color:#6b7280;word-break:break-all">${link}</span>
  </p>
  <hr style="border:none;border-top:1px solid #e5e7eb;margin:32px 0 16px">
  <p style="color:#9ca3af;font-size:12px;margin:0">
    If you didn't request this, you can safely ignore this email.
  </p>
</div></body></html>`;
}

function renderText(link: string, flow: "signup" | "login"): string {
  return `${flow === "signup" ? "Welcome to CNAPI." : "Welcome back."}

Click this link to ${flow === "signup" ? "complete signup" : "log in"} (expires in 15 minutes):

${link}

If you didn't request this, ignore this email.`;
}
