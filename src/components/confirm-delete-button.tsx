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
        className="motion-press inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:border-red-500/40 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30 dark:border-zinc-700 dark:bg-[#18181D] dark:text-red-400 dark:hover:bg-red-500/15"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Hapus
      </button>

      {step > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          className="motion-fade fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 text-left backdrop-blur-[2px]"
        >
          <div className="motion-enter w-full max-w-md space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#121215]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-500/12 dark:bg-red-500/20">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                    {step === 1
                      ? "Konfirmasi Hapus (1/2)"
                      : "Konfirmasi Akhir (2/2)"}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Tindakan ini akan menghapus data dari database.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Tutup"
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {step === 1 ? (
              <>
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  Apakah Anda yakin ingin menghapus{" "}
                  <strong className="font-bold text-zinc-950 dark:text-white">
                    {itemLabel}
                  </strong>
                  ?
                </p>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={close}
                    className="motion-press rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#18181D] dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="motion-press rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    Lanjutkan
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  Untuk mencegah salah pencet, ketik{" "}
                  <code className="rounded bg-red-500/12 px-1.5 py-0.5 font-mono text-xs font-bold text-red-700 dark:bg-red-500/20 dark:text-red-300">
                    HAPUS
                  </code>{" "}
                  di bawah ini untuk menghapus{" "}
                  <strong className="font-bold text-zinc-950 dark:text-white">
                    {itemLabel}
                  </strong>{" "}
                  secara permanen.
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
                  className="block h-10 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 font-mono text-sm text-zinc-950 focus:border-red-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-[#0A0A0B] dark:text-white"
                />
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={close}
                    className="motion-press rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#18181D] dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={typed.trim().toUpperCase() !== "HAPUS"}
                    onClick={handleFinalDelete}
                    className="motion-press inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
