"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { KompetensiKode } from "@/lib/instrument";
import { useMonevStore } from "@/lib/store";

export default function MasterPage() {
  const {
    currentUser,
    dudi,
    murid,
    kompetensi,
    upsertDudi,
    deleteDudi,
    upsertMurid,
    deleteMurid,
    upsertKompetensi,
    deleteKompetensi,
  } = useMonevStore();
  const [tab, setTab] = useState<"dudi" | "murid" | "kompetensi">("dudi");

  // State DUDI
  const [namaDudi, setNamaDudi] = useState("");
  const [alamatDudi, setAlamatDudi] = useState("");
  const [pimpinanDudi, setPimpinanDudi] = useState("");
  const [pembimbingDudi, setPembimbingDudi] = useState("");

  // State Murid
  const [namaMurid, setNamaMurid] = useState("");
  const [nisMurid, setNisMurid] = useState("");
  const [kelasMurid, setKelasMurid] = useState("");
  const [kompetensiKode, setKompetensiKode] = useState<KompetensiKode>("PPLG");
  const [dudiIdMurid, setDudiIdMurid] = useState("");
  const [periodeMurid, setPeriodeMurid] = useState("November–Desember 2026");

  // State Kompetensi
  const [kodeKomp, setKodeKomp] = useState("");
  const [namaKomp, setNamaKomp] = useState("");

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  const getDudiName = (id: string) =>
    dudi.find((d) => d.id === id)?.nama ?? "— Belum terhubung —";

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Master Data
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Kelola DU/DI, murid PKL (terhubung ke DU/DI), dan kompetensi keahlian.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["dudi", `DU/DI (${dudi.length})`],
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 bg-surface-soft p-4 rounded-lg border border-border">
            <input
              type="text"
              value={namaDudi}
              onChange={(e) => setNamaDudi(e.target.value)}
              placeholder="Nama DU/DI / Instansi"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={alamatDudi}
              onChange={(e) => setAlamatDudi(e.target.value)}
              placeholder="Alamat DU/DI"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={pimpinanDudi}
              onChange={(e) => setPimpinanDudi(e.target.value)}
              placeholder="Nama pimpinan"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={pembimbingDudi}
              onChange={(e) => setPembimbingDudi(e.target.value)}
              placeholder="Mentor / pembimbing"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!namaDudi.trim()) return;
                upsertDudi({
                  id: `d-${Date.now()}`,
                  nama: namaDudi.trim(),
                  alamat: alamatDudi.trim() || "-",
                  pimpinan: pimpinanDudi.trim() || "-",
                  pembimbingDefault: pembimbingDudi.trim() || "-",
                  kontak: "-",
                  aktif: true,
                });
                setNamaDudi("");
                setAlamatDudi("");
                setPimpinanDudi("");
                setPembimbingDudi("");
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-text"
            >
              <Plus className="w-4 h-4" />
              Tambah DU/DI
            </button>
          </div>

          <div className="rounded-lg border border-border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
                  <th className="px-4 py-2.5">Nama</th>
                  <th className="px-4 py-2.5">Alamat</th>
                  <th className="px-4 py-2.5">Pimpinan</th>
                  <th className="px-4 py-2.5">Mentor / Pembimbing</th>
                  <th className="px-4 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dudi.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-ink-muted text-sm">
                      Belum ada data DU/DI. Tambahkan di atas.
                    </td>
                  </tr>
                ) : (
                  dudi.map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-2.5 font-medium text-ink">{d.nama}</td>
                      <td className="px-4 py-2.5 text-ink-muted">{d.alamat}</td>
                      <td className="px-4 py-2.5 text-ink">{d.pimpinan}</td>
                      <td className="px-4 py-2.5 text-ink">{d.pembimbingDefault}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Hapus DU/DI "${d.nama}"?`)) {
                              deleteDudi(d.id);
                            }
                          }}
                          title="Hapus DU/DI"
                          className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-danger hover:bg-danger-soft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "murid" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-surface-soft p-4 rounded-lg border border-border">
            <input
              type="text"
              value={namaMurid}
              onChange={(e) => setNamaMurid(e.target.value)}
              placeholder="Nama lengkap murid"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={nisMurid}
              onChange={(e) => setNisMurid(e.target.value)}
              placeholder="NIS (opsional)"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm font-mono"
            />
            <input
              type="text"
              value={kelasMurid}
              onChange={(e) => setKelasMurid(e.target.value)}
              placeholder="Kelas (mis. XI PPLG 1)"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <select
              value={kompetensiKode}
              onChange={(e) => setKompetensiKode(e.target.value as KompetensiKode)}
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            >
              <option value="PPLG">PPLG — Pengembangan Perangkat Lunak & Gim</option>
              <option value="DKV">DKV — Desain Komunikasi Visual</option>
            </select>
            <select
              value={dudiIdMurid}
              onChange={(e) => setDudiIdMurid(e.target.value)}
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            >
              <option value="">— Pilih DU/DI penempatan —</option>
              {dudi.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={periodeMurid}
              onChange={(e) => setPeriodeMurid(e.target.value)}
              placeholder="Periode PKL"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!namaMurid.trim() || !dudiIdMurid) return;
                upsertMurid({
                  id: `m-${Date.now()}`,
                  nama: namaMurid.trim(),
                  nis: nisMurid.trim() || "-",
                  kelas: kelasMurid.trim() || "-",
                  kompetensiKode,
                  kompetensiKeahlian:
                    kompetensiKode === "PPLG"
                      ? "Pengembangan Perangkat Lunak dan Gim"
                      : "Desain Komunikasi Visual",
                  dudiId: dudiIdMurid,
                  periodePkl: periodeMurid.trim() || "November–Desember 2026",
                  aktif: true,
                });
                setNamaMurid("");
                setNisMurid("");
                setKelasMurid("");
                setDudiIdMurid("");
              }}
              className="sm:col-span-2 lg:col-span-3 inline-flex items-center justify-center gap-1.5 rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-text"
            >
              <Plus className="w-4 h-4" />
              Tambah Murid (Wajib pilih DU/DI)
            </button>
          </div>

          <div className="rounded-lg border border-border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
                  <th className="px-4 py-2.5">NIS</th>
                  <th className="px-4 py-2.5">Nama Murid</th>
                  <th className="px-4 py-2.5">Kelas</th>
                  <th className="px-4 py-2.5">Kompetensi</th>
                  <th className="px-4 py-2.5">DU/DI Penempatan</th>
                  <th className="px-4 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {murid.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-muted text-sm">
                      Belum ada data murid. Tambahkan DU/DI terlebih dahulu, lalu input murid di atas.
                    </td>
                  </tr>
                ) : (
                  murid.map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink-muted">{m.nis}</td>
                      <td className="px-4 py-2.5 font-medium text-ink">{m.nama}</td>
                      <td className="px-4 py-2.5 text-ink">{m.kelas}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink-muted">{m.kompetensiKode}</td>
                      <td className="px-4 py-2.5 text-ink">{getDudiName(m.dudiId)}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Hapus data murid "${m.nama}"?`)) {
                              deleteMurid(m.id);
                            }
                          }}
                          title="Hapus murid"
                          className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-danger hover:bg-danger-soft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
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
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={namaKomp}
              onChange={(e) => setNamaKomp(e.target.value)}
              placeholder="Nama kompetensi keahlian"
              className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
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
                  <th className="px-4 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {kompetensi.map((k) => (
                  <tr key={k.id}>
                    <td className="px-4 py-2.5 font-mono font-semibold text-ink">{k.kode}</td>
                    <td className="px-4 py-2.5 text-ink">{k.nama}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Hapus kompetensi "${k.kode}"?`)) {
                            deleteKompetensi(k.id);
                          }
                        }}
                        title="Hapus kompetensi"
                        className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-danger hover:bg-danger-soft"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </td>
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
