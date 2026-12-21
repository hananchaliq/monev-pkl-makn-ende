import type { AppUser, DudiItem } from "./types";

// Data DU/DI asli berdasarkan informasi resmi perusahaan
export const REAL_DUDI: DudiItem[] = [
  {
    id: "dudi-wabi",
    nama: "PT Wabi Teknologi Indonesia",
    alamat: "UTDI Building, Jl. Raya Janti No. 143, Karang Jambe, Yogyakarta 55198",
    pimpinan: "-",
    pembimbingDefault: "-",
    kontak: "+62 813-3593-7700",
    aktif: true,
  },
  {
    id: "dudi-medika",
    nama: "PT Medika Digital Nusantara",
    alamat:
      "Jl. Puntadewa No. 60, Pugeran, Maguwoharjo, Kec. Depok, Kab. Sleman, DI Yogyakarta 55282",
    pimpinan: "-",
    pembimbingDefault: "-",
    kontak: "-",
    aktif: true,
  },
  {
    id: "dudi-7smarts",
    nama: "SEVEN SMARTS INDONESIA",
    alamat:
      "Kp. Bhayangkara RT 04/RW 15, Kel. Siswodipuran, Kec. Boyolali, Kab. Boyolali, Jawa Tengah 57311",
    pimpinan: "-",
    pembimbingDefault: "-",
    kontak: "-",
    aktif: true,
  },
  {
    id: "dudi-kadang-koding",
    nama: "CV Kadang Koding Indonesia",
    alamat: "Kartasura, Kab. Sukoharjo / Solo Raya, Jawa Tengah",
    pimpinan: "-",
    pembimbingDefault: "-",
    kontak: "kadangkoding.co.id",
    aktif: true,
  },
  {
    id: "dudi-armedia",
    nama: "CV Armedia Pratama",
    alamat:
      "Jl. Slamet Riyadi No. 250, Dusun II, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah",
    pimpinan: "-",
    pembimbingDefault: "-",
    kontak: "armediapratama.com",
    aktif: true,
  },
  {
    id: "dudi-jendela",
    nama: "Jendela Id / Jendela Creative",
    alamat:
      "Perumahan Gria Soka Asri Blok T9, Kadisoko, Purwomartani, Kec. Kalasan, Kab. Sleman, DI Yogyakarta 55571",
    pimpinan: "-",
    pembimbingDefault: "-",
    kontak: "-",
    aktif: true,
  },
];

// Profil akun perwakilan tiap DU/DI (kredensial password diatur admin di Firebase Auth)
export const REAL_DUDI_USERS: AppUser[] = [
  {
    uid: "user-wabi",
    email: "wabi@monevpkl.local",
    displayName: "Mentor PT Wabi Teknologi Indonesia",
    dudiId: "dudi-wabi",
    role: "evaluator",
    status: "active",
    createdAt: "2026-12-21T00:00:00Z",
    lastLoginAt: "-",
  },
  {
    uid: "user-medika",
    email: "medika@monevpkl.local",
    displayName: "Mentor PT Medika Digital Nusantara",
    dudiId: "dudi-medika",
    role: "evaluator",
    status: "active",
    createdAt: "2026-12-21T00:00:00Z",
    lastLoginAt: "-",
  },
  {
    uid: "user-7smarts",
    email: "7smarts@monevpkl.local",
    displayName: "Mentor SEVEN SMARTS INDONESIA",
    dudiId: "dudi-7smarts",
    role: "evaluator",
    status: "active",
    createdAt: "2026-12-21T00:00:00Z",
    lastLoginAt: "-",
  },
  {
    uid: "user-kadangkoding",
    email: "kadangkoding@monevpkl.local",
    displayName: "Mentor CV Kadang Koding Indonesia",
    dudiId: "dudi-kadang-koding",
    role: "evaluator",
    status: "active",
    createdAt: "2026-12-21T00:00:00Z",
    lastLoginAt: "-",
  },
  {
    uid: "user-armedia",
    email: "armedia@monevpkl.local",
    displayName: "Mentor CV Armedia Pratama",
    dudiId: "dudi-armedia",
    role: "evaluator",
    status: "active",
    createdAt: "2026-12-21T00:00:00Z",
    lastLoginAt: "-",
  },
  {
    uid: "user-jendela",
    email: "jendela@monevpkl.local",
    displayName: "Mentor Jendela Id / Jendela Creative",
    dudiId: "dudi-jendela",
    role: "evaluator",
    status: "active",
    createdAt: "2026-12-21T00:00:00Z",
    lastLoginAt: "-",
  },
];
