"use client";

import { useMemo } from "react";
import { Download } from "lucide-react";
import { downloadCsv } from "@/lib/export-utils";
import { useMonevStore } from "@/lib/store";
import { formatScore } from "@/lib/utils";
import { KategoriBadge } from "@/components/status-badge";

export default function RekapPage() {
  const { currentUser, monev, dudi, addAudit } = useMonevStore();
  const submitted = useMemo(() => monev.filter((m) => m.status !== "draft"), [monev]);

  const perDudi = useMemo(() => {
    return dudi.map((d) => {
      const rows = submitted.filter((m) => m.dudiId === d.id);
      const scores = rows
        .map((r) => r.hasil.nilaiAkhir)
        .filter((n): n is number => typeof n === "number");
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
      return { dudi: d.nama, jumlah: rows.length, rataRata: avg };
    });
  }, [dudi, submitted]);

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  const handleExportCsv = () => {
    downloadCsv(
      "rekap-monev-pkl-makn-ende.csv",
      [
        "ID",
        "Tanggal Monitoring",
        "Siswa",
        "NIS",
        "Kelas",
        "Kompetensi",
        "Bidang DKV",
        "DU/DI",
        "Status",
        "Monitoring Umum (1-5)",
        "Kompetensi (1-5)",
        "Sikap Kerja (1-5)",
        "Nilai Akhir",
        "Kategori",
      ],
      submitted.map((m) => [
        m.id,
        m.tanggal,
        m.muridNama,
        m.muridNis,
        m.muridKelas,
        m.kompetensiKode,
        m.bidangDkv,
        m.dudiNama,
        m.status,
        formatScore(m.hasil.monitoringUmum),
        formatScore(m.hasil.kompetensi),
        formatScore(m.hasil.sikapKerja),
        formatScore(m.hasil.nilaiAkhir),
        m.hasil.kategori ?? "",
      ])
    );
    addAudit("EXPORT_CSV", "rekap", `Ekspor ${submitted.length} baris rekap monev.`);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
            Rekap & Analitik
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Ringkasan nilai per DU/DI dan ekspor CSV aman (skala 1–5, bobot 20/60/20).
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-text"
        >
          <Download className="w-4 h-4" />
          Ekspor CSV
        </button>
      </header>

      <section className="rounded-lg border border-border overflow-hidden">
        <div className="bg-surface-soft px-5 py-3 border-b border-border">
          <h2 className="font-display text-base font-semibold text-ink">
            Rata-rata Nilai per DU/DI
          </h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border text-xs text-ink-muted">
              <th className="px-5 py-2.5">DU/DI / Instansi</th>
              <th className="px-5 py-2.5 text-right">Kunjungan</th>
              <th className="px-5 py-2.5 text-right">Rata-rata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {perDudi.map((row) => (
              <tr key={row.dudi}>
                <td className="px-5 py-3 font-medium text-ink">{row.dudi}</td>
                <td className="px-5 py-3 text-right font-mono tabular-nums">{row.jumlah}</td>
                <td className="px-5 py-3 text-right font-mono font-semibold text-accent-text tabular-nums">
                  {formatScore(row.rataRata, 1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-lg border border-border overflow-x-auto">
        <div className="bg-surface-soft px-5 py-3 border-b border-border">
          <h2 className="font-display text-base font-semibold text-ink">
            Daftar Rekap Laporan Terkirim
          </h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border text-xs text-ink-muted">
              <th className="px-4 py-2.5">Siswa</th>
              <th className="px-4 py-2.5">Kompetensi</th>
              <th className="px-4 py-2.5">DU/DI</th>
              <th className="px-4 py-2.5 text-right">Umum</th>
              <th className="px-4 py-2.5 text-right">Komp</th>
              <th className="px-4 py-2.5 text-right">Sikap</th>
              <th className="px-4 py-2.5 text-right">Akhir</th>
              <th className="px-4 py-2.5">Kategori</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {submitted.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-2.5 font-medium text-ink">{m.muridNama}</td>
                <td className="px-4 py-2.5 text-xs text-ink-muted">
                  {m.kompetensiKode}
                  {m.bidangDkv ? ` · ${m.bidangDkv}` : ""}
                </td>
                <td className="px-4 py-2.5 text-ink-muted">{m.dudiNama}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatScore(m.hasil.monitoringUmum, 1)}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatScore(m.hasil.kompetensi, 1)}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatScore(m.hasil.sikapKerja, 1)}</td>
                <td className="px-4 py-2.5 text-right font-mono font-semibold text-ink tabular-nums">{formatScore(m.hasil.nilaiAkhir, 1)}</td>
                <td className="px-4 py-2.5"><KategoriBadge kategori={m.hasil.kategori} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
