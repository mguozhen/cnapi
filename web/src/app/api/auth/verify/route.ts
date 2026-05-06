// GET /api/auth/verify?token=xxx
// Validates the magic-link JWT, ensures the one-api user exists, opens a session.
// Auto-migrates legacy password-based accounts on first magic-link sign-in.
import { NextRequest, NextResponse } from "next/server";
import { verifyMagicLink, deterministicPassword } from "@/lib/magic-link";
import {
  createUser,
  loginAs,
  findUserByEmail,
  adminUpdateUserPassword,
} from "@/lib/oneapi";
import { setSessionCookie } from "@/lib/auth";

function isPasswordError(msg: string): boolean {
  return /用户名或密码错误|password|incorrect|invalid|disabled|banned/i.test(msg);
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.json({ error: "Missing token" }, { status: 400 });

  const payload = await verifyMagicLink(token);
  if (!payload) {
    return NextResponse.json({ error: "Link expired or invalid" }, { status: 401 });
  }

  const { email } = payload;
  const password = deterministicPassword(email);

  let existing = await findUserByEmail(email).catch(() => null);

  // Create on first sign-in
  if (!existing) {
    try {
      await createUser({ email, password });
      existing = await findUserByEmail(email);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Create user failed";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  // Try login with deterministic password
  try {
    const { user, cookie } = await loginAs(email, password);
    await setSessionCookie({
      email,
      oneapiUserId: user.id,
      username: user.username,
      oneapiCookie: cookie,
    });
    return NextResponse.json({ success: true, email });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Login failed";
    if (!isPasswordError(msg) || !existing) {
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    // Legacy account: migrate password to deterministic and retry.
    // The magic link itself proves ownership of the email, so this is safe.
    try {
      await adminUpdateUserPassword(existing.id, password);
      const { user, cookie } = await loginAs(email, password);
      await setSessionCookie({
        email,
        oneapiUserId: user.id,
        username: user.username,
        oneapiCookie: cookie,
      });
      return NextResponse.json({ success: true, email, migrated: true });
    } catch (err2) {
      const msg2 = err2 instanceof Error ? err2.message : "Migration failed";
      return NextResponse.json({ error: `Account migration failed: ${msg2}` }, { status: 500 });
    }
  }
}
