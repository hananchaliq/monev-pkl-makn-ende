"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Angry,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Frown,
  Laugh,
  Lock,
  Meh,
  Printer,
  RotateCcw,
  Save,
  Smile,
} from "lucide-react";
import {
  DAFTAR_BIDANG_DKV,
  SKALA_PENILAIAN,
  type BidangDkv,
  type IndikatorItem,
  type KompetensiKode,
  type SkalaNilai,
} from "@/lib/instrument";
import { hitungRekapMonev } from "@/lib/scoring";
import { useMonevStore } from "@/lib/store";
import type { MonevRecord } from "@/lib/types";
import { cn, formatScore, todayInputDate } from "@/lib/utils";
import { KategoriBadge, StatusMonevBadge } from "./status-badge";

const STEPS = [
  "Identitas",
  "Monitoring Umum",
  "Kompetensi",
  "Sikap Kerja",
  "Ringkasan",
];

function emptyRecord(ownerUid: string, ownerNama: string): MonevRecord {
  const today = todayInputDate();
  return {
    id: `mv-${Date.now()}`,
    ownerUid,
    ownerNama,
    status: "draft",
    configVersion: 2,
    dudiId: "",
    dudiNama: "",
    dudiAlamat: "",
    dudiPimpinan: "",
    dudiPembimbing: "",
    muridId: "",
    muridNama: "",
    muridNis: "",
    muridKelas: "",
    kompetensiKode: "PPLG",
    kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim",
    bidangDkv: "",
    tanggal: today,
    periodePkl: "November–Desember 2026",
    guruPendamping: "",
    monitoringUmum: {},
    catatanUmum: "",
    kompetensiSkor: {},
    catatanKompetensi: "",
    sikapKerja: {},
    catatanSikap: {
      kelebihan: "",
      kekurangan: "",
      rekomendasi: "",
    },
    rekomendasi: [],
    tempatTanggal: `Ende, ${today}`,
    hasil: {
      monitoringUmum: null,
      kompetensi: null,
      sikapKerja: null,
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
      : emptyRecord(currentUser?.uid ?? "anon", currentUser?.displayName ?? "Evaluator")
  );
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [reopenReason, setReopenReason] = useState("");

  const isAdmin = currentUser?.role === "admin";
  const scopedDudiId = !isAdmin ? currentUser?.dudiId : undefined;

  const availableDudi = useMemo(
    () => (scopedDudiId ? dudi.filter((d) => d.id === scopedDudiId) : dudi),
    [dudi, scopedDudiId]
  );

  const availableMurid = useMemo(
    () => (scopedDudiId ? murid.filter((m) => m.dudiId === scopedDudiId) : murid),
    [murid, scopedDudiId]
  );

  const isReadOnly =
    form.status === "submitted" && !isAdmin;

  // Instrumen Bagian II berubah otomatis sesuai Kompetensi (PPLG / DKV + Bidang)
  const activeKompetensiList: IndikatorItem[] = useMemo(() => {
    if (form.kompetensiKode === "PPLG") return config.indikatorPplg;
    if (form.bidangDkv === "Fotografi") return config.indikatorDkvFotografi;
    if (form.bidangDkv === "Videografi") return config.indikatorDkvVideografi;
    if (form.bidangDkv === "Desain Grafis") return config.indikatorDkvDesain;
    return [];
  }, [form.kompetensiKode, form.bidangDkv, config]);

  const rekap = useMemo(() => {
    return hitungRekapMonev({
      monitoringUmum: config.indikatorMonitoringUmum.map(
        (i) => form.monitoringUmum[i.id]?.skor ?? null
      ),
      kompetensi: activeKompetensiList.map(
        (i) => form.kompetensiSkor[i.id]?.skor ?? null
      ),
      sikapKerja: config.indikatorSikapKerja.map(
        (i) => form.sikapKerja[i.id]?.skor ?? null
      ),
      bobot: config.bobot,
      ambang: config.ambang,
    });
  }, [form, config, activeKompetensiList]);

  // Validasi ketat per langkah: harus diisi semua dulu baru bisa klik Berikutnya
  const stepValidation = useMemo(() => {
    if (step === 0) {
      const okIdentitas =
        Boolean(form.muridId) &&
        Boolean(form.dudiId) &&
        Boolean(form.tanggal) &&
        Boolean(form.dudiPembimbing.trim()) &&
        (form.kompetensiKode === "PPLG" || Boolean(form.bidangDkv));
      return {
        valid: okIdentitas,
        reason:
          !form.muridId || !form.dudiId
            ? "Pilih Murid dan DU/DI terlebih dahulu."
            : form.kompetensiKode === "DKV" && !form.bidangDkv
              ? "Pilih bidang pekerjaan DKV (Desain Grafis, Fotografi, atau Videografi)."
              : !form.dudiPembimbing.trim()
                ? "Isi nama mentor/pembimbing DU/DI."
                : !form.tanggal
                  ? "Isi tanggal monitoring."
                  : "",
      };
    }
    if (step === 1) {
      const filled = config.indikatorMonitoringUmum.filter(
        (i) => typeof form.monitoringUmum[i.id]?.skor === "number"
      ).length;
      const total = config.indikatorMonitoringUmum.length;
      return {
        valid: filled === total && total > 0,
        reason: `Lengkapi semua indikator Monitoring Umum (${filled}/${total} terisi).`,
      };
    }
    if (step === 2) {
      const filled = activeKompetensiList.filter(
        (i) => typeof form.kompetensiSkor[i.id]?.skor === "number"
      ).length;
      const total = activeKompetensiList.length;
      return {
        valid: filled === total && total > 0,
        reason: `Lengkapi semua indikator kompetensi ${form.kompetensiKode}${form.bidangDkv ? ` – ${form.bidangDkv}` : ""} (${filled}/${total} terisi).`,
      };
    }
    if (step === 3) {
      const filled = config.indikatorSikapKerja.filter(
        (i) => typeof form.sikapKerja[i.id]?.skor === "number"
      ).length;
      const total = config.indikatorSikapKerja.length;
      return {
        valid: filled === total && total > 0,
        reason: `Lengkapi semua indikator Sikap Kerja (${filled}/${total} terisi).`,
      };
    }
    return {
      valid: rekap.siapSubmit,
      reason: rekap.aspekKosong.length
        ? `Belum lengkap: ${rekap.aspekKosong.join(", ")}.`
        : "",
    };
  }, [step, form, config, activeKompetensiList, rekap]);

  const buildPayload = (status: MonevRecord["status"]): MonevRecord => ({
    ...form,
    status,
    configVersion: config.version,
    hasil: {
      monitoringUmum: rekap.monitoringUmum.rataRata,
      kompetensi: rekap.kompetensi.rataRata,
      sikapKerja: rekap.sikapKerja.rataRata,
      nilaiAkhir: rekap.nilaiAkhir,
      kategori: rekap.kategori,
    },
    updatedAt: new Date().toISOString(),
    submittedAt: status === "submitted" ? new Date().toISOString() : form.submittedAt,
  });

  const handleSaveDraft = () => {
    const payload = buildPayload(form.status === "reopened" ? "reopened" : "draft");
    upsertMonev(payload, "SAVE_DRAFT");
    setForm(payload);
    setSavedMsg("Draf tersimpan.");
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleSubmit = () => {
    if (!rekap.siapSubmit) return;
    const payload = buildPayload("submitted");
    upsertMonev(payload, "SUBMIT_MONEV");
    setForm(payload);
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
      kompetensiKode: found.kompetensiKode,
      kompetensiKeahlian: found.kompetensiKeahlian,
      bidangDkv: found.kompetensiKode === "DKV" ? prev.bidangDkv : "",
      kompetensiSkor: {},
      periodePkl: found.periodePkl,
      dudiId: prev.dudiId || dudiMatch?.id || "",
      dudiNama: prev.dudiNama || dudiMatch?.nama || "",
      dudiAlamat: prev.dudiAlamat || dudiMatch?.alamat || "",
      dudiPimpinan: prev.dudiPimpinan || dudiMatch?.pimpinan || "",
      dudiPembimbing: prev.dudiPembimbing || dudiMatch?.pembimbingDefault || "",
    }));
  };

  const handleKompetensiSwitch = (kode: KompetensiKode) => {
    setForm((prev) => ({
      ...prev,
      kompetensiKode: kode,
      kompetensiKeahlian:
        kode === "PPLG"
          ? "Pengembangan Perangkat Lunak dan Gim"
          : "Desain Komunikasi Visual",
      bidangDkv: kode === "DKV" ? prev.bidangDkv : "",
      kompetensiSkor: {},
    }));
  };

  const SKALA_SPEKTRUM: Array<{
    nilai: SkalaNilai;
    kode: string;
    label: string;
    deskripsi: string;
    color: string;
    bgSoft: string;
    Icon: typeof Meh;
  }> = [
    {
      nilai: 1,
      kode: "SK",
      label: "Sangat Kurang",
      deskripsi: SKALA_PENILAIAN[0].deskripsi,
      color: "#EF4444",
      bgSoft: "rgba(239, 68, 68, 0.16)",
      Icon: Angry,
    },
    {
      nilai: 2,
      kode: "K",
      label: "Kurang",
      deskripsi: SKALA_PENILAIAN[1].deskripsi,
      color: "#F97316",
      bgSoft: "rgba(249, 115, 22, 0.16)",
      Icon: Frown,
    },
    {
      nilai: 3,
      kode: "C",
      label: "Cukup",
      deskripsi: SKALA_PENILAIAN[2].deskripsi,
      color: "#6B7280",
      bgSoft: "rgba(107, 114, 128, 0.18)",
      Icon: Meh,
    },
    {
      nilai: 4,
      kode: "B",
      label: "Baik",
      deskripsi: SKALA_PENILAIAN[3].deskripsi,
      color: "#22C55E",
      bgSoft: "rgba(34, 197, 94, 0.16)",
      Icon: Smile,
    },
    {
      nilai: 5,
      kode: "SB",
      label: "Sangat Baik",
      deskripsi: SKALA_PENILAIAN[4].deskripsi,
      color: "#16A34A",
      bgSoft: "rgba(22, 163, 74, 0.22)",
      Icon: Laugh,
    },
  ];

  const renderIndikatorTable = (
    section: "monitoringUmum" | "kompetensiSkor" | "sikapKerja",
    items: IndikatorItem[]
  ) => (
    <div className="space-y-4">
      {/* Legend Spektrum Warna */}
      <div className="rounded-lg bg-ink px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/75 border border-white/10">
        <span className="font-medium text-white/85">Spektrum Warna:</span>
        <div className="flex flex-wrap items-center gap-3">
          {SKALA_SPEKTRUM.map((s) => (
            <span key={s.nilai} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <span className="font-mono font-semibold text-white/90">{s.kode}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Kartu Pertanyaan dengan Lingkaran Ekspresi 1-5 */}
      <div className="space-y-3.5">
        {items.map((item) => {
          const entry = form[section][item.id] ?? { skor: null, catatan: "" };
          const activeMeta = SKALA_SPEKTRUM.find((s) => s.nilai === entry.skor) ?? null;
          const numStr = String(item.nomor).padStart(2, "0");

          return (
            <div
              key={item.id}
              className={cn(
                "rounded-xl bg-ink text-white border transition-colors p-4 sm:p-5 space-y-5",
                activeMeta
                  ? "border-accent/50 border-l-4 border-l-accent"
                  : "border-white/10"
              )}
            >
              <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-white">
                <span className="font-mono font-bold text-accent mr-2">
                  {numStr}.
                </span>
                {item.teks}
              </p>

              {/* Baris 5 Lingkaran Ekspresi + Garis Spektrum */}
              <div className="relative px-1 sm:px-4">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute left-10 right-10 top-[26px] h-[3px] rounded-full opacity-80"
                  style={{
                    background:
                      "linear-gradient(90deg, #EF4444 0%, #F97316 25%, #6B7280 50%, #22C55E 75%, #16A34A 100%)",
                  }}
                />
                <div className="relative z-10 grid grid-cols-5 gap-2">
                  {SKALA_SPEKTRUM.map((s) => {
                    const active = entry.skor === s.nilai;
                    const Icon = s.Icon;
                    return (
                      <button
                        key={s.nilai}
                        type="button"
                        disabled={isReadOnly}
                        title={`${s.nilai} · ${s.label}: ${s.deskripsi}`}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            [section]: {
                              ...prev[section],
                              [item.id]: { ...entry, skor: s.nilai },
                            },
                          }))
                        }
                        className="group flex flex-col items-center gap-2 focus:outline-none disabled:cursor-not-allowed"
                      >
                        <div className="relative">
                          <div
                            className="w-11 h-11 sm:w-[54px] sm:h-[54px] rounded-full border-2 flex items-center justify-center transition-all duration-200 group-hover:scale-105"
                            style={{
                              borderColor: s.color,
                              backgroundColor: active ? s.color : "#141B18",
                              boxShadow: active
                                ? `0 0 22px ${s.color}99`
                                : "none",
                            }}
                          >
                            <Icon
                              className="w-5 h-5 sm:w-6 sm:h-6 transition-transform"
                              style={{ color: active ? "#FFFFFF" : s.color }}
                            />
                          </div>
                          <span
                            className={cn(
                              "absolute -top-1 -right-1 w-5 h-5 rounded-full text-[11px] font-mono font-bold flex items-center justify-center border",
                              active
                                ? "bg-white text-ink border-white"
                                : "bg-ink-soft text-white border-white/25"
                            )}
                          >
                            {s.nilai}
                          </span>
                        </div>
                        <span
                          className={cn(
                            "text-[11px] font-mono font-semibold tracking-wide transition-colors",
                            active ? "text-white" : "text-white/60 group-hover:text-white/90"
                          )}
                          style={active ? { color: s.color } : undefined}
                        >
                          {s.kode}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Pilihan Aktif */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                <span className="text-white/50">Pilihan aktif:</span>
                {activeMeta ? (
                  <span
                    className="inline-flex items-center gap-1.5 font-semibold"
                    style={{ color: activeMeta.color }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: activeMeta.color }}
                    />
                    {activeMeta.nilai} · {activeMeta.label}
                  </span>
                ) : (
                  <span className="text-white/40 italic">Belum dipilih</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl lg:text-3xl font-semibold text-ink tracking-tight">
              {initial ? "Detail Instrumen Monev" : "Instrumen Monev PKL"}
            </h1>
            <StatusMonevBadge status={form.status} />
          </div>
          <p className="text-xs text-ink-muted mt-1">
            {savedMsg ? (
              <span className="text-accent-text font-medium">{savedMsg}</span>
            ) : (
              "Skala penilaian 1–5. Setiap bagian wajib dilengkapi sebelum melanjutkan."
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {initial && (
            <Link
              href={`/monev/${form.id}/cetak`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium text-ink hover:border-accent"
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

      {/* Stepper Visual Saja (non-clickable) */}
      <nav
        aria-label="Tahapan pengisian"
        className="flex overflow-x-auto gap-2 pb-1 snap-x lg:grid lg:grid-cols-5 lg:overflow-visible select-none"
      >
        {STEPS.map((label, idx) => {
          const isCurrent = step === idx;
          const isDone = idx < step;
          return (
            <div
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "min-w-[120px] shrink-0 snap-start rounded-md border px-3 py-2.5 transition",
                isCurrent
                  ? "bg-ink text-white border-ink"
                  : isDone
                    ? "bg-accent-soft text-accent-text border-accent/30"
                    : "bg-surface text-ink-muted border-border"
              )}
            >
              <p className="font-mono text-[11px] opacity-80">Tahap {idx + 1}</p>
              <p className="text-xs font-semibold truncate">{label}</p>
            </div>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Area */}
        <div className="lg:col-span-8 rounded-lg border border-border bg-surface p-6 space-y-6">
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  A. Identitas Siswa dan DU/DI
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Pemilihan kompetensi keahlian otomatis menyesuaikan instrumen penilaian pada tahap 3.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-ink">Nama Siswa</span>
                  <select
                    disabled={isReadOnly}
                    value={form.muridId}
                    onChange={(e) => handleSelectMurid(e.target.value)}
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2.5"
                  >
                    <option value="">— Pilih siswa —</option>
                    {availableMurid.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nama} ({m.kelas}{m.nis && m.nis !== "-" ? ` · ${m.nis}` : ""})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-ink">Nama DU/DI</span>
                  <select
                    disabled={isReadOnly}
                    value={form.dudiId}
                    onChange={(e) => handleSelectDudi(e.target.value)}
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2.5"
                  >
                    <option value="">— Pilih DU/DI —</option>
                    {availableDudi.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nama}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="sm:col-span-2 space-y-2">
                  <span className="text-sm font-medium text-ink">Kompetensi Keahlian</span>
                  <div className="grid grid-cols-2 gap-3">
                    {(["PPLG", "DKV"] as KompetensiKode[]).map((kode) => {
                      const active = form.kompetensiKode === kode;
                      return (
                        <button
                          key={kode}
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleKompetensiSwitch(kode)}
                          className={cn(
                            "rounded-md border px-4 py-3 text-left transition",
                            active
                              ? "border-accent bg-accent-soft text-ink"
                              : "border-border bg-surface text-ink-muted hover:border-ink/40"
                          )}
                        >
                          <p className="font-mono text-xs font-bold">{kode}</p>
                          <p className="text-xs mt-0.5">
                            {kode === "PPLG"
                              ? "Pengembangan Perangkat Lunak & Gim"
                              : "Desain Komunikasi Visual"}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pilihan Khusus DKV */}
                {form.kompetensiKode === "DKV" && (
                  <div className="sm:col-span-2 rounded-md border border-border bg-surface-soft p-4 space-y-2.5">
                    <p className="text-xs font-semibold text-ink">
                      Khusus siswa DKV — Pilih bidang pekerjaan yang ditekuni
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {DAFTAR_BIDANG_DKV.map((bidang: BidangDkv) => {
                        const active = form.bidangDkv === bidang;
                        return (
                          <button
                            key={bidang}
                            type="button"
                            disabled={isReadOnly}
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                bidangDkv: bidang,
                                kompetensiSkor: {},
                              }))
                            }
                            className={cn(
                              "rounded-md border px-3 py-2.5 text-xs font-semibold transition",
                              active
                                ? "bg-ink text-white border-ink"
                                : "bg-surface text-ink border-border hover:border-accent"
                            )}
                          >
                            {bidang}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-ink">Tanggal monitoring</span>
                  <input
                    type="date"
                    disabled={isReadOnly}
                    value={form.tanggal}
                    onChange={(e) => setForm((p) => ({ ...p, tanggal: e.target.value }))}
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2.5"
                  />
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-ink">Nama Mentor / Pembimbing DU/DI</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.dudiPembimbing}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dudiPembimbing: e.target.value }))
                    }
                    placeholder="Nama pembimbing di lokasi"
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2.5"
                  />
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-ink">Periode PKL</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.periodePkl}
                    onChange={(e) => setForm((p) => ({ ...p, periodePkl: e.target.value }))}
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2.5"
                  />
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-ink">Guru Pendamping</span>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={form.guruPendamping}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, guruPendamping: e.target.value }))
                    }
                    placeholder="Opsional"
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2.5"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  C. Bagian I — Monitoring Umum dan Progres PKL ({config.bobot.monitoringUmum}%)
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Berikan penilaian berdasarkan pengamatan terhadap perkembangan siswa selama PKL.
                </p>
              </div>
              {renderIndikatorTable("monitoringUmum", config.indikatorMonitoringUmum)}
              <label className="block space-y-1.5 text-sm pt-2">
                <span className="font-medium text-ink">Catatan / Evaluasi Mentor</span>
                <textarea
                  rows={3}
                  disabled={isReadOnly}
                  value={form.catatanUmum}
                  onChange={(e) => setForm((p) => ({ ...p, catatanUmum: e.target.value }))}
                  className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2"
                />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  D. Bagian II — Kompetensi {form.kompetensiKode}
                  {form.bidangDkv ? ` (${form.bidangDkv})` : ""} ({config.bobot.kompetensi}%)
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Hanya menampilkan indikator sesuai kompetensi dan bidang yang dipilih pada tahap Identitas.
                </p>
              </div>
              {renderIndikatorTable("kompetensiSkor", activeKompetensiList)}
              <label className="block space-y-1.5 text-sm pt-2">
                <span className="font-medium text-ink">Catatan Mentor</span>
                <textarea
                  rows={3}
                  disabled={isReadOnly}
                  value={form.catatanKompetensi}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, catatanKompetensi: e.target.value }))
                  }
                  className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2"
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  E. Bagian III — Sikap Kerja dan Profesionalisme ({config.bobot.sikapKerja}%)
                </h2>
              </div>
              {renderIndikatorTable("sikapKerja", config.indikatorSikapKerja)}
              <div className="grid grid-cols-1 gap-3 pt-2">
                <label className="block space-y-1 text-sm">
                  <span className="font-medium text-ink">Kelebihan siswa</span>
                  <textarea
                    rows={2}
                    disabled={isReadOnly}
                    value={form.catatanSikap.kelebihan}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        catatanSikap: { ...p.catatanSikap, kelebihan: e.target.value },
                      }))
                    }
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2"
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="font-medium text-ink">Kekurangan siswa</span>
                  <textarea
                    rows={2}
                    disabled={isReadOnly}
                    value={form.catatanSikap.kekurangan}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        catatanSikap: { ...p.catatanSikap, kekurangan: e.target.value },
                      }))
                    }
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2"
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="font-medium text-ink">Rekomendasi pengembangan</span>
                  <textarea
                    rows={2}
                    disabled={isReadOnly}
                    value={form.catatanSikap.rekomendasi}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        catatanSikap: { ...p.catatanSikap, rekomendasi: e.target.value },
                      }))
                    }
                    className="w-full rounded-md border border-border bg-surface text-ink px-3 py-2"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-ink">
                Ringkasan & Pengiriman Laporan
              </h2>
              <div className="rounded-lg border border-border bg-surface-soft p-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-ink-muted">Siswa</p>
                  <p className="font-semibold text-ink">{form.muridNama}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">DU/DI</p>
                  <p className="font-semibold text-ink">{form.dudiNama}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">Kompetensi</p>
                  <p className="font-semibold text-ink">
                    {form.kompetensiKode}
                    {form.bidangDkv ? ` — ${form.bidangDkv}` : ""}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">Nilai Akhir</p>
                  <p className="font-mono font-bold text-accent-text">
                    {formatScore(rekap.nilaiAkhir, 1)} ({rekap.kategori ?? "-"})
                  </p>
                </div>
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
                      className="flex-1 rounded border border-border bg-surface text-ink px-3 py-1.5 text-sm"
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

          {/* Gate Warning */}
          {!isReadOnly && !stepValidation.valid && (
            <div className="flex items-center gap-2 rounded-md border border-border bg-surface-soft px-3.5 py-2.5 text-xs text-ink-muted">
              <AlertCircle className="w-4 h-4 shrink-0 text-warning" />
              <span>{stepValidation.reason}</span>
            </div>
          )}

          {/* Bottom Navigation */}
          <div className="flex items-center justify-between pt-5 border-t border-border">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-ink disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                disabled={!isReadOnly && !stepValidation.valid}
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink-soft disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {!isReadOnly && !stepValidation.valid && <Lock className="w-3.5 h-3.5" />}
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              !isReadOnly && (
                <button
                  type="button"
                  disabled={!rekap.siapSubmit}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 rounded-md bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-text disabled:opacity-40"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Kirim Laporan
                </button>
              )
            )}
          </div>
        </div>

        {/* Panel Skor Live (30% Gelap) */}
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

          <div className="space-y-3 text-sm border-t border-white/15 pt-4">
            {[
              { label: "Monitoring Umum", data: rekap.monitoringUmum },
              {
                label: `Kompetensi ${form.kompetensiKode}`,
                data: rekap.kompetensi,
              },
              { label: "Sikap Kerja", data: rekap.sikapKerja },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-white/80">
                    {row.label}{" "}
                    <span className="text-[11px] text-white/50">
                      ({row.data.bobot}%)
                    </span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-white">
                    {row.data.terisi}/{row.data.total} →{" "}
                    <strong className="text-accent">
                      {formatScore(row.data.nilaiBerbobot, 1)}
                    </strong>
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{
                      width: `${row.data.total ? (row.data.terisi / row.data.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
