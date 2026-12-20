"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FilePlus2, ArrowRight } from "lucide-react";
import { useMonevStore } from "@/lib/store";
import { formatScore, formatTanggalID } from "@/lib/utils";
import { KategoriBadge, StatusMonevBadge } from "@/components/status-badge";

export default function DashboardPage() {
  const { currentUser, monev } = useMonevStore();
  const isAdmin = currentUser?.role === "admin";

  const scopedMonev = isAdmin
    ? monev
    : monev.filter((m) => m.ownerUid === currentUser?.uid);

  const submitted = scopedMonev.filter((m) => m.status !== "draft");
  const drafts = scopedMonev.filter((m) => m.status === "draft");

  const validScores = submitted
    .map((m) => m.hasil.nilaiAkhir)
    .filter((n): n is number => typeof n === "number");
  const avgScore =
    validScores.length > 0
      ? validScores.reduce((a, b) => a + b, 0) / validScores.length
      : null;

  const openRekomCount = scopedMonev.reduce(
    (acc, m) => acc + m.rekomendasi.filter((r) => r.status !== "Selesai").length,
    0
  );

  const kategoriCounts = [
    "Sangat efektif",
    "Efektif",
    "Cukup efektif",
    "Kurang efektif",
  ].map((kat) => ({
    kategori: kat,
    jumlah: submitted.filter((m) => m.hasil.kategori === kat).length,
  }));

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
            Ringkasan Monitoring PKL
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            {isAdmin
              ? "Menampilkan seluruh laporan kunjungan DUDI MAKN Ende."
              : "Menampilkan laporan kunjungan yang Anda buat."}
          </p>
        </div>
        <Link
          href="/monev/baru"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-text transition"
        >
          <FilePlus2 className="w-4 h-4" />
          Isi Monev Baru
        </Link>
      </header>

      {/* Ringkasan KPI (4 kolom tegas tanpa dekorasi berlebihan) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-xs font-medium text-ink-muted">Total kunjungan</p>
          <p className="font-display text-3xl font-semibold text-ink tabular-nums mt-2">
            {scopedMonev.length}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-xs font-medium text-ink-muted">Rata-rata nilai akhir</p>
          <p className="font-display text-3xl font-semibold text-accent-text tabular-nums mt-2">
            {formatScore(avgScore)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-xs font-medium text-ink-muted">Draf saya</p>
          <p className="font-display text-3xl font-semibold text-ink tabular-nums mt-2">
            {drafts.length}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-xs font-medium text-ink-muted">Rekomendasi terbuka</p>
          <p className="font-display text-3xl font-semibold text-ink tabular-nums mt-2">
            {openRekomCount}
          </p>
        </div>
      </section>

      {/* Distribusi Kategori + Draf */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-lg border border-border bg-surface p-6">
          <h2 className="font-display text-lg font-semibold text-ink">
            Distribusi kategori efektivitas
          </h2>
          <p className="text-xs text-ink-muted mt-0.5 mb-5">
            Hanya menghitung laporan yang sudah dikirim.
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kategoriCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E3" vertical={false} />
                <XAxis
                  dataKey="kategori"
                  tick={{ fill: "#4A5550", fontSize: 12 }}
                  axisLine={{ stroke: "#E2E6E3" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#4A5550", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: "1px solid #E2E6E3",
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="jumlah" name="Jumlah" fill="#16A34A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-border bg-surface p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-ink">
              Laporan terbaru
            </h2>
            <Link
              href="/monev"
              className="text-xs font-medium text-accent-text hover:underline inline-flex items-center gap-1"
            >
              Lihat semua
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {scopedMonev.length === 0 ? (
            <div className="flex-1 flex items-center justify-center rounded border border-dashed border-border p-6 text-center">
              <p className="text-sm text-ink-muted">
                Belum ada laporan kunjungan. Mulai dengan menekan tombol Isi Monev Baru.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {scopedMonev.slice(0, 5).map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/monev/${item.id}`}
                    className="group flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink group-hover:text-accent-text truncate">
                        {item.muridNama}
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        {item.dudiNama} · {formatTanggalID(item.tanggal)}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <StatusMonevBadge status={item.status} />
                        <KategoriBadge kategori={item.hasil.kategori} />
                      </div>
                    </div>
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums shrink-0">
                      {formatScore(item.hasil.nilaiAkhir, 1)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
