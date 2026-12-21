import { cn } from "@/lib/utils";

export function KategoriBadge({
  kategori,
}: {
  kategori: string | null | undefined;
}) {
  if (!kategori) {
    return (
      <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
        Belum lengkap
      </span>
    );
  }
  if (kategori === "Sangat efektif") {
    return (
      <span className="inline-flex items-center rounded-full bg-green-700 px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-green-600">
        {kategori}
      </span>
    );
  }
  if (kategori === "Efektif") {
    return (
      <span className="inline-flex items-center rounded-full border border-green-700/25 bg-green-700/10 px-2.5 py-0.5 text-xs font-semibold text-green-700 dark:border-green-500/35 dark:bg-green-500/15 dark:text-green-400">
        {kategori}
      </span>
    );
  }
  if (kategori === "Cukup efektif") {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300">
        {kategori}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:border-red-400/35 dark:bg-red-500/15 dark:text-red-300">
      {kategori}
    </span>
  );
}

export function StatusMonevBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        status === "submitted" &&
          "border-green-700/25 bg-green-700/10 text-green-700 dark:border-green-500/35 dark:bg-green-500/15 dark:text-green-400",
        status === "draft" &&
          "border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
        status === "reopened" &&
          "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "submitted" && "bg-green-600 dark:bg-green-400",
          status === "draft" && "bg-zinc-400",
          status === "reopened" && "bg-amber-500"
        )}
      />
      {status === "submitted"
        ? "Terkirim"
        : status === "reopened"
          ? "Dibuka kembali"
          : "Draft"}
    </span>
  );
}
