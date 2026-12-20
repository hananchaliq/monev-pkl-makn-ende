"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { validasiTotalBobot } from "@/lib/scoring";
import { useMonevStore } from "@/lib/store";

export default function PengaturanPage() {
  const { currentUser, config, updateConfig } = useMonevStore();
  const [bobot, setBobot] = useState(config.bobot);
  const [ambang, setAmbang] = useState(config.ambang);
  const [msg, setMsg] = useState<string | null>(null);

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  const total =
    bobot.hardSkill + bobot.softSkill + bobot.sinkronisasi + bobot.kualitasPkl;

  const handleSave = () => {
    if (!validasiTotalBobot(bobot)) {
      setMsg("Total bobot harus tepat 100%.");
      return;
    }
    updateConfig({ bobot, konversi: config.konversi, ambang });
    setMsg(`Tersimpan sebagai versi konfigurasi v${config.version + 1}.`);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Pengaturan Instrumen
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Versi aktif: <span className="font-mono font-semibold text-ink">v{config.version}</span>.
          Setiap perubahan membuat versi baru agar laporan lama tidak berubah.
        </p>
      </header>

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
        <div className="grid grid-cols-3 gap-4 text-sm">
          <label className="space-y-1">
            <span className="text-ink-muted">Sangat efektif ≥</span>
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
            <span className="text-ink-muted">Efektif ≥</span>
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
            <span className="text-ink-muted">Cukup efektif ≥</span>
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
