"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FilePlus2, Printer, Search } from "lucide-react";
import { useMonevStore } from "@/lib/store";
import { formatScore, formatTanggalID } from "@/lib/utils";
import { KategoriBadge, StatusMonevBadge } from "@/components/status-badge";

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
        if (kategoriFilter !== "all" && m.hasil.kategori !== kategoriFilter) return false;
        if (kompetensiFilter !== "all" && m.kompetensiKeahlian !== kompetensiFilter) return false;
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
  }, [isAdmin, monev, currentUser?.uid, statusFilter, kategoriFilter, kompetensiFilter, query]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
            Daftar Laporan Monev
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Cari dan kelola instrumen monitoring kunjungan DUDI.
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

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-surface-soft p-4 rounded-lg border border-border">
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari murid, NIS, atau DUDI..."
            className="w-full rounded-md border border-border bg-surface pl-9 pr-3 py-2 text-sm text-ink"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
        >
          <option value="all">Semua status</option>
          <option value="draft">Draf</option>
          <option value="submitted">Terkirim</option>
          <option value="reopened">Dibuka kembali</option>
        </select>
        <select
          value={kategoriFilter}
          onChange={(e) => setKategoriFilter(e.target.value)}
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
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
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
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
      <div className="rounded-lg border border-border bg-surface overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-soft text-xs font-semibold text-ink-muted">
              <th className="px-4 py-3">Murid</th>
              <th className="px-4 py-3">DUDI / Instansi</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Nilai</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                  Tidak ada laporan yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-surface-soft/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{item.muridNama}</p>
                    <p className="text-xs text-ink-muted font-mono">
                      {item.muridKelas} · {item.muridNis}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-ink">{item.dudiNama}</p>
                    <p className="text-xs text-ink-muted">{item.kompetensiKeahlian}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                    {formatTanggalID(item.tanggal)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusMonevBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-ink tabular-nums">
                    {formatScore(item.hasil.nilaiAkhir, 1)}
                  </td>
                  <td className="px-4 py-3">
                    <KategoriBadge kategori={item.hasil.kategori} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/monev/${item.id}`}
                        className="rounded border border-border px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent-text"
                      >
                        Buka
                      </Link>
                      <Link
                        href={`/monev/${item.id}/cetak`}
                        className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent-text"
                        title="Cetak instrumen"
                      >
                        <Printer className="w-3.5 h-3.5" />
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
