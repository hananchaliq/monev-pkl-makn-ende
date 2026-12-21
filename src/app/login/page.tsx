"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { getFirebaseClient } from "@/lib/firebase/client";
import { KOP_RESMI } from "@/lib/instrument";
import { useMonevStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const { loginAsDemo } = useMonevStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Masukkan email/username dan kata sandi.");
      return;
    }

    setLoading(true);
    try {
      const { auth } = getFirebaseClient();
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      const matched = loginAsDemo(cleanEmail);
      if (matched && matched.status !== "active") {
        router.push("/menunggu");
        return;
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/user-not-found" ||
        code === "auth/wrong-password"
      ) {
        setError("Email atau kata sandi tidak sesuai.");
      } else if (code === "auth/too-many-requests") {
        setError("Terlalu banyak percobaan gagal. Coba beberapa menit lagi.");
      } else if (code === "auth/operation-not-allowed") {
        setError(
          "Login Email/Password belum diaktifkan di Firebase Authentication. Hubungi admin."
        );
      } else if (code === "auth/api-key-not-valid" || code === "auth/invalid-api-key") {
        setError(
          "Konfigurasi Firebase (NEXT_PUBLIC_FIREBASE_API_KEY) belum terpasang di Vercel."
        );
      } else {
        setError(
          `Gagal masuk${code ? ` (${code})` : ""}. Periksa konfigurasi Firebase dan coba kembali.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface">
      {/* Panel Identitas Resmi (Gelap 30%) */}
      <aside className="lg:col-span-5 bg-ink text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 border border-white/15 bg-ink-soft px-3 py-1.5 rounded text-xs font-mono tracking-wide">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span>MONEV PKL · TP 2026/2027</span>
          </div>

          <h1 className="font-display text-3xl lg:text-4xl font-semibold mt-10 leading-[1.15] tracking-tight">
            Sistem Monitoring dan Evaluasi PKL
          </h1>
          <p className="text-white/75 mt-5 text-sm leading-relaxed max-w-md">
            Portal resmi pengisian, rekapitulasi, dan pengesahan instrumen
            monitoring Praktik Kerja Lapangan untuk program keahlian{" "}
            <strong className="text-white font-medium">PPLG</strong> dan{" "}
            <strong className="text-white font-medium">DKV</strong>.
          </p>

          <dl className="mt-10 space-y-3 border-t border-white/10 pt-6 text-xs">
            <div className="flex items-start gap-3">
              <Lock className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <dt className="font-semibold text-white">Akun Dikelola Admin</dt>
                <dd className="text-white/65 mt-0.5">
                  Seluruh akun DU/DI dan evaluator dibuat langsung oleh admin MAKN Ende. Tidak ada pendaftaran mandiri.
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <footer className="mt-12 pt-6 border-t border-white/10 text-xs text-white/65 space-y-1">
          <p className="font-semibold text-white/90">{KOP_RESMI.baris3}</p>
          <p>{KOP_RESMI.baris2}</p>
          <p>{KOP_RESMI.alamat}</p>
        </footer>
      </aside>

      {/* Panel Masuk Email & Password (Putih 60%) */}
      <main className="lg:col-span-7 flex items-center justify-center p-8 lg:p-14 bg-surface">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-ink tracking-tight">
              Masuk ke Portal
            </h2>
            <p className="text-sm text-ink-muted">
              Gunakan email dan kata sandi yang diberikan oleh admin MAKN Ende.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-danger/30 bg-danger-soft p-3.5 text-xs text-danger leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Email</span>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@maknende.sch.id"
                className="w-full rounded-md border border-border bg-surface text-ink px-3.5 py-2.5"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ink">Kata Sandi</span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-md border border-border bg-surface text-ink pl-3.5 pr-10 py-2.5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink-soft disabled:opacity-60"
          >
            {loading ? "Memverifikasi akun..." : "Masuk"}
          </button>

          <p className="text-[11px] text-ink-muted leading-relaxed border-t border-border pt-5">
            Belum memiliki akun atau lupa kata sandi? Hubungi tim admin PKL {KOP_RESMI.baris3}.
          </p>
        </form>
      </main>
    </div>
  );
}
