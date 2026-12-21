"use client";

import { cn } from "@/lib/utils";

interface BrandLogosProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-7 w-auto",
  md: "h-9 w-auto sm:h-10",
  lg: "h-12 w-auto sm:h-14",
};

export function BrandLogos({ size = "md", className }: BrandLogosProps) {
  const dim = SIZE_MAP[size];

  return (
    <div
      className={cn("inline-flex shrink-0 items-center gap-2", className)}
      aria-label="Logo Kementerian Agama RI dan MAKN Ende"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo-kemenag.png"
        alt="Logo Kementerian Agama RI"
        className={cn(
          "logo-hover-lift select-none object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]",
          dim
        )}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo-makn.png"
        alt="Logo MAKN Ende"
        className={cn(
          "logo-hover-lift select-none object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]",
          dim
        )}
      />
    </div>
  );
}
