import { cn } from "@/lib/utils";

export function KategoriBadge({ kategori }: { kategori: string | null | undefined }) {
  if (!kategori) {
    return (
      <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium bg-surface-soft text-ink-muted border border-border">
        Belum lengkap
      </span>
    );
  }
  if (kategori === "Sangat efektif") {
    return (
      <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold bg-accent text-white">
        {kategori}
      </span>
    );
  }
  if (kategori === "Efektif") {
    return (
      <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold bg-accent-soft text-accent-text border border-accent/25">
        {kategori}
      </span>
    );
  }
  if (kategori === "Cukup efektif") {
    return (
      <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium bg-surface-soft text-ink border border-border">
        {kategori}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium bg-ink text-white">
      {kategori}
    </span>
  );
}

export function StatusMonevBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium",
        status === "submitted" && "bg-accent-soft text-accent-text border border-accent/25",
        status === "draft" && "bg-surface-soft text-ink-muted border border-border",
        status === "reopened" && "bg-warning-soft text-warning border border-warning/25"
      )}
    >
      {status === "submitted"
        ? "Terkirim"
        : status === "reopened"
          ? "Dibuka kembali"
          : "Draf"}
    </span>
  );
}
