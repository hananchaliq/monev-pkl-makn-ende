import { describe, expect, it } from "vitest";
import { hitungRekap, tentukanKategori, validasiTotalBobot } from "./scoring";

describe("tentukanKategori (tanpa celah desimal)", () => {
  it("mengklasifikasikan batas bawah dan atas dengan tepat", () => {
    expect(tentukanKategori(59.99)).toBe("Kurang efektif");
    expect(tentukanKategori(60)).toBe("Cukup efektif");
    expect(tentukanKategori(75.99)).toBe("Cukup efektif");
    expect(tentukanKategori(76)).toBe("Efektif");
    expect(tentukanKategori(85.99)).toBe("Efektif");
    expect(tentukanKategori(86)).toBe("Sangat efektif");
    expect(tentukanKategori(100)).toBe("Sangat efektif");
    expect(tentukanKategori(25)).toBe("Kurang efektif");
  });
});

describe("hitungRekap", () => {
  it("menghitung skor minimum 1 menghasilkan 25 (bukan 0)", () => {
    const res = hitungRekap({
      hardSkill: [1, 1],
      softSkill: [1],
      sinkronisasiStatuses: ["Perlu ditambahkan"],
      kualitasPkl: [1],
    });
    expect(res.siapSubmit).toBe(true);
    expect(res.nilaiAkhir).toBe(25);
    expect(res.kategori).toBe("Kurang efektif");
  });

  it("mengeluarkan indikator kosong dari rata-rata", () => {
    const res = hitungRekap({
      hardSkill: [4, null, 2, undefined],
      softSkill: [4],
      sinkronisasiStatuses: ["Sesuai", ""],
      kualitasPkl: [4],
    });
    expect(res.hardSkill.terisi).toBe(2);
    expect(res.hardSkill.rataRata).toBe(3);
    expect(res.hardSkill.nilaiBerbobot).toBe(18.75);
    expect(res.nilaiAkhir).toBe(93.75);
    expect(res.kategori).toBe("Sangat efektif");
  });

  it("menolak siapSubmit jika ada aspek tanpa skor", () => {
    const res = hitungRekap({
      hardSkill: [3],
      softSkill: [],
      sinkronisasiStatuses: ["Sesuai"],
      kualitasPkl: [3],
    });
    expect(res.siapSubmit).toBe(false);
    expect(res.nilaiAkhir).toBeNull();
    expect(res.aspekKosong).toContain("Soft Skill Murid");
  });

  it("memvalidasi total bobot = 100%", () => {
    expect(
      validasiTotalBobot({
        hardSkill: 30,
        softSkill: 30,
        sinkronisasi: 20,
        kualitasPkl: 20,
      })
    ).toBe(true);
    expect(
      validasiTotalBobot({
        hardSkill: 25,
        softSkill: 25,
        sinkronisasi: 25,
        kualitasPkl: 20,
      })
    ).toBe(false);
  });
});
