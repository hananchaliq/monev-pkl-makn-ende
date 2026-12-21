"use client";

import { useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

interface ConfirmDeleteButtonProps {
  itemLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
  title?: string;
}

export function ConfirmDeleteButton({
  itemLabel,
  onConfirm,
  disabled = false,
  title = "Hapus data",
}: ConfirmDeleteButtonProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [typed, setTyped] = useState("");

  const close = () => {
    setStep(0);
    setTyped("");
  };

  const handleFinalDelete = () => {
    if (typed.trim().toUpperCase() !== "HAPUS") return;
    onConfirm();
    close();
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        title={title}
        onClick={() => setStep(1)}
        className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-danger hover:bg-danger-soft disabled:opacity-30"
      >
        <Trash2 className="w-3.5 h-3.5" />
        Hapus
      </button>

      {step > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 text-left"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-danger">
                <div className="w-9 h-9 rounded-full bg-danger-soft flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-ink">
                    {step === 1
                      ? "Konfirmasi Hapus (1/2)"
                      : "Konfirmasi Akhir (2/2)"}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Tindakan ini akan menghapus data dari database.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Tutup"
                className="p-1 rounded text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {step === 1 ? (
              <>
                <p className="text-sm text-ink leading-relaxed">
                  Apakah Anda yakin ingin menghapus{" "}
                  <strong className="font-semibold text-ink">{itemLabel}</strong>?
                </p>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-md border border-border bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-surface-soft"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-md bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink-soft"
                  >
                    Lanjutkan
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-ink leading-relaxed">
                  Untuk mencegah salah pencet, ketik{" "}
                  <code className="rounded bg-danger-soft px-1.5 py-0.5 font-mono text-xs font-bold text-danger">
                    HAPUS
                  </code>{" "}
                  di bawah ini untuk menghapus{" "}
                  <strong className="font-semibold">{itemLabel}</strong> secara
                  permanen.
                </p>
                <input
                  type="text"
                  autoFocus
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleFinalDelete();
                  }}
                  placeholder="Ketik HAPUS"
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm font-mono text-ink"
                />
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-md border border-border bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-surface-soft"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={typed.trim().toUpperCase() !== "HAPUS"}
                    onClick={handleFinalDelete}
                    className="inline-flex items-center gap-1.5 rounded-md bg-danger px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Permanen
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
