"use client";

import Link from "next/link";
import { ArrowRight, FilePlus2 } from "lucide-react";
import { LIKERT_TRACK_GRADIENT } from "@/components/likert-scale-picker";
import { KategoriBadge, StatusMonevBadge } from "@/components/status-badge";
import { useMonevStore } from "@/lib/store";
import { formatScore, formatTanggalID } from "@/lib/utils";

export default function DashboardPage() {
  const { currentUser, monev, dudi, murid, kompetensi, users } = useMonevStore();
  const isAdmin = currentUser?.role === "admin";

  const scopedMonev = isAdmin
    ? monev
    : monev.filter(
        (m) =>
          (currentUser?.dudiId && m.dudiId === currentUser.dudiId) ||
          m.ownerUid === currentUser?.uid
      );

  const submitted = scopedMonev.filter((m) => m.status !== "draft");
  const drafts = scopedMonev.filter((m) => m.status === "draft");

  const validScores = submitted
    .map((m) => m.hasil.nilaiAkhir)
    .filter((n): n is number => typeof n === "number");
  const avgScore =
    validScores.length > 0
      ? validScores.reduce((a, b) => a + b, 0) / validScores.length
      : null;

  const targetCount = isAdmin
    ? murid.length
    : murid.filter((m) => m.dudiId === currentUser?.dudiId).length;
  const responseRate =
    targetCount > 0
      ? Math.min(100, Math.round((submitted.length / targetCount) * 100))
      : submitted.length > 0
        ? 100
        : 0;

  const dudiProgress = dudi.map((d) => {
    const siswaCount = murid.filter((m) => m.dudiId === d.id).length;
    const doneCount = submitted.filter((m) => m.dudiId === d.id).length;
    const pct =
      siswaCount > 0
        ? Math.min(100, Math.round((doneCount / siswaCount) * 100))
        : doneCount > 0
          ? 100
          : 0;
    return { id: d.id, nama: d.nama, doneCount, siswaCount, pct };
  });

  const masterStrip = [
    { label: "DU/DI Mitra", value: dudi.length, href: "/master", highlight: null },
    { label: "Siswa PKL", value: murid.length, href: "/master", highlight: null },
    { label: "Jurusan", value: kompetensi.length, href: "/master", highlight: null },
    { label: "Pengguna", value: users.length, href: "/pengguna", highlight: null },
    {
      label: "Draft Tertunda",
      value: drafts.length,
      href: "/monev",
      highlight: drafts.length > 0 ? "amber" : null,
    },
    {
      label: "Total Terkirim",
      value: submitted.length,
      href: "/monev",
      highlight: "green",
    },
  ];

  return (
    <div className="space-y-6">
      {/* ACTION STRIP */}
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div className="min-w-0">
          <div className="font-mono-label flex flex-wrap items-center gap-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            <span>{isAdmin ? "Panel Administrator MAKN Ende" : "Portal Mentor DU/DI"}</span>
            <span>·</span>
            <span>TP 2026/2027</span>
            <span>·</span>
            <span className="text-green-700 dark:text-green-500">Periode Aktif</span>
          </div>
          <h2 className="font-display mt-1.5 text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
            Ringkasan Monitoring &amp;{" "}
            <span className="font-editorial font-semibold tracking-[-0.015em] text-green-700 dark:text-green-500">
              Evaluasi PKL
            </span>
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {isAdmin
              ? "Capaian evaluasi siswa, rata-rata skor, dan progres pengisian seluruh DU/DI."
              : "Ringkasan laporan monitoring dan evaluasi siswa PKL pada DU/DI Anda."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isAdmin && (
            <Link
              href="/rekap"
              className="motion-press inline-flex h-9 items-center justify-center rounded-lg border border-zinc-300 bg-white px-3.5 text-[13px] font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#121215] dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Ekspor Rekap
            </Link>
          )}
          <Link
            href="/monev/baru"
            className="motion-press inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-green-700 px-4 text-[13px] font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
          >
            <FilePlus2 className="h-4 w-4" />
            Isi Monev Baru
          </Link>
        </div>
      </div>

      {/* PRIMARY KPI BAND: 30% SOLID BLACK/INVERTED ANCHOR + 60% HAIRLINE-DIVIDED METRICS */}
      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215] lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 bg-[#111113] p-6 text-white dark:bg-zinc-50 dark:text-zinc-950 lg:col-span-4">
          <div>
            <p className="text-xs font-medium opacity-75">
              Tingkat Penyelesaian Monev
            </p>
            <p className="num-clean mt-2 text-4xl font-extrabold leading-none tracking-tight">
              {responseRate}%
            </p>
          </div>
          <div>
            <p className="text-xs opacity-75">
              {targetCount > 0
                ? `${submitted.length} dari ${targetCount} siswa telah dievaluasi`
                : `${submitted.length} laporan evaluasi terkirim`}
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20 dark:bg-zinc-950/15">
              <div
                className="motion-bar h-full rounded-full"
                style={{
                  width: `${responseRate}%`,
                  background: LIKERT_TRACK_GRADIENT,
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-zinc-200 dark:divide-zinc-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 p-6">
            <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              Rata-rata Nilai Akhir
            </p>
            <div>
              <p className="num-clean text-3xl font-bold leading-none tracking-tight text-zinc-950 dark:text-white">
                {avgScore !== null ? formatScore(avgScore, 1).replace(".", ",") : "0,0"}
                <span className="ml-1 text-sm font-medium text-zinc-400 dark:text-zinc-500">
                  / 100
                </span>
              </p>
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                Dari {submitted.length} laporan terkirim
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 p-6">
            <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              Total Kunjungan
            </p>
            <div>
              <p className="num-clean text-3xl font-bold leading-none tracking-tight text-zinc-950 dark:text-white">
                {scopedMonev.length}
              </p>
              <p className="mt-2 text-xs font-medium text-green-700 dark:text-green-500">
                {submitted.length} terkirim · {drafts.length} draft
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 p-6">
            <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              Draft Belum Dikirim
            </p>
            <div>
              <p className="num-clean text-3xl font-bold leading-none tracking-tight text-zinc-950 dark:text-white">
                {drafts.length}
              </p>
              <p
                className={`mt-2 text-xs font-medium ${
                  drafts.length > 0
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-green-700 dark:text-green-500"
                }`}
              >
                {drafts.length > 0
                  ? "Menunggu penyelesaian mentor"
                  : "Semua draft sudah terkirim"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2-COLUMN DATA AREA */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Progres per DU/DI */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215] lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <div>
              <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-950 dark:text-white">
                Progres Evaluasi per DU/DI
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Perbandingan laporan terkirim terhadap jumlah siswa penempatan
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {dudi.length} DU/DI
            </span>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-zinc-200 bg-[#F7F7F7] text-[11.5px] font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-[#0E0E10] dark:text-zinc-400">
                  <th className="px-5 py-2.5">DU/DI Mitra</th>
                  <th className="px-5 py-2.5">Terkirim / Siswa</th>
                  <th className="px-5 py-2.5 text-right">Progres</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {dudiProgress.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors duration-100 hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3.5 font-semibold text-zinc-950 dark:text-white">
                      {row.nama}
                    </td>
                    <td className="num-clean px-5 py-3.5 text-zinc-600 dark:text-zinc-400">
                      {row.doneCount} / {row.siswaCount}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2.5">
                        <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800 sm:block">
                          <div
                            className="motion-bar h-full rounded-full bg-green-600 dark:bg-green-500"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span className="num-clean min-w-[40px] font-bold text-zinc-950 dark:text-white">
                          {row.pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Laporan Terbaru */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <h3 className="font-display text-[15px] font-bold tracking-tight text-zinc-950 dark:text-white">
              Laporan Terbaru
            </h3>
            <Link
              href="/monev"
              className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 hover:underline dark:text-green-500"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {scopedMonev.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Belum ada laporan monitoring.
              </p>
              <Link
                href="/monev/baru"
                className="mt-2 text-xs font-semibold text-green-700 hover:underline dark:text-green-500"
              >
                Mulai Isi Monev Baru →
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {scopedMonev.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="px-5 py-3.5 transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                >
                  <Link
                    href={`/monev/${item.id}`}
                    className="group flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-950 group-hover:text-green-700 dark:text-white dark:group-hover:text-green-400">
                        {item.muridNama}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {item.dudiNama} · {formatTanggalID(item.tanggal)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <StatusMonevBadge status={item.status} />
                        <KategoriBadge kategori={item.hasil.kategori} />
                      </div>
                    </div>
                    <span className="num-clean shrink-0 text-sm font-extrabold text-zinc-950 dark:text-white">
                      {formatScore(item.hasil.nilaiAkhir, 1).replace(".", ",")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* COMPACT 6-COLUMN MASTER DATA STRIP (Admin only) */}
      {isAdmin && (
        <div className="grid grid-cols-2 divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#121215] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
          {masterStrip.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group block px-5 py-4 transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
            >
              <p className="text-xs font-medium text-zinc-500 group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-zinc-200">
                {item.label}
              </p>
              <p
                className={`num-clean mt-1.5 text-[22px] font-bold leading-none tracking-tight ${
                  item.highlight === "green"
                    ? "text-green-700 dark:text-green-500"
                    : item.highlight === "amber"
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-zinc-950 dark:text-white"
                }`}
              >
                {item.value}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
