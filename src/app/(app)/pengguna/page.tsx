"use client";

import { useMonevStore } from "@/lib/store";
import type { UserRole, UserStatus } from "@/lib/types";

export default function PenggunaPage() {
  const { currentUser, users, updateUserStatusRole } = useMonevStore();

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Kelola Pengguna
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Setujui akun pending, ubah peran, atau nonaktifkan akses evaluator.
        </p>
      </header>

      <div className="rounded-lg border border-border overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
              <th className="px-4 py-3">Nama & Email</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => (
              <tr key={u.uid}>
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{u.displayName}</p>
                  <p className="text-xs font-mono text-ink-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      updateUserStatusRole(u.uid, e.target.value as UserRole, u.status)
                    }
                    className="rounded border border-border bg-surface px-2.5 py-1 text-xs"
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
                    className="rounded border border-border bg-surface px-2.5 py-1 text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="active">Aktif</option>
                    <option value="disabled">Nonaktif</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
