import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { listTokens, createToken } from "@/lib/oneapi";

// GET /api/keys — list all keys for current user
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const tokens = await listTokens(session.oneapiCookie);
    return NextResponse.json({
      keys: tokens.map((t) => ({
        id: t.id,
        name: t.name,
        api_key: `sk-${t.key}`,
        created_at: t.created_time,
        status: t.status,
      })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to list keys";
    // If session cookie expired, force re-login
    if (msg.includes("permission") || msg.includes("login")) {
      return NextResponse.json({ error: "Session expired", needsLogin: true }, { status: 401 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// POST /api/keys — create a new key
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const name = body.name || "Default";

  try {
    await createToken(session.oneapiCookie, name);
    const tokens = await listTokens(session.oneapiCookie);
    const newest = tokens.sort((a, b) => b.created_time - a.created_time)[0];
    return NextResponse.json({
      id: newest.id,
      name: newest.name,
      api_key: `sk-${newest.key}`,
      created_at: newest.created_time,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create key";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
