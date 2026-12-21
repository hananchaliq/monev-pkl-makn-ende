"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FilePlus2, Printer, Search } from "lucide-react";
import { KategoriBadge, StatusMonevBadge } from "@/components/status-badge";
import { useMonevStore } from "@/lib/store";
import { formatScore, formatTanggalID } from "@/lib/utils";

export default function MonevListPage() {
  const { currentUser, monev, kompetensi } = useMonevStore();
  const isAdmin = currentUser?.role === "admin";

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [kategoriFilter, setKategoriFilter] = useState("all");
  const [kompetensiFilter, setKompetensiFilter] = useState("all");

  const filtered = useMemo(() => {
    const base = isAdmin
      ? monev
      : monev.filter(
          (m) =>
            (currentUser?.dudiId && m.dudiId === currentUser.dudiId) ||
            m.ownerUid === currentUser?.uid
        );

    return base
      .filter((m) => {
        if (statusFilter !== "all" && m.status !== statusFilter) return false;
        if (kategoriFilter !== "all" && m.hasil.kategori !== kategoriFilter)
          return false;
        if (
          kompetensiFilter !== "all" &&
          m.kompetensiKeahlian !== kompetensiFilter
        )
          return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            m.muridNama.toLowerCase().includes(q) ||
            m.dudiNama.toLowerCase().includes(q) ||
            m.muridNis.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
  }, [
    isAdmin,
    monev,
    currentUser?.dudiId,
    currentUser?.uid,
    statusFilter,
    kategoriFilter,
    kompetensiFilter,
    query,
  ]);

  const inputClass =
    "h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-green-700 focus:outline-none dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-green-500";

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
            Daftar Laporan Monev
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Cari, filter, buka detail, dan cetak instrumen monitoring PKL.
          </p>
        </div>
        <Link
          href="/monev/baru"
          className="motion-press inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
        >
          <FilePlus2 className="h-4 w-4" />
          Isi Monev Baru
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215] sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari siswa, NIS, atau DU/DI..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={inputClass}
        >
          <option value="all">Semua status</option>
          <option value="draft">Draft</option>
          <option value="submitted">Terkirim</option>
          <option value="reopened">Dibuka kembali</option>
        </select>
        <select
          value={kategoriFilter}
          onChange={(e) => setKategoriFilter(e.target.value)}
          className={inputClass}
        >
          <option value="all">Semua kategori</option>
          <option value="Sangat efektif">Sangat efektif</option>
          <option value="Efektif">Efektif</option>
          <option value="Cukup efektif">Cukup efektif</option>
          <option value="Kurang efektif">Kurang efektif</option>
        </select>
        <select
          value={kompetensiFilter}
          onChange={(e) => setKompetensiFilter(e.target.value)}
          className={inputClass}
        >
          <option value="all">Semua kompetensi</option>
          {kompetensi.map((k) => (
            <option key={k.id} value={k.nama}>
              {k.kode} — {k.nama}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-[#F7F7F7] text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-[#0E0E10] dark:text-zinc-400">
              <th className="px-4 py-3">Siswa</th>
              <th className="px-4 py-3">DU/DI / Instansi</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Nilai</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-zinc-500 dark:text-zinc-400"
                >
                  Tidak ada laporan yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-zinc-950 dark:text-white">
                      {item.muridNama}
                    </p>
                    <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {item.muridKelas}
                      {item.muridNis && item.muridNis !== "-"
                        ? ` · ${item.muridNis}`
                        : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-zinc-900 dark:text-zinc-100">
                      {item.dudiNama}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {item.kompetensiKode}
                      {item.bidangDkv ? ` · ${item.bidangDkv}` : ""}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-zinc-500 dark:text-zinc-400">
                    {formatTanggalID(item.tanggal)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusMonevBadge status={item.status} />
                  </td>
                  <td className="num-clean px-4 py-3 text-right font-bold text-zinc-950 dark:text-white">
                    {formatScore(item.hasil.nilaiAkhir, 1).replace(".", ",")}
                  </td>
                  <td className="px-4 py-3">
                    <KategoriBadge kategori={item.hasil.kategori} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/monev/${item.id}`}
                        className="motion-press rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#18181D] dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        Buka
                      </Link>
                      <Link
                        href={`/monev/${item.id}/cetak`}
                        className="motion-press inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#18181D] dark:text-zinc-100 dark:hover:bg-zinc-800"
                        title="Cetak instrumen"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Cetak
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
