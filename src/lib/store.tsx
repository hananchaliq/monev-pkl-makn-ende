"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import { REAL_DUDI, REAL_DUDI_USERS } from "./dudi-real";
import { getFirebaseClient, isFirebaseConfigured } from "./firebase/client";
import {
  DEFAULT_AMBANG_KATEGORI,
  DEFAULT_BOBOT_MONEV,
  INDIKATOR_DKV_DESAIN,
  INDIKATOR_DKV_FOTOGRAFI,
  INDIKATOR_DKV_VIDEOGRAFI,
  INDIKATOR_MONITORING_UMUM,
  INDIKATOR_PPLG,
  INDIKATOR_SIKAP_KERJA,
  type IndikatorItem,
} from "./instrument";
import type { AmbangKategoriConfig, BobotMonevConfig } from "./scoring";
import type {
  AppUser,
  AuditLogItem,
  DudiItem,
  KompetensiItem,
  MonevRecord,
  MuridItem,
  UserRole,
  UserStatus,
} from "./types";

export interface InstrumenConfig {
  version: number;
  bobot: BobotMonevConfig;
  ambang: AmbangKategoriConfig;
  indikatorMonitoringUmum: IndikatorItem[];
  indikatorPplg: IndikatorItem[];
  indikatorDkvDesain: IndikatorItem[];
  indikatorDkvFotografi: IndikatorItem[];
  indikatorDkvVideografi: IndikatorItem[];
  indikatorSikapKerja: IndikatorItem[];
}

interface MonevStoreValue {
  hydrated: boolean;
  currentUser: AppUser | null;
  users: AppUser[];
  dudi: DudiItem[];
  murid: MuridItem[];
  kompetensi: KompetensiItem[];
  monev: MonevRecord[];
  auditLogs: AuditLogItem[];
  config: InstrumenConfig;
  loginAsDemo: (email: string) => AppUser | null;
  logout: () => void;
  upsertMonev: (record: MonevRecord, actionLabel?: string) => void;
  deleteMonev: (id: string) => void;
  reopenMonev: (id: string, alasan: string) => void;
  upsertUser: (item: AppUser) => void;
  updateUserStatusRole: (uid: string, role: UserRole, status: UserStatus) => void;
  upsertDudi: (item: DudiItem) => void;
  deleteDudi: (id: string) => void;
  upsertMurid: (item: MuridItem) => void;
  deleteMurid: (id: string) => void;
  upsertKompetensi: (item: KompetensiItem) => void;
  deleteKompetensi: (id: string) => void;
  deleteUser: (uid: string) => void;
  updateConfig: (next: Omit<InstrumenConfig, "version">) => void;
  addAudit: (aksi: string, target: string, ringkasan: string) => void;
}

const DEFAULT_KOMPETENSI: KompetensiItem[] = [
  { id: "pplg", kode: "PPLG", nama: "Pengembangan Perangkat Lunak dan Gim" },
  { id: "dkv", kode: "DKV", nama: "Desain Komunikasi Visual" },
];

const DEFAULT_CONFIG: InstrumenConfig = {
  version: 2,
  bobot: DEFAULT_BOBOT_MONEV,
  ambang: DEFAULT_AMBANG_KATEGORI,
  indikatorMonitoringUmum: INDIKATOR_MONITORING_UMUM,
  indikatorPplg: INDIKATOR_PPLG,
  indikatorDkvDesain: INDIKATOR_DKV_DESAIN,
  indikatorDkvFotografi: INDIKATOR_DKV_FOTOGRAFI,
  indikatorDkvVideografi: INDIKATOR_DKV_VIDEOGRAFI,
  indikatorSikapKerja: INDIKATOR_SIKAP_KERJA,
};

const SESSION_KEY = "monev-pkl-session-v1";
const MonevContext = createContext<MonevStoreValue | null>(null);

export function MonevProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [users, setUsers] = useState<AppUser[]>(REAL_DUDI_USERS);
  const [dudi, setDudi] = useState<DudiItem[]>(REAL_DUDI);
  const [murid, setMurid] = useState<MuridItem[]>([]);
  const [kompetensi, setKompetensi] = useState<KompetensiItem[]>(DEFAULT_KOMPETENSI);
  const [monev, setMonev] = useState<MonevRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [config, setConfig] = useState<InstrumenConfig>(DEFAULT_CONFIG);

  // Restore session user
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setCurrentUser(JSON.parse(raw));
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (currentUser) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, [hydrated, currentUser]);

  // Real-time Firestore listeners (re-attached whenever Firebase Auth state becomes signed-in)
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    const { auth, db } = getFirebaseClient();
    let unsubs: Array<() => void> = [];

    const stopListeners = () => {
      unsubs.forEach((u) => u());
      unsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      stopListeners();
      if (!fbUser) return;

      unsubs.push(
        onSnapshot(
          collection(db, "dudi"),
          (snap) => {
            if (!snap.empty) {
              setDudi(snap.docs.map((d) => d.data() as DudiItem));
            }
          },
          () => {}
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, "murid"),
          (snap) => setMurid(snap.docs.map((d) => d.data() as MuridItem)),
          () => {}
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, "kompetensiKeahlian"),
          (snap) => {
            if (!snap.empty) {
              setKompetensi(snap.docs.map((d) => d.data() as KompetensiItem));
            }
          },
          () => {}
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, "monev"),
          (snap) => setMonev(snap.docs.map((d) => d.data() as MonevRecord)),
          () => {}
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, "users"),
          (snap) => {
            if (!snap.empty) {
              setUsers(snap.docs.map((d) => d.data() as AppUser));
            }
          },
          () => {}
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, "auditLogs"),
          (snap) => {
            const rows = snap.docs
              .map((d) => d.data() as AuditLogItem)
              .sort((a, b) => (a.waktu < b.waktu ? 1 : -1));
            setAuditLogs(rows);
          },
          () => {}
        )
      );
      unsubs.push(
        onSnapshot(
          doc(db, "config", "instrumen"),
          (snap) => {
            if (snap.exists()) {
              setConfig({
                ...DEFAULT_CONFIG,
                ...(snap.data() as Partial<InstrumenConfig>),
              });
            }
          },
          () => {}
        )
      );
    });

    return () => {
      stopListeners();
      unsubAuth();
    };
  }, []);

  const addAudit = useCallback(
    (aksi: string, target: string, ringkasan: string) => {
      const entry: AuditLogItem = {
        id: `log-${Date.now()}`,
        actorUid: currentUser?.uid ?? "system",
        actorNama: currentUser?.displayName ?? "Sistem",
        aksi,
        target,
        waktu: new Date().toISOString(),
        ringkasan,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 200));
      if (isFirebaseConfigured()) {
        const { db } = getFirebaseClient();
        setDoc(doc(db, "auditLogs", entry.id), entry).catch(() => {});
      }
    },
    [currentUser]
  );

  const loginAsDemo = useCallback(
    (email: string): AppUser | null => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      const now = new Date().toISOString();
      const updated: AppUser = found
        ? { ...found, lastLoginAt: now }
        : {
            uid: `uid-${normalized.replace(/[^a-z0-9]/g, "-")}`,
            email: normalized,
            displayName: normalized.startsWith("admin")
              ? "Admin MAKN Ende"
              : normalized.split("@")[0],
            role: normalized.startsWith("admin") ? "admin" : "evaluator",
            status: "active",
            createdAt: now,
            lastLoginAt: now,
          };
      setCurrentUser(updated);
      setUsers((prev) =>
        found
          ? prev.map((u) => (u.uid === updated.uid ? updated : u))
          : [updated, ...prev]
      );
      addAudit("LOGIN", "session", `Login berhasil (${updated.role}).`);
      return updated;
    },
    [users, addAudit]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    if (isFirebaseConfigured()) {
      const { auth } = getFirebaseClient();
      signOut(auth).catch(() => {});
    }
  }, []);

  const writeDocSafe = (col: string, id: string, data: unknown) => {
    if (!isFirebaseConfigured()) return;
    const { db } = getFirebaseClient();
    setDoc(doc(db, col, id), data as Record<string, unknown>, { merge: true }).catch(
      () => {}
    );
  };

  const upsertMonev = useCallback(
    (record: MonevRecord, actionLabel?: string) => {
      setMonev((prev) => {
        const exists = prev.some((m) => m.id === record.id);
        return exists
          ? prev.map((m) => (m.id === record.id ? record : m))
          : [record, ...prev];
      });
      writeDocSafe("monev", record.id, record);
      if (actionLabel) {
        addAudit(
          actionLabel,
          `monev/${record.id}`,
          `${record.muridNama} (${record.kompetensiKode}${record.bidangDkv ? ` - ${record.bidangDkv}` : ""})`
        );
      }
    },
    [addAudit]
  );

  const deleteMonev = useCallback(
    (id: string) => {
      setMonev((prev) => prev.filter((m) => m.id !== id));
      if (isFirebaseConfigured()) {
        const { db } = getFirebaseClient();
        deleteDoc(doc(db, "monev", id)).catch(() => {});
      }
      addAudit("DELETE_MONEV", `monev/${id}`, "Menghapus draft laporan monev.");
    },
    [addAudit]
  );

  const reopenMonev = useCallback(
    (id: string, alasan: string) => {
      const updatedAt = new Date().toISOString();
      setMonev((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: "reopened", updatedAt } : m))
      );
      writeDocSafe("monev", id, { status: "reopened", updatedAt });
      addAudit("REOPEN_MONEV", `monev/${id}`, `Membuka kembali laporan: ${alasan}`);
    },
    [addAudit]
  );

  const upsertUser = useCallback(
    (item: AppUser) => {
      setUsers((prev) => {
        const exists = prev.some((u) => u.uid === item.uid);
        return exists
          ? prev.map((u) => (u.uid === item.uid ? item : u))
          : [item, ...prev];
      });
      writeDocSafe("users", item.uid, item);
      addAudit("UPSERT_USER", `users/${item.uid}`, `Simpan pengguna: ${item.displayName} (${item.role})`);
    },
    [addAudit]
  );

  const updateUserStatusRole = useCallback(
    (uid: string, role: UserRole, status: UserStatus) => {
      setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role, status } : u)));
      if (currentUser?.uid === uid) {
        setCurrentUser((prev) => (prev ? { ...prev, role, status } : null));
      }
      writeDocSafe("users", uid, { role, status });
      addAudit("UPDATE_USER", `users/${uid}`, `Peran=${role}, status=${status}`);
    },
    [addAudit, currentUser?.uid]
  );

  const upsertDudi = useCallback(
    (item: DudiItem) => {
      setDudi((prev) => {
        const exists = prev.some((d) => d.id === item.id);
        return exists ? prev.map((d) => (d.id === item.id ? item : d)) : [item, ...prev];
      });
      writeDocSafe("dudi", item.id, item);
      addAudit("UPSERT_DUDI", `dudi/${item.id}`, `Simpan DUDI: ${item.nama}`);
    },
    [addAudit]
  );

  const upsertMurid = useCallback(
    (item: MuridItem) => {
      setMurid((prev) => {
        const exists = prev.some((m) => m.id === item.id);
        return exists ? prev.map((m) => (m.id === item.id ? item : m)) : [item, ...prev];
      });
      writeDocSafe("murid", item.id, item);
      addAudit("UPSERT_MURID", `murid/${item.id}`, `Simpan Murid: ${item.nama}`);
    },
    [addAudit]
  );

  const deleteDudi = useCallback(
    (id: string) => {
      setDudi((prev) => prev.filter((d) => d.id !== id));
      if (isFirebaseConfigured()) {
        const { db } = getFirebaseClient();
        deleteDoc(doc(db, "dudi", id)).catch(() => {});
      }
      addAudit("DELETE_DUDI", `dudi/${id}`, "Menghapus data DU/DI.");
    },
    [addAudit]
  );

  const deleteMurid = useCallback(
    (id: string) => {
      setMurid((prev) => prev.filter((m) => m.id !== id));
      if (isFirebaseConfigured()) {
        const { db } = getFirebaseClient();
        deleteDoc(doc(db, "murid", id)).catch(() => {});
      }
      addAudit("DELETE_MURID", `murid/${id}`, "Menghapus data murid.");
    },
    [addAudit]
  );

  const deleteKompetensi = useCallback(
    (id: string) => {
      setKompetensi((prev) => prev.filter((k) => k.id !== id));
      if (isFirebaseConfigured()) {
        const { db } = getFirebaseClient();
        deleteDoc(doc(db, "kompetensiKeahlian", id)).catch(() => {});
      }
      addAudit("DELETE_KOMPETENSI", `kompetensi/${id}`, "Menghapus kompetensi keahlian.");
    },
    [addAudit]
  );

  const deleteUser = useCallback(
    (uid: string) => {
      setUsers((prev) => prev.filter((u) => u.uid !== uid));
      if (isFirebaseConfigured()) {
        const { db } = getFirebaseClient();
        deleteDoc(doc(db, "users", uid)).catch(() => {});
      }
      addAudit("DELETE_USER", `users/${uid}`, "Menghapus profil pengguna.");
    },
    [addAudit]
  );

  const upsertKompetensi = useCallback(
    (item: KompetensiItem) => {
      setKompetensi((prev) => {
        const exists = prev.some((k) => k.id === item.id);
        return exists ? prev.map((k) => (k.id === item.id ? item : k)) : [...prev, item];
      });
      writeDocSafe("kompetensiKeahlian", item.id, item);
      addAudit("UPSERT_KOMPETENSI", `kompetensi/${item.id}`, `Simpan kompetensi: ${item.kode}`);
    },
    [addAudit]
  );

  const updateConfig = useCallback(
    (next: Omit<InstrumenConfig, "version">) => {
      setConfig((prev) => {
        const updated = { ...next, version: prev.version + 1 };
        writeDocSafe("config", "instrumen", updated);
        return updated;
      });
      addAudit("UPDATE_CONFIG", "config/instrumen", "Memperbarui soal/bobot/ambang kategori.");
    },
    [addAudit]
  );

  return (
    <MonevContext.Provider
      value={{
        hydrated,
        currentUser,
        users,
        dudi,
        murid,
        kompetensi,
        monev,
        auditLogs,
        config,
        loginAsDemo,
        logout,
        upsertMonev,
        deleteMonev,
        reopenMonev,
        upsertUser,
        updateUserStatusRole,
        upsertDudi,
        deleteDudi,
        upsertMurid,
        deleteMurid,
        upsertKompetensi,
        deleteKompetensi,
        deleteUser,
        updateConfig,
        addAudit,
      }}
    >
      {children}
    </MonevContext.Provider>
  );
}

export function useMonevStore() {
  const ctx = useContext(MonevContext);
  if (!ctx) throw new Error("useMonevStore harus dipakai di dalam MonevProvider");
  return ctx;
}
