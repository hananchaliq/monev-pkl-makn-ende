export type SkalaNilai = 1 | 2 | 3 | 4 | 5;

export type KompetensiKode = "PPLG" | "DKV";
export type BidangDkv = "Desain Grafis" | "Fotografi" | "Videografi";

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

export const SKALA_PENILAIAN: SkalaDefinisi[] = [
  {
    nilai: 1,
    label: "Sangat Kurang",
    deskripsi:
      "Belum mampu melaksanakan indikator meskipun telah diberikan arahan dan pendampingan.",
  },
  {
    nilai: 2,
    label: "Kurang",
    deskripsi:
      "Belum mampu melaksanakan indikator dengan baik dan masih membutuhkan banyak bimbingan.",
  },
  {
    nilai: 3,
    label: "Cukup",
    deskripsi:
      "Mampu melaksanakan indikator, tetapi sesekali masih membutuhkan bimbingan.",
  },
  {
    nilai: 4,
    label: "Baik",
    deskripsi:
      "Mampu melaksanakan indikator dengan baik, dengan sedikit arahan.",
  },
  {
    nilai: 5,
    label: "Sangat Baik",
    deskripsi:
      "Mampu melaksanakan indikator secara mandiri, konsisten, dan dengan hasil sangat baik.",
  },
];

// Alias kompatibilitas
export const SKALA_TUNGGAL = SKALA_PENILAIAN;

export const DAFTAR_BIDANG_DKV: BidangDkv[] = [
  "Desain Grafis",
  "Fotografi",
  "Videografi",
];

export interface IndikatorItem {
  id: string;
  nomor: number;
  teks: string;
}

// BAGIAN I – MONITORING UMUM DAN PROGRES PKL (20%)
export const INDIKATOR_MONITORING_UMUM: IndikatorItem[] = [
  {
    id: "mu1",
    nomor: 1,
    teks: "Siswa memahami tujuan dan ruang lingkup kegiatan PKL yang dilaksanakan.",
  },
  {
    id: "mu2",
    nomor: 2,
    teks: "Siswa terlibat aktif dalam kegiatan dan proses pembelajaran selama PKL.",
  },
  {
    id: "mu3",
    nomor: 3,
    teks: "Siswa menunjukkan perkembangan pengetahuan dan pemahaman terhadap bidang pekerjaan selama PKL.",
  },
  {
    id: "mu4",
    nomor: 4,
    teks: "Siswa mampu mengaitkan pengetahuan yang diperoleh di madrasah dengan pelaksanaan pekerjaan di DU/DI.",
  },
  {
    id: "mu5",
    nomor: 5,
    teks: "Siswa mencapai target pembelajaran atau hasil kegiatan PKL yang telah ditetapkan.",
  },
];

// BAGIAN II – KOMPETENSI KEAHLIAN (60%)
// 1. PPLG
export const INDIKATOR_PPLG: IndikatorItem[] = [
  {
    id: "pplg1",
    nomor: 1,
    teks: "Siswa mampu menganalisis kebutuhan pengguna dalam pengembangan website atau aplikasi.",
  },
  {
    id: "pplg2",
    nomor: 2,
    teks: "Siswa mampu membuat rancangan sistem, seperti flowchart, ERD, dan alur proses aplikasi.",
  },
  {
    id: "pplg3",
    nomor: 3,
    teks: "Siswa mampu merancang antarmuka (UI) website atau aplikasi sesuai kebutuhan.",
  },
  {
    id: "pplg4",
    nomor: 4,
    teks: "Siswa mampu mengembangkan website menggunakan bahasa pemrograman dan teknologi yang sesuai.",
  },
  {
    id: "pplg5",
    nomor: 5,
    teks: "Siswa mampu membuat, mengelola, dan menghubungkan basis data dengan website atau aplikasi.",
  },
  {
    id: "pplg6",
    nomor: 6,
    teks: "Siswa mampu menyusun skenario pengujian dan menguji fungsi-fungsi website atau aplikasi.",
  },
  {
    id: "pplg7",
    nomor: 7,
    teks: "Siswa mampu mengidentifikasi kesalahan (bug) atau ketidaksesuaian fungsi pada aplikasi.",
  },
  {
    id: "pplg8",
    nomor: 8,
    teks: "Siswa mampu memperbaiki aplikasi berdasarkan hasil pengujian.",
  },
  {
    id: "pplg9",
    nomor: 9,
    teks: "Siswa mampu melakukan pemeliharaan serta menyusun dokumentasi hasil pengembangan website atau aplikasi.",
  },
];

// 2a. DKV – Bidang Desain Grafis
export const INDIKATOR_DKV_DESAIN: IndikatorItem[] = [
  {
    id: "dkv_dg1",
    nomor: 1,
    teks: "Siswa mampu menghasilkan desain grafis, seperti poster, brosur, banner, dan konten media sosial.",
  },
  {
    id: "dkv_dg2",
    nomor: 2,
    teks: "Siswa mampu mengoperasikan aplikasi desain grafis sesuai kebutuhan pekerjaan.",
  },
  {
    id: "dkv_dg3",
    nomor: 3,
    teks: "Siswa mampu menerapkan prinsip desain, seperti komposisi, tipografi, warna, dan tata letak.",
  },
  {
    id: "dkv_dg4",
    nomor: 4,
    teks: "Siswa mampu mengembangkan ide kreatif menjadi karya desain.",
  },
  {
    id: "dkv_dg5",
    nomor: 5,
    teks: "Siswa mampu menghasilkan desain yang sesuai dengan arahan dan kebutuhan DU/DI.",
  },
];

// 2b. DKV – Bidang Fotografi
export const INDIKATOR_DKV_FOTOGRAFI: IndikatorItem[] = [
  {
    id: "dkv_ft1",
    nomor: 1,
    teks: "Siswa mampu mengoperasikan kamera untuk kebutuhan fotografi.",
  },
  {
    id: "dkv_ft2",
    nomor: 2,
    teks: "Siswa mampu menerapkan teknik pengambilan gambar dengan memperhatikan komposisi, sudut pengambilan, dan pencahayaan.",
  },
  {
    id: "dkv_ft3",
    nomor: 3,
    teks: "Siswa mampu menentukan objek dan menghasilkan foto sesuai kebutuhan.",
  },
  {
    id: "dkv_ft4",
    nomor: 4,
    teks: "Siswa mampu melakukan penyuntingan atau pengolahan hasil foto.",
  },
  {
    id: "dkv_ft5",
    nomor: 5,
    teks: "Siswa mampu menghasilkan foto berkualitas sesuai arahan dan kebutuhan DU/DI.",
  },
];

// 2c. DKV – Bidang Videografi
export const INDIKATOR_DKV_VIDEOGRAFI: IndikatorItem[] = [
  {
    id: "dkv_vd1",
    nomor: 1,
    teks: "Siswa mampu mengoperasikan kamera atau perangkat perekam video.",
  },
  {
    id: "dkv_vd2",
    nomor: 2,
    teks: "Siswa mampu menerapkan teknik pengambilan video dengan memperhatikan komposisi, sudut kamera, dan pencahayaan.",
  },
  {
    id: "dkv_vd3",
    nomor: 3,
    teks: "Siswa mampu membuat konsep atau storyboard untuk kebutuhan produksi video.",
  },
  {
    id: "dkv_vd4",
    nomor: 4,
    teks: "Siswa mampu menyunting video menggunakan aplikasi editing.",
  },
  {
    id: "dkv_vd5",
    nomor: 5,
    teks: "Siswa mampu menghasilkan video yang menarik dan sesuai kebutuhan DU/DI.",
  },
];

// BAGIAN III – PENILAIAN SIKAP KERJA DAN PROFESIONALISME (20%)
export const INDIKATOR_SIKAP_KERJA: IndikatorItem[] = [
  {
    id: "sk1",
    nomor: 1,
    teks: "Siswa hadir tepat waktu dan mematuhi jam kerja yang berlaku.",
  },
  {
    id: "sk2",
    nomor: 2,
    teks: "Siswa bertanggung jawab dalam menyelesaikan tugas yang diberikan.",
  },
  {
    id: "sk3",
    nomor: 3,
    teks: "Siswa menunjukkan inisiatif serta kemauan untuk belajar dan mencoba hal baru.",
  },
  {
    id: "sk4",
    nomor: 4,
    teks: "Siswa mampu bekerja sama dan berkomunikasi dengan mentor maupun rekan kerja.",
  },
  {
    id: "sk5",
    nomor: 5,
    teks: "Siswa menunjukkan sikap sopan, menghargai orang lain, dan mematuhi aturan DU/DI.",
  },
];

export const DEFAULT_BOBOT_MONEV = {
  monitoringUmum: 20,
  kompetensi: 60,
  sikapKerja: 20,
};

export const DEFAULT_AMBANG_KATEGORI = {
  sangatEfektif: 86,
  efektif: 76,
  cukupEfektif: 60,
};

// Kompatibilitas lama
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

export const KOP_RESMI = {
  baris1: "KEMENTERIAN AGAMA REPUBLIK INDONESIA",
  baris2: "KANTOR KEMENTERIAN AGAMA KABUPATEN ENDE",
  baris3: "MADRASAH ALIYAH KEJURUAN NEGERI (MAKN) ENDE",
  alamat: "Jalan Raya Ende–Bajawa Km 21, Ende, Nusa Tenggara Timur",
  tahunPelajaran: "Tahun Pelajaran 2026/2027",
};
