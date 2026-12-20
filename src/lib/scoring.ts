import {
  DEFAULT_AMBANG_KATEGORI,
  DEFAULT_BOBOT_MONEV,
  type KategoriEfektivitas,
} from "./instrument";

export interface AmbangKategoriConfig {
  sangatEfektif: number;
  efektif: number;
  cukupEfektif: number;
}

export interface BobotMonevConfig {
  monitoringUmum: number;
  kompetensi: number;
  sikapKerja: number;
}

export interface ScoringMonevInput {
  monitoringUmum: Array<number | null | undefined>;
  kompetensi: Array<number | null | undefined>;
  sikapKerja: Array<number | null | undefined>;
  bobot?: BobotMonevConfig;
  ambang?: AmbangKategoriConfig;
}

export interface AspekMonevHasil {
  terisi: number;
  total: number;
  totalSkor: number;
  rataRata: number | null;
  bobot: number;
  nilaiBerbobot: number | null;
}

export interface HasilRekapMonev {
  monitoringUmum: AspekMonevHasil;
  kompetensi: AspekMonevHasil;
  sikapKerja: AspekMonevHasil;
  nilaiAkhir: number | null;
  kategori: KategoriEfektivitas | null;
  siapSubmit: boolean;
  aspekKosong: string[];
}

export function hitungAspek(
  values: Array<number | null | undefined>,
  bobot: number
): AspekMonevHasil {
  const valid = values.filter(
    (v): v is number => typeof v === "number" && v >= 1 && v <= 5
  );
  const totalSkor = valid.reduce((acc, n) => acc + n, 0);
  const rataRata = valid.length > 0 ? totalSkor / valid.length : null;
  const nilaiBerbobot = rataRata !== null ? (rataRata / 5) * bobot : null;
  return {
    terisi: valid.length,
    total: values.length,
    totalSkor,
    rataRata,
    bobot,
    nilaiBerbobot,
  };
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

export function hitungRekapMonev(input: ScoringMonevInput): HasilRekapMonev {
  const bobot = input.bobot ?? DEFAULT_BOBOT_MONEV;
  const ambang = input.ambang ?? DEFAULT_AMBANG_KATEGORI;

  const monitoringUmum = hitungAspek(input.monitoringUmum, bobot.monitoringUmum);
  const kompetensi = hitungAspek(input.kompetensi, bobot.kompetensi);
  const sikapKerja = hitungAspek(input.sikapKerja, bobot.sikapKerja);

  const aspekKosong: string[] = [];
  if (monitoringUmum.terisi < monitoringUmum.total || monitoringUmum.total === 0) {
    aspekKosong.push("Monitoring Umum & Progres PKL");
  }
  if (kompetensi.terisi < kompetensi.total || kompetensi.total === 0) {
    aspekKosong.push("Kompetensi Keahlian");
  }
  if (sikapKerja.terisi < sikapKerja.total || sikapKerja.total === 0) {
    aspekKosong.push("Sikap Kerja & Profesionalisme");
  }

  const siapSubmit = aspekKosong.length === 0;
  let nilaiAkhir: number | null = null;
  let kategori: KategoriEfektivitas | null = null;

  if (
    monitoringUmum.nilaiBerbobot !== null &&
    kompetensi.nilaiBerbobot !== null &&
    sikapKerja.nilaiBerbobot !== null
  ) {
    nilaiAkhir = Number(
      (
        monitoringUmum.nilaiBerbobot +
        kompetensi.nilaiBerbobot +
        sikapKerja.nilaiBerbobot
      ).toFixed(2)
    );
    kategori = tentukanKategori(nilaiAkhir, ambang);
  }

  return {
    monitoringUmum,
    kompetensi,
    sikapKerja,
    nilaiAkhir,
    kategori,
    siapSubmit,
    aspekKosong,
  };
}

export function validasiTotalBobot(bobot: BobotMonevConfig): boolean {
  return (
    Math.abs(bobot.monitoringUmum + bobot.kompetensi + bobot.sikapKerja - 100) <
    0.001
  );
}
