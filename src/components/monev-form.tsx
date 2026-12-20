"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import {
  CATATAN_KHUSUS_HARD_SKILL,
  CATATAN_KHUSUS_SOFT_SKILL,
  INDIKATOR_HARD_SKILL,
  INDIKATOR_KUALITAS_PKL,
  INDIKATOR_SOFT_SKILL,
  PANDUAN_STATUS_SINKRONISASI,
  SKALA_TUNGGAL,
  type DigunakanDiDudi,
  type SkalaNilai,
  type StatusSinkronisasi,
} from "@/lib/instrument";
import { hitungRekap } from "@/lib/scoring";
import { useMonevStore } from "@/lib/store";
import type { MonevRecord, RekomendasiRow, SinkronisasiRow } from "@/lib/types";
import { cn, formatScore, todayInputDate } from "@/lib/utils";
import { KategoriBadge, StatusMonevBadge } from "./status-badge";

const STEPS = [
  "Identitas",
  "Hard Skill",
  "Soft Skill",
  "Sinkronisasi",
  "Kualitas PKL",
  "Rekap & Tindak Lanjut",
];

function emptyRecord(ownerUid: string, ownerNama: string, nip: string): MonevRecord {
  const today = todayInputDate();
  return {
    id: `mv-${Date.now()}`,
    ownerUid,
    ownerNama,
    status: "draft",
    configVersion: 1,
    dudiId: "",
    dudiNama: "",
    dudiAlamat: "",
    dudiPimpinan: "",
    dudiPembimbing: "",
    muridId: "",
    muridNama: "",
    muridNis: "",
    muridKelas: "",
    kompetensiKeahlian: "",
    tanggal: today,
    periodePkl: "Agustus–Desember 2026",
    mingguKe: "1",
    evaluatorNama: ownerNama,
    evaluatorNip: nip,
    guruPendamping: "",
    hardSkill: Object.fromEntries(INDIKATOR_HARD_SKILL.map((i) => [i.id, { skor: null, catatan: "" }])),
    hardSkillCatatan: {},
    softSkill: Object.fromEntries(INDIKATOR_SOFT_SKILL.map((i) => [i.id, { skor: null, catatan: "" }])),
    softSkillCatatan: {},
    sinkronisasi: [
      {
        id: "s-1",
        materiMadrasah: "",
        digunakanDiDudi: "Ya",
        contohTugas: "",
        status: "Sesuai",
        rekomendasi: "",
      },
    ],
    teknologiBelumAda: "",
    kualitasPkl: Object.fromEntries(INDIKATOR_KUALITAS_PKL.map((i) => [i.id, { skor: null, catatan: "" }])),
    kualitasCatatan: "",
    catatanTambahan: {
      kekuatan: "",
      kelemahan: "",
      buktiPeningkatan: "",
      kesenjangan: "",
      masukanDudi: "",
    },
    rekomendasi: [],
    kesimpulanKoreksi: "",
    kesimpulanAlasan: "",
    tempatTanggal: `Ende, ${today}`,
    hasil: {
      hardSkill: null,
      softSkill: null,
      sinkronisasi: null,
      kualitasPkl: null,
      nilaiAkhir: null,
      kategori: null,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function MonevForm({ initial }: { initial?: MonevRecord }) {
  const router = useRouter();
  const { currentUser, dudi, murid, config, upsertMonev, reopenMonev } = useMonevStore();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<MonevRecord>(() =>
    initial
      ? initial
      : emptyRecord(
          currentUser?.uid ?? "anon",
          currentUser?.displayName ?? "Evaluator",
          currentUser?.nip ?? ""
        )
  );
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reopenReason, setReopenReason] = useState("");

  const isReadOnly =
    form.status === "submitted" && currentUser?.role !== "admin";

  const rekap = useMemo(() => {
    return hitungRekap({
      hardSkill: config.indikatorHardSkill.map((i) => form.hardSkill[i.id]?.skor ?? null),
      softSkill: config.indikatorSoftSkill.map((i) => form.softSkill[i.id]?.skor ?? null),
      sinkronisasiStatuses: form.sinkronisasi.map((r) => r.status),
      kualitasPkl: config.indikatorKualitasPkl.map((i) => form.kualitasPkl[i.id]?.skor ?? null),
      bobot: config.bobot,
      konversi: config.konversi,
      ambang: config.ambang,
    });
  }, [form, config]);

  const buildPayload = (status: MonevRecord["status"]): MonevRecord => ({
    ...form,
    status,
    configVersion: config.version,
    hasil: {
      hardSkill: rekap.hardSkill.rataRata,
      softSkill: rekap.softSkill.rataRata,
      sinkronisasi: rekap.sinkronisasi.rataRata,
      kualitasPkl: rekap.kualitasPkl.rataRata,
      nilaiAkhir: rekap.nilaiAkhir,
      kategori: rekap.kategori,
    },
    updatedAt: new Date().toISOString(),
    submittedAt: status === "submitted" ? new Date().toISOString() : form.submittedAt,
  });

  const handleSaveDraft = () => {
    setErrorMsg(null);
    const payload = buildPayload(form.status === "reopened" ? "reopened" : "draft");
    upsertMonev(payload, "SAVE_DRAFT");
    setForm(payload);
    setSavedMsg("Draf tersimpan.");
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleSubmit = () => {
    setErrorMsg(null);
    if (!form.dudiId || !form.muridId) {
      setErrorMsg("Pilih DUDI dan Murid pada langkah Identitas terlebih dahulu.");
      setStep(0);
      return;
    }
    if (!rekap.siapSubmit) {
      setErrorMsg(
        `Aspek berikut wajib memiliki minimal satu skor: ${rekap.aspekKosong.join(", ")}.`
      );
      return;
    }
    const payload = buildPayload("submitted");
    upsertMonev(payload, "SUBMIT_MONEV");
    setForm(payload);
    setSavedMsg("Laporan berhasil dikirim.");
    router.push("/monev");
  };

  const handleSelectDudi = (id: string) => {
    const found = dudi.find((d) => d.id === id);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      dudiId: found.id,
      dudiNama: found.nama,
      dudiAlamat: found.alamat,
      dudiPimpinan: found.pimpinan,
      dudiPembimbing: found.pembimbingDefault,
    }));
  };

  const handleSelectMurid = (id: string) => {
    const found = murid.find((m) => m.id === id);
    if (!found) return;
    const dudiMatch = dudi.find((d) => d.id === found.dudiId);
    setForm((prev) => ({
      ...prev,
      muridId: found.id,
      muridNama: found.nama,
      muridNis: found.nis,
      muridKelas: found.kelas,
      kompetensiKeahlian: found.kompetensiKeahlian,
      periodePkl: found.periodePkl,
      dudiId: prev.dudiId || dudiMatch?.id || "",
      dudiNama: prev.dudiNama || dudiMatch?.nama || "",
      dudiAlamat: prev.dudiAlamat || dudiMatch?.alamat || "",
      dudiPimpinan: prev.dudiPimpinan || dudiMatch?.pimpinan || "",
      dudiPembimbing: prev.dudiPembimbing || dudiMatch?.pembimbingDefault || "",
    }));
  };

  const renderIndikatorList = (
    section: "hardSkill" | "softSkill" | "kualitasPkl",
    items: typeof INDIKATOR_HARD_SKILL
  ) => (
    <div className="space-y-4">
      <div className="rounded-md bg-surface-soft border border-border p-3 text-xs text-ink-muted flex flex-wrap gap-x-5 gap-y-1.5">
        {SKALA_TUNGGAL.map((s) => (
          <span key={s.nilai} title={s.deskripsi}>
            <strong className="font-mono text-ink">{s.nilai}</strong> = {s.label}
          </span>
        ))}
      </div>
      {items.map((item) => {
        const entry = form[section][item.id] ?? { skor: null, catatan: "" };
        return (
          <div key={item.id} className="rounded-lg border border-border p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <p className="text-sm text-ink leading-relaxed">
                <span className="font-mono text-xs text-ink-muted mr-2">
                  {item.nomor}.
                </span>
                {item.teks}
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                {SKALA_TUNGGAL.map((s) => {
                  const active = entry.skor === s.nilai;
                  return (
                    <button
                      key={s.nilai}
                      type="button"
                      disabled={isReadOnly}
                      title={`${s.label}: ${s.deskripsi}`}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          [section]: {
                            ...prev[section],
                            [item.id]: { ...entry, skor: s.nilai as SkalaNilai },
                          },
                        }))
                      }
                      className={cn(
                        "w-10 h-10 rounded-md border text-sm font-mono font-semibold transition",
                        active
                          ? "bg-accent border-accent text-white"
                          : "bg-surface border-border text-ink hover:border-accent"
                      )}
                    >
                      {s.nilai}
                    </button>
                  );
                })}
              </div>
            </div>
            <input
              type="text"
              disabled={isReadOnly}
              value={entry.catatan}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  [section]: {
                    ...prev[section],
                    [item.id]: { ...entry, catatan: e.target.value },
                  },
                }))
              }
              placeholder="Bukti / catatan singkat indikator (opsional)"
              className="w-full rounded border border-border bg-surface-soft px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted/70"
            />
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl lg:text-3xl font-semibold text-ink">
              {initial ? "Detail Instrumen Monev" : "Instrumen Monev Baru"}
            </h1>
            <StatusMonevBadge status={form.status} />
          </div>
          <p className="text-xs text-ink-muted mt-1">
            {savedMsg ? (
              <span className="text-accent-text font-medium">{savedMsg}</span>
            ) : (
              "Isi setiap bagian secara bertahap; skor dihitung otomatis."
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {initial && (
            <Link
              href={`/monev/${form.id}/cetak`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-ink hover:border-accent"
            >
              <Printer className="w-4 h-4" />
              Cetak
            </Link>
          )}
          {!isReadOnly && (
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink-soft"
            >
              <Save className="w-4 h-4" />
              Simpan draf
            </button>
          )}
        </div>
      </header>

      {errorMsg && (
        <div className="rounded-md border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
          {errorMsg}
        </div>
      )}

      {/* Stepper */}
      <nav className="flex overflow-x-auto gap-1.5 pb-1">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={cn(
              "px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap border transition",
              step === idx
                ? "bg-ink text-white border-ink"
                : "bg-surface text-ink-muted border-border hover:border-ink/40"
            )}
          >
            <span className="font-mono mr-1.5">{idx + 1}.</span>
            {label}
          </button>
        ))}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Area */}
        <div className="lg:col-span-8 rounded-lg border border-border bg-surface p-5 lg:p-6 space-y-5">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-ink">
                Identitas Kunjungan
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">Murid yang dimonitor</span>
                  <select
                    disabled={isReadOnly}
                    value={form.muridId}
                    onChange={(e) => handleSelectMurid(e.target.value)}
                    className="w-full rounded-md border border-border bg-surface px-3 py-2"
                  >
                    <option value="">-- Pilih murid --</option>
                    {murid.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nama} ({m.kelas} · {m.nis})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">DUDI / Instansi</span>
                  <select
                    disabled={isReadOnly}
                    value={form.dudiId}
                    onChange={(e) => handleSelectDudi(e.target.value)}
                    className="w-full rounded-md border border-border bg-surface px-3 py-2"
                  >
                    <option value="">-- Pilih DUDI --</option>
                    {dudi.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nama}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">Tanggal kunjungan</span>
                  <input
                    type="date"
                    disabled={isReadOnly}
                    value={form.tanggal}
                    onChange={(e) => setForm((p) => ({ ...p, tanggal: e.target.value }))}
                    className="w-full rounded-md border border-border px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">Minggu ke-</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.mingguKe}
                    onChange={(e) => setForm((p) => ({ ...p, mingguKe: e.target.value }))}
                    className="w-full rounded-md border border-border px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">Pimpinan DUDI</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.dudiPimpinan}
                    onChange={(e) => setForm((p) => ({ ...p, dudiPimpinan: e.target.value }))}
                    className="w-full rounded-md border border-border px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">Pembimbing DUDI</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.dudiPembimbing}
                    onChange={(e) => setForm((p) => ({ ...p, dudiPembimbing: e.target.value }))}
                    className="w-full rounded-md border border-border px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">Nama evaluator</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.evaluatorNama}
                    onChange={(e) => setForm((p) => ({ ...p, evaluatorNama: e.target.value }))}
                    className="w-full rounded-md border border-border px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-ink">NIP evaluator</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.evaluatorNip}
                    onChange={(e) => setForm((p) => ({ ...p, evaluatorNip: e.target.value }))}
                    className="w-full rounded-md border border-border px-3 py-2 font-mono"
                  />
                </label>
                <label className="space-y-1 text-sm sm:col-span-2">
                  <span className="font-medium text-ink">Guru pembimbing / pendamping</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.guruPendamping}
                    onChange={(e) => setForm((p) => ({ ...p, guruPendamping: e.target.value }))}
                    className="w-full rounded-md border border-border px-3 py-2"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-ink">
                Bagian 1 — Hard Skill Murid
              </h2>
              {renderIndikatorList("hardSkill", config.indikatorHardSkill)}
              <div className="pt-4 border-t border-border space-y-3">
                <h3 className="text-sm font-semibold text-ink">Catatan khusus evaluator</h3>
                {CATATAN_KHUSUS_HARD_SKILL.map((c) => (
                  <label key={c.key} className="block space-y-1 text-sm">
                    <span className="text-ink-muted">{c.label}</span>
                    <textarea
                      rows={2}
                      disabled={isReadOnly}
                      value={form.hardSkillCatatan[c.key] ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          hardSkillCatatan: { ...p.hardSkillCatatan, [c.key]: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-border px-3 py-2"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-ink">
                Bagian 2 — Soft Skill Murid
              </h2>
              {renderIndikatorList("softSkill", config.indikatorSoftSkill)}
              <div className="pt-4 border-t border-border space-y-3">
                <h3 className="text-sm font-semibold text-ink">Catatan khusus evaluator</h3>
                {CATATAN_KHUSUS_SOFT_SKILL.map((c) => (
                  <label key={c.key} className="block space-y-1 text-sm">
                    <span className="text-ink-muted">{c.label}</span>
                    <textarea
                      rows={2}
                      disabled={isReadOnly}
                      value={form.softSkillCatatan[c.key] ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          softSkillCatatan: { ...p.softSkillCatatan, [c.key]: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-border px-3 py-2"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Bagian 3 — Sinkronisasi Kurikulum
                </h2>
                {!isReadOnly && form.sinkronisasi.length < 20 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        sinkronisasi: [
                          ...p.sinkronisasi,
                          {
                            id: `s-${Date.now()}`,
                            materiMadrasah: "",
                            digunakanDiDudi: "Ya",
                            contohTugas: "",
                            status: "Sesuai",
                            rekomendasi: "",
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-accent"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah baris
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {form.sinkronisasi.map((row: SinkronisasiRow, idx: number) => (
                  <div
                    key={row.id}
                    className="rounded-lg border border-border bg-surface-soft/50 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-ink-muted">
                        Baris {idx + 1}
                      </span>
                      {!isReadOnly && form.sinkronisasi.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              sinkronisasi: p.sinkronisasi.filter((r) => r.id !== row.id),
                            }))
                          }
                          className="text-xs text-danger hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        disabled={isReadOnly}
                        placeholder="Materi/kompetensi di madrasah"
                        value={row.materiMadrasah}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            sinkronisasi: p.sinkronisasi.map((r) =>
                              r.id === row.id ? { ...r, materiMadrasah: e.target.value } : r
                            ),
                          }))
                        }
                        className="rounded-md border border-border bg-surface px-3 py-2 text-sm"
                      />
                      <select
                        disabled={isReadOnly}
                        value={row.digunakanDiDudi}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            sinkronisasi: p.sinkronisasi.map((r) =>
                              r.id === row.id
                                ? { ...r, digunakanDiDudi: e.target.value as DigunakanDiDudi }
                                : r
                            ),
                          }))
                        }
                        className="rounded-md border border-border bg-surface px-3 py-2 text-sm"
                      >
                        <option value="Ya">Digunakan: Ya</option>
                        <option value="Sebagian">Digunakan: Sebagian</option>
                        <option value="Tidak">Digunakan: Tidak</option>
                      </select>
                      <select
                        disabled={isReadOnly}
                        value={row.status}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            sinkronisasi: p.sinkronisasi.map((r) =>
                              r.id === row.id
                                ? { ...r, status: e.target.value as StatusSinkronisasi }
                                : r
                            ),
                          }))
                        }
                        title={PANDUAN_STATUS_SINKRONISASI[row.status]}
                        className="rounded-md border border-border bg-surface px-3 py-2 text-sm"
                      >
                        <option value="Sesuai">Sesuai (4)</option>
                        <option value="Perlu diperkuat">Perlu diperkuat (3)</option>
                        <option value="Perlu ditinjau">Perlu ditinjau (2)</option>
                        <option value="Perlu ditambahkan">Perlu ditambahkan (1)</option>
                      </select>
                      <input
                        type="text"
                        disabled={isReadOnly}
                        placeholder="Contoh tugas di DUDI"
                        value={row.contohTugas}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            sinkronisasi: p.sinkronisasi.map((r) =>
                              r.id === row.id ? { ...r, contohTugas: e.target.value } : r
                            ),
                          }))
                        }
                        className="rounded-md border border-border bg-surface px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <label className="block space-y-1 text-sm">
                <span className="font-medium text-ink">
                  Teknologi/alat/aplikasi/standar kerja DUDI yang belum ada di madrasah
                </span>
                <textarea
                  rows={3}
                  disabled={isReadOnly}
                  value={form.teknologiBelumAda}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, teknologiBelumAda: e.target.value }))
                  }
                  className="w-full rounded-md border border-border px-3 py-2"
                />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-ink">
                Bagian 4 — Kualitas Pelaksanaan PKL di DUDI
              </h2>
              {renderIndikatorList("kualitasPkl", config.indikatorKualitasPkl)}
              <label className="block space-y-1 text-sm pt-2">
                <span className="font-medium text-ink">
                  Catatan pelaksanaan (kendala, keselamatan, sarana, jadwal, pola online/offline)
                </span>
                <textarea
                  rows={3}
                  disabled={isReadOnly}
                  value={form.kualitasCatatan}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, kualitasCatatan: e.target.value }))
                  }
                  className="w-full rounded-md border border-border px-3 py-2"
                />
              </label>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold text-ink">
                Rekapitulasi & Tindak Lanjut
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {(
                  [
                    ["kekuatan", "Kekuatan utama"],
                    ["kelemahan", "Kelemahan / permasalahan"],
                    ["buktiPeningkatan", "Bukti peningkatan kompetensi"],
                    ["kesenjangan", "Kesenjangan kompetensi / kurikulum"],
                    ["masukanDudi", "Masukan utama DUDI"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block space-y-1 text-sm">
                    <span className="text-ink-muted">{label}</span>
                    <textarea
                      rows={2}
                      disabled={isReadOnly}
                      value={form.catatanTambahan[key]}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          catatanTambahan: {
                            ...p.catatanTambahan,
                            [key]: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-md border border-border px-3 py-2"
                    />
                  </label>
                ))}
              </div>

              {/* Rekomendasi Tindak Lanjut */}
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink">
                    Rekomendasi tindak lanjut
                  </h3>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          rekomendasi: [
                            ...p.rekomendasi,
                            {
                              id: `r-${Date.now()}`,
                              temuan: "",
                              rekomendasi: "",
                              penanggungJawab: "",
                              targetWaktu: "",
                              status: "Terbuka",
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium hover:border-accent"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah
                    </button>
                  )}
                </div>
                {form.rekomendasi.map((r: RekomendasiRow) => (
                  <div
                    key={r.id}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-md border border-border p-3 bg-surface-soft/50"
                  >
                    <input
                      type="text"
                      disabled={isReadOnly}
                      placeholder="Temuan"
                      value={r.temuan}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          rekomendasi: p.rekomendasi.map((x) =>
                            x.id === r.id ? { ...x, temuan: e.target.value } : x
                          ),
                        }))
                      }
                      className="rounded border border-border bg-surface px-2.5 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      disabled={isReadOnly}
                      placeholder="Rekomendasi"
                      value={r.rekomendasi}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          rekomendasi: p.rekomendasi.map((x) =>
                            x.id === r.id ? { ...x, rekomendasi: e.target.value } : x
                          ),
                        }))
                      }
                      className="rounded border border-border bg-surface px-2.5 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      disabled={isReadOnly}
                      placeholder="Penanggung jawab"
                      value={r.penanggungJawab}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          rekomendasi: p.rekomendasi.map((x) =>
                            x.id === r.id ? { ...x, penanggungJawab: e.target.value } : x
                          ),
                        }))
                      }
                      className="rounded border border-border bg-surface px-2.5 py-1.5 text-sm"
                    />
                    <select
                      value={r.status}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          rekomendasi: p.rekomendasi.map((x) =>
                            x.id === r.id
                              ? { ...x, status: e.target.value as RekomendasiRow["status"] }
                              : x
                          ),
                        }))
                      }
                      className="rounded border border-border bg-surface px-2.5 py-1.5 text-sm"
                    >
                      <option value="Terbuka">Terbuka</option>
                      <option value="Berjalan">Berjalan</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>
                ))}
              </div>

              {currentUser?.role === "admin" && form.status === "submitted" && (
                <div className="pt-4 border-t border-border space-y-2">
                  <label className="block text-xs font-medium text-ink">
                    Buka kembali laporan (Admin)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={reopenReason}
                      onChange={(e) => setReopenReason(e.target.value)}
                      placeholder="Alasan membuka kembali laporan"
                      className="flex-1 rounded border border-border px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!reopenReason.trim()) return;
                        reopenMonev(form.id, reopenReason);
                        setForm((p) => ({ ...p, status: "reopened" }));
                        setReopenReason("");
                      }}
                      className="inline-flex items-center gap-1 rounded bg-warning px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reopen
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bottom Nav */}
          <div className="flex items-center justify-between pt-5 border-t border-border">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-border px-4 py-2 text-sm font-medium text-ink disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex items-center gap-1 rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft"
              >
                Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              !isReadOnly && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 rounded-md bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-text"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Kirim Laporan
                </button>
              )
            )}
          </div>
        </div>

        {/* Panel Rekap Skor Live (30% Gelap) */}
        <aside className="lg:col-span-4 rounded-lg bg-ink text-white p-6 space-y-5 lg:sticky lg:top-6">
          <div>
            <p className="text-xs text-white/65">Nilai Akhir Otomatis</p>
            <p className="font-display text-5xl font-semibold tabular-nums mt-1 text-accent">
              {formatScore(rekap.nilaiAkhir, 1)}
            </p>
            <div className="mt-2">
              <KategoriBadge kategori={rekap.kategori} />
            </div>
          </div>

          <div className="space-y-2.5 text-sm border-t border-white/15 pt-4">
            {[
              { label: "Hard Skill", data: rekap.hardSkill },
              { label: "Soft Skill", data: rekap.softSkill },
              { label: "Sinkronisasi", data: rekap.sinkronisasi },
              { label: "Kualitas PKL", data: rekap.kualitasPkl },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="text-white/80">
                  {row.label}{" "}
                  <span className="text-[11px] text-white/50">
                    ({row.data.bobot}%)
                  </span>
                </span>
                <span className="font-mono tabular-nums text-white">
                  {formatScore(row.data.rataRata, 2)} →{" "}
                  <strong className="text-accent">
                    {formatScore(row.data.nilaiBerbobot, 1)}
                  </strong>
                </span>
              </div>
            ))}
          </div>

          {!rekap.siapSubmit && (
            <p className="text-xs text-white/70 border-t border-white/15 pt-3 leading-relaxed">
              Belum siap kirim. Lengkapi minimal 1 skor pada:{" "}
              <strong className="text-white">
                {rekap.aspekKosong.join(", ")}
              </strong>
              .
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
