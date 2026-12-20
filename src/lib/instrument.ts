export type SkalaNilai = 1 | 2 | 3 | 4;

export type StatusSinkronisasi =
  | "Sesuai"
  | "Perlu diperkuat"
  | "Perlu ditambahkan"
  | "Perlu ditinjau";

export type DigunakanDiDudi = "Ya" | "Tidak" | "Sebagian";

export type KategoriEfektivitas =
  | "Sangat efektif"
  | "Efektif"
  | "Cukup efektif"
  | "Kurang efektif";

export interface SkalaDefinisi {
  nilai: SkalaNilai;
  label: string;
  deskripsi: string;
}

export const SKALA_TUNGGAL: SkalaDefinisi[] = [
  {
    nilai: 1,
    label: "Perlu bimbingan",
    deskripsi: "Belum mampu / belum memenuhi, perlu pendampingan intensif.",
  },
  {
    nilai: 2,
    label: "Cukup",
    deskripsi: "Sebagian terpenuhi, masih butuh banyak arahan.",
  },
  {
    nilai: 3,
    label: "Baik",
    deskripsi: "Benar, sedikit arahan.",
  },
  {
    nilai: 4,
    label: "Sangat baik",
    deskripsi: "Mandiri, konsisten, memenuhi/melampaui standar.",
  },
];

export const PANDUAN_STATUS_SINKRONISASI: Record<StatusSinkronisasi, string> = {
  Sesuai: "Diajarkan dan digunakan di DUDI. Pertahankan dalam kurikulum.",
  "Perlu diperkuat":
    "Diajarkan tetapi penguasaan belum cukup. Tambah jam praktik atau proyek.",
  "Perlu ditambahkan":
    "Dibutuhkan DUDI tetapi belum diajarkan di madrasah.",
  "Perlu ditinjau":
    "Diajarkan tetapi kurang relevan di DUDI. Kaji dulu, jangan langsung dihapus.",
};

export interface IndikatorItem {
  id: string;
  nomor: number;
  teks: string;
}

export const INDIKATOR_HARD_SKILL: IndikatorItem[] = [
  { id: "hs1", nomor: 1, teks: "Penguasaan keterampilan teknis sesuai kompetensi keahlian." },
  { id: "hs2", nomor: 2, teks: "Kemampuan menggunakan alat, perangkat, aplikasi, atau teknologi kerja." },
  { id: "hs3", nomor: 3, teks: "Kemampuan menyelesaikan tugas sesuai bidang pekerjaan." },
  { id: "hs4", nomor: 4, teks: "Kemampuan mengidentifikasi dan memecahkan masalah teknis." },
  { id: "hs5", nomor: 5, teks: "Kualitas dan ketelitian hasil pekerjaan." },
  { id: "hs6", nomor: 6, teks: "Kemampuan memahami dan mengikuti instruksi teknis dari pembimbing." },
  { id: "hs7", nomor: 7, teks: "Kemampuan mengembangkan ide atau menghasilkan solusi kreatif dalam pekerjaan." },
  { id: "hs8", nomor: 8, teks: "Kemampuan menerapkan pengetahuan dari sekolah ke pekerjaan nyata." },
];

export const CATATAN_KHUSUS_HARD_SKILL = [
  { key: "perkembangan", label: "Perkembangan kemampuan teknis sejak awal PKL" },
  { key: "alat", label: "Penggunaan alat/aplikasi dengan contoh nyata" },
  { key: "kualitas", label: "Kualitas hasil (ketepatan, kerapian, kesesuaian standar DUDI)" },
  { key: "kemandirian", label: "Kemandirian & penanganan kendala teknis" },
  { key: "kesesuaian", label: "Kesesuaian kompetensi madrasah dengan kebutuhan DUDI & yang perlu ditingkatkan" },
] as const;

export const INDIKATOR_SOFT_SKILL: IndikatorItem[] = [
  { id: "ss1", nomor: 1, teks: "Kedisiplinan dan ketepatan waktu." },
  { id: "ss2", nomor: 2, teks: "Tanggung jawab terhadap tugas." },
  { id: "ss3", nomor: 3, teks: "Kemandirian." },
  { id: "ss4", nomor: 4, teks: "Komunikasi dengan pembimbing, rekan, atau klien." },
  { id: "ss5", nomor: 5, teks: "Kerja sama tim." },
  { id: "ss6", nomor: 6, teks: "Adaptasi lingkungan dan budaya kerja." },
  { id: "ss7", nomor: 7, teks: "Inisiatif dan kemauan belajar hal baru." },
  { id: "ss8", nomor: 8, teks: "Etika, sopan santun, dan profesionalisme." },
  { id: "ss9", nomor: 9, teks: "Kemampuan menerima kritik, saran, dan arahan." },
  { id: "ss10", nomor: 10, teks: "Ketekunan dan konsistensi." },
];

export const CATATAN_KHUSUS_SOFT_SKILL = [
  { key: "kedisiplinan", label: "Kedisiplinan dan kehadiran" },
  { key: "tanggungJawab", label: "Tanggung jawab & kemandirian" },
  { key: "komunikasi", label: "Komunikasi & kerja sama tim" },
  { key: "sikapArahan", label: "Sikap dalam menerima arahan, kritik, dan saran" },
  { key: "peningkatan", label: "Kelebihan & soft skill yang perlu ditingkatkan" },
] as const;

export const INDIKATOR_KUALITAS_PKL: IndikatorItem[] = [
  { id: "kp1", nomor: 1, teks: "Pekerjaan murid relevan dengan kompetensi keahlian." },
  { id: "kp2", nomor: 2, teks: "Murid terlibat pekerjaan atau proyek nyata." },
  { id: "kp3", nomor: 3, teks: "Tugas diberikan bertahap sesuai perkembangan murid." },
  { id: "kp4", nomor: 4, teks: "Ada pembimbing DUDI yang jelas." },
  { id: "kp5", nomor: 5, teks: "Pembimbing memberi arahan dan umpan balik." },
  { id: "kp6", nomor: 6, teks: "Ada evaluasi berkala dari DUDI." },
  { id: "kp7", nomor: 7, teks: "Lingkungan kerja mendukung belajar dan keselamatan murid." },
  { id: "kp8", nomor: 8, teks: "Komunikasi DUDI–madrasah berjalan baik." },
  { id: "kp9", nomor: 9, teks: "Monitoring guru/pembimbing madrasah terlaksana." },
  { id: "kp10", nomor: 10, teks: "Kegiatan dan hasil PKL terdokumentasi baik." },
];

export const DEFAULT_BOBOT = {
  hardSkill: 25,
  softSkill: 25,
  sinkronisasi: 25,
  kualitasPkl: 25,
};

export const DEFAULT_KONVERSI_SINKRONISASI: Record<StatusSinkronisasi, number> = {
  Sesuai: 4,
  "Perlu diperkuat": 3,
  "Perlu ditinjau": 2,
  "Perlu ditambahkan": 1,
};

export const DEFAULT_AMBANG_KATEGORI = {
  sangatEfektif: 86,
  efektif: 76,
  cukupEfektif: 60,
};

export const KOP_RESMI = {
  baris1: "KEMENTERIAN AGAMA REPUBLIK INDONESIA",
  baris2: "KANTOR KEMENTERIAN AGAMA KABUPATEN ENDE",
  baris3: "MADRASAH ALIYAH KEJURUAN NEGERI (MAKN) ENDE",
  alamat: "Jalan Raya Ende–Bajawa Km 21, Ende, Nusa Tenggara Timur",
  tahunPelajaran: "Tahun Pelajaran 2026/2027",
};
