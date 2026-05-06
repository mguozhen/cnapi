// one-api admin client — used as our user/key database backend
import crypto from "crypto";

const BASE_URL = process.env.ONEAPI_URL || "http://localhost:3000";
const ADMIN_TOKEN = process.env.ONEAPI_ADMIN_TOKEN || "";
export const QUOTA_PER_USD = Number(process.env.ONEAPI_QUOTA_PER_UNIT || 500000);

interface OneApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface OneApiUser {
  id: number;
  username: string;
  email: string;
  display_name: string;
  quota: number;
  used_quota: number;
}

export interface OneApiToken {
  id: number;
  user_id: number;
  key: string;
  name: string;
  status: number;
  created_time: number;
  expired_time: number;
  remain_quota: number;
  used_quota: number;
}

// ── Helpers ────────────────────────────────────────────────────
export function emailToUsername(email: string): string {
  // one-api username max=12 chars
  const hash = crypto.createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 11);
  return `u${hash}`;
}

async function adminRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${ADMIN_TOKEN}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const json = (await res.json()) as OneApiResponse<T>;
  if (!json.success) throw new Error(`one-api ${path}: ${json.message}`);
  return json.data as T;
}

// ── User management (admin) ────────────────────────────────────
export async function searchUser(keyword: string): Promise<OneApiUser[]> {
  return await adminRequest<OneApiUser[]>(`/api/user/search?keyword=${encodeURIComponent(keyword)}`);
}

export async function findUserByEmail(email: string): Promise<OneApiUser | null> {
  const username = emailToUsername(email);
  const users = await searchUser(username);
  return users.find((u) => u.username === username) || null;
}

export async function createUser(opts: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<OneApiUser> {
  const username = emailToUsername(opts.email);
  await adminRequest("/api/user/", {
    method: "POST",
    body: JSON.stringify({
      username,
      password: opts.password,
      display_name: (opts.displayName || opts.email.split("@")[0]).slice(0, 20),
      email: opts.email.slice(0, 50),
    }),
  });
  const user = await findUserByEmail(opts.email);
  if (!user) throw new Error("User created but not findable");
  return user;
}

// Admin: update an existing user's password (used to migrate legacy
// password-based accounts to the magic-link deterministic password)
export async function adminUpdateUserPassword(userId: number, newPassword: string): Promise<void> {
  await adminRequest("/api/user/", {
    method: "PUT",
    body: JSON.stringify({ id: userId, password: newPassword }),
  });
}

// ── User session (act as user via login) ──────────────────────
export async function loginAs(email: string, password: string): Promise<{ user: OneApiUser; cookie: string }> {
  const username = emailToUsername(email);
  const res = await fetch(`${BASE_URL}/api/user/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const json = (await res.json()) as OneApiResponse<OneApiUser>;
  if (!json.success) throw new Error(json.message || "Login failed");
  const setCookies = res.headers.getSetCookie?.() || [];
  const cookie = setCookies.map((c: string) => c.split(";")[0]).join("; ");
  return { user: json.data!, cookie };
}

// ── Tokens (API keys) ─────────────────────────────────────────
export async function listTokens(cookie: string): Promise<OneApiToken[]> {
  const res = await fetch(`${BASE_URL}/api/token/?p=0`, { headers: { Cookie: cookie } });
  const json = (await res.json()) as OneApiResponse<OneApiToken[]>;
  return json.data || [];
}

export async function createToken(cookie: string, name: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      name: name.slice(0, 20),
      remain_quota: 500_000_000,
      expired_time: -1,
      unlimited_quota: true,
      model_limits_enabled: false,
      model_limits: "",
      allow_ips: "",
      group: "",
    }),
  });
  const json = (await res.json()) as OneApiResponse;
  if (!json.success) throw new Error(json.message || "Create token failed");
}

export async function deleteToken(cookie: string, id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/token/${id}`, {
    method: "DELETE",
    headers: { Cookie: cookie },
  });
  const json = (await res.json()) as OneApiResponse;
  if (!json.success) throw new Error(json.message || "Delete token failed");
}

// ── Usage logs ────────────────────────────────────────────────
export interface UsageLog {
  id: number;
  user_id: number;
  created_at: number;
  type: number;
  content: string;
  username: string;
  token_name: string;
  model_name: string;
  quota: number;
  prompt_tokens: number;
  completion_tokens: number;
}

export async function listUsageLogs(cookie: string, page = 0, pageSize = 50): Promise<UsageLog[]> {
  // type=2 means consume logs (skip topup/manage/system entries)
  const url = `${BASE_URL}/api/log/self/?p=${page}&page_size=${pageSize}&type=2`;
  const res = await fetch(url, { headers: { Cookie: cookie } });
  const json = (await res.json()) as OneApiResponse<UsageLog[] | { items: UsageLog[] }>;
  if (!json.success) return [];
  // Different one-api versions return either an array or an object with items
  const data = json.data;
  if (Array.isArray(data)) return data;
  return data?.items || [];
}

// ── User self info (balance, used quota) ──────────────────────
export async function getSelf(cookie: string): Promise<OneApiUser | null> {
  const res = await fetch(`${BASE_URL}/api/user/self`, { headers: { Cookie: cookie } });
  const json = (await res.json()) as OneApiResponse<OneApiUser>;
  return json.success ? json.data || null : null;
}

// ── Validate API key (used by /v1/messages proxy) ─────────────
export async function validateApiKey(key: string): Promise<boolean> {
  const cleaned = key.replace(/^cnapi-/, "").replace(/^sk-/, "");
  const res = await fetch(`${BASE_URL}/v1/models`, {
    headers: { Authorization: `Bearer sk-${cleaned}` },
  });
  return res.ok;
}

// ── Resolve user_id from API key (admin scope) ─────────────────
// one-api stores tokens with associated user_id. We hit admin /api/token/?key={key}
// to find which user owns this token. Used for usage attribution.
export async function lookupUserIdByKey(key: string): Promise<number | null> {
  const cleaned = key.replace(/^cnapi-/, "").replace(/^sk-/, "");
  try {
    const data = await adminRequest<OneApiToken[]>(
      `/api/token/search?keyword=${encodeURIComponent(cleaned.slice(0, 16))}`
    );
    const match = (data || []).find((t) => t.key === cleaned);
    return match?.user_id || null;
  } catch {
    return null;
  }
}
