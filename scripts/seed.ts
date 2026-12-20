import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import {
  DEFAULT_AMBANG_KATEGORI,
  DEFAULT_BOBOT,
  DEFAULT_KONVERSI_SINKRONISASI,
} from "../src/lib/instrument";
import {
  SEED_AUDIT_LOGS,
  SEED_DUDI,
  SEED_KOMPETENSI,
  SEED_MONEV,
  SEED_MURID,
  SEED_USERS,
} from "../src/lib/seed-data";

const projectId = process.env.FIREBASE_PROJECT_ID || "demo-monev-pkl";
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";

const app = initializeApp({ projectId });
const db = getFirestore(app);
const auth = getAuth(app);

async function seed() {
  console.log("Menyiapkan data fiktif Monev PKL MAKN Ende di emulator...");

  for (const u of SEED_USERS) {
    try {
      await auth.getUserByEmail(u.email);
    } catch {
      await auth.createUser({
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        emailVerified: true,
      });
    }
    await auth.setCustomUserClaims(u.uid, { role: u.role, status: u.status });
    await db.collection("users").doc(u.uid).set(u);
  }

  for (const k of SEED_KOMPETENSI) {
    await db.collection("kompetensiKeahlian").doc(k.id).set(k);
  }
  for (const d of SEED_DUDI) {
    await db.collection("dudi").doc(d.id).set(d);
  }
  for (const m of SEED_MURID) {
    await db.collection("murid").doc(m.id).set(m);
  }
  await db.collection("config").doc("instrumen").set({
    version: 1,
    bobot: DEFAULT_BOBOT,
    konversi: DEFAULT_KONVERSI_SINKRONISASI,
    ambang: DEFAULT_AMBANG_KATEGORI,
    updatedAt: new Date().toISOString(),
  });
  for (const mv of SEED_MONEV) {
    await db.collection("monev").doc(mv.id).set(mv);
  }
  for (const log of SEED_AUDIT_LOGS) {
    await db.collection("auditLogs").doc(log.id).set(log);
  }

  console.log("Seed selesai! Akun uji: admin@test.local, evaluator1@test.local, baru@test.local");
}

seed().catch((err) => {
  console.error("Gagal seed:", err);
  process.exit(1);
});
