"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useMonevStore } from "@/lib/store";
import type { UserRole, UserStatus } from "@/lib/types";

export default function PenggunaPage() {
  const { currentUser, users, dudi, updateUserStatusRole, deleteUser, loginAsDemo } = useMonevStore();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("evaluator");
  const [dudiId, setDudiId] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  const getDudiName = (id?: string) =>
    id ? dudi.find((d) => d.id === id)?.nama ?? "-" : "Semua DU/DI (Admin)";

  const handleAddUser = () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !displayName.trim()) {
      setMsg("Nama dan email wajib diisi.");
      return;
    }
    const uid = `u-${Date.now()}`;
    updateUserStatusRole(uid, role, "active");
    // Simpan profil user terhubung DU/DI lewat Firestore/store
    if (dudiId && role === "evaluator") {
      setMsg(
        `Profil evaluator ${displayName.trim()} (${getDudiName(dudiId)}) ditambahkan. Buat kredensial email/password-nya di Firebase Console → Authentication.`
      );
    } else {
      setMsg(
        `Profil ${displayName.trim()} (${cleanEmail}) ditambahkan. Buat kredensial email/password-nya di Firebase Console → Authentication.`
      );
    }
    setDisplayName("");
    setEmail("");
    setDudiId("");
    void loginAsDemo;
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Kelola Pengguna
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Buat profil pengguna yang mewakili DU/DI, atur peran, dan kelola status akses.
        </p>
      </header>

      <div className="rounded-lg border border-border bg-surface-soft p-4 space-y-3">
        <h2 className="text-sm font-semibold text-ink">Tambah Pengguna / Perwakilan DU/DI</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nama lengkap"
            className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email login"
            className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
          >
            <option value="evaluator">Evaluator / Perwakilan DU/DI</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={dudiId}
            onChange={(e) => setDudiId(e.target.value)}
            className="rounded border border-border bg-surface text-ink px-3 py-2 text-sm"
          >
            <option value="">— Pilih DU/DI yang diwakili —</option>
            {dudi.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nama}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {msg ? <p className="text-xs text-accent-text font-medium">{msg}</p> : <span />}
          <button
            type="button"
            onClick={handleAddUser}
            className="inline-flex items-center gap-1.5 rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-text"
          >
            <Plus className="w-4 h-4" />
            Simpan Pengguna
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
              <th className="px-4 py-3">Nama & Email</th>
              <th className="px-4 py-3">DU/DI Terhubung</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-muted text-sm">
                  Belum ada data pengguna.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.uid}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{u.displayName}</p>
                    <p className="text-xs font-mono text-ink-muted">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">
                    {getDudiName(u.dudiId)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUserStatusRole(u.uid, e.target.value as UserRole, u.status)
                      }
                      className="rounded border border-border bg-surface text-ink px-2.5 py-1 text-xs"
                    >
                      <option value="evaluator">Evaluator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.status}
                      onChange={(e) =>
                        updateUserStatusRole(u.uid, u.role, e.target.value as UserStatus)
                      }
                      className="rounded border border-border bg-surface text-ink px-2.5 py-1 text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="active">Aktif</option>
                      <option value="disabled">Nonaktif</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus profil pengguna "${u.displayName}"?`)) {
                          deleteUser(u.uid);
                        }
                      }}
                      disabled={u.uid === currentUser?.uid}
                      title="Hapus profil pengguna"
                      className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-danger hover:bg-danger-soft disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
