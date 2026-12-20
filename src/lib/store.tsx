"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  DEFAULT_AMBANG_KATEGORI,
  DEFAULT_BOBOT,
  DEFAULT_KONVERSI_SINKRONISASI,
  INDIKATOR_HARD_SKILL,
  INDIKATOR_KUALITAS_PKL,
  INDIKATOR_SOFT_SKILL,
  type IndikatorItem,
  type StatusSinkronisasi,
} from "./instrument";
import type { AmbangKategoriConfig, BobotConfig } from "./scoring";
import {
  SEED_AUDIT_LOGS,
  SEED_DUDI,
  SEED_KOMPETENSI,
  SEED_MONEV,
  SEED_MURID,
  SEED_USERS,
} from "./seed-data";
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

interface InstrumenConfig {
  version: number;
  bobot: BobotConfig;
  konversi: Record<StatusSinkronisasi, number>;
  ambang: AmbangKategoriConfig;
  indikatorHardSkill: IndikatorItem[];
  indikatorSoftSkill: IndikatorItem[];
  indikatorKualitasPkl: IndikatorItem[];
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
  updateUserStatusRole: (uid: string, role: UserRole, status: UserStatus) => void;
  upsertDudi: (item: DudiItem) => void;
  upsertMurid: (item: MuridItem) => void;
  upsertKompetensi: (item: KompetensiItem) => void;
  updateConfig: (next: Omit<InstrumenConfig, "version">) => void;
  addAudit: (aksi: string, target: string, ringkasan: string) => void;
}

const STORAGE_KEY = "monev-pkl-makn-ende-v1";
const MonevContext = createContext<MonevStoreValue | null>(null);

export function MonevProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(SEED_USERS[0]);
  const [users, setUsers] = useState<AppUser[]>(SEED_USERS);
  const [dudi, setDudi] = useState<DudiItem[]>(SEED_DUDI);
  const [murid, setMurid] = useState<MuridItem[]>(SEED_MURID);
  const [kompetensi, setKompetensi] = useState<KompetensiItem[]>(SEED_KOMPETENSI);
  const [monev, setMonev] = useState<MonevRecord[]>(SEED_MONEV);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(SEED_AUDIT_LOGS);
  const [config, setConfig] = useState<InstrumenConfig>({
    version: 1,
    bobot: DEFAULT_BOBOT,
    konversi: DEFAULT_KONVERSI_SINKRONISASI,
    ambang: DEFAULT_AMBANG_KATEGORI,
    indikatorHardSkill: INDIKATOR_HARD_SKILL,
    indikatorSoftSkill: INDIKATOR_SOFT_SKILL,
    indikatorKualitasPkl: INDIKATOR_KUALITAS_PKL,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.currentUser !== undefined) setCurrentUser(parsed.currentUser);
        if (Array.isArray(parsed.users)) setUsers(parsed.users);
        if (Array.isArray(parsed.dudi)) setDudi(parsed.dudi);
        if (Array.isArray(parsed.murid)) setMurid(parsed.murid);
        if (Array.isArray(parsed.kompetensi)) setKompetensi(parsed.kompetensi);
        if (Array.isArray(parsed.monev)) setMonev(parsed.monev);
        if (Array.isArray(parsed.auditLogs)) setAuditLogs(parsed.auditLogs);
        if (parsed.config) {
          setConfig({
            version: parsed.config.version ?? 1,
            bobot: parsed.config.bobot ?? DEFAULT_BOBOT,
            konversi: parsed.config.konversi ?? DEFAULT_KONVERSI_SINKRONISASI,
            ambang: parsed.config.ambang ?? DEFAULT_AMBANG_KATEGORI,
            indikatorHardSkill:
              parsed.config.indikatorHardSkill ?? INDIKATOR_HARD_SKILL,
            indikatorSoftSkill:
              parsed.config.indikatorSoftSkill ?? INDIKATOR_SOFT_SKILL,
            indikatorKualitasPkl:
              parsed.config.indikatorKualitasPkl ?? INDIKATOR_KUALITAS_PKL,
          });
        }
      }
    } catch {
      // ignore invalid localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ currentUser, users, dudi, murid, kompetensi, monev, auditLogs, config })
      );
    } catch {
      // ignore quota errors
    }
  }, [hydrated, currentUser, users, dudi, murid, kompetensi, monev, auditLogs, config]);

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
    },
    [currentUser]
  );

  const loginAsDemo = useCallback(
    (email: string): AppUser | null => {
      const found = users.find((u) => u.email === email);
      if (!found) return null;
      const updated = { ...found, lastLoginAt: new Date().toISOString() };
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
      const entry: AuditLogItem = {
        id: `log-${Date.now()}`,
        actorUid: updated.uid,
        actorNama: updated.displayName,
        aksi: "LOGIN",
        target: "session",
        waktu: new Date().toISOString(),
        ringkasan: `Login berhasil (${updated.role}, status: ${updated.status}).`,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 200));
      return updated;
    },
    [users]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const upsertMonev = useCallback(
    (record: MonevRecord, actionLabel?: string) => {
      setMonev((prev) => {
        const exists = prev.some((m) => m.id === record.id);
        return exists
          ? prev.map((m) => (m.id === record.id ? record : m))
          : [record, ...prev];
      });
      if (actionLabel) {
        addAudit(
          actionLabel,
          `monev/${record.id}`,
          `${record.muridNama} di ${record.dudiNama} (${record.status})`
        );
      }
    },
    [addAudit]
  );

  const deleteMonev = useCallback(
    (id: string) => {
      setMonev((prev) => prev.filter((m) => m.id !== id));
      addAudit("DELETE_MONEV", `monev/${id}`, "Menghapus draft laporan monev.");
    },
    [addAudit]
  );

  const reopenMonev = useCallback(
    (id: string, alasan: string) => {
      setMonev((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                status: "reopened",
                kesimpulanAlasan: alasan ? `[Reopen] ${alasan}` : m.kesimpulanAlasan,
                updatedAt: new Date().toISOString(),
              }
            : m
        )
      );
      addAudit("REOPEN_MONEV", `monev/${id}`, `Membuka kembali laporan: ${alasan}`);
    },
    [addAudit]
  );

  const updateUserStatusRole = useCallback(
    (uid: string, role: UserRole, status: UserStatus) => {
      setUsers((prev) =>
        prev.map((u) => (u.uid === uid ? { ...u, role, status } : u))
      );
      if (currentUser?.uid === uid) {
        setCurrentUser((prev) => (prev ? { ...prev, role, status } : null));
      }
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
      addAudit("UPSERT_MURID", `murid/${item.id}`, `Simpan Murid: ${item.nama}`);
    },
    [addAudit]
  );

  const upsertKompetensi = useCallback(
    (item: KompetensiItem) => {
      setKompetensi((prev) => {
        const exists = prev.some((k) => k.id === item.id);
        return exists ? prev.map((k) => (k.id === item.id ? item : k)) : [...prev, item];
      });
      addAudit("UPSERT_KOMPETENSI", `kompetensi/${item.id}`, `Simpan kompetensi: ${item.kode}`);
    },
    [addAudit]
  );

  const updateConfig = useCallback(
    (next: Omit<InstrumenConfig, "version">) => {
      setConfig((prev) => {
        const updated = { ...next, version: prev.version + 1 };
        return updated;
      });
      addAudit("UPDATE_CONFIG", "config/instrumen", "Memperbarui bobot/konversi/ambang kategori.");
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
        updateUserStatusRole,
        upsertDudi,
        upsertMurid,
        upsertKompetensi,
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
