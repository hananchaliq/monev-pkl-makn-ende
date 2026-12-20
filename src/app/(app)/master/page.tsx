"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useMonevStore } from "@/lib/store";

export default function MasterPage() {
  const { currentUser, dudi, murid, kompetensi, upsertDudi, upsertKompetensi } = useMonevStore();
  const [tab, setTab] = useState<"dudi" | "murid" | "kompetensi">("dudi");
  const [namaDudi, setNamaDudi] = useState("");
  const [alamatDudi, setAlamatDudi] = useState("");
  const [kodeKomp, setKodeKomp] = useState("");
  const [namaKomp, setNamaKomp] = useState("");

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Master Data
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Kelola DUDI, murid PKL, dan kompetensi keahlian MAKN Ende.
        </p>
      </header>

      <div className="flex gap-2">
        {(
          [
            ["dudi", `DUDI (${dudi.length})`],
            ["murid", `Murid (${murid.length})`],
            ["kompetensi", `Kompetensi (${kompetensi.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3.5 py-2 rounded-md text-xs font-medium border ${
              tab === key
                ? "bg-ink text-white border-ink"
                : "bg-surface text-ink-muted border-border"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "dudi" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-surface-soft p-4 rounded-lg border border-border">
            <input
              type="text"
              value={namaDudi}
              onChange={(e) => setNamaDudi(e.target.value)}
              placeholder="Nama DUDI / Instansi"
              className="rounded border border-border bg-surface px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={alamatDudi}
              onChange={(e) => setAlamatDudi(e.target.value)}
              placeholder="Alamat DUDI"
              className="rounded border border-border bg-surface px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!namaDudi.trim()) return;
                upsertDudi({
                  id: `d-${Date.now()}`,
                  nama: namaDudi.trim(),
                  alamat: alamatDudi.trim(),
                  pimpinan: "-",
                  pembimbingDefault: "-",
                  kontak: "-",
                  aktif: true,
                });
                setNamaDudi("");
                setAlamatDudi("");
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-text"
            >
              <Plus className="w-4 h-4" />
              Tambah DUDI
            </button>
          </div>

          <div className="rounded-lg border border-border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
                  <th className="px-4 py-2.5">Nama</th>
                  <th className="px-4 py-2.5">Alamat</th>
                  <th className="px-4 py-2.5">Pimpinan</th>
                  <th className="px-4 py-2.5">Pembimbing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dudi.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-2.5 font-medium text-ink">{d.nama}</td>
                    <td className="px-4 py-2.5 text-ink-muted">{d.alamat}</td>
                    <td className="px-4 py-2.5 text-ink">{d.pimpinan}</td>
                    <td className="px-4 py-2.5 text-ink">{d.pembimbingDefault}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "murid" && (
        <div className="rounded-lg border border-border overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
                <th className="px-4 py-2.5">NIS</th>
                <th className="px-4 py-2.5">Nama Murid</th>
                <th className="px-4 py-2.5">Kelas</th>
                <th className="px-4 py-2.5">Kompetensi Keahlian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {murid.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-2.5 font-mono text-xs text-ink-muted">{m.nis}</td>
                  <td className="px-4 py-2.5 font-medium text-ink">{m.nama}</td>
                  <td className="px-4 py-2.5 text-ink">{m.kelas}</td>
                  <td className="px-4 py-2.5 text-ink-muted">{m.kompetensiKeahlian}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "kompetensi" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-surface-soft p-4 rounded-lg border border-border">
            <input
              type="text"
              value={kodeKomp}
              onChange={(e) => setKodeKomp(e.target.value)}
              placeholder="Kode (mis. PPLG)"
              className="rounded border border-border bg-surface px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={namaKomp}
              onChange={(e) => setNamaKomp(e.target.value)}
              placeholder="Nama kompetensi keahlian"
              className="rounded border border-border bg-surface px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!kodeKomp.trim() || !namaKomp.trim()) return;
                upsertKompetensi({
                  id: `k-${Date.now()}`,
                  kode: kodeKomp.trim().toUpperCase(),
                  nama: namaKomp.trim(),
                });
                setKodeKomp("");
                setNamaKomp("");
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-text"
            >
              <Plus className="w-4 h-4" />
              Tambah Kompetensi
            </button>
          </div>
          <div className="rounded-lg border border-border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
                  <th className="px-4 py-2.5">Kode</th>
                  <th className="px-4 py-2.5">Nama Kompetensi Keahlian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {kompetensi.map((k) => (
                  <tr key={k.id}>
                    <td className="px-4 py-2.5 font-mono font-semibold text-ink">{k.kode}</td>
                    <td className="px-4 py-2.5 text-ink">{k.nama}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
