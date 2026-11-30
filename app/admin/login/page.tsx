"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      setError("Contraseña incorrecta");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <form
        onSubmit={onSubmit}
        className="bg-white border border-gold/40 rounded-md p-8 w-full max-w-sm flex flex-col gap-4"
      >
        <h1 className="font-display text-2xl text-emerald-mid text-center">Panel de administración</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          className="border border-neutral-300 rounded px-3 py-2 font-sans"
          autoFocus
        />
        {error && <p className="text-red-600 text-sm font-sans">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="bg-emerald-mid text-cream rounded px-3 py-2 font-label tracking-widest text-sm uppercase disabled:opacity-50"
        >
          Entrar
        </button>
      </form>
    </main>
  );
}
