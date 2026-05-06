"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [debugLink, setDebugLink] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, inviteCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        // If the server says we need an invite code, surface the field
        if (data.needs_invite) {
          setShowInvite(true);
          setError(data.error || "Invite code required.");
          return;
        }
        throw new Error(data.error || "Failed");
      }
      if (data.redirect) {
        router.push(data.redirect);
        return;
      }
      if (data.debug_link) setDebugLink(data.debug_link);
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">CN</div>
            <span className="font-bold text-2xl tracking-tight">CNAPI</span>
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
          {sent ? (
            <>
              <h1 className="text-2xl font-bold mb-2">Check your inbox</h1>
              <p className="text-gray-400 text-sm mb-6">
                We sent a sign-in link to <span className="text-white font-mono">{email}</span>.
                The link expires in 15 minutes.
              </p>

              {debugLink && (
                <div className="bg-yellow-950/40 border border-yellow-800/50 rounded-xl p-4 mb-4">
                  <div className="text-xs font-bold text-yellow-300 mb-2">⚠ Email delivery limited until cnapi.io is verified — use this link directly:</div>
                  <a href={debugLink} className="text-blue-400 text-xs break-all underline">
                    {debugLink}
                  </a>
                </div>
              )}

              <button
                onClick={() => { setSent(false); setDebugLink(null); }}
                className="text-gray-500 hover:text-gray-300 text-sm"
              >
                ← Use a different email
              </button>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold mb-2">Welcome to CNAPI</h1>
              <p className="text-gray-400 text-sm mb-6">
                Enter your email and we&apos;ll send you a sign-in link.
              </p>

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 block">Email</label>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Invite code: collapsed by default, expanded after server says it's required */}
                {showInvite ? (
                  <div>
                    <label className="text-xs font-medium text-gray-400 mb-1.5 block">
                      Invite code <span className="text-blue-400">(required for new accounts)</span>
                    </label>
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Enter your invite code"
                      autoFocus
                      autoComplete="off"
                      className="w-full bg-gray-800 border border-blue-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowInvite(true)}
                    className="text-xs text-gray-500 hover:text-gray-300"
                  >
                    Have an invite code?
                  </button>
                )}

                {error && <div className="text-red-400 text-sm">{error}</div>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-colors"
                >
                  {loading ? "Sending link..." : "Send sign-in link"}
                </button>
              </form>

              <p className="text-xs text-gray-500 mt-4 text-center">
                Existing accounts log in automatically.<br />
                New accounts need an invite code during beta.
              </p>
            </>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          By signing in you agree to our <Link href="/terms" className="text-gray-400 hover:underline">Terms</Link>.
        </p>
      </div>
    </main>
  );
}
