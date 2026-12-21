"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  Database,
  FilePlus2,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { useMonevStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Beranda",
    subtitle: "Ringkasan monitoring & evaluasi PKL · TP 2026/2027",
  },
  "/monev": {
    title: "Daftar Monev",
    subtitle: "Seluruh laporan kunjungan & evaluasi DU/DI",
  },
  "/monev/baru": {
    title: "Formulir Monev PKL",
    subtitle: "Instrumen resmi PPLG & DKV · Skala 1–5",
  },
  "/rekap": {
    title: "Rekap & Analitik",
    subtitle: "Agregasi skor per DU/DI & ekspor CSV",
  },
  "/master": {
    title: "Master Data",
    subtitle: "Kelola DU/DI, murid PKL, dan kompetensi keahlian",
  },
  "/pengguna": {
    title: "Kelola Pengguna",
    subtitle: "Perwakilan DU/DI, peran, dan status akses",
  },
  "/pengaturan": {
    title: "Pengaturan Instrumen",
    subtitle: "Modifikasi soal indikator, bobot, dan ambang kategori",
  },
  "/audit": {
    title: "Audit Log",
    subtitle: "Catatan aktivitas sistem append-only",
  },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, hydrated, logout } = useMonevStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) {
      router.replace("/login");
    } else if (currentUser.status !== "active") {
      router.replace("/menunggu");
    }
  }, [hydrated, currentUser, router]);

  if (!hydrated || !currentUser || currentUser.status !== "active") {
    return (
      <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#0A0A0B] flex items-center justify-center p-6">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Memuat ruang kerja...
        </p>
      </div>
    );
  }

  const isAdmin = currentUser.role === "admin";
  const roleSubtitle = isAdmin ? "Panel Admin" : "Portal DU/DI";

  const mainNav = [
    { href: "/dashboard", label: "Beranda", icon: LayoutDashboard, show: true },
    { href: "/monev", label: "Daftar Monev", icon: ClipboardList, show: true },
    { href: "/monev/baru", label: "Isi Monev Baru", icon: FilePlus2, show: true },
    { href: "/rekap", label: "Rekap & Analitik", icon: BarChart3, show: isAdmin },
  ].filter((n) => n.show);

  const masterNav = [
    { href: "/master", label: "Master Data", icon: Database, show: isAdmin },
    { href: "/pengguna", label: "Pengguna", icon: Users, show: isAdmin },
    { href: "/pengaturan", label: "Pengaturan Soal", icon: Settings, show: isAdmin },
    { href: "/audit", label: "Audit Log", icon: History, show: isAdmin },
  ].filter((n) => n.show);

  const pageMeta =
    PAGE_TITLES[pathname] ??
    (pathname.startsWith("/monev/") && pathname.endsWith("/cetak")
      ? { title: "Cetak Instrumen", subtitle: "Format resmi berkop MAKN Ende" }
      : pathname.startsWith("/monev/")
        ? { title: "Detail Monev PKL", subtitle: "Formulir instrumen skala 1–5" }
        : { title: "Monev PKL", subtitle: "MAKN Ende · TP 2026/2027" });

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const renderNavLink = (item: {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
  }) => {
    const Icon = item.icon;
    const isActive =
      pathname === item.href ||
      (item.href !== "/dashboard" &&
        item.href !== "/monev" &&
        pathname.startsWith(item.href));

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setSidebarOpen(false)}
        className={cn(
          "motion-nav relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium",
          isActive
            ? "bg-[#1A1A1E] font-semibold text-white before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r before:bg-green-500"
            : "text-zinc-400 hover:bg-white/5 hover:text-white"
        )}
      >
        <Icon
          className={cn(
            "h-[18px] w-[18px] shrink-0",
            isActive ? "text-green-500" : ""
          )}
        />
        <span>{item.label}</span>
      </Link>
    );
  };

  const sidebarInner = (
    <div className="flex h-full flex-col bg-[#111113] text-zinc-100 dark:bg-[#0E0E10]">
      {/* Brand Header */}
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-zinc-800 px-5">
        <Link
          href="/dashboard"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-600 font-display text-sm font-extrabold text-white">
            M
          </span>
          <div className="min-w-0">
            <div className="font-display truncate text-[15px] font-bold leading-tight tracking-tight text-white">
              MAKN Ende
            </div>
            <div className="truncate text-[11.5px] text-zinc-400">
              {roleSubtitle} · Monev PKL
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup navigasi"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav
        className="sidebar-scroll flex-1 space-y-6 overflow-y-auto px-3.5 py-5"
        aria-label="Navigasi utama"
      >
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[11px] font-semibold text-zinc-500">
            Utama
          </div>
          {mainNav.map(renderNavLink)}
        </div>

        {masterNav.length > 0 && (
          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[11px] font-semibold text-zinc-500">
              Data Master &amp; Pengaturan
            </div>
            {masterNav.map(renderNavLink)}
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="shrink-0 space-y-3 border-t border-zinc-800 px-4 py-4">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="truncate font-medium text-zinc-300">
            {currentUser.displayName}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
            Aktif
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="motion-press flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-[#18181C] px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar Sistem
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F7F7] text-zinc-950 transition-colors duration-200 dark:bg-[#0A0A0B] dark:text-zinc-50">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="no-print motion-fade fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Sidebar */}
      <aside
        className={cn(
          "no-print fixed inset-y-0 left-0 z-50 w-[264px] transform border-r border-zinc-800 transition-transform duration-200 ease-out lg:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Navigasi mobile"
      >
        {sidebarInner}
      </aside>

      {/* Desktop Sidebar (30% Deep Matte Black Anchor) */}
      <aside className="no-print sticky top-0 hidden h-screen w-[264px] shrink-0 border-r border-zinc-800 lg:block">
        {sidebarInner}
      </aside>

      {/* Right Workspace (60% Pure White / Carbon Dark) */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur dark:border-zinc-800 dark:bg-[#121215]/95 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="motion-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="font-display truncate text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-[18px]">
                {pageMeta.title}
              </div>
              <p className="hidden truncate text-xs text-zinc-500 dark:text-zinc-400 sm:block">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm font-semibold text-zinc-900 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-100">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-950 text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
                {currentUser.displayName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden max-w-36 truncate sm:inline">
                {currentUser.displayName}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 sm:px-7 sm:py-7">
          <div key={pathname} className="motion-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
