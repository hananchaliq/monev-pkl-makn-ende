import { z } from "zod";

export const skorNilaiSchema = z.number().int().min(1).max(4).nullable();

export const statusSinkronisasiSchema = z.enum([
  "Sesuai",
  "Perlu diperkuat",
  "Perlu ditambahkan",
  "Perlu ditinjau",
]);

export const sinkronisasiRowSchema = z.object({
  id: z.string().min(1),
  materiMadrasah: z.string().max(300),
  digunakanDiDudi: z.enum(["Ya", "Tidak", "Sebagian"]),
  contohTugas: z.string().max(400),
  status: statusSinkronisasiSchema,
  rekomendasi: z.string().max(400),
});

export const rekomendasiRowSchema = z.object({
  id: z.string().min(1),
  temuan: z.string().max(400),
  rekomendasi: z.string().max(400),
  penanggungJawab: z.string().max(150),
  targetWaktu: z.string().max(100),
  status: z.enum(["Terbuka", "Berjalan", "Selesai"]),
});

export const monevFormSchema = z.object({
  dudiId: z.string().min(1),
  dudiNama: z.string().min(1).max(200),
  dudiAlamat: z.string().max(300),
  dudiPimpinan: z.string().max(150),
  dudiPembimbing: z.string().max(150),
  muridId: z.string().min(1),
  muridNama: z.string().min(1).max(200),
  muridNis: z.string().max(40),
  muridKelas: z.string().max(40),
  kompetensiKeahlian: z.string().min(1).max(150),
  tanggal: z.string().min(1),
  periodePkl: z.string().max(100),
  mingguKe: z.string().max(30),
  evaluatorNama: z.string().min(1).max(150),
  evaluatorNip: z.string().max(50),
  guruPendamping: z.string().max(150),
  hardSkill: z.record(z.string(), z.object({ skor: skorNilaiSchema, catatan: z.string().max(500) })),
  hardSkillCatatan: z.record(z.string(), z.string().max(1000)),
  softSkill: z.record(z.string(), z.object({ skor: skorNilaiSchema, catatan: z.string().max(500) })),
  softSkillCatatan: z.record(z.string(), z.string().max(1000)),
  sinkronisasi: z.array(sinkronisasiRowSchema).min(1).max(20),
  teknologiBelumAda: z.string().max(1500),
  kualitasPkl: z.record(z.string(), z.object({ skor: skorNilaiSchema, catatan: z.string().max(500) })),
  kualitasCatatan: z.string().max(1500),
  catatanTambahan: z.object({
    kekuatan: z.string().max(1000),
    kelemahan: z.string().max(1000),
    buktiPeningkatan: z.string().max(1000),
    kesenjangan: z.string().max(1000),
    masukanDudi: z.string().max(1000),
  }),
  rekomendasi: z.array(rekomendasiRowSchema).max(20),
  kesimpulanKoreksi: z.string().max(100),
  kesimpulanAlasan: z.string().max(1000),
  tempatTanggal: z.string().max(150),
});

export type MonevFormData = z.infer<typeof monevFormSchema>;
