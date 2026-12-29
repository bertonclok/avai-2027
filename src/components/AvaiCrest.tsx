"use client";

import { getClubCrest } from "@/lib/crests";

export function AvaiCrest({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <img
      src="/crests/avai.png"
      alt="Avaí FC"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 select-none ${className}`}
    />
  );
}

export function ClubCrest({
  team,
  size = 22,
  className = "",
}: {
  team: string | null | undefined;
  size?: number;
  className?: string;
}) {
  const { src, code } = getClubCrest(team);

  if (src) {
    return (
      <img
        src={src}
        alt={team || code}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`object-contain shrink-0 select-none ${className}`}
      />
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      className={`rounded-full bg-[#191F2B] border border-white/15 inline-flex items-center justify-center text-[8.5px] font-bold text-[#94A3B8] shrink-0 select-none ${className}`}
      title={team || code}
    >
      {code}
    </span>
  );
}
