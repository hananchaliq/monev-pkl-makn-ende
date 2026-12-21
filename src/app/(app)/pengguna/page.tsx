"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { useMonevStore } from "@/lib/store";
import type { UserRole, UserStatus } from "@/lib/types";

export default function PenggunaPage() {
  const { currentUser, users, dudi, upsertUser, updateUserStatusRole, deleteUser } =
    useMonevStore();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("evaluator");
  const [dudiId, setDudiId] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  if (currentUser?.role !== "admin") {
    return (
      <p className="text-sm font-medium text-red-600 dark:text-red-400">
        Halaman ini khusus admin.
      </p>
    );
  }

  const getDudiName = (id?: string) =>
    id ? dudi.find((d) => d.id === id)?.nama ?? "-" : "Semua DU/DI (Admin)";

  const inputClass =
    "h-10 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-green-700 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-green-500";

  const handleAddUser = () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !displayName.trim()) {
      setMsg("Nama dan email wajib diisi.");
      return;
    }
    const uid = `u-${Date.now()}`;
    const now = new Date().toISOString();
    upsertUser({
      uid,
      email: cleanEmail,
      displayName: displayName.trim(),
      dudiId: role === "evaluator" && dudiId ? dudiId : undefined,
      role,
      status: "active",
      createdAt: now,
      lastLoginAt: "-",
    });
    setMsg(
      dudiId && role === "evaluator"
        ? `Profil evaluator ${displayName.trim()} (${getDudiName(dudiId)}) tersimpan di Firestore. Buat kredensial email/password-nya di Firebase Console → Authentication.`
        : `Profil ${displayName.trim()} (${cleanEmail}) tersimpan di Firestore. Buat kredensial email/password-nya di Firebase Console → Authentication.`
    );
    setDisplayName("");
    setEmail("");
    setDudiId("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
          Kelola Pengguna
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Buat profil pengguna yang mewakili DU/DI, atur peran, dan kelola status akses.
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215]">
        <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
          Tambah Pengguna / Perwakilan DU/DI
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nama lengkap"
            className={inputClass}
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email login"
            className={inputClass}
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className={inputClass}
          >
            <option value="evaluator">Evaluator / Perwakilan DU/DI</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={dudiId}
            onChange={(e) => setDudiId(e.target.value)}
            className={inputClass}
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
          {msg ? (
            <p className="text-xs font-semibold text-green-700 dark:text-green-400">
              {msg}
            </p>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={handleAddUser}
            className="motion-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
          >
            <Plus className="h-4 w-4" />
            Simpan Pengguna
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-[#F7F7F7] text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-[#0E0E10] dark:text-zinc-400">
              <th className="px-4 py-3">Nama &amp; Email</th>
              <th className="px-4 py-3">DU/DI Terhubung</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
                >
                  Belum ada data pengguna.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr
                  key={u.uid}
                  className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-zinc-950 dark:text-white">
                      {u.displayName}
                    </p>
                    <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {u.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                    {getDudiName(u.dudiId)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUserStatusRole(
                          u.uid,
                          e.target.value as UserRole,
                          u.status
                        )
                      }
                      className="rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white"
                    >
                      <option value="evaluator">Evaluator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.status}
                      onChange={(e) =>
                        updateUserStatusRole(
                          u.uid,
                          u.role,
                          e.target.value as UserStatus
                        )
                      }
                      className="rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="active">Aktif</option>
                      <option value="disabled">Nonaktif</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ConfirmDeleteButton
                      itemLabel={`pengguna "${u.displayName}"`}
                      title="Hapus profil pengguna"
                      disabled={u.uid === currentUser?.uid}
                      onConfirm={() => deleteUser(u.uid)}
                    />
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
