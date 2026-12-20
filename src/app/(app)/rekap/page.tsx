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

  const kesenjanganCounts = useMemo(() => {
    const map: Record<string, number> = {
      Sesuai: 0,
      "Perlu diperkuat": 0,
      "Perlu ditinjau": 0,
      "Perlu ditambahkan": 0,
    };
    submitted.forEach((m) => {
      m.sinkronisasi.forEach((s) => {
        map[s.status] = (map[s.status] ?? 0) + 1;
      });
    });
    return Object.entries(map);
  }, [submitted]);

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  const handleExportCsv = () => {
    downloadCsv(
      "rekap-monev-pkl-makn-ende.csv",
      [
        "ID",
        "Tanggal",
        "Murid",
        "NIS",
        "Kelas",
        "Kompetensi",
        "DUDI",
        "Status",
        "Hard Skill",
        "Soft Skill",
        "Sinkronisasi",
        "Kualitas PKL",
        "Nilai Akhir",
        "Kategori",
      ],
      submitted.map((m) => [
        m.id,
        m.tanggal,
        m.muridNama,
        m.muridNis,
        m.muridKelas,
        m.kompetensiKeahlian,
        m.dudiNama,
        m.status,
        formatScore(m.hasil.hardSkill),
        formatScore(m.hasil.softSkill),
        formatScore(m.hasil.sinkronisasi),
        formatScore(m.hasil.kualitasPkl),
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
            Ringkasan nilai per DUDI, peta kesenjangan kurikulum, dan ekspor CSV aman.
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

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-lg border border-border overflow-hidden">
          <div className="bg-surface-soft px-5 py-3 border-b border-border">
            <h2 className="font-display text-base font-semibold text-ink">
              Rata-rata Nilai per DUDI
            </h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-ink-muted">
                <th className="px-5 py-2.5">DUDI / Instansi</th>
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
        </div>

        <div className="lg:col-span-5 rounded-lg border border-border p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-ink">
            Peta Kesenjangan Kurikulum
          </h2>
          <p className="text-xs text-ink-muted">
            Frekuensi status sinkronisasi dari seluruh laporan terkirim.
          </p>
          <ul className="space-y-3">
            {kesenjanganCounts.map(([status, count]) => (
              <li key={status} className="flex items-center justify-between text-sm">
                <span className="text-ink">{status}</span>
                <span className="font-mono font-semibold text-ink tabular-nums bg-surface-soft border border-border px-2.5 py-0.5 rounded">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        </div>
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
              <th className="px-4 py-2.5">Murid</th>
              <th className="px-4 py-2.5">DUDI</th>
              <th className="px-4 py-2.5 text-right">Hard</th>
              <th className="px-4 py-2.5 text-right">Soft</th>
              <th className="px-4 py-2.5 text-right">Sink</th>
              <th className="px-4 py-2.5 text-right">PKL</th>
              <th className="px-4 py-2.5 text-right">Akhir</th>
              <th className="px-4 py-2.5">Kategori</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {submitted.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-2.5 font-medium text-ink">{m.muridNama}</td>
                <td className="px-4 py-2.5 text-ink-muted">{m.dudiNama}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatScore(m.hasil.hardSkill, 1)}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatScore(m.hasil.softSkill, 1)}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatScore(m.hasil.sinkronisasi, 1)}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatScore(m.hasil.kualitasPkl, 1)}</td>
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
