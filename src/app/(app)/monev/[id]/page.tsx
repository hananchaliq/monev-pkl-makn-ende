"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useMonevStore } from "@/lib/store";
import { MonevForm } from "@/components/monev-form";

export default function MonevDetailPage() {
  const params = useParams<{ id: string }>();
  const { monev } = useMonevStore();
  const found = monev.find((m) => m.id === params.id);

  if (!found) {
    return (
      <div className="rounded-lg border border-border p-10 text-center space-y-3">
        <p className="font-display text-lg font-semibold text-ink">
          Laporan tidak ditemukan
        </p>
        <Link href="/monev" className="text-sm text-accent-text hover:underline">
          Kembali ke daftar monev
        </Link>
      </div>
    );
  }

  return <MonevForm initial={found} />;
}
