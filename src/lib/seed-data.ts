import {
  INDIKATOR_DKV_DESAIN,
  INDIKATOR_DKV_FOTOGRAFI,
  INDIKATOR_DKV_VIDEOGRAFI,
  INDIKATOR_MONITORING_UMUM,
  INDIKATOR_PPLG,
  INDIKATOR_SIKAP_KERJA,
  type BidangDkv,
  type SkalaNilai,
} from "./instrument";
import { hitungRekapMonev } from "./scoring";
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
    displayName: "Drs. Ahmad Fauzi (Admin)",
    nip: "197801012005011001",
    role: "admin",
    status: "active",
    createdAt: "2026-07-10T08:00:00Z",
    lastLoginAt: "2026-12-20T09:15:00Z",
  },
  {
    uid: "uid-eval-1",
    email: "evaluator1@test.local",
    displayName: "Siti Rahmawati, S.Pd.",
    nip: "198904122015032004",
    role: "evaluator",
    status: "active",
    createdAt: "2026-07-12T08:00:00Z",
    lastLoginAt: "2026-12-19T14:20:00Z",
  },
  {
    uid: "uid-baru-1",
    email: "baru@test.local",
    displayName: "Budi Santoso (Pending)",
    role: "evaluator",
    status: "pending",
    createdAt: "2026-12-18T10:00:00Z",
    lastLoginAt: "2026-12-18T10:00:00Z",
  },
];

export const SEED_KOMPETENSI: KompetensiItem[] = [
  { id: "k1", kode: "PPLG", nama: "Pengembangan Perangkat Lunak dan Gim" },
  { id: "k2", kode: "DKV", nama: "Desain Komunikasi Visual" },
];

export const SEED_DUDI: DudiItem[] = [
  {
    id: "d1",
    nama: "CV Kelimutu Digital Solusi",
    alamat: "Jl. El Tari No. 12, Ende",
    pimpinan: "Hendra Wijaya",
    pembimbingDefault: "Rizal Pratama",
    kontak: "0812-0000-0101",
    aktif: true,
  },
  {
    id: "d2",
    nama: "Studio Kreatif Flores Karya",
    alamat: "Jl. Soekarno No. 45, Ende",
    pimpinan: "Maria Lestarina",
    pembimbingDefault: "Dina Kusuma",
    kontak: "0812-0000-0102",
    aktif: true,
  },
  {
    id: "d3",
    nama: "Kantor Layanan Data Flores",
    alamat: "Jl. Pahlawan No. 8, Ende",
    pimpinan: "Lukas Fernandez",
    pembimbingDefault: "Nadia Putri",
    kontak: "0812-0000-0104",
    aktif: true,
  },
  {
    id: "d4",
    nama: "Percetakan & Media Ende Grafika",
    alamat: "Jl. Ahmad Yani No. 21, Ende",
    pimpinan: "Slamet Riyadi",
    pembimbingDefault: "Agus Salim",
    kontak: "0812-0000-0105",
    aktif: true,
  },
];

export const SEED_MURID: MuridItem[] = [
  { id: "m1", nama: "Arif Rahman Hakim", nis: "2026001", kelas: "XI PPLG 1", kompetensiKode: "PPLG", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d1", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m2", nama: "Nabila Azzahra", nis: "2026002", kelas: "XI PPLG 1", kompetensiKode: "PPLG", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d1", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m3", nama: "Rizky Maulida", nis: "2026003", kelas: "XI PPLG 1", kompetensiKode: "PPLG", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d3", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m4", nama: "Daffa Kurniawan", nis: "2026004", kelas: "XI PPLG 2", kompetensiKode: "PPLG", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d3", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m5", nama: "Salsa Febriani", nis: "2026005", kelas: "XI PPLG 2", kompetensiKode: "PPLG", kompetensiKeahlian: "Pengembangan Perangkat Lunak dan Gim", dudiId: "d1", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m6", nama: "Aulia Safitri", nis: "2026006", kelas: "XI DKV 1", kompetensiKode: "DKV", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d2", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m7", nama: "Farhan Ramadhan", nis: "2026007", kelas: "XI DKV 1", kompetensiKode: "DKV", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d2", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m8", nama: "Putri Melati", nis: "2026008", kelas: "XI DKV 1", kompetensiKode: "DKV", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d4", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m9", nama: "Ilham Syahputra", nis: "2026009", kelas: "XI DKV 2", kompetensiKode: "DKV", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d4", periodePkl: "Agustus–Desember 2026", aktif: true },
  { id: "m10", nama: "Zahra Maharani", nis: "2026010", kelas: "XI DKV 2", kompetensiKode: "DKV", kompetensiKeahlian: "Desain Komunikasi Visual", dudiId: "d2", periodePkl: "Agustus–Desember 2026", aktif: true },
];

function buildMonev(params: {
  id: string;
  ownerUid: string;
  ownerNama: string;
  status: MonevRecord["status"];
  dudi: DudiItem;
  murid: MuridItem;
  bidangDkv?: BidangDkv;
  tanggal: string;
  mu: SkalaNilai[];
  kp: SkalaNilai[];
  sk: SkalaNilai[];
}): MonevRecord {
  const monitoringUmum: MonevRecord["monitoringUmum"] = {};
  INDIKATOR_MONITORING_UMUM.forEach((ind, i) => {
    monitoringUmum[ind.id] = { skor: params.mu[i] ?? 4, catatan: "" };
  });

  const kompList =
    params.murid.kompetensiKode === "PPLG"
      ? INDIKATOR_PPLG
      : params.bidangDkv === "Fotografi"
        ? INDIKATOR_DKV_FOTOGRAFI
        : params.bidangDkv === "Videografi"
          ? INDIKATOR_DKV_VIDEOGRAFI
          : INDIKATOR_DKV_DESAIN;

  const kompetensiSkor: MonevRecord["kompetensiSkor"] = {};
  kompList.forEach((ind, i) => {
    kompetensiSkor[ind.id] = { skor: params.kp[i] ?? 4, catatan: "" };
  });

  const sikapKerja: MonevRecord["sikapKerja"] = {};
  INDIKATOR_SIKAP_KERJA.forEach((ind, i) => {
    sikapKerja[ind.id] = { skor: params.sk[i] ?? 4, catatan: "" };
  });

  const rekap = hitungRekapMonev({
    monitoringUmum: params.mu,
    kompetensi: kompList.map((_, i) => params.kp[i] ?? 4),
    sikapKerja: params.sk,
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
    kompetensiKode: params.murid.kompetensiKode,
    kompetensiKeahlian: params.murid.kompetensiKeahlian,
    bidangDkv: params.murid.kompetensiKode === "DKV" ? (params.bidangDkv ?? "Desain Grafis") : "",
    tanggal: params.tanggal,
    periodePkl: params.murid.periodePkl,
    guruPendamping: "Drs. Ahmad Fauzi",
    monitoringUmum,
    catatanUmum: "Progres berjalan sesuai target mingguan yang ditetapkan bersama DU/DI.",
    kompetensiSkor,
    catatanKompetensi: "Siswa mampu menyelesaikan penugasan teknis dengan arahan bertahap.",
    sikapKerja,
    catatanSikap: {
      kelebihan: "Disiplin, sopan, dan cepat beradaptasi dengan ritme kerja tim.",
      kekurangan: "Masih perlu meningkatkan kepercayaan diri saat presentasi hasil kerja.",
      rekomendasi: "Perbanyak latihan proyek nyata sebelum periode evaluasi akhir.",
    },
    rekomendasi: [
      {
        id: `r-${params.id}-1`,
        temuan: "Perlu pendalaman alur kerja produksi.",
        rekomendasi: "Sesi review mingguan bersama pembimbing DU/DI.",
        penanggungJawab: "Pembimbing DU/DI & Guru",
        targetWaktu: "Januari 2027",
        status: params.status === "submitted" ? "Selesai" : "Terbuka",
      },
    ],
    tempatTanggal: `Ende, ${params.tanggal}`,
    hasil: {
      monitoringUmum: rekap.monitoringUmum.rataRata,
      kompetensi: rekap.kompetensi.rataRata,
      sikapKerja: rekap.sikapKerja.rataRata,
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
    ownerNama: "Drs. Ahmad Fauzi (Admin)",
    status: "submitted",
    dudi: SEED_DUDI[0],
    murid: SEED_MURID[0],
    tanggal: "2026-10-12",
    mu: [5, 5, 4, 5, 4],
    kp: [5, 4, 5, 5, 4, 4, 4, 5, 4],
    sk: [5, 5, 4, 5, 5],
  }),
  buildMonev({
    id: "mv-002",
    ownerUid: "uid-eval-1",
    ownerNama: "Siti Rahmawati, S.Pd.",
    status: "submitted",
    dudi: SEED_DUDI[1],
    murid: SEED_MURID[5],
    bidangDkv: "Desain Grafis",
    tanggal: "2026-10-18",
    mu: [4, 4, 4, 4, 4],
    kp: [4, 5, 4, 4, 4],
    sk: [5, 4, 4, 5, 4],
  }),
  buildMonev({
    id: "mv-003",
    ownerUid: "uid-eval-1",
    ownerNama: "Siti Rahmawati, S.Pd.",
    status: "submitted",
    dudi: SEED_DUDI[1],
    murid: SEED_MURID[6],
    bidangDkv: "Fotografi",
    tanggal: "2026-11-02",
    mu: [4, 3, 4, 3, 4],
    kp: [4, 4, 3, 4, 4],
    sk: [4, 4, 3, 4, 4],
  }),
  buildMonev({
    id: "mv-004",
    ownerUid: "uid-admin-1",
    ownerNama: "Drs. Ahmad Fauzi (Admin)",
    status: "submitted",
    dudi: SEED_DUDI[2],
    murid: SEED_MURID[2],
    tanggal: "2026-11-10",
    mu: [3, 3, 2, 3, 2],
    kp: [2, 3, 2, 3, 2, 2, 2, 3, 2],
    sk: [3, 3, 3, 3, 3],
  }),
  buildMonev({
    id: "mv-005",
    ownerUid: "uid-eval-1",
    ownerNama: "Siti Rahmawati, S.Pd.",
    status: "submitted",
    dudi: SEED_DUDI[3],
    murid: SEED_MURID[7],
    bidangDkv: "Videografi",
    tanggal: "2026-11-22",
    mu: [5, 4, 5, 4, 5],
    kp: [5, 5, 4, 5, 5],
    sk: [5, 5, 4, 5, 5],
  }),
];

export const SEED_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "log-1",
    actorUid: "uid-admin-1",
    actorNama: "Drs. Ahmad Fauzi (Admin)",
    aksi: "LOGIN",
    target: "session",
    waktu: "2026-12-20T09:15:00Z",
    ringkasan: "Login admin berhasil.",
  },
  {
    id: "log-2",
    actorUid: "uid-eval-1",
    actorNama: "Siti Rahmawati, S.Pd.",
    aksi: "SUBMIT_MONEV",
    target: "monev/mv-005",
    waktu: "2026-11-22T11:30:00Z",
    ringkasan: "Kirim laporan monev Putri Melati (DKV – Videografi).",
  },
];
