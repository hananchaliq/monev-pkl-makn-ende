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
import { useMonevStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, hydrated, logout } = useMonevStore();
  const [mobileOpen, setMobileOpen] = useState(false);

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
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <p className="text-sm text-ink-muted">Memuat ruang kerja...</p>
      </div>
    );
  }

  const isAdmin = currentUser.role === "admin";

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/monev", label: "Daftar Monev", icon: ClipboardList, show: true },
    { href: "/monev/baru", label: "Isi Monev Baru", icon: FilePlus2, show: true },
    { href: "/rekap", label: "Rekap & Analitik", icon: BarChart3, show: isAdmin },
    { href: "/master", label: "Master Data", icon: Database, show: isAdmin },
    { href: "/pengguna", label: "Pengguna", icon: Users, show: isAdmin },
    { href: "/pengaturan", label: "Pengaturan", icon: Settings, show: isAdmin },
    { href: "/audit", label: "Audit Log", icon: History, show: isAdmin },
  ].filter((n) => n.show);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col lg:flex-row">
      {/* Mobile Header (no-print) */}
      <header className="no-print lg:hidden sticky top-0 z-40 bg-ink text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
        <div>
          <span className="font-display font-semibold text-base tracking-tight">
            Monev PKL
          </span>
          <span className="ml-2 text-xs text-white/70">MAKN Ende</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          className="p-2 rounded hover:bg-ink-soft"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setMobileOpen(false)}
          className="no-print lg:hidden fixed inset-0 z-40 bg-ink/50"
        />
      )}

      {/* Sidebar 30% Gelap (no-print) */}
      <aside
        className={cn(
          "no-print bg-ink text-white lg:w-64 lg:shrink-0 flex flex-col justify-between border-r border-ink-soft",
          mobileOpen ? "fixed inset-y-0 left-0 z-50 w-64" : "hidden lg:flex"
        )}
      >
        <div>
          <div className="px-6 py-6 border-b border-white/10">
            <p className="font-display text-lg font-semibold tracking-tight">
              Monev PKL
            </p>
            <p className="text-xs text-white/65 mt-0.5">
              MAKN Ende · TP 2026/2027
            </p>
          </div>
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  item.href !== "/monev" &&
                  pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition",
                    active
                      ? "bg-accent text-white font-medium"
                      : "text-white/80 hover:bg-ink-soft hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="text-xs">
            <p className="font-medium text-white truncate">
              {currentUser.displayName}
            </p>
            <p className="text-white/60 font-mono truncate">{currentUser.email}</p>
            <span className="inline-block mt-1 rounded bg-ink-soft px-2 py-0.5 text-[11px] text-white/85 capitalize">
              Peran: {currentUser.role}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-md border border-white/20 px-3 py-2 text-xs text-white/85 hover:bg-ink-soft"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar / Ganti akun
          </button>
        </div>
      </aside>

      {/* Main Content 60% Putih */}
      <main className="flex-1 min-w-0 bg-surface">
        <div className="max-w-6xl mx-auto px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
