"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { BrandLogos } from "@/components/brand-logos";
import { ThemeToggle } from "@/components/theme-toggle";
import { getFirebaseClient } from "@/lib/firebase/client";
import { KOP_RESMI } from "@/lib/instrument";
import { useMonevStore } from "@/lib/store";

const LOGIN_ROLES = [
  {
    id: "dudi",
    label: "Mentor DU/DI",
    emailLabel: "Email Mentor DU/DI",
    title: "Masuk Portal DU/DI",
    placeholder: "wabi@monevpkl.local",
  },
  {
    id: "admin",
    label: "Admin",
    emailLabel: "Email Administrator",
    title: "Masuk Panel Admin",
    placeholder: "admin@local.test",
  },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const { loginAsDemo } = useMonevStore();
  const [roleTab, setRoleTab] = useState<"dudi" | "admin">("dudi");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const activeRole =
    LOGIN_ROLES.find((r) => r.id === roleTab) ?? LOGIN_ROLES[0];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Masukkan email dan kata sandi.");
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
      } else if (
        code === "auth/api-key-not-valid" ||
        code === "auth/invalid-api-key"
      ) {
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
    <div className="min-h-screen bg-white text-zinc-950 transition-colors duration-200 dark:bg-[#0A0A0B] dark:text-zinc-50">
      <div className="motion-enter grid min-h-screen grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: 30% DEEP MATTE BLACK INSTITUTIONAL ANCHOR + LIVING MOTION BACKDROP */}
        <aside className="relative flex flex-col justify-between gap-10 overflow-hidden border-b border-zinc-800 bg-[#111113] px-6 py-8 text-zinc-50 dark:bg-[#0C0C0E] sm:px-10 lg:col-span-5 lg:border-b-0 lg:border-r lg:px-14 lg:py-12">
          {/* Atmospheric GPU Motion Backdrop (exact parity with HeroAnimatedBackdrop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="makn-arch-grid-dark absolute inset-0 opacity-80 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_40%,#000_48%,transparent_100%)]" />
            <div
              className="hero-aura-a absolute -right-24 -top-24 h-80 w-80 rounded-full blur-[88px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(34, 197, 94, 0.24) 0%, rgba(22, 163, 74, 0.08) 50%, transparent 72%)",
              }}
            />
            <div
              className="hero-aura-b absolute -bottom-24 -left-24 h-72 w-72 rounded-full blur-[84px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(21, 128, 61, 0.18) 0%, transparent 70%)",
              }}
            />
            <svg
              viewBox="0 0 600 800"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full opacity-75"
            >
              <path
                d="M-60 640 C 120 520, 260 680, 420 510 C 520 400, 580 430, 660 320"
                stroke="#22C55E"
                strokeOpacity="0.18"
                strokeWidth="1.2"
              />
              <path
                d="M-60 640 C 120 520, 260 680, 420 510 C 520 400, 580 430, 660 320"
                stroke="#22C55E"
                strokeOpacity="0.6"
                strokeWidth="2"
                strokeLinecap="round"
                className="hero-beam-flow"
              />
              <path
                d="M-40 160 C 140 240, 280 120, 460 220 C 540 265, 600 200, 660 150"
                stroke="#16A34A"
                strokeOpacity="0.4"
                strokeWidth="1.5"
                strokeLinecap="round"
                className="hero-beam-flow-slow"
              />
              <g className="hero-pulse-node">
                <circle cx="420" cy="510" r="7" fill="#22C55E" fillOpacity="0.18" />
                <circle cx="420" cy="510" r="2.6" fill="#22C55E" />
              </g>
            </svg>
            <div className="hero-orbit-slow absolute -right-12 bottom-24 hidden h-36 w-36 rounded-full border border-green-500/20 lg:block">
              <div className="absolute inset-4 rounded-full border border-dashed border-white/10" />
              <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.8)]" />
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandLogos size="md" />
              <div>
                <div className="font-display text-sm font-bold tracking-tight text-white sm:text-[15px]">
                  MAKN Ende
                </div>
                <div className="text-xs text-zinc-400">
                  Kementerian Agama RI
                </div>
              </div>
            </div>

            <div className="lg:hidden">
              <ThemeToggle />
            </div>
          </div>

          <div className="relative z-10 my-auto py-4 lg:py-0">
            <div className="font-mono-label mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold text-zinc-300">
              <span className="h-3.5 w-[2.5px] rounded-full bg-green-500" />
              <span>Madrasah Aliyah Kejuruan Negeri Ende</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold leading-[1.12] tracking-[-0.03em] text-white sm:text-[36px]">
              Sistem Monitoring &amp;{" "}
              <span className="font-editorial font-semibold tracking-[-0.015em] text-green-400">
                Evaluasi PKL.
              </span>
            </h1>
            <p className="mt-3.5 max-w-md text-sm leading-relaxed text-zinc-400">
              Akses terpadu untuk mentor DU/DI dan administrator MAKN Ende dalam
              pengisian, rekapitulasi, dan pengesahan instrumen PKL program
              keahlian <strong className="text-white">PPLG</strong> dan{" "}
              <strong className="text-white">DKV</strong>.
            </p>

            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-zinc-800 pt-5">
              <div>
                <div className="num-clean text-lg font-bold text-green-400 sm:text-xl">
                  Skala 1–5
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                  20 / 60 / 20%
                </div>
              </div>
              <div>
                <div className="num-clean text-lg font-bold text-white sm:text-xl">
                  2 Jurusan
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                  PPLG · DKV
                </div>
              </div>
              <div>
                <div className="font-display text-lg font-bold text-white sm:text-xl">
                  Real-time
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                  Cloud Firestore
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 hidden text-xs text-zinc-500 lg:block">
            &copy; 2026 {KOP_RESMI.baris3} · {KOP_RESMI.tahunPelajaran}
          </div>
        </aside>

        {/* RIGHT COLUMN: 60% PURE WHITE / CARBON FORM WORKSPACE */}
        <main className="relative flex flex-col items-center justify-center bg-white px-6 py-10 dark:bg-[#121215] sm:px-10 lg:col-span-7 lg:px-14">
          <div className="absolute right-6 top-6 hidden items-center gap-3 lg:flex">
            <ThemeToggle />
          </div>

          <div className="w-full max-w-[400px]">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-zinc-950 dark:text-white">
                {activeRole.title}
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Pilih peran akun lalu masukkan email dan kata sandi terdaftar.
              </p>
            </div>

            {/* ROLE SWITCHER: 30% HIGH-CONTRAST BLACK/WHITE ACTIVE TAB */}
            <div
              className="mb-6 grid grid-cols-2 gap-1 rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-[#1A1A1F]"
              role="tablist"
              aria-label="Pilih peran akun"
            >
              {LOGIN_ROLES.map((role) => {
                const active = roleTab === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setRoleTab(role.id)}
                    className={`motion-press cursor-pointer rounded-md py-2 text-[13px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 ${
                      active
                        ? "bg-zinc-950 text-white shadow-xs dark:bg-zinc-50 dark:text-zinc-950"
                        : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                    }`}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-400"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  {activeRole.emailLabel}
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  autoFocus
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={activeRole.placeholder}
                  className="block h-11 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition focus:border-green-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-700/20 dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-green-500 dark:focus:ring-green-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="block h-11 w-full rounded-lg border border-zinc-300 bg-zinc-50 pl-3.5 pr-11 text-sm text-zinc-950 placeholder:text-zinc-400 transition focus:border-green-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-700/20 dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-green-500 dark:focus:ring-green-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* 10% SHARP GREEN PRIMARY CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="motion-press inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-green-600 dark:hover:bg-green-700 dark:focus-visible:ring-offset-[#121215]"
                >
                  {loading ? "Memverifikasi..." : "Masuk Sistem"}
                </button>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-[#17171B] dark:text-zinc-400">
                Belum punya akun? Akun <strong>Mentor DU/DI</strong> dibuat
                langsung oleh Administrator {KOP_RESMI.baris3}.
              </div>
            </form>
          </div>

          <p className="mt-8 text-center text-xs text-zinc-500 lg:hidden">
            &copy; 2026 MAKN Ende · Sistem Monitoring &amp; Evaluasi PKL
          </p>
        </main>
      </div>
    </div>
  );
}
