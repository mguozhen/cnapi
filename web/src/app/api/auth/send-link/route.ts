// POST /api/auth/send-link  { email }
// Sends a magic link. Owner email (ADMIN_EMAIL) skips magic link entirely.
import { NextRequest, NextResponse } from "next/server";
import { signMagicLink, sendMagicLink, deterministicPassword } from "@/lib/magic-link";
import {
  findUserByEmail,
  createUser,
  loginAs,
  adminUpdateUserPassword,
} from "@/lib/oneapi";
import { setSessionCookie } from "@/lib/auth";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "mguozhen@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

// Beta-gate: new accounts must present a valid invite code.
// Existing users + admins skip the check.
const INVITE_CODES = (process.env.INVITE_CODES || "Solvea")
  .split(",")
  .map((c) => c.trim())
  .filter(Boolean);

async function instantLogin(email: string) {
  const password = deterministicPassword(email);

  let user = await findUserByEmail(email).catch(() => null);
  if (!user) {
    await createUser({ email, password });
    user = await findUserByEmail(email);
    if (!user) throw new Error("User created but not findable");
  }

  let cookie: string;
  let liveUser;
  try {
    const result = await loginAs(email, password);
    cookie = result.cookie;
    liveUser = result.user;
  } catch (err) {
    // Migrate legacy account to deterministic password
    const msg = err instanceof Error ? err.message : "";
    if (/password|incorrect|invalid|disabled|banned|用户名|密码/i.test(msg)) {
      await adminUpdateUserPassword(user.id, password);
      const retry = await loginAs(email, password);
      cookie = retry.cookie;
      liveUser = retry.user;
    } else {
      throw err;
    }
  }

  await setSessionCookie({
    email,
    oneapiUserId: liveUser.id,
    username: liveUser.username,
    oneapiCookie: cookie,
  });
}

export async function POST(req: NextRequest) {
  const { email, inviteCode } = await req.json();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  const normalized = email.trim().toLowerCase();

  // ── Admin shortcut: skip magic link entirely ──
  if (ADMIN_EMAILS.includes(normalized)) {
    try {
      await instantLogin(normalized);
      return NextResponse.json({ success: true, redirect: "/dashboard" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Admin login failed";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  // ── Regular flow: magic link via email ──
  const existing = await findUserByEmail(normalized).catch(() => null);
  const flow: "signup" | "login" = existing ? "login" : "signup";

  // ── Invite code gate (new signups only) ──
  if (flow === "signup") {
    const code = (inviteCode || "").trim();
    if (!code) {
      return NextResponse.json(
        { error: "Invite code required for new accounts.", needs_invite: true },
        { status: 403 }
      );
    }
    if (!INVITE_CODES.includes(code)) {
      return NextResponse.json(
        { error: "Invalid invite code.", needs_invite: true },
        { status: 403 }
      );
    }
  }

  const token = await signMagicLink({ email: normalized, flow });
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://cnapi.io";
  const link = `${baseUrl}/auth/verify?token=${token}`;

  const result = await sendMagicLink(normalized, link, flow);
  if (result.stubbed) {
    return NextResponse.json({
      success: true,
      flow,
      stubbed: true,
      stub_reason: result.reason || "unknown",
      debug_link: link,
    });
  }
  return NextResponse.json({ success: true, flow });
}
