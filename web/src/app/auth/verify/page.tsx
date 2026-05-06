"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      setError("Missing token in URL");
      return;
    }
    fetch(`/api/auth/verify?token=${encodeURIComponent(token)}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, ...d })))
      .then((data) => {
        if (data.ok) {
          router.push("/dashboard");
        } else {
          setError(data.error || "Verification failed");
        }
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [params, router]);

  if (error) {
    return (
      <div className="text-center max-w-md">
        <h1 className="text-2xl font-bold text-red-400 mb-2">Link invalid</h1>
        <p className="text-gray-400 mb-6">{error}</p>
        <Link href="/login" className="inline-block bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold">
          Get a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="inline-block animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      <p className="mt-6 text-gray-400">Signing you in...</p>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-gray-400">Loading...</div>}>
        <VerifyContent />
      </Suspense>
    </main>
  );
}
