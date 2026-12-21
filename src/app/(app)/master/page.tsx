"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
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

  const [namaDudi, setNamaDudi] = useState("");
  const [alamatDudi, setAlamatDudi] = useState("");
  const [pimpinanDudi, setPimpinanDudi] = useState("");
  const [pembimbingDudi, setPembimbingDudi] = useState("");

  const [namaMurid, setNamaMurid] = useState("");
  const [nisMurid, setNisMurid] = useState("");
  const [kelasMurid, setKelasMurid] = useState("");
  const [kompetensiKode, setKompetensiKode] = useState<KompetensiKode>("PPLG");
  const [dudiIdMurid, setDudiIdMurid] = useState("");
  const [periodeMurid, setPeriodeMurid] = useState("November–Desember 2026");

  const [kodeKomp, setKodeKomp] = useState("");
  const [namaKomp, setNamaKomp] = useState("");

  if (currentUser?.role !== "admin") {
    return (
      <p className="text-sm font-medium text-red-600 dark:text-red-400">
        Halaman ini khusus admin.
      </p>
    );
  }

  const getDudiName = (id: string) =>
    dudi.find((d) => d.id === id)?.nama ?? "— Belum terhubung —";

  const inputClass =
    "h-10 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-green-700 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-green-500";

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
          Master Data
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Kelola DU/DI mitra, murid PKL (terhubung ke DU/DI), dan kompetensi keahlian.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-[#17171C]">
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
            className={`motion-press cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === key
                ? "bg-zinc-950 text-white shadow-xs dark:bg-zinc-50 dark:text-zinc-950"
                : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "dudi" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215] sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              value={namaDudi}
              onChange={(e) => setNamaDudi(e.target.value)}
              placeholder="Nama DU/DI / Instansi"
              className={inputClass}
            />
            <input
              type="text"
              value={alamatDudi}
              onChange={(e) => setAlamatDudi(e.target.value)}
              placeholder="Alamat DU/DI"
              className={inputClass}
            />
            <input
              type="text"
              value={pimpinanDudi}
              onChange={(e) => setPimpinanDudi(e.target.value)}
              placeholder="Nama pimpinan"
              className={inputClass}
            />
            <input
              type="text"
              value={pembimbingDudi}
              onChange={(e) => setPembimbingDudi(e.target.value)}
              placeholder="Mentor / pembimbing"
              className={inputClass}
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
              className="motion-press inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
            >
              <Plus className="h-4 w-4" />
              Tambah DU/DI
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-[#F7F7F7] text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-[#0E0E10] dark:text-zinc-400">
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Alamat</th>
                  <th className="px-4 py-3">Pimpinan</th>
                  <th className="px-4 py-3">Mentor / Pembimbing</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {dudi.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
                    >
                      Belum ada data DU/DI. Tambahkan di atas.
                    </td>
                  </tr>
                ) : (
                  dudi.map((d) => (
                    <tr
                      key={d.id}
                      className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3 font-semibold text-zinc-950 dark:text-white">
                        {d.nama}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {d.alamat}
                      </td>
                      <td className="px-4 py-3 text-zinc-800 dark:text-zinc-200">
                        {d.pimpinan}
                      </td>
                      <td className="px-4 py-3 text-zinc-800 dark:text-zinc-200">
                        {d.pembimbingDefault}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ConfirmDeleteButton
                          itemLabel={`DU/DI "${d.nama}"`}
                          title="Hapus DU/DI"
                          onConfirm={() => deleteDudi(d.id)}
                        />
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
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215] sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              value={namaMurid}
              onChange={(e) => setNamaMurid(e.target.value)}
              placeholder="Nama lengkap murid"
              className={inputClass}
            />
            <input
              type="text"
              value={nisMurid}
              onChange={(e) => setNisMurid(e.target.value)}
              placeholder="NIS (opsional)"
              className={`${inputClass} font-mono`}
            />
            <input
              type="text"
              value={kelasMurid}
              onChange={(e) => setKelasMurid(e.target.value)}
              placeholder="Kelas (mis. XI PPLG 1)"
              className={inputClass}
            />
            <select
              value={kompetensiKode}
              onChange={(e) =>
                setKompetensiKode(e.target.value as KompetensiKode)
              }
              className={inputClass}
            >
              <option value="PPLG">
                PPLG — Pengembangan Perangkat Lunak &amp; Gim
              </option>
              <option value="DKV">DKV — Desain Komunikasi Visual</option>
            </select>
            <select
              value={dudiIdMurid}
              onChange={(e) => setDudiIdMurid(e.target.value)}
              className={inputClass}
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
              className={inputClass}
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
              className="motion-press inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700 sm:col-span-2 lg:col-span-3"
            >
              <Plus className="h-4 w-4" />
              Tambah Murid (Wajib pilih DU/DI)
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-[#F7F7F7] text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-[#0E0E10] dark:text-zinc-400">
                  <th className="px-4 py-3">NIS</th>
                  <th className="px-4 py-3">Nama Murid</th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="px-4 py-3">Kompetensi</th>
                  <th className="px-4 py-3">DU/DI Penempatan</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {murid.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
                    >
                      Belum ada data murid. Tambahkan di atas.
                    </td>
                  </tr>
                ) : (
                  murid.map((m) => (
                    <tr
                      key={m.id}
                      className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {m.nis}
                      </td>
                      <td className="px-4 py-3 font-semibold text-zinc-950 dark:text-white">
                        {m.nama}
                      </td>
                      <td className="px-4 py-3 text-zinc-800 dark:text-zinc-200">
                        {m.kelas}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-green-700 dark:text-green-400">
                        {m.kompetensiKode}
                      </td>
                      <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                        {getDudiName(m.dudiId)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ConfirmDeleteButton
                          itemLabel={`murid "${m.nama}"`}
                          title="Hapus murid"
                          onConfirm={() => deleteMurid(m.id)}
                        />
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
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215] sm:grid-cols-3">
            <input
              type="text"
              value={kodeKomp}
              onChange={(e) => setKodeKomp(e.target.value)}
              placeholder="Kode (mis. PPLG)"
              className={inputClass}
            />
            <input
              type="text"
              value={namaKomp}
              onChange={(e) => setNamaKomp(e.target.value)}
              placeholder="Nama kompetensi keahlian"
              className={inputClass}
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
              className="motion-press inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
            >
              <Plus className="h-4 w-4" />
              Tambah Kompetensi
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-[#F7F7F7] text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-[#0E0E10] dark:text-zinc-400">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Kompetensi Keahlian</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {kompetensi.map((k) => (
                  <tr
                    key={k.id}
                    className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-zinc-950 dark:text-white">
                      {k.kode}
                    </td>
                    <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                      {k.nama}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ConfirmDeleteButton
                        itemLabel={`kompetensi "${k.kode}"`}
                        title="Hapus kompetensi"
                        onConfirm={() => deleteKompetensi(k.id)}
                      />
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
