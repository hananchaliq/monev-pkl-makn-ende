"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import type { IndikatorItem } from "@/lib/instrument";
import { validasiTotalBobot } from "@/lib/scoring";
import { useMonevStore } from "@/lib/store";

type SectionKey =
  | "monitoringUmum"
  | "pplg"
  | "dkvDesain"
  | "dkvFotografi"
  | "dkvVideografi"
  | "sikapKerja";

const SECTION_META: Array<{ key: SectionKey; label: string; prefix: string }> = [
  { key: "monitoringUmum", label: "Monitoring Umum", prefix: "mu" },
  { key: "pplg", label: "PPLG", prefix: "pplg" },
  { key: "dkvDesain", label: "DKV · Desain Grafis", prefix: "dkv_dg" },
  { key: "dkvFotografi", label: "DKV · Fotografi", prefix: "dkv_ft" },
  { key: "dkvVideografi", label: "DKV · Videografi", prefix: "dkv_vd" },
  { key: "sikapKerja", label: "Sikap Kerja", prefix: "sk" },
];

export default function PengaturanPage() {
  const { currentUser, config, updateConfig } = useMonevStore();
  const [bobot, setBobot] = useState(config.bobot);
  const [ambang, setAmbang] = useState(config.ambang);
  const [sections, setSections] = useState<Record<SectionKey, IndikatorItem[]>>({
    monitoringUmum: config.indikatorMonitoringUmum,
    pplg: config.indikatorPplg,
    dkvDesain: config.indikatorDkvDesain,
    dkvFotografi: config.indikatorDkvFotografi,
    dkvVideografi: config.indikatorDkvVideografi,
    sikapKerja: config.indikatorSikapKerja,
  });
  const [activeSection, setActiveSection] = useState<SectionKey>("pplg");
  const [newText, setNewText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  if (currentUser?.role !== "admin") {
    return (
      <p className="text-sm font-medium text-red-600 dark:text-red-400">
        Halaman ini khusus admin.
      </p>
    );
  }

  const totalBobot =
    bobot.monitoringUmum + bobot.kompetensi + bobot.sikapKerja;
  const activeList = sections[activeSection];

  const updateList = (sec: SectionKey, next: IndikatorItem[]) => {
    setSections((prev) => ({
      ...prev,
      [sec]: next.map((item, idx) => ({ ...item, nomor: idx + 1 })),
    }));
  };

  const handleAdd = () => {
    const teks = newText.trim();
    if (!teks) return;
    const prefix =
      SECTION_META.find((m) => m.key === activeSection)?.prefix ?? "ind";
    updateList(activeSection, [
      ...activeList,
      { id: `${prefix}_${Date.now()}`, nomor: activeList.length + 1, teks },
    ]);
    setNewText("");
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const copy = [...activeList];
    const target = idx + dir;
    if (target < 0 || target >= copy.length) return;
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateList(activeSection, copy);
  };

  const handleSave = () => {
    if (!validasiTotalBobot(bobot)) {
      setMsg("Total bobot harus tepat 100%.");
      return;
    }
    updateConfig({
      bobot,
      ambang,
      indikatorMonitoringUmum: sections.monitoringUmum,
      indikatorPplg: sections.pplg,
      indikatorDkvDesain: sections.dkvDesain,
      indikatorDkvFotografi: sections.dkvFotografi,
      indikatorDkvVideografi: sections.dkvVideografi,
      indikatorSikapKerja: sections.sikapKerja,
    });
    setMsg(`Tersimpan sebagai versi konfigurasi v${config.version + 1}.`);
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-950 focus:border-green-700 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:focus:border-green-500";

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
          Pengaturan Instrumen &amp; Soal Monev
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Versi aktif:{" "}
          <span className="font-mono font-bold text-zinc-950 dark:text-white">
            v{config.version}
          </span>
          . Kelola soal untuk Monitoring Umum, PPLG, DKV, dan Sikap Kerja.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215] sm:p-6">
        <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
          Modifikasi Soal / Indikator
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {SECTION_META.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setActiveSection(m.key)}
              className={`motion-press cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                activeSection === m.key
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-950"
                  : "border-zinc-200 bg-[#F7F7F7] text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#17171C] dark:text-zinc-400"
              }`}
            >
              {m.label} ({sections[m.key].length})
            </button>
          ))}
        </div>

        <ul className="space-y-2">
          {activeList.map((item, idx) => (
            <li
              key={item.id}
              className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-[#F7F7F7] p-2.5 dark:border-zinc-800 dark:bg-[#17171C]"
            >
              <span className="num-clean w-6 shrink-0 pt-2 text-right text-xs font-bold text-zinc-500 dark:text-zinc-400">
                {String(idx + 1).padStart(2, "0")}.
              </span>
              <input
                type="text"
                value={item.teks}
                onChange={(e) =>
                  updateList(
                    activeSection,
                    activeList.map((x) =>
                      x.id === item.id ? { ...x, teks: e.target.value } : x
                    )
                  )
                }
                className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-950 focus:border-green-700 focus:outline-none dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:focus:border-green-500"
              />
              <div className="flex shrink-0 items-center gap-1 pt-0.5">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-500 hover:text-zinc-950 disabled:opacity-30 dark:border-zinc-700 dark:bg-[#121215] dark:text-zinc-400 dark:hover:text-white"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === activeList.length - 1}
                  className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-500 hover:text-zinc-950 disabled:opacity-30 dark:border-zinc-700 dark:bg-[#121215] dark:text-zinc-400 dark:hover:text-white"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateList(
                      activeSection,
                      activeList.filter((x) => x.id !== item.id)
                    )
                  }
                  disabled={activeList.length <= 1}
                  className="rounded-lg border border-zinc-200 bg-white p-1.5 text-red-600 hover:bg-red-500/10 disabled:opacity-30 dark:border-zinc-700 dark:bg-[#121215] dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder="Tulis redaksi soal/indikator baru..."
            className={inputClass}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="motion-press inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" />
            Tambah Soal
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215] sm:p-6">
          <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
            Bobot Bagian (Total: {totalBobot}%)
          </h3>
          <div className="grid grid-cols-3 gap-3 text-sm">
            {(
              [
                ["monitoringUmum", "Umum (%)"],
                ["kompetensi", "Kompetensi (%)"],
                ["sikapKerja", "Sikap Kerja (%)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="space-y-1">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {label}
                </span>
                <input
                  type="number"
                  value={bobot[key]}
                  onChange={(e) =>
                    setBobot((p) => ({
                      ...p,
                      [key]: Number(e.target.value) || 0,
                    }))
                  }
                  className={`${inputClass} font-mono`}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215] sm:p-6">
          <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
            Ambang Kategori Efektivitas
          </h3>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <label className="space-y-1">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Sangat efektif ≥
              </span>
              <input
                type="number"
                value={ambang.sangatEfektif}
                onChange={(e) =>
                  setAmbang((p) => ({
                    ...p,
                    sangatEfektif: Number(e.target.value) || 0,
                  }))
                }
                className={`${inputClass} font-mono`}
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Efektif ≥
              </span>
              <input
                type="number"
                value={ambang.efektif}
                onChange={(e) =>
                  setAmbang((p) => ({
                    ...p,
                    efektif: Number(e.target.value) || 0,
                  }))
                }
                className={`${inputClass} font-mono`}
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Cukup efektif ≥
              </span>
              <input
                type="number"
                value={ambang.cukupEfektif}
                onChange={(e) =>
                  setAmbang((p) => ({
                    ...p,
                    cukupEfektif: Number(e.target.value) || 0,
                  }))
                }
                className={`${inputClass} font-mono`}
              />
            </label>
          </div>
        </section>
      </div>

      {msg && (
        <p className="text-sm font-semibold text-green-700 dark:text-green-400">
          {msg}
        </p>
      )}

      <button
        type="button"
        onClick={handleSave}
        className="motion-press inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
      >
        <Save className="h-4 w-4" />
        Simpan Versi Baru
      </button>
    </div>
  );
}
