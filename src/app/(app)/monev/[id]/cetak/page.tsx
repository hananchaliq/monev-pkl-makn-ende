"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { KOP_RESMI } from "@/lib/instrument";
import { useMonevStore } from "@/lib/store";
import { formatScore, formatTanggalID } from "@/lib/utils";

export default function MonevCetakPage() {
  const params = useParams<{ id: string }>();
  const { monev, config } = useMonevStore();
  const data = monev.find((m) => m.id === params.id);

  if (!data) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-ink-muted">Laporan tidak ditemukan.</p>
      </div>
    );
  }

  const kompList =
    data.kompetensiKode === "PPLG"
      ? config.indikatorPplg
      : data.bidangDkv === "Fotografi"
        ? config.indikatorDkvFotografi
        : data.bidangDkv === "Videografi"
          ? config.indikatorDkvVideografi
          : config.indikatorDkvDesain;

  return (
    <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-950 dark:border-zinc-800 print:border-0 print:p-0">
      <div className="no-print flex items-center justify-between border-b border-zinc-200 pb-4">
        <Link
          href={`/monev/${data.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke form
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="motion-press inline-flex cursor-pointer items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
        >
          <Printer className="h-4 w-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      {/* Kop Resmi Dual-Logo Hemat Tinta */}
      <header className="flex items-center justify-between gap-4 border-b-2 border-zinc-950 pb-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-kemenag.png"
          alt="Logo Kementerian Agama RI"
          className="h-16 w-16 shrink-0 object-contain"
        />
        <div className="flex-1 text-center space-y-0.5">
          <p className="text-xs font-semibold tracking-wide text-zinc-900">
            {KOP_RESMI.baris1}
          </p>
          <p className="text-sm font-bold text-zinc-950">{KOP_RESMI.baris2}</p>
          <p className="font-display text-lg font-bold text-zinc-950">
            {KOP_RESMI.baris3}
          </p>
          <p className="text-xs text-zinc-600">{KOP_RESMI.alamat}</p>
          <p className="pt-1 text-xs font-bold text-green-700">
            INSTRUMEN MONITORING DAN EVALUASI PKL ({data.kompetensiKode}
            {data.bidangDkv ? ` — ${data.bidangDkv}` : ""}) ·{" "}
            {KOP_RESMI.tahunPelajaran}
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-makn.png"
          alt="Logo MAKN Ende"
          className="h-16 w-16 shrink-0 object-contain"
        />
      </header>

      {/* A. Identitas */}
      <section className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
        <div><strong>Nama Siswa:</strong> {data.muridNama} ({data.muridKelas})</div>
        <div><strong>NIS:</strong> <span className="font-mono">{data.muridNis}</span></div>
        <div><strong>Nama DU/DI:</strong> {data.dudiNama}</div>
        <div><strong>Tanggal Monitoring:</strong> {formatTanggalID(data.tanggal)}</div>
        <div><strong>Kompetensi Keahlian:</strong> {data.kompetensiKeahlian}</div>
        <div><strong>Mentor/Pembimbing DU/DI:</strong> {data.dudiPembimbing}</div>
      </section>

      {/* Rekapitulasi */}
      <section>
        <h2 className="text-sm font-bold border-b border-ink pb-1 mb-2">
          Rekapitulasi Nilai Akhir (Skala 1–5)
        </h2>
        <table className="w-full text-xs border-collapse border border-ink">
          <thead>
            <tr className="bg-surface-soft">
              <th className="border border-ink px-2 py-1.5 text-left">Bagian</th>
              <th className="border border-ink px-2 py-1.5 text-right">Rata-rata (1–5)</th>
              <th className="border border-ink px-2 py-1.5 text-right">Bobot</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-ink px-2 py-1.5">Bagian I — Monitoring Umum & Progres PKL</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{formatScore(data.hasil.monitoringUmum)}</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{config.bobot.monitoringUmum}%</td>
            </tr>
            <tr>
              <td className="border border-ink px-2 py-1.5">
                Bagian II — Kompetensi {data.kompetensiKode}{data.bidangDkv ? ` (${data.bidangDkv})` : ""}
              </td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{formatScore(data.hasil.kompetensi)}</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{config.bobot.kompetensi}%</td>
            </tr>
            <tr>
              <td className="border border-ink px-2 py-1.5">Bagian III — Sikap Kerja & Profesionalisme</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{formatScore(data.hasil.sikapKerja)}</td>
              <td className="border border-ink px-2 py-1.5 text-right font-mono">{config.bobot.sikapKerja}%</td>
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

      {/* Detail Indikator */}
      <section className="space-y-4 text-[11px]">
        <div>
          <h3 className="font-bold border-b border-ink pb-0.5 mb-1">
            Bagian I — Monitoring Umum & Progres PKL
          </h3>
          {config.indikatorMonitoringUmum.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 py-0.5 border-b border-border">
              <span>{i.nomor}. {i.teks}</span>
              <span className="font-mono font-bold">{data.monitoringUmum[i.id]?.skor ?? "-"}</span>
            </div>
          ))}
        </div>
        <div>
          <h3 className="font-bold border-b border-ink pb-0.5 mb-1">
            Bagian II — Kompetensi {data.kompetensiKode}{data.bidangDkv ? ` (${data.bidangDkv})` : ""}
          </h3>
          {kompList.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 py-0.5 border-b border-border">
              <span>{i.nomor}. {i.teks}</span>
              <span className="font-mono font-bold">{data.kompetensiSkor[i.id]?.skor ?? "-"}</span>
            </div>
          ))}
        </div>
        <div>
          <h3 className="font-bold border-b border-ink pb-0.5 mb-1">
            Bagian III — Sikap Kerja & Profesionalisme
          </h3>
          {config.indikatorSikapKerja.map((i) => (
            <div key={i.id} className="flex justify-between gap-2 py-0.5 border-b border-border">
              <span>{i.nomor}. {i.teks}</span>
              <span className="font-mono font-bold">{data.sikapKerja[i.id]?.skor ?? "-"}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Pengesahan */}
      <section className="grid grid-cols-2 gap-6 pt-8 text-xs text-center">
        <div className="space-y-12">
          <p>Mengetahui,<br />Mentor / Pembimbing DU/DI</p>
          <p className="font-semibold underline">{data.dudiPembimbing}</p>
        </div>
        <div className="space-y-12">
          <p>{data.tempatTanggal}<br />Guru Pendamping</p>
          <p className="font-semibold underline">{data.guruPendamping || "........................"}</p>
        </div>
      </section>
    </div>
  );
}
