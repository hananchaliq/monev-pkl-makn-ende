"use client";

import { useMemo } from "react";
import { Download } from "lucide-react";
import { KategoriBadge } from "@/components/status-badge";
import { downloadCsv } from "@/lib/export-utils";
import { useMonevStore } from "@/lib/store";
import { formatScore } from "@/lib/utils";

export default function RekapPage() {
  const { currentUser, monev, dudi, addAudit } = useMonevStore();
  const submitted = useMemo(
    () => monev.filter((m) => m.status !== "draft"),
    [monev]
  );

  const perDudi = useMemo(() => {
    return dudi.map((d) => {
      const rows = submitted.filter((m) => m.dudiId === d.id);
      const scores = rows
        .map((r) => r.hasil.nilaiAkhir)
        .filter((n): n is number => typeof n === "number");
      const avg = scores.length
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : null;
      return { dudi: d.nama, jumlah: rows.length, rataRata: avg };
    });
  }, [dudi, submitted]);

  if (currentUser?.role !== "admin") {
    return (
      <p className="text-sm font-medium text-red-600 dark:text-red-400">
        Halaman ini khusus admin.
      </p>
    );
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
    addAudit(
      "EXPORT_CSV",
      "rekap",
      `Ekspor ${submitted.length} baris rekap monev.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
            Rekap &amp; Analitik
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Ringkasan nilai per DU/DI dan ekspor CSV aman (skala 1–5, bobot 20/60/20).
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="motion-press inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
        >
          <Download className="h-4 w-4" />
          Ekspor CSV
        </button>
      </div>

      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
        <div className="border-b border-zinc-200 bg-[#F7F7F7] px-5 py-3.5 dark:border-zinc-800 dark:bg-[#0E0E10]">
          <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
            Rata-rata Nilai per DU/DI
          </h3>
        </div>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <th className="px-5 py-2.5">DU/DI / Instansi</th>
              <th className="px-5 py-2.5 text-right">Kunjungan</th>
              <th className="px-5 py-2.5 text-right">Rata-rata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {perDudi.map((row) => (
              <tr
                key={row.dudi}
                className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
              >
                <td className="px-5 py-3 font-semibold text-zinc-950 dark:text-white">
                  {row.dudi}
                </td>
                <td className="num-clean px-5 py-3 text-right text-zinc-600 dark:text-zinc-400">
                  {row.jumlah}
                </td>
                <td className="num-clean px-5 py-3 text-right font-bold text-green-700 dark:text-green-400">
                  {formatScore(row.rataRata, 1).replace(".", ",")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
        <div className="border-b border-zinc-200 bg-[#F7F7F7] px-5 py-3.5 dark:border-zinc-800 dark:bg-[#0E0E10]">
          <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
            Daftar Rekap Laporan Terkirim
          </h3>
        </div>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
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
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {submitted.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
                >
                  Belum ada laporan terkirim.
                </td>
              </tr>
            ) : (
              submitted.map((m) => (
                <tr
                  key={m.id}
                  className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-2.5 font-semibold text-zinc-950 dark:text-white">
                    {m.muridNama}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {m.kompetensiKode}
                    {m.bidangDkv ? ` · ${m.bidangDkv}` : ""}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">
                    {m.dudiNama}
                  </td>
                  <td className="num-clean px-4 py-2.5 text-right text-zinc-700 dark:text-zinc-300">
                    {formatScore(m.hasil.monitoringUmum, 1).replace(".", ",")}
                  </td>
                  <td className="num-clean px-4 py-2.5 text-right text-zinc-700 dark:text-zinc-300">
                    {formatScore(m.hasil.kompetensi, 1).replace(".", ",")}
                  </td>
                  <td className="num-clean px-4 py-2.5 text-right text-zinc-700 dark:text-zinc-300">
                    {formatScore(m.hasil.sikapKerja, 1).replace(".", ",")}
                  </td>
                  <td className="num-clean px-4 py-2.5 text-right font-bold text-zinc-950 dark:text-white">
                    {formatScore(m.hasil.nilaiAkhir, 1).replace(".", ",")}
                  </td>
                  <td className="px-4 py-2.5">
                    <KategoriBadge kategori={m.hasil.kategori} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
