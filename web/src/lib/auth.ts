// Server-side auth helpers — JWT cookie sessions
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "cnapi_session";
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-only-change-this-in-production"
);

export interface Session {
  email: string;
  oneapiUserId: number;
  username: string;
  oneapiCookie: string;  // stored to act as user for token operations
}

export async function createSession(session: Session): Promise<string> {
  return await new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(JWT_SECRET);
}

export async function verifySession(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      email: payload.email as string,
      oneapiUserId: payload.oneapiUserId as number,
      username: payload.username as string,
      oneapiCookie: payload.oneapiCookie as string,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(session: Session) {
  const token = await createSession(session);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return await verifySession(token);
}
