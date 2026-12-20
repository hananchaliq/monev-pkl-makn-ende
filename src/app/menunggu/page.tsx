"use client";

import Link from "next/link";
import { Clock, LogOut } from "lucide-react";
import { useMonevStore } from "@/lib/store";

export default function MenungguPage() {
  const { currentUser, logout } = useMonevStore();

  return (
    <div className="min-h-screen bg-surface-soft flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-8 space-y-5">
        <div className="w-10 h-10 rounded-full bg-warning-soft text-warning flex items-center justify-center">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Menunggu persetujuan admin
          </h1>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            Akun{" "}
            <span className="font-mono text-ink">
              {currentUser?.email ?? "Anda"}
            </span>{" "}
            saat ini berstatus{" "}
            <strong className="text-ink">
              {currentUser?.status === "disabled" ? "nonaktif" : "pending"}
            </strong>
            . Hubungi admin MAKN Ende untuk mengaktifkan akses evaluator.
          </p>
        </div>
        <div className="pt-2 flex items-center justify-between gap-3">
          <Link
            href="/login"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft"
          >
            <LogOut className="w-4 h-4" />
            Keluar & ganti akun
          </Link>
        </div>
      </div>
    </div>
  );
}
