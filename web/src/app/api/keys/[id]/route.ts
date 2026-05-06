import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteToken } from "@/lib/oneapi";

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const tokenId = Number(id);
  if (!tokenId) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  try {
    await deleteToken(session.oneapiCookie, tokenId);
    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to delete";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
