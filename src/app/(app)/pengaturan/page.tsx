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
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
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
    const prefix = SECTION_META.find((m) => m.key === activeSection)?.prefix ?? "ind";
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

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Pengaturan Instrumen & Soal Monev
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Versi aktif: <span className="font-mono font-semibold text-ink">v{config.version}</span>.
          Kelola soal untuk Monitoring Umum, PPLG, DKV (Desain Grafis / Fotografi / Videografi), dan Sikap Kerja.
        </p>
      </header>

      <section className="rounded-lg border border-border p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          Modifikasi Soal / Indikator
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {SECTION_META.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setActiveSection(m.key)}
              className={`px-3 py-1.5 rounded text-xs font-medium border transition ${
                activeSection === m.key
                  ? "bg-ink text-white border-ink"
                  : "bg-surface text-ink-muted border-border hover:border-ink/40"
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
              className="flex items-start gap-2 rounded-md border border-border bg-surface-soft/50 p-2.5"
            >
              <span className="font-mono text-xs text-ink-muted pt-2 w-6 shrink-0 text-right">
                {idx + 1}.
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
                className="flex-1 rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink"
              />
              <div className="flex items-center gap-1 shrink-0 pt-0.5">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded border border-border bg-surface text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === activeList.length - 1}
                  className="p-1.5 rounded border border-border bg-surface text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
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
                  className="p-1.5 rounded border border-border bg-surface text-danger hover:bg-danger-soft disabled:opacity-30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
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
            className="flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft"
          >
            <Plus className="w-4 h-4" />
            Tambah Soal
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-lg border border-border p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Bobot Bagian (Total: {totalBobot}%)
          </h2>
          <div className="grid grid-cols-3 gap-3 text-sm">
            {(
              [
                ["monitoringUmum", "Umum (%)"],
                ["kompetensi", "Kompetensi (%)"],
                ["sikapKerja", "Sikap Kerja (%)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="space-y-1">
                <span className="text-ink-muted text-xs">{label}</span>
                <input
                  type="number"
                  value={bobot[key]}
                  onChange={(e) =>
                    setBobot((p) => ({ ...p, [key]: Number(e.target.value) || 0 }))
                  }
                  className="w-full rounded border border-border bg-surface text-ink px-3 py-2 font-mono"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-border p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Ambang Kategori Efektivitas
          </h2>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <label className="space-y-1">
              <span className="text-ink-muted text-xs">Sangat efektif ≥</span>
              <input
                type="number"
                value={ambang.sangatEfektif}
                onChange={(e) =>
                  setAmbang((p) => ({ ...p, sangatEfektif: Number(e.target.value) || 0 }))
                }
                className="w-full rounded border border-border bg-surface text-ink px-3 py-2 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-ink-muted text-xs">Efektif ≥</span>
              <input
                type="number"
                value={ambang.efektif}
                onChange={(e) =>
                  setAmbang((p) => ({ ...p, efektif: Number(e.target.value) || 0 }))
                }
                className="w-full rounded border border-border bg-surface text-ink px-3 py-2 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-ink-muted text-xs">Cukup efektif ≥</span>
              <input
                type="number"
                value={ambang.cukupEfektif}
                onChange={(e) =>
                  setAmbang((p) => ({ ...p, cukupEfektif: Number(e.target.value) || 0 }))
                }
                className="w-full rounded border border-border bg-surface text-ink px-3 py-2 font-mono"
              />
            </label>
          </div>
        </section>
      </div>

      {msg && <p className="text-sm font-medium text-accent-text">{msg}</p>}

      <button
        type="button"
        onClick={handleSave}
        className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-text"
      >
        <Save className="w-4 h-4" />
        Simpan Versi Baru
      </button>
    </div>
  );
}
