"use client";

import { useMonevStore } from "@/lib/store";
import { formatTanggalID } from "@/lib/utils";

export default function AuditPage() {
  const { currentUser, auditLogs } = useMonevStore();

  if (currentUser?.role !== "admin") {
    return (
      <p className="text-sm font-medium text-red-600 dark:text-red-400">
        Halaman ini khusus admin.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
          Audit Log
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Catatan aktivitas append-only untuk login, perubahan role, submit, reopen, dan ekspor.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-[#F7F7F7] text-xs font-semibold text-zinc-500 dark:border-zinc-800 dark:bg-[#0E0E10] dark:text-zinc-400">
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Aktor</th>
              <th className="px-4 py-3">Aksi</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Ringkasan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {auditLogs.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
                >
                  Belum ada catatan aktivitas.
                </td>
              </tr>
            ) : (
              auditLogs.map((log) => (
                <tr
                  key={log.id}
                  className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {formatTanggalID(log.waktu)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-zinc-950 dark:text-white">
                    {log.actorNama}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-green-700 dark:text-green-400">
                    {log.aksi}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {log.target}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {log.ringkasan}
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
