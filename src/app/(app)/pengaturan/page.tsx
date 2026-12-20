"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import type { IndikatorItem } from "@/lib/instrument";
import { validasiTotalBobot } from "@/lib/scoring";
import { useMonevStore } from "@/lib/store";

type SectionKey = "hardSkill" | "softSkill" | "kualitasPkl";

export default function PengaturanPage() {
  const { currentUser, config, updateConfig } = useMonevStore();
  const [bobot, setBobot] = useState(config.bobot);
  const [ambang, setAmbang] = useState(config.ambang);
  const [indikatorHardSkill, setIndikatorHardSkill] = useState<IndikatorItem[]>(
    config.indikatorHardSkill
  );
  const [indikatorSoftSkill, setIndikatorSoftSkill] = useState<IndikatorItem[]>(
    config.indikatorSoftSkill
  );
  const [indikatorKualitasPkl, setIndikatorKualitasPkl] = useState<IndikatorItem[]>(
    config.indikatorKualitasPkl
  );
  const [activeSection, setActiveSection] = useState<SectionKey>("hardSkill");
  const [newText, setNewText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  const total =
    bobot.hardSkill + bobot.softSkill + bobot.sinkronisasi + bobot.kualitasPkl;

  const getList = (sec: SectionKey): IndikatorItem[] => {
    if (sec === "hardSkill") return indikatorHardSkill;
    if (sec === "softSkill") return indikatorSoftSkill;
    return indikatorKualitasPkl;
  };

  const setList = (sec: SectionKey, next: IndikatorItem[]) => {
    const renumbered = next.map((item, idx) => ({ ...item, nomor: idx + 1 }));
    if (sec === "hardSkill") setIndikatorHardSkill(renumbered);
    else if (sec === "softSkill") setIndikatorSoftSkill(renumbered);
    else setIndikatorKualitasPkl(renumbered);
  };

  const handleAdd = () => {
    const teks = newText.trim();
    if (!teks) return;
    const list = getList(activeSection);
    const prefix =
      activeSection === "hardSkill" ? "hs" : activeSection === "softSkill" ? "ss" : "kp";
    setList(activeSection, [
      ...list,
      { id: `${prefix}-${Date.now()}`, nomor: list.length + 1, teks },
    ]);
    setNewText("");
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const list = [...getList(activeSection)];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    setList(activeSection, list);
  };

  const handleSave = () => {
    if (!validasiTotalBobot(bobot)) {
      setMsg("Total bobot harus tepat 100%.");
      return;
    }
    if (
      indikatorHardSkill.length === 0 ||
      indikatorSoftSkill.length === 0 ||
      indikatorKualitasPkl.length === 0
    ) {
      setMsg("Setiap bagian minimal harus memiliki 1 soal/indikator.");
      return;
    }
    updateConfig({
      bobot,
      konversi: config.konversi,
      ambang,
      indikatorHardSkill,
      indikatorSoftSkill,
      indikatorKualitasPkl,
    });
    setMsg(`Tersimpan sebagai versi konfigurasi v${config.version + 1}.`);
  };

  const activeList = getList(activeSection);

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Pengaturan Instrumen & Soal Monev
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Versi aktif: <span className="font-mono font-semibold text-ink">v{config.version}</span>.
          Admin dapat memodifikasi soal indikator, bobot, dan ambang kategori.
        </p>
      </header>

      {/* Kelola Soal / Indikator */}
      <section className="rounded-lg border border-border p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            Modifikasi Soal / Indikator Monev
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["hardSkill", `Hard Skill (${indikatorHardSkill.length})`],
                ["softSkill", `Soft Skill (${indikatorSoftSkill.length})`],
                ["kualitasPkl", `Kualitas PKL (${indikatorKualitasPkl.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveSection(key)}
                className={`px-3 py-1.5 rounded text-xs font-medium border ${
                  activeSection === key
                    ? "bg-ink text-white border-ink"
                    : "bg-surface text-ink-muted border-border hover:border-ink/40"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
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
                  setList(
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
                  title="Naikkan urutan"
                  className="p-1.5 rounded border border-border bg-surface text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === activeList.length - 1}
                  title="Turunkan urutan"
                  className="p-1.5 rounded border border-border bg-surface text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setList(
                      activeSection,
                      activeList.filter((x) => x.id !== item.id)
                    )
                  }
                  disabled={activeList.length <= 1}
                  title="Hapus soal"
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
            className="flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm"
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

      {/* Bobot & Ambang */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-lg border border-border p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Bobot Aspek (Total: {total}%)
          </h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {(
              [
                ["hardSkill", "Hard Skill (%)"],
                ["softSkill", "Soft Skill (%)"],
                ["sinkronisasi", "Sinkronisasi (%)"],
                ["kualitasPkl", "Kualitas PKL (%)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="space-y-1">
                <span className="text-ink-muted">{label}</span>
                <input
                  type="number"
                  value={bobot[key]}
                  onChange={(e) =>
                    setBobot((p) => ({ ...p, [key]: Number(e.target.value) || 0 }))
                  }
                  className="w-full rounded border border-border px-3 py-2 font-mono"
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
                className="w-full rounded border border-border px-3 py-2 font-mono"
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
                className="w-full rounded border border-border px-3 py-2 font-mono"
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
                className="w-full rounded border border-border px-3 py-2 font-mono"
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
