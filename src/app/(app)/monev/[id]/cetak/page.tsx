"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";
import {
  INDIKATOR_HARD_SKILL,
  INDIKATOR_KUALITAS_PKL,
  INDIKATOR_SOFT_SKILL,
  KOP_RESMI,
} from "@/lib/instrument";
import { useMonevStore } from "@/lib/store";
import { formatScore, formatTanggalID } from "@/lib/utils";

export default function MonevCetakPage() {
  const params = useParams<{ id: string }>();
  const { monev } = useMonevStore();
  const data = monev.find((m) => m.id === params.id);

  if (!data) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-ink-muted">Laporan tidak ditemukan.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-surface">
      <div className="no-print flex items-center justify-between border-b border-border pb-4">
        <Link
          href={`/monev/${data.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke form
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink-soft"
        >
          <Printer className="w-4 h-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      {/* Kop Resmi Hemat Tinta */}
      <header className="text-center border-b-2 border-ink pb-4 space-y-0.5">
        <p className="text-xs font-semibold tracking-wide text-ink">{KOP_RESMI.baris1}</p>
        <p className="text-sm font-bold text-ink">{KOP_RESMI.baris2}</p>
        <p className="font-display text-lg font-bold text-ink">{KOP_RESMI.baris3}</p>
        <p className="text-xs text-ink-muted">{KOP_RESMI.alamat}</p>
        <p className="text-xs font-semibold text-accent-text pt-1">
          INSTRUMEN MONITORING DAN EVALUASI PKL · {KOP_RESMI.tahunPelajaran}
        </p>
      </header>

      {/* Identitas */}
      <section className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
        <div><strong>Murid:</strong> {data.muridNama} ({data.muridKelas})</div>
        <div><strong>NIS:</strong> <span className="font-mono">{data.muridNis}</span></div>
        <div><strong>DUDI/Instansi:</strong> {data.dudiNama}</div>
        <div><strong>Tanggal Kunjungan:</strong> {formatTanggalID(data.tanggal)}</div>
        <div><strong>Kompetensi Keahlian:</strong> {data.kompetensiKeahlian}</div>
        <div><strong>Pembimbing DUDI:</strong> {data.dudiPembimbing}</div>
        <div><strong>Evaluator:</strong> {data.evaluatorNama}</div>
        <div><strong>Guru Pendamping:</strong> {data.guruPendamping || "-"}</div>
      </section>

      {/* Tabel Rekap Skor */}
      <section>
        <h2 className="text-sm font-bold border-b border-ink pb-1 mb-2">
          Rekapitulasi Nilai Akhir
        </h2>
        <table className="w-full text-xs border-collapse border border-ink">
          <thead>
            <tr className="bg-surface-soft">
              <th className="border border-ink px-2 py-1.5 text-left">Aspek</th>
              <th className="border border-ink px-2 py-1.5 text-right">Rata-rata (1–4)</th>
              <th className="border border-ink px-2 py-1.5 text-right">Bobot</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-ink px-2 py-1.5">1. Hard Skill Murid</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{formatScore(data.hasil.hardSkill)}</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">25%</td>
            </tr>
            <tr>
              <td className="border border-ink px-2 py-1.5">2. Soft Skill Murid</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{formatScore(data.hasil.softSkill)}</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">25%</td>
            </tr>
            <tr>
              <td className="border border-ink px-2 py-1.5">3. Sinkronisasi Kurikulum</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{formatScore(data.hasil.sinkronisasi)}</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">25%</td>
            </tr>
            <tr>
              <td className="border border-ink px-2 py-1.5">4. Kualitas Pelaksanaan PKL</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{formatScore(data.hasil.kualitasPkl)}</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">25%</td>
            </tr>
            <tr className="font-bold">
              <td className="border border-ink px-2 py-2">Nilai Akhir / Kategori</td>
              <td colSpan={2} className="border border-ink px-2 py-2 text-right font-mono">
                {formatScore(data.hasil.nilaiAkhir)} — {data.hasil.kategori ?? "-"}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Ringkasan Indikator */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px]">
        <div>
          <h3 className="font-bold border-b border-ink pb-0.5 mb-1">Hard Skill</h3>
          {INDIKATOR_HARD_SKILL.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 py-0.5 border-b border-border">
              <span>{i.nomor}. {i.teks}</span>
              <span className="font-mono font-bold">{data.hardSkill[i.id]?.skor ?? "-"}</span>
            </div>
          ))}
        </div>
        <div>
          <h3 className="font-bold border-b border-ink pb-0.5 mb-1">Soft Skill</h3>
          {INDIKATOR_SOFT_SKILL.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 py-0.5 border-b border-border">
              <span>{i.nomor}. {i.teks}</span>
              <span className="font-mono font-bold">{data.softSkill[i.id]?.skor ?? "-"}</span>
            </div>
          ))}
        </div>
        <div>
          <h3 className="font-bold border-b border-ink pb-0.5 mb-1">Kualitas PKL</h3>
          {INDIKATOR_KUALITAS_PKL.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 py-0.5 border-b border-border">
              <span>{i.nomor}. {i.teks}</span>
              <span className="font-mono font-bold">{data.kualitasPkl[i.id]?.skor ?? "-"}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Pengesahan */}
      <section className="grid grid-cols-3 gap-6 pt-8 text-xs text-center">
        <div className="space-y-12">
          <p>Mengetahui,<br />Pembimbing DUDI</p>
          <p className="font-semibold underline">{data.dudiPembimbing}</p>
        </div>
        <div className="space-y-12">
          <p>Guru Pendamping</p>
          <p className="font-semibold underline">{data.guruPendamping || "........................"}</p>
        </div>
        <div className="space-y-12">
          <p>{data.tempatTanggal}<br />Tim Evaluator</p>
          <div>
            <p className="font-semibold underline">{data.evaluatorNama}</p>
            <p className="font-mono text-[10px]">NIP. {data.evaluatorNip || "-"}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
