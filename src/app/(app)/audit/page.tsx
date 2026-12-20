"use client";

import { useMonevStore } from "@/lib/store";
import { formatTanggalID } from "@/lib/utils";

export default function AuditPage() {
  const { currentUser, auditLogs } = useMonevStore();

  if (currentUser?.role !== "admin") {
    return <p className="text-sm text-danger">Halaman ini khusus admin.</p>;
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          Audit Log
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Catatan aktivitas append-only untuk login, perubahan role, submit, reopen, dan ekspor.
        </p>
      </header>

      <div className="rounded-lg border border-border overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border bg-surface-soft text-xs text-ink-muted">
              <th className="px-4 py-2.5">Waktu</th>
              <th className="px-4 py-2.5">Aktor</th>
              <th className="px-4 py-2.5">Aksi</th>
              <th className="px-4 py-2.5">Target</th>
              <th className="px-4 py-2.5">Ringkasan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-2.5 text-xs text-ink-muted whitespace-nowrap">
                  {formatTanggalID(log.waktu)}
                </td>
                <td className="px-4 py-2.5 font-medium text-ink">{log.actorNama}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-accent-text">{log.aksi}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-muted">{log.target}</td>
                <td className="px-4 py-2.5 text-ink">{log.ringkasan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
