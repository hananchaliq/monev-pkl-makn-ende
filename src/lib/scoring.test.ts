import { describe, expect, it } from "vitest";
import { hitungRekapMonev, tentukanKategori, validasiTotalBobot } from "./scoring";

describe("tentukanKategori", () => {
  it("mengklasifikasikan batas bawah dan atas dengan tepat", () => {
    expect(tentukanKategori(59.99)).toBe("Kurang efektif");
    expect(tentukanKategori(60)).toBe("Cukup efektif");
    expect(tentukanKategori(75.99)).toBe("Cukup efektif");
    expect(tentukanKategori(76)).toBe("Efektif");
    expect(tentukanKategori(85.99)).toBe("Efektif");
    expect(tentukanKategori(86)).toBe("Sangat efektif");
    expect(tentukanKategori(100)).toBe("Sangat efektif");
  });
});

describe("hitungRekapMonev (skala 1-5, bobot 20/60/20)", () => {
  it("menghitung nilai sempurna 100", () => {
    const res = hitungRekapMonev({
      monitoringUmum: [5, 5, 5, 5, 5],
      kompetensi: [5, 5, 5, 5, 5],
      sikapKerja: [5, 5, 5, 5, 5],
    });
    expect(res.siapSubmit).toBe(true);
    expect(res.nilaiAkhir).toBe(100);
    expect(res.kategori).toBe("Sangat efektif");
  });

  it("menghitung nilai minimum skala 1 = 20", () => {
    const res = hitungRekapMonev({
      monitoringUmum: [1, 1, 1, 1, 1],
      kompetensi: [1, 1, 1, 1, 1],
      sikapKerja: [1, 1, 1, 1, 1],
    });
    expect(res.siapSubmit).toBe(true);
    expect(res.nilaiAkhir).toBe(20);
    expect(res.kategori).toBe("Kurang efektif");
  });

  it("menandai belum siapSubmit jika masih ada indikator kosong", () => {
    const res = hitungRekapMonev({
      monitoringUmum: [4, null, 4, 4, 4],
      kompetensi: [4, 4, 4, 4, 4],
      sikapKerja: [4, 4, 4, 4, 4],
    });
    expect(res.siapSubmit).toBe(false);
    expect(res.aspekKosong).toContain("Monitoring Umum & Progres PKL");
  });

  it("memvalidasi total bobot = 100%", () => {
    expect(validasiTotalBobot({ monitoringUmum: 20, kompetensi: 60, sikapKerja: 20 })).toBe(true);
    expect(validasiTotalBobot({ monitoringUmum: 30, kompetensi: 60, sikapKerja: 20 })).toBe(false);
  });
});
