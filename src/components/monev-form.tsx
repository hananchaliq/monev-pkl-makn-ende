"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  LIKERT_SPECTRUM,
  LIKERT_TRACK_GRADIENT,
  LikertMoodIcon,
  LikertScalePicker,
  getSpectrumItem,
} from "@/components/likert-scale-picker";
import {
  DAFTAR_BIDANG_DKV,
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

function getPredicateFromAvg(avg: number | null) {
  if (avg === null) return { label: "Belum diisi", spectrumScore: 3 };
  if (avg >= 4.25) return { label: "Sangat Baik", spectrumScore: 5 };
  if (avg >= 3.5) return { label: "Baik", spectrumScore: 4 };
  if (avg >= 2.75) return { label: "Cukup", spectrumScore: 3 };
  if (avg >= 1.75) return { label: "Kurang", spectrumScore: 2 };
  return { label: "Sangat Kurang", spectrumScore: 1 };
}

export function MonevForm({ initial }: { initial?: MonevRecord }) {
  const router = useRouter();
  const { currentUser, dudi, murid, config, upsertMonev, reopenMonev } =
    useMonevStore();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<MonevRecord>(() =>
    initial
      ? initial
      : emptyRecord(
          currentUser?.uid ?? "anon",
          currentUser?.displayName ?? "Evaluator"
        )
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

  const isReadOnly = form.status === "submitted" && !isAdmin;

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

  // Overall average on 1-5 scale for the live mood orb capsule (matching video)
  const overallMoodStats = useMemo(() => {
    const allScores = [
      ...config.indikatorMonitoringUmum.map((i) => form.monitoringUmum[i.id]?.skor),
      ...activeKompetensiList.map((i) => form.kompetensiSkor[i.id]?.skor),
      ...config.indikatorSikapKerja.map((i) => form.sikapKerja[i.id]?.skor),
    ].filter((s): s is SkalaNilai => typeof s === "number" && s >= 1 && s <= 5);

    const totalIndicators =
      config.indikatorMonitoringUmum.length +
      activeKompetensiList.length +
      config.indikatorSikapKerja.length;

    const avg =
      allScores.length > 0
        ? allScores.reduce((a, b) => a + b, 0) / allScores.length
        : null;
    const pct =
      totalIndicators > 0
        ? Math.round((allScores.length / totalIndicators) * 100)
        : 0;
    const pred = getPredicateFromAvg(avg);
    const mood = getSpectrumItem(pred.spectrumScore);

    return {
      avg,
      filled: allScores.length,
      total: totalIndicators,
      pct,
      pred,
      mood,
    };
  }, [form, config, activeKompetensiList]);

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
            ? "Pilih Siswa dan DU/DI terlebih dahulu."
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
    submittedAt:
      status === "submitted" ? new Date().toISOString() : form.submittedAt,
  });

  const handleSaveDraft = () => {
    const payload = buildPayload(
      form.status === "reopened" ? "reopened" : "draft"
    );
    upsertMonev(payload, "SAVE_DRAFT");
    setForm(payload);
    setSavedMsg("Draft evaluasi berhasil disimpan.");
    setTimeout(() => setSavedMsg(null), 3000);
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

  const renderSectionMoodHeader = (
    eyebrow: string,
    title: string,
    sectionScores: Array<SkalaNilai | null | undefined>
  ) => {
    const valid = sectionScores.filter(
      (n): n is SkalaNilai => typeof n === "number" && n >= 1 && n <= 5
    );
    const avg =
      valid.length > 0
        ? valid.reduce((a, b) => a + b, 0) / valid.length
        : null;
    const pred = getPredicateFromAvg(avg);
    const mood = getSpectrumItem(pred.spectrumScore);

    return (
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div>
          <span className="text-xs font-semibold text-green-700 dark:text-green-500">
            {eyebrow}
          </span>
          <h2 className="font-display mt-0.5 text-lg font-bold tracking-tight text-zinc-950 dark:text-white sm:text-xl">
            {title}
          </h2>
        </div>

        {/* Live Animated Mood Score Capsule — exact parity with video */}
        <div className="flex items-center gap-3 rounded-xl bg-[#111113] px-3.5 py-2 text-white dark:bg-zinc-50 dark:text-zinc-950">
          <span
            key={`section-orb-${mood.score}-${valid.length}`}
            className="likert-pop flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            style={{
              background: mood.gradient,
              boxShadow: mood.glow,
            }}
          >
            <LikertMoodIcon score={mood.score} className="h-6 w-6" animated />
          </span>
          <div className="text-right">
            <div className="text-[10px] opacity-70">Rerata Bagian</div>
            <div className="num-clean text-lg font-extrabold leading-tight">
              {avg !== null ? avg.toFixed(2).replace(".", ",") : "0,00"}
              <span className="ml-1 text-[11px] font-medium opacity-60">
                / 5,00
              </span>
            </div>
            <div
              className="text-[10.5px] font-bold"
              style={{ color: mood.solid }}
            >
              {pred.label}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderIndikatorTable = (
    section: "monitoringUmum" | "kompetensiSkor" | "sikapKerja",
    items: IndikatorItem[]
  ) => (
    <div className="space-y-4">
      {/* Spectrum Micro-Legend Strip — exact parity with video */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F7F7F7] px-3.5 py-2.5 text-[11.5px] dark:bg-[#17171C]">
        <span className="font-medium text-zinc-500 dark:text-zinc-400">
          Spektrum Warna:
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {LIKERT_SPECTRUM.map((item) => (
            <span
              key={item.score}
              title={`${item.score} · ${item.label}`}
              className="inline-flex items-center gap-1.5 font-semibold text-zinc-700 dark:text-zinc-300"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: item.gradient }}
              />
              <span>{item.short}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Interactive Circular Question Cards — exact parity in Light & Dark Mode */}
      <div className="space-y-3.5">
        {items.map((item, idx) => {
          const entry = form[section][item.id] ?? { skor: null, catatan: "" };
          const current = entry.skor ? getSpectrumItem(entry.skor) : null;
          const numStr = String(idx + 1).padStart(2, "0");

          return (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-xl border border-zinc-200 bg-[#F7F7F7]/80 p-4 pl-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#17171C] dark:hover:border-zinc-700 sm:p-5 sm:pl-6"
            >
              {/* Left mood-colored live accent bar */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1 transition-colors duration-300"
                style={{
                  backgroundColor: current
                    ? current.solid
                    : "rgba(161, 161, 170, 0.3)",
                }}
              />

              <div className="mb-3.5 flex flex-wrap items-start justify-between gap-2">
                <p className="flex-1 text-[13.5px] font-semibold leading-snug text-zinc-900 dark:text-zinc-100 sm:text-[14.5px]">
                  <span
                    className="num-clean mr-2 font-extrabold transition-colors duration-300"
                    style={{
                      color: current ? current.solid : "#71717A",
                    }}
                  >
                    {numStr}.
                  </span>
                  {item.teks}
                </p>
              </div>

              <LikertScalePicker
                name={`${section}_${item.id}`}
                value={entry.skor}
                readOnly={isReadOnly}
                onChange={(score) =>
                  setForm((prev) => ({
                    ...prev,
                    [section]: {
                      ...prev[section],
                      [item.id]: { ...entry, skor: score },
                    },
                  }))
                }
                size="sm"
                ariaLabel={item.teks}
              />
            </div>
          );
        })}
      </div>
    </div>
  );

  const inputClass =
    "block h-11 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition focus:border-green-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-700/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-green-500 dark:focus:ring-green-500/20";

  const textareaClass =
    "block w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition focus:border-green-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-700/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-green-500 dark:focus:ring-green-500/20";

  return (
    <div className="space-y-5">
      {/* Toast Notification (matching EvaluationForm) */}
      {savedMsg && (
        <div className="motion-enter fixed bottom-5 right-5 z-50">
          <div className="flex items-center gap-2 rounded-xl border border-green-700 bg-[#111113] px-4 py-3 text-sm font-semibold text-white shadow-lg dark:bg-zinc-50 dark:text-zinc-950">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            {savedMsg}
          </div>
        </div>
      )}

      {/* Top Split Summary Card (60% White / 30% Black Inverted Anchor — matching EvaluationForm.jsx) */}
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215] sm:grid-cols-12">
        <div className="flex flex-col justify-between gap-2 p-5 sm:col-span-7 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-green-700 dark:text-green-500">
                Instrumen Resmi MAKN Ende · {form.kompetensiKode}
                {form.bidangDkv ? ` · ${form.bidangDkv}` : ""}
              </span>
              <StatusMonevBadge status={form.status} />
            </div>
            <h1 className="font-display mt-1 text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
              {form.muridNama || (initial ? "Detail Instrumen Monev" : "Formulir Monev PKL")}
            </h1>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {form.dudiNama
                ? `${form.dudiNama} · Periode ${form.periodePkl}`
                : "Lengkapi identitas dan seluruh indikator skala 1–5 sebelum melanjutkan."}
            </p>
          </div>
          {initial && (
            <div className="pt-2">
              <Link
                href={`/monev/${form.id}/cetak`}
                className="motion-press inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#18181D] dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak Berkop Resmi
              </Link>
            </div>
          )}
        </div>

        {/* 30% Matte Black / Inverted White Live Progress + Mood Orb */}
        <div className="flex flex-col justify-between gap-3 bg-[#111113] p-5 text-white dark:bg-zinc-50 dark:text-zinc-950 sm:col-span-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs opacity-75">
                Progres &amp; Nilai Akhir
              </span>
              <div className="num-clean text-2xl font-extrabold leading-tight">
                {rekap.nilaiAkhir !== null
                  ? formatScore(rekap.nilaiAkhir, 1).replace(".", ",")
                  : `${overallMoodStats.filled} / ${overallMoodStats.total}`}
                {rekap.nilaiAkhir !== null && (
                  <span className="ml-1.5 text-xs font-semibold opacity-70">
                    / 100
                  </span>
                )}
              </div>
              <div
                className="mt-0.5 text-xs font-bold"
                style={{ color: overallMoodStats.mood.solid }}
              >
                {rekap.kategori ?? overallMoodStats.pred.label}
              </div>
            </div>

            <span
              key={`top-mood-${overallMoodStats.mood.score}-${overallMoodStats.filled}`}
              title={`Kecenderungan saat ini: ${overallMoodStats.pred.label}`}
              className="likert-pop flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
              style={{
                background: overallMoodStats.mood.gradient,
                boxShadow: overallMoodStats.mood.glow,
              }}
            >
              <LikertMoodIcon
                score={overallMoodStats.mood.score}
                className="h-6 w-6"
                animated={overallMoodStats.filled > 0}
              />
            </span>
          </div>

          <div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/20 dark:bg-zinc-950/15">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${overallMoodStats.pct}%`,
                  background: LIKERT_TRACK_GRADIENT,
                }}
              />
            </div>
            <p className="num-clean mt-1.5 text-[11.5px] opacity-75">
              {overallMoodStats.pct}% indikator telah diisi ({overallMoodStats.filled}/{overallMoodStats.total})
            </p>
          </div>
        </div>
      </div>

      {/* Stepper Visual Saja (non-clickable, scrollable on mobile) */}
      <nav
        aria-label="Tahapan pengisian"
        className="flex snap-x gap-2 overflow-x-auto pb-1 select-none lg:grid lg:grid-cols-5 lg:overflow-visible"
      >
        {STEPS.map((label, idx) => {
          const isCurrent = step === idx;
          const isDone = idx < step;
          return (
            <div
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "relative min-w-[126px] shrink-0 snap-start overflow-hidden rounded-xl border px-3.5 py-2.5 transition-colors",
                isCurrent
                  ? "border-zinc-950 bg-[#111113] text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-green-500 dark:border-zinc-200 dark:bg-zinc-50 dark:text-zinc-950"
                  : isDone
                    ? "border-green-700/30 bg-green-700/10 text-green-800 dark:border-green-500/35 dark:bg-green-500/15 dark:text-green-400"
                    : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-400"
              )}
            >
              <p className="num-clean text-[10.5px] font-semibold opacity-75">
                0{idx + 1} · Tahap {idx + 1}
              </p>
              <p className="font-display truncate text-xs font-bold">{label}</p>
            </div>
          );
        })}
      </nav>

      {/* Main Form Card (Full crisp stage matching video) */}
      <div
        key={`step-stage-${step}`}
        className="motion-enter rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#121215] sm:p-7 space-y-5"
      >
        {step === 0 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <span className="text-xs font-semibold text-green-700 dark:text-green-500">
                Tahap 01 · Identitas Wajib
              </span>
              <h2 className="font-display mt-0.5 text-lg font-bold text-zinc-950 dark:text-white sm:text-xl">
                A. Identitas Siswa dan DU/DI
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Pemilihan kompetensi keahlian otomatis menyesuaikan indikator penilaian pada tahap 3.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Nama Siswa
                </span>
                <select
                  disabled={isReadOnly}
                  value={form.muridId}
                  onChange={(e) => handleSelectMurid(e.target.value)}
                  className={inputClass}
                >
                  <option value="">— Pilih siswa —</option>
                  {availableMurid.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama} ({m.kelas}
                      {m.nis && m.nis !== "-" ? ` · ${m.nis}` : ""})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Nama DU/DI
                </span>
                <select
                  disabled={isReadOnly}
                  value={form.dudiId}
                  onChange={(e) => handleSelectDudi(e.target.value)}
                  className={inputClass}
                >
                  <option value="">— Pilih DU/DI —</option>
                  {availableDudi.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nama}
                    </option>
                  ))}
                </select>
              </label>

              <div className="space-y-2 sm:col-span-2">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Kompetensi Keahlian
                </span>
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
                          "motion-press relative rounded-xl border px-4 py-3 text-left transition-all",
                          active
                            ? "border-zinc-950 bg-white shadow-xs before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-r before:bg-green-600 dark:border-zinc-200 dark:bg-[#18181D]"
                            : "border-zinc-200 bg-[#F7F7F7] text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#17171C] dark:text-zinc-400"
                        )}
                      >
                        <p className="font-display text-xs font-extrabold text-zinc-950 dark:text-white">
                          {kode}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {kode === "PPLG"
                            ? "Pengembangan Perangkat Lunak & Gim"
                            : "Desain Komunikasi Visual"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {form.kompetensiKode === "DKV" && (
                <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-[#F7F7F7] p-4 dark:border-zinc-800 dark:bg-[#17171C] sm:col-span-2">
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Khusus siswa DKV — Pilih bidang pekerjaan yang ditekuni
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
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
                            "motion-press rounded-lg border px-3 py-2.5 text-xs font-semibold transition",
                            active
                              ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-950"
                              : "border-zinc-300 bg-white text-zinc-700 hover:border-green-700 dark:border-zinc-700 dark:bg-[#121215] dark:text-zinc-300"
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
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Tanggal Monitoring
                </span>
                <input
                  type="date"
                  disabled={isReadOnly}
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, tanggal: e.target.value }))
                  }
                  className={inputClass}
                />
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Nama Mentor / Pembimbing DU/DI
                </span>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={form.dudiPembimbing}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dudiPembimbing: e.target.value }))
                  }
                  placeholder="Nama pembimbing di lokasi"
                  className={inputClass}
                />
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Periode PKL
                </span>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={form.periodePkl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, periodePkl: e.target.value }))
                  }
                  className={inputClass}
                />
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Guru Pendamping
                </span>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={form.guruPendamping}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, guruPendamping: e.target.value }))
                  }
                  placeholder="Opsional"
                  className={inputClass}
                />
              </label>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            {renderSectionMoodHeader(
              `Coba Klik Lingkaran Ekspresi 1–5 · Bobot ${config.bobot.monitoringUmum}%`,
              "C. Bagian I — Monitoring Umum dan Progres PKL",
              config.indikatorMonitoringUmum.map(
                (i) => form.monitoringUmum[i.id]?.skor
              )
            )}
            {renderIndikatorTable("monitoringUmum", config.indikatorMonitoringUmum)}
            <label className="block space-y-1.5 pt-2">
              <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                Catatan / Evaluasi Mentor
              </span>
              <textarea
                rows={3}
                disabled={isReadOnly}
                value={form.catatanUmum}
                onChange={(e) =>
                  setForm((p) => ({ ...p, catatanUmum: e.target.value }))
                }
                placeholder="Catatan perkembangan siswa selama monitoring..."
                className={textareaClass}
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {renderSectionMoodHeader(
              `Coba Klik Lingkaran Ekspresi 1–5 · Bobot ${config.bobot.kompetensi}%`,
              `D. Bagian II — Kompetensi ${form.kompetensiKode}${form.bidangDkv ? ` (${form.bidangDkv})` : ""}`,
              activeKompetensiList.map((i) => form.kompetensiSkor[i.id]?.skor)
            )}
            {renderIndikatorTable("kompetensiSkor", activeKompetensiList)}
            <label className="block space-y-1.5 pt-2">
              <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                Catatan Mentor
              </span>
              <textarea
                rows={3}
                disabled={isReadOnly}
                value={form.catatanKompetensi}
                onChange={(e) =>
                  setForm((p) => ({ ...p, catatanKompetensi: e.target.value }))
                }
                placeholder="Catatan penguasaan teknis siswa..."
                className={textareaClass}
              />
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            {renderSectionMoodHeader(
              `Coba Klik Lingkaran Ekspresi 1–5 · Bobot ${config.bobot.sikapKerja}%`,
              "E. Bagian III — Sikap Kerja dan Profesionalisme",
              config.indikatorSikapKerja.map((i) => form.sikapKerja[i.id]?.skor)
            )}
            {renderIndikatorTable("sikapKerja", config.indikatorSikapKerja)}
            <div className="grid grid-cols-1 gap-3 pt-2">
              <label className="block space-y-1">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Kelebihan siswa
                </span>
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
                  className={textareaClass}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Kekurangan siswa
                </span>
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
                  className={textareaClass}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Rekomendasi pengembangan
                </span>
                <textarea
                  rows={2}
                  disabled={isReadOnly}
                  value={form.catatanSikap.rekomendasi}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      catatanSikap: {
                        ...p.catatanSikap,
                        rekomendasi: e.target.value,
                      },
                    }))
                  }
                  className={textareaClass}
                />
              </label>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <span className="text-xs font-semibold text-green-700 dark:text-green-500">
                Tahap 05 · Konfirmasi Akhir
              </span>
              <h2 className="font-display mt-0.5 text-lg font-bold text-zinc-950 dark:text-white sm:text-xl">
                Ringkasan &amp; Pengiriman Laporan
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-[#F7F7F7] p-4 text-sm dark:border-zinc-800 dark:bg-[#17171C] sm:grid-cols-2">
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Siswa</p>
                <p className="font-semibold text-zinc-950 dark:text-white">
                  {form.muridNama}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">DU/DI</p>
                <p className="font-semibold text-zinc-950 dark:text-white">
                  {form.dudiNama}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Kompetensi
                </p>
                <p className="font-semibold text-zinc-950 dark:text-white">
                  {form.kompetensiKode}
                  {form.bidangDkv ? ` — ${form.bidangDkv}` : ""}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Nilai Akhir
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="num-clean text-lg font-extrabold text-green-700 dark:text-green-400">
                    {formatScore(rekap.nilaiAkhir, 1).replace(".", ",")}
                  </span>
                  <KategoriBadge kategori={rekap.kategori} />
                </div>
              </div>
            </div>

            {/* Rincian 3 Aspek */}
            <div className="grid grid-cols-1 divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#17171C] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                { label: "Monitoring Umum", data: rekap.monitoringUmum },
                { label: `Kompetensi ${form.kompetensiKode}`, data: rekap.kompetensi },
                { label: "Sikap Kerja", data: rekap.sikapKerja },
              ].map((row) => (
                <div key={row.label} className="p-4">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {row.label} ({row.data.bobot}%)
                  </p>
                  <p className="num-clean mt-1 text-2xl font-extrabold text-zinc-950 dark:text-white">
                    {formatScore(row.data.nilaiBerbobot, 1).replace(".", ",")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Rerata {formatScore(row.data.rataRata, 2).replace(".", ",")} / 5,00
                  </p>
                </div>
              ))}
            </div>

            {isAdmin && form.status === "submitted" && (
              <div className="space-y-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Buka kembali laporan (Admin)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    placeholder="Alasan membuka kembali laporan"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!reopenReason.trim()) return;
                      reopenMonev(form.id, reopenReason);
                      setForm((p) => ({ ...p, status: "reopened" }));
                      setReopenReason("");
                    }}
                    className="motion-press inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reopen
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Spectrum Progress + Bottom Action Bar (Exact parity with video!) */}
        <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <div>
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                {!isReadOnly && !stepValidation.valid ? (
                  <>
                    <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-amber-700 dark:text-amber-400">
                      {stepValidation.reason}
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 text-green-700 dark:text-green-500" />
                    <span>
                      Tersinkronisasi Cloud Firestore · data tersimpan aman
                    </span>
                  </>
                )}
              </span>
              <span className="num-clean font-bold text-zinc-900 dark:text-white">
                {overallMoodStats.pct}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${overallMoodStats.pct}%`,
                  background: LIKERT_TRACK_GRADIENT,
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="motion-press inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-lg border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-[#18181D] dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <div className="flex items-center gap-2">
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="motion-press inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#18181D] dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  Simpan Draft
                </button>
              )}

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  disabled={!isReadOnly && !stepValidation.valid}
                  onClick={() =>
                    setStep((s) => Math.min(STEPS.length - 1, s + 1))
                  }
                  className="motion-press inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-green-700 px-5 text-xs font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-green-600 dark:hover:bg-green-700"
                >
                  {!isReadOnly && !stepValidation.valid && (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                !isReadOnly && (
                  <button
                    type="button"
                    disabled={!rekap.siapSubmit}
                    onClick={handleSubmit}
                    className="motion-press inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-green-700 px-5 text-xs font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-green-600 dark:hover:bg-green-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Kirim Evaluasi</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
