import type {
  BidangDkv,
  KategoriEfektivitas,
  KompetensiKode,
  SkalaNilai,
} from "./instrument";

export type UserRole = "admin" | "evaluator";
export type UserStatus = "pending" | "active" | "disabled";
export type MonevStatus = "draft" | "submitted" | "reopened";
export type StatusRekomendasi = "Terbuka" | "Berjalan" | "Selesai";

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  nip?: string;
  dudiId?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastLoginAt: string;
}

export interface KompetensiItem {
  id: string;
  kode: KompetensiKode | string;
  nama: string;
}

export interface DudiItem {
  id: string;
  nama: string;
  alamat: string;
  pimpinan: string;
  pembimbingDefault: string;
  kontak: string;
  aktif: boolean;
}

export interface MuridItem {
  id: string;
  nama: string;
  nis: string;
  kelas: string;
  kompetensiKode: KompetensiKode;
  kompetensiKeahlian: string;
  dudiId: string;
  periodePkl: string;
  aktif: boolean;
}

export interface IndikatorSkor {
  skor: SkalaNilai | null;
  catatan: string;
}

export interface RekomendasiRow {
  id: string;
  temuan: string;
  rekomendasi: string;
  penanggungJawab: string;
  targetWaktu: string;
  status: StatusRekomendasi;
}

export interface MonevRecord {
  id: string;
  ownerUid: string;
  ownerNama: string;
  status: MonevStatus;
  configVersion: number;
  // A. Identitas Siswa & DU/DI
  dudiId: string;
  dudiNama: string;
  dudiAlamat: string;
  dudiPimpinan: string;
  dudiPembimbing: string;
  muridId: string;
  muridNama: string;
  muridNis: string;
  muridKelas: string;
  kompetensiKode: KompetensiKode;
  kompetensiKeahlian: string;
  bidangDkv: BidangDkv | "";
  tanggal: string;
  periodePkl: string;
  guruPendamping: string;
  // C. Bagian I – Monitoring Umum & Progres PKL (20%)
  monitoringUmum: Record<string, IndikatorSkor>;
  catatanUmum: string;
  // D. Bagian II – Kompetensi Keahlian (60%): PPLG atau DKV (Desain/Foto/Video)
  kompetensiSkor: Record<string, IndikatorSkor>;
  catatanKompetensi: string;
  // E. Bagian III – Sikap Kerja & Profesionalisme (20%)
  sikapKerja: Record<string, IndikatorSkor>;
  catatanSikap: {
    kelebihan: string;
    kekurangan: string;
    rekomendasi: string;
  };
  rekomendasi: RekomendasiRow[];
  tempatTanggal: string;
  // Hasil hitung
  hasil: {
    monitoringUmum: number | null;
    kompetensi: number | null;
    sikapKerja: number | null;
    nilaiAkhir: number | null;
    kategori: KategoriEfektivitas | null;
  };
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
}

export interface AuditLogItem {
  id: string;
  actorUid: string;
  actorNama: string;
  aksi: string;
  target: string;
  waktu: string;
  ringkasan: string;
}
