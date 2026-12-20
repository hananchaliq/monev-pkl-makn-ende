import { hitungRekap } from "./scoring";
import type {
  AppUser,
  AuditLogItem,
  DudiItem,
  KompetensiItem,
  MonevRecord,
  MuridItem,
} from "./types";

// DATA FIKTIF UNTUK DEMO / PREVIEW & EMULATOR — BUKAN DATA NYATA
export const SEED_USERS: AppUser[] = [
  {
    uid: "uid-admin-1",
    email: "admin@test.local",
    displayName: "Drs. Ahmad Fauzi (Admin Demo)",
    nip: "197801012005011001",
    role: "admin",
    status: "active",
    createdAt: "2026-07-10T08:00:00Z",
    lastLoginAt: "2026-12-20T09:15:00Z",
  },
  {
    uid: "uid-eval-1",
    email: "evaluator1@test.local",
    displayName: "Siti Rahmawati, S.Pd. (Demo)",
    nip: "198904122015032004",
    role: "evaluator",
    status: "active",
    createdAt: "2026-07-12T08:00:00Z",
    lastLoginAt: "2026-12-19T14:20:00Z",
  },
  {
    uid: "uid-baru-1",
    email: "baru@test.local",
    displayName: "Budi Santoso (Pending Demo)",
    role: "evaluator",
    status: "pending",
    createdAt: "2026-12-18T10:00:00Z",
    lastLoginAt: "2026-12-18T10:00:00Z",
  },
];

export const SEED_KOMPETENSI: KompetensiItem[] = [
  { id: "k1", kode: "PPLG", nama: "Pengembangan Perangkat Lunak dan Gim" },
  { id: "k2", kode: "DKV", nama: "Desain Komunikasi Visual" },
  { id: "k3", kode: "TKJ", nama: "Teknik Jaringan Komputer dan Telekomunikasi" },
];

export const SEED_DUDI: DudiItem[] = [
  {
    id: "d1",
    nama: "CV Kelimutu Digital Solusi (Fiktif)",
    alamat: "Jl. El Tari No. 12, Ende",
    pimpinan: "Hendra Wijaya",
    pembimbingDefault: "Rizal Pratama",
    kontak: "0812-0000-0101",
    aktif: true,
  },
  {
    id: "d2",
    nama: "Studio Kreatif Flores Karya (Fiktif)",
    alamat: "Jl. Soekarno No. 45, Ende",
    pimpinan: "Maria Lestarina",
    pembimbingDefault: "Dina Kusuma",
    kontak: "0812-0000-0102",
    aktif: true,
  },
  {
    id: "d3",
    nama: "PT Jaringan Nusa Mandiri (Fiktif)",
    alamat: "Jl. Gatot Subroto Km 4, Ende",
    pimpinan: "Yusuf Hidayat",
    pembimbingDefault: "Fajar Nugroho",
    kontak: "0812-0000-0103",
    aktif: true,
  },
  {
    id: "d4",
    nama: "Kantor Layanan Data Flores (Fiktif)",
    alamat: "Jl. Pahlawan No. 8, Ende",
    pimpinan: "Lukas Fernandez",
    pembimbingDefault: "Nadia Putri",
    kontak: "0812-0000-0104",
    aktif: true,
  },
  {
    id: "d5",
    nama: "Percetakan & Media Ende Grafika (Fiktif)",
    alamat: "Jl. Ahmad Yani No. 21, Ende",
    pimpinan: "Slamet Riyadi",
    pembimbingDefault: "Agus Salim",
    kontak: "0812-0000-0105",
    aktif: true,
  },
];

export const SEED_MURID: MuridItem[] = [
  { id: "m1", nama: "Arif Rahman Hakim", nis: "2026001", kelas: "XI PPLG 1", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d1", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m2", nama: "Nabila Azzahra", nis: "2026002", kelas: "XI PPLG 1", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d1", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m3", nama: "Rizky Maulida", nis: "2026003", kelas: "XI PPLG 1", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d4", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m4", nama: "Daffa Kurniawan", nis: "2026004", kelas: "XI PPLG 2", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d4", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m5", nama: "Salsa Febriani", nis: "2026005", kelas: "XI PPLG 2", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d1", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m6", nama: "Aulia Safitri", nis: "2026006", kelas: "XI DKV 1", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d2", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m7", nama: "Farhan Ramadhan", nis: "2026007", kelas: "XI DKV 1", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d2", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m8", nama: "Putri Melati", nis: "2026008", kelas: "XI DKV 1", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d5", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m9", nama: "Ilham Syahputra", nis: "2026009", kelas: "XI DKV 2", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d5", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m10", nama: "Zahra Maharani", nis: "2026010", kelas: "XI DKV 2", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d2", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m11", nama: "Hafizh Alfarizi", nis: "2026011", kelas: "XI TKJ 1", kompetensiKeahlian: "Teknik Jaringan Komputer dan Telekomunikasi", dudiId: "d3", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m12", nama: "Tiara Kusumawati", nis: "2026012", kelas: "XI TKJ 1", kompetensiKeahlian: "Teknik Jaringan Komputer dan Telekomunikasi", dudiId: "d3", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m13", nama: "Bagas Adi Pratama", nis: "2026013", kelas: "XI TKJ 1", kompetensiKeahlian: "Teknik Jaringan Komputer dan Telekomunikasi", dudiId: "d3", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m14", nama: "Laila Nurhaliza", nis: "2026014", kelas: "XI TKJ 2", kompetensiKeahlian: "Teknik Jaringan Komputer dan Telekomunikasi", dudiId: "d4", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m15", nama: "Rehan Firdaus", nis: "2026015", kelas: "XI TKJ 2", kompetensiKeahlian: "Teknik Jaringan Komputer dan Telekomunikasi", dudiId: "d3", periodePkl: "Agustus–Desember 2026", aktif: true },
];

function buildMonev(params: {
  id: string;
  ownerUid: string;
  ownerNama: string;
  status: MonevRecord["status"];
  dudi: DudiItem;
  murid: MuridItem;
  tanggal: string;
  mingguKe: string;
  hs: number[];
  ss: number[];
  sk: Array<"Sesuai" | "Perlu diperkuat" | "Perlu ditambahkan" | "Perlu ditinjau">;
  kp: number[];
  rekomStatus?: "Terbuka" | "Berjalan" | "Selesai";
}): MonevRecord {
  const hardSkill: MonevRecord["hardSkill"] = {};
  params.hs.forEach((v, i) => {
    hardSkill[`hs${i + 1}`] = {
      skor: v as 1 | 2 | 3 | 4,
      catatan: "Observasi langsung pada tugas harian di lokasi DUDI.",
    };
  });
  const softSkill: MonevRecord["softSkill"] = {};
  params.ss.forEach((v, i) => {
    softSkill[`ss${i + 1}`] = {
      skor: v as 1 | 2 | 3 | 4,
      catatan: "Tercatat dalam jurnal harian dan konfirmasi pembimbing.",
    };
  });
  const kualitasPkl: MonevRecord["kualitasPkl"] = {};
  params.kp.forEach((v, i) => {
    kualitasPkl[`kp${i + 1}`] = {
      skor: v as 1 | 2 | 3 | 4,
      catatan: "",
    };
  });
  const sinkronisasi: MonevRecord["sinkronisasi"] = params.sk.map((st, idx) => ({
    id: `s-${params.id}-${idx}`,
    materiMadrasah:
      idx === 0
        ? "Dasar pemrograman / desain / jaringan sesuai silabus kelas XI"
        : idx === 1
          ? "Kolaborasi tim dan dokumentasi proyek"
          : "Deployment / produksi dan kontrol mutu",
    digunakanDiDudi: st === "Sesuai" ? "Ya" : st === "Perlu ditambahkan" ? "Tidak" : "Sebagian",
    contohTugas: "Mengerjakan modul layanan internal bersama pembimbing.",
    status: st,
    rekomendasi:
      st === "Sesuai"
        ? "Pertahankan pada modul ajar semester berjalan."
        : "Jadwalkan penguatan praktik berbasis proyek nyata.",
  }));

  const rekap = hitungRekap({
    hardSkill: params.hs,
    softSkill: params.ss,
    sinkronisasiStatuses: params.sk,
    kualitasPkl: params.kp,
  });

  return {
    id: params.id,
    ownerUid: params.ownerUid,
    ownerNama: params.ownerNama,
    status: params.status,
    configVersion: 1,
    dudiId: params.dudi.id,
    dudiNama: params.dudi.nama,
    dudiAlamat: params.dudi.alamat,
    dudiPimpinan: params.dudi.pimpinan,
    dudiPembimbing: params.dudi.pembimbingDefault,
    muridId: params.murid.id,
    muridNama: params.murid.nama,
    muridNis: params.murid.nis,
    muridKelas: params.murid.kelas,
    kompetensiKeahlian: params.murid.kompetensiKeahlian,
    tanggal: params.tanggal,
    periodePkl: params.murid.periodePkl,
    mingguKe: params.mingguKe,
    evaluatorNama: params.ownerNama,
    evaluatorNip: "198904122015032004",
    guruPendamping: "Drs. Ahmad Fauzi",
    hardSkill,
    hardSkillCatatan: {
      perkembangan: "Menunjukkan peningkatan stabil sejak minggu pertama.",
      alat: "Menggunakan perangkat kerja standar DUDI.",
      kualitas: "Hasil cukup rapi dan sesuai arahan.",
      kemandirian: "Mampu menyelesaikan tugas rutin secara mandiri.",
      kesesuaian: "Mayoritas kompetensi dasar sudah relevan.",
    },
    softSkill,
    softSkillCatatan: {
      kedisiplinan: "Hadir tepat waktu sesuai jam kerja DUDI.",
      tanggungJawab: "Menyelesaikan tugas tepat tenggat.",
      komunikasi: "Komunikasi baik dengan pembimbing dan rekan.",
      sikapArahan: "Terbuka menerima masukan dan evaluasi.",
      peningkatan: "Terus tingkatkan inisiatif presentasi hasil.",
    },
    sinkronisasi,
    teknologiBelumAda: "Automasi pengujian & alur kerja kolaborasi berbasis cloud.",
    kualitasPkl,
    kualitasCatatan: "Lingkungan kerja aman dan mendukung proses belajar.",
    catatanTambahan: {
      kekuatan: "Kedisiplinan dan semangat belajar tinggi.",
      kelemahan: "Penguasaan alat produksi lanjutan masih perlu jam terbang.",
      buktiPeningkatan: "Berhasil menyelesaikan 3 modul tugas mandiri.",
      kesenjangan: "Praktik deployment & QA perlu ditambah di madrasah.",
      masukanDudi: "Perbanyak latihan proyek nyata sebelum pelepasan PKL.",
    },
    rekomendasi: [
      {
        id: `r-${params.id}-1`,
        temuan: "Kesenjangan penggunaan perangkat kerja standar industri.",
        rekomendasi: "Tambahkan sesi workshop bersama praktisi DUDI.",
        penanggungJawab: "Kaprodi & Tim Kurikulum",
        targetWaktu: "Januari 2027",
        status: params.rekomStatus ?? "Terbuka",
      },
    ],
    kesimpulanKoreksi: "",
    kesimpulanAlasan: "",
    tempatTanggal: `Ende, ${params.tanggal}`,
    hasil: {
      hardSkill: rekap.hardSkill.rataRata,
      softSkill: rekap.softSkill.rataRata,
      sinkronisasi: rekap.sinkronisasi.rataRata,
      kualitasPkl: rekap.kualitasPkl.rataRata,
      nilaiAkhir: rekap.nilaiAkhir,
      kategori: rekap.kategori,
    },
    createdAt: `${params.tanggal}T08:00:00Z`,
    updatedAt: `${params.tanggal}T11:30:00Z`,
    submittedAt: params.status === "submitted" ? `${params.tanggal}T11:30:00Z` : undefined,
  };
}

export const SEED_MONEV: MonevRecord[] = [
  buildMonev({
    id: "mv-001",
    ownerUid: "uid-admin-1",
    ownerNama: "Drs. Ahmad Fauzi (Admin Demo)",
    status: "submitted",
    dudi: SEED_DUDI[0],
    murid: SEED_MURID[0],
    tanggal: "2026-10-12",
    mingguKe: "8",
    hs: [4, 4, 3, 4, 4, 4, 3, 4],
    ss: [4, 4, 3, 4, 4, 4, 4, 4, 4, 3],
    sk: ["Sesuai", "Sesuai", "Perlu diperkuat"],
    kp: [4, 4, 3, 4, 4, 3, 4, 4, 4, 4],
    rekomStatus: "Selesai",
  }),
  buildMonev({
    id: "mv-002",
    ownerUid: "uid-eval-1",
    ownerNama: "Siti Rahmawati, S.Pd. (Demo)",
    status: "submitted",
    dudi: SEED_DUDI[1],
    murid: SEED_MURID[5],
    tanggal: "2026-10-18",
    mingguKe: "9",
    hs: [3, 3, 3, 3, 4, 3, 3, 3],
    ss: [4, 3, 3, 4, 3, 3, 3, 4, 3, 3],
    sk: ["Sesuai", "Perlu diperkuat", "Perlu ditinjau"],
    kp: [3, 4, 3, 4, 3, 3, 4, 3, 3, 3],
    rekomStatus: "Berjalan",
  }),
  buildMonev({
    id: "mv-003",
    ownerUid: "uid-eval-1",
    ownerNama: "Siti Rahmawati, S.Pd. (Demo)",
    status: "submitted",
    dudi: SEED_DUDI[2],
    murid: SEED_MURID[10],
    tanggal: "2026-11-02",
    mingguKe: "11",
    hs: [3, 2, 3, 2, 3, 3, 2, 2],
    ss: [3, 3, 2, 3, 3, 3, 2, 3, 3, 3],
    sk: ["Perlu diperkuat", "Perlu ditambahkan", "Sesuai"],
    kp: [3, 3, 2, 3, 3, 2, 3, 3, 3, 2],
    rekomStatus: "Terbuka",
  }),
  buildMonev({
    id: "mv-004",
    ownerUid: "uid-admin-1",
    ownerNama: "Drs. Ahmad Fauzi (Admin Demo)",
    status: "submitted",
    dudi: SEED_DUDI[3],
    murid: SEED_MURID[2],
    tanggal: "2026-11-10",
    mingguKe: "12",
    hs: [2, 2, 2, 1, 2, 2, 1, 2],
    ss: [2, 2, 2, 2, 3, 2, 2, 3, 2, 2],
    sk: ["Perlu ditambahkan", "Perlu ditinjau", "Perlu diperkuat"],
    kp: [2, 2, 2, 3, 2, 2, 3, 2, 2, 2],
    rekomStatus: "Terbuka",
  }),
  buildMonev({
    id: "mv-005",
    ownerUid: "uid-eval-1",
    ownerNama: "Siti Rahmawati, S.Pd. (Demo)",
    status: "submitted",
    dudi: SEED_DUDI[4],
    murid: SEED_MURID[7],
    tanggal: "2026-11-22",
    mingguKe: "14",
    hs: [4, 3, 4, 3, 4, 3, 4, 3],
    ss: [4, 4, 4, 3, 4, 4, 3, 4, 4, 4],
    sk: ["Sesuai", "Sesuai", "Sesuai"],
    kp: [4, 4, 4, 4, 3, 4, 4, 4, 3, 4],
    rekomStatus: "Selesai",
  }),
  buildMonev({
    id: "mv-006",
    ownerUid: "uid-eval-1",
    ownerNama: "Siti Rahmawati, S.Pd. (Demo)",
    status: "draft",
    dudi: SEED_DUDI[0],
    murid: SEED_MURID[1],
    tanggal: "2026-12-15",
    mingguKe: "16",
    hs: [3, 3, 4, 3, 3, 4, 3, 3],
    ss: [4, 3, 3, 3, 4, 3, 3, 4, 3, 3],
    sk: ["Sesuai", "Perlu diperkuat"],
    kp: [3, 4, 3, 4, 3, 3, 4, 3, 4, 3],
    rekomStatus: "Terbuka",
  }),
];

export const SEED_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "log-1",
    actorUid: "uid-admin-1",
    actorNama: "Drs. Ahmad Fauzi (Admin Demo)",
    aksi: "LOGIN",
    target: "session",
    waktu: "2026-12-20T09:15:00Z",
    ringkasan: "Login Google berhasil (peran: admin).",
  },
  {
    id: "log-2",
    actorUid: "uid-eval-1",
    actorNama: "Siti Rahmawati, S.Pd. (Demo)",
    aksi: "SUBMIT_MONEV",
    target: "monev/mv-005",
    waktu: "2026-11-22T11:30:00Z",
    ringkasan: "Kirim laporan monev Putri Melati (Sangat efektif).",
  },
  {
    id: "log-3",
    actorUid: "uid-admin-1",
    actorNama: "Drs. Ahmad Fauzi (Admin Demo)",
    aksi: "APPROVE_USER",
    target: "users/uid-eval-1",
    waktu: "2026-07-12T08:10:00Z",
    ringkasan: "Menyetujui akun evaluator Siti Rahmawati.",
  },
];
