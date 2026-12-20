import type {
  DigunakanDiDudi,
  KategoriEfektivitas,
  SkalaNilai,
  StatusSinkronisasi,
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
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastLoginAt: string;
}

export interface KompetensiItem {
  id: string;
  kode: string;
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
  kompetensiKeahlian: string;
  dudiId: string;
  periodePkl: string;
  aktif: boolean;
}

export interface IndikatorSkor {
  skor: SkalaNilai | null;
  catatan: string;
}

export interface SinkronisasiRow {
  id: string;
  materiMadrasah: string;
  digunakanDiDudi: DigunakanDiDudi;
  contohTugas: string;
  status: StatusSinkronisasi;
  rekomendasi: string;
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
  // Identitas
  dudiId: string;
  dudiNama: string;
  dudiAlamat: string;
  dudiPimpinan: string;
  dudiPembimbing: string;
  muridId: string;
  muridNama: string;
  muridNis: string;
  muridKelas: string;
  kompetensiKeahlian: string;
  tanggal: string;
  periodePkl: string;
  mingguKe: string;
  evaluatorNama: string;
  evaluatorNip: string;
  guruPendamping: string;
  // Skor & Catatan
  hardSkill: Record<string, IndikatorSkor>;
  hardSkillCatatan: Record<string, string>;
  softSkill: Record<string, IndikatorSkor>;
  softSkillCatatan: Record<string, string>;
  sinkronisasi: SinkronisasiRow[];
  teknologiBelumAda: string;
  kualitasPkl: Record<string, IndikatorSkor>;
  kualitasCatatan: string;
  catatanTambahan: {
    kekuatan: string;
    kelemahan: string;
    buktiPeningkatan: string;
    kesenjangan: string;
    masukanDudi: string;
  };
  rekomendasi: RekomendasiRow[];
  kesimpulanKoreksi: string;
  kesimpulanAlasan: string;
  tempatTanggal: string;
  // Hasil hitung
  hasil: {
    hardSkill: number | null;
    softSkill: number | null;
    sinkronisasi: number | null;
    kualitasPkl: number | null;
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
