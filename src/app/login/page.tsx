"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup, signInWithRedirect } from "firebase/auth";
import { AlertCircle, Lock, ShieldCheck } from "lucide-react";
import { getFirebaseClient } from "@/lib/firebase/client";
import { KOP_RESMI } from "@/lib/instrument";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const { auth, googleProvider } = getFirebaseClient();
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        setError("Akun Google harus memiliki alamat email yang terverifikasi.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (code === "auth/popup-blocked") {
        const { auth, googleProvider } = getFirebaseClient();
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      setError(
        "Tidak dapat masuk menggunakan Google. Periksa koneksi internet atau hubungi admin MAKN Ende."
      );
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
                <dt className="font-semibold text-white">Akses Terkelola</dt>
                <dd className="text-white/65 mt-0.5">
                  Pendaftaran DU/DI dan evaluator hanya diaktifkan melalui akun yang dibuat atau disetujui admin.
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

      {/* Panel Masuk (Putih 60%) */}
      <main className="lg:col-span-7 flex items-center justify-center p-8 lg:p-14 bg-surface">
        <div className="w-full max-w-sm space-y-7">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-ink tracking-tight">
              Masuk ke Portal
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Gunakan akun Google yang telah terdaftar oleh admin MAKN Ende untuk melanjutkan.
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

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink-soft disabled:opacity-60"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            <span>{loading ? "Memverifikasi akun..." : "Masuk dengan Google"}</span>
          </button>

          <p className="text-[11px] text-ink-muted leading-relaxed border-t border-border pt-5">
            Dengan masuk, Anda menyetujui pencatatan aktivitas login dan pengelolaan
            data evaluasi sesuai kebijakan {KOP_RESMI.baris3}.
          </p>
        </div>
      </main>
    </div>
  );
}
