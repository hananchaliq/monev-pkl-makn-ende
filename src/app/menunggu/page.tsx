"use client";

import Link from "next/link";
import { Clock, LogOut } from "lucide-react";
import { BrandLogos } from "@/components/brand-logos";
import { ThemeToggle } from "@/components/theme-toggle";
import { useMonevStore } from "@/lib/store";

export default function MenungguPage() {
  const { currentUser, logout } = useMonevStore();

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#F7F7F7] p-6 text-zinc-950 transition-colors duration-200 dark:bg-[#0A0A0B] dark:text-zinc-50">
      <div className="absolute right-6 top-6">
        <ThemeToggle />
      </div>

      <div className="motion-enter w-full max-w-md space-y-5 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-[#121215]">
        <div className="flex items-center justify-between gap-3">
          <BrandLogos size="md" />
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Clock className="h-5 w-5" />
          </div>
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
            Menunggu{" "}
            <span className="font-editorial font-semibold text-amber-600 dark:text-amber-400">
              Persetujuan Admin
            </span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Akun{" "}
            <span className="font-mono font-semibold text-zinc-950 dark:text-white">
              {currentUser?.email ?? "Anda"}
            </span>{" "}
            saat ini berstatus{" "}
            <strong className="text-zinc-950 dark:text-white">
              {currentUser?.status === "disabled" ? "nonaktif" : "pending"}
            </strong>
            . Hubungi admin MAKN Ende untuk mengaktifkan akses.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/login"
            onClick={logout}
            className="motion-press inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <LogOut className="h-4 w-4" />
            Keluar &amp; ganti akun
          </Link>
        </div>
      </div>
    </div>
  );
}
