import {
  DEFAULT_AMBANG_KATEGORI,
  DEFAULT_BOBOT,
  DEFAULT_KONVERSI_SINKRONISASI,
  type KategoriEfektivitas,
  type StatusSinkronisasi,
} from "./instrument";

export interface BobotConfig {
  hardSkill: number;
  softSkill: number;
  sinkronisasi: number;
  kualitasPkl: number;
}

export interface AmbangKategoriConfig {
  sangatEfektif: number;
  efektif: number;
  cukupEfektif: number;
}

export interface ScoringInput {
  hardSkill: Array<number | null | undefined>;
  softSkill: Array<number | null | undefined>;
  sinkronisasiStatuses: Array<StatusSinkronisasi | "" | null | undefined>;
  kualitasPkl: Array<number | null | undefined>;
  bobot?: BobotConfig;
  konversi?: Record<StatusSinkronisasi, number>;
  ambang?: AmbangKategoriConfig;
}

export interface AspekHasil {
  terisi: number;
  rataRata: number | null;
  bobot: number;
  nilaiBerbobot: number | null;
}

export interface HasilRekap {
  hardSkill: AspekHasil;
  softSkill: AspekHasil;
  sinkronisasi: AspekHasil;
  kualitasPkl: AspekHasil;
  nilaiAkhir: number | null;
  kategori: KategoriEfektivitas | null;
  siapSubmit: boolean;
  aspekKosong: string[];
}

export function rataRataNumerik(values: Array<number | null | undefined>): {
  terisi: number;
  rataRata: number | null;
} {
  const valid = values.filter(
    (v): v is number => typeof v === "number" && v >= 1 && v <= 4
  );
  if (valid.length === 0) return { terisi: 0, rataRata: null };
  const sum = valid.reduce((acc, n) => acc + n, 0);
  return { terisi: valid.length, rataRata: sum / valid.length };
}

export function tentukanKategori(
  nilaiAkhir: number,
  ambang: AmbangKategoriConfig = DEFAULT_AMBANG_KATEGORI
): KategoriEfektivitas {
  if (nilaiAkhir >= ambang.sangatEfektif) return "Sangat efektif";
  if (nilaiAkhir >= ambang.efektif) return "Efektif";
  if (nilaiAkhir >= ambang.cukupEfektif) return "Cukup efektif";
  return "Kurang efektif";
}

export function hitungNilaiBerbobot(
  rataRata: number | null,
  bobot: number
): number | null {
  if (rataRata === null) return null;
  return (rataRata / 4) * bobot;
}

export function hitungRekap(input: ScoringInput): HasilRekap {
  const bobot = input.bobot ?? DEFAULT_BOBOT;
  const konversi = input.konversi ?? DEFAULT_KONVERSI_SINKRONISASI;
  const ambang = input.ambang ?? DEFAULT_AMBANG_KATEGORI;

  const hs = rataRataNumerik(input.hardSkill);
  const ss = rataRataNumerik(input.softSkill);
  const sinkScores = input.sinkronisasiStatuses.map((s) =>
    s && s in konversi ? konversi[s as StatusSinkronisasi] : null
  );
  const sk = rataRataNumerik(sinkScores);
  const kp = rataRataNumerik(input.kualitasPkl);

  const hardSkill: AspekHasil = {
    terisi: hs.terisi,
    rataRata: hs.rataRata,
    bobot: bobot.hardSkill,
    nilaiBerbobot: hitungNilaiBerbobot(hs.rataRata, bobot.hardSkill),
  };
  const softSkill: AspekHasil = {
    terisi: ss.terisi,
    rataRata: ss.rataRata,
    bobot: bobot.softSkill,
    nilaiBerbobot: hitungNilaiBerbobot(ss.rataRata, bobot.softSkill),
  };
  const sinkronisasi: AspekHasil = {
    terisi: sk.terisi,
    rataRata: sk.rataRata,
    bobot: bobot.sinkronisasi,
    nilaiBerbobot: hitungNilaiBerbobot(sk.rataRata, bobot.sinkronisasi),
  };
  const kualitasPkl: AspekHasil = {
    terisi: kp.terisi,
    rataRata: kp.rataRata,
    bobot: bobot.kualitasPkl,
    nilaiBerbobot: hitungNilaiBerbobot(kp.rataRata, bobot.kualitasPkl),
  };

  const aspekKosong: string[] = [];
  if (hardSkill.terisi === 0) aspekKosong.push("Hard Skill Murid");
  if (softSkill.terisi === 0) aspekKosong.push("Soft Skill Murid");
  if (sinkronisasi.terisi === 0) aspekKosong.push("Sinkronisasi Kurikulum");
  if (kualitasPkl.terisi === 0) aspekKosong.push("Kualitas Pelaksanaan PKL");

  const siapSubmit = aspekKosong.length === 0;

  let nilaiAkhir: number | null = null;
  let kategori: KategoriEfektivitas | null = null;

  if (siapSubmit) {
    nilaiAkhir = Number(
      (
        (hardSkill.nilaiBerbobot ?? 0) +
        (softSkill.nilaiBerbobot ?? 0) +
        (sinkronisasi.nilaiBerbobot ?? 0) +
        (kualitasPkl.nilaiBerbobot ?? 0)
      ).toFixed(2)
    );
    kategori = tentukanKategori(nilaiAkhir, ambang);
  }

  return {
    hardSkill,
    softSkill,
    sinkronisasi,
    kualitasPkl,
    nilaiAkhir,
    kategori,
    siapSubmit,
    aspekKosong,
  };
}

export function validasiTotalBobot(bobot: BobotConfig): boolean {
  const total =
    bobot.hardSkill + bobot.softSkill + bobot.sinkronisasi + bobot.kualitasPkl;
  return Math.abs(total - 100) < 0.001;
}
