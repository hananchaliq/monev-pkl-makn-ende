# Monev PKL — MAKN Ende (TP 2026/2027)

Aplikasi web Monitoring & Evaluasi Praktik Kerja Lapangan (Monev PKL) untuk **Madrasah Aliyah Kejuruan Negeri (MAKN) Ende** (Kantor Kemenag Kab. Ende).

## Fitur Utama
- **Form Monev Bertahap** (`/monev/baru`, `/monev/[id]`): Identitas (pilih dari master data), Hard Skill (8 indikator + 5 catatan), Soft Skill (10 indikator + 5 catatan), Sinkronisasi Kurikulum (tabel dinamis 1–20 baris dengan panduan status), Kualitas Pelaksanaan PKL (10 indikator), Rekapitulasi otomatis & Rekomendasi Tindak Lanjut.
- **Tampilan Cetak Resmi** (`/monev/[id]/cetak`): Kop resmi Kementerian Agama RI – Kantor Kemenag Kab. Ende – MAKN Ende, format hemat tinta.
- **Dashboard & Analitik** (`/dashboard`, `/rekap`): Distribusi kategori efektivitas, rata-rata per DUDI, peta kesenjangan kurikulum, ekspor CSV aman (anti formula injection).
- **Manajemen Admin** (`/master`, `/pengguna`, `/pengaturan`, `/audit`): Kelola DUDI/murid/kompetensi, persetujuan akun pending, versi bobot/ambang kategori, audit log append-only.
- **Desain 60-30-10**: 60% putih (`#FFFFFF`/`#F7F8F7`), 30% hitam kehijauan (`#111715`/`#1B2420`), 10% hijau aksen (`#16A34A`/`#15803D`).

## Menjalankan Secara Lokal
```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

### Dengan Firebase Emulator
```bash
pnpm dev:emu
pnpm seed
```
Akun uji fiktif:
- `admin@test.local` (admin)
- `evaluator1@test.local` (evaluator aktif)
- `baru@test.local` (pending)

## Pengujian
```bash
pnpm test
pnpm typecheck
pnpm build
```

## Model Ancaman Singkat
- **Aset:** Nilai evaluasi PKL, data minimal murid (nama, NIS, kelas), akun evaluator/admin.
- **Aktor:** Pengguna anonim, evaluator pending, evaluator aktif, admin.
- **Mitigasi:** `firestore.rules` deny-by-default berbasis custom claims, validasi Zod klien & server, larangan tulis role/status dari klien, sanitasi ekspor CSV dari formula injection, header keamanan HTTP (`nosniff`, `X-Frame-Options: DENY`, HSTS, Referrer-Policy).

## Deployment
Target: **Vercel** atau **Firebase App Hosting**. Pastikan variabel di `.env.example` sudah diisi di environment production.
