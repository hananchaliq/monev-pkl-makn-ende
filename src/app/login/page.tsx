"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup } from "firebase/auth";
import { ShieldCheck, ArrowRight, AlertCircle } from "lucide-react";
import { getFirebaseClient, isFirebaseConfigured } from "@/lib/firebase/client";
import { KOP_RESMI } from "@/lib/instrument";
import { useMonevStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const { loginAsDemo } = useMonevStore();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      if (isFirebaseConfigured()) {
        const { auth, googleProvider } = getFirebaseClient();
        const cred = await signInWithPopup(auth, googleProvider);
        if (!cred.user.emailVerified) {
          setError("Akun Google harus memiliki email terverifikasi.");
          setLoading(false);
          return;
        }
        router.push("/dashboard");
      } else {
        // Fallback mode preview lokal tanpa kredensial produksi
        const user = loginAsDemo("admin@test.local");
        if (user?.status === "pending") router.push("/menunggu");
        else router.push("/dashboard");
      }
    } catch {
      setError("Gagal masuk dengan Google. Pastikan popup tidak diblokir browser.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSwitch = (email: string) => {
    const user = loginAsDemo(email);
    if (!user) return;
    if (user.status !== "active") {
      router.push("/menunggu");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface">
      {/* Panel Kiri 30% Gelap */}
      <aside className="lg:col-span-5 bg-ink text-white p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 border border-white/20 px-3 py-1 rounded text-xs font-mono tracking-wide">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span>MONEV PKL · TP 2026/2027</span>
          </div>
          <h1 className="font-display text-3xl lg:text-4xl font-semibold mt-8 leading-tight">
            Buku Catatan Lapangan Monitoring & Evaluasi PKL
          </h1>
          <p className="text-white/75 mt-4 leading-relaxed max-w-md">
            Digitalisasi instrumen kunjungan DUDI untuk tim evaluator dan admin{" "}
            {KOP_RESMI.baris3}. Dirancang tenang, jelas dibaca di lapangan, dan
            terhitung otomatis.
          </p>
        </div>
        <div className="mt-10 pt-6 border-t border-white/15 text-xs text-white/65 space-y-1">
          <p className="font-medium text-white/90">{KOP_RESMI.baris2}</p>
          <p>{KOP_RESMI.alamat}</p>
        </div>
      </aside>

      {/* Panel Kanan 60% Putih */}
      <main className="lg:col-span-7 flex items-center justify-center p-8 lg:p-12 bg-surface">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Masuk ke aplikasi
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Gunakan akun Google resmi yang telah didaftarkan dan disetujui admin.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft p-3 text-sm text-danger">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-md bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-text disabled:opacity-60"
          >
            <span>{loading ? "Memproses..." : "Masuk dengan Google"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="rounded-md border border-border bg-surface-soft p-4 space-y-3">
            <p className="text-xs font-semibold text-ink">
              Akses cepat mode preview / emulator (data fiktif)
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleDemoSwitch("admin@test.local")}
                className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2 text-left text-sm hover:border-accent"
              >
                <span>
                  <strong className="block text-ink">Admin</strong>
                  <span className="text-xs font-mono text-ink-muted">admin@test.local</span>
                </span>
                <span className="text-xs font-medium text-accent-text">Masuk</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoSwitch("evaluator1@test.local")}
                className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2 text-left text-sm hover:border-accent"
              >
                <span>
                  <strong className="block text-ink">Evaluator Aktif</strong>
                  <span className="text-xs font-mono text-ink-muted">evaluator1@test.local</span>
                </span>
                <span className="text-xs font-medium text-accent-text">Masuk</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoSwitch("baru@test.local")}
                className="flex items-center justify-between rounded border border-border bg-surface px-3 py-2 text-left text-sm hover:border-accent"
              >
                <span>
                  <strong className="block text-ink">Akun Pending</strong>
                  <span className="text-xs font-mono text-ink-muted">baru@test.local</span>
                </span>
                <span className="text-xs font-medium text-warning">Uji Pending</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
