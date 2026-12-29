"use client";

import { Player } from "@/types/avai";
import { AvaiCrest } from "./AvaiCrest";

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

interface PlayerCardProps {
  player: Player;
  variant?: "compact" | "full";
  selected?: boolean;
  isCaptain?: boolean;
  outOfPosition?: boolean;
  className?: string;
}

/**
 * Pluggable PlayerCard component (Berriel architectural baseline).
 * Supports real photos (`player.photoUrl`) and can be swapped cleanly
 * later if a bespoke card art is designed in a dedicated chat.
 */
export function PlayerCard({
  player,
  variant = "compact",
  selected = false,
  isCaptain = false,
  outOfPosition = false,
  className = "",
}: PlayerCardProps) {
  const initials = getInitials(player.name);
  const ratingLabel = player.rating !== null ? player.rating.toFixed(1) : "—";
  const ovrLabel = player.ovr !== null ? String(player.ovr) : "—";

  if (variant === "compact") {
    return (
      <div
        className={`p-card-compact relative select-none ${
          selected
            ? "border-white bg-[#132445]"
            : outOfPosition
            ? "border-[#EF4444]/80"
            : ""
        } ${className}`}
      >
        {isCaptain && (
          <span
            className="absolute -top-2 -right-2 w-4 h-4 rounded-sm bg-[#F59E0B] text-[#090B0E] text-[9px] font-extrabold flex items-center justify-center z-20"
            title="Capitão (2x)"
          >
            C
          </span>
        )}
        <div className="px-1.5 pt-1 flex items-center justify-between text-[9px] font-bold leading-none">
          <span className="text-[#8A94A6]">{player.position}</span>
          <span className="text-[#F4F6F9] tabular">{ratingLabel}</span>
        </div>
        <div className="mx-auto my-1 w-9 h-9 rounded-sm bg-[#161C27] border border-white/10 overflow-hidden flex items-center justify-center text-[11px] font-bold text-[#DCE4F2]">
          {player.photoUrl ? (
            <img
              src={player.photoUrl}
              alt={player.name}
              className="w-full h-full object-cover object-top"
              draggable={false}
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        <div className="px-1 py-1 bg-[#080A0F] border-t border-white/10 text-center text-[10px] font-semibold text-white truncate leading-tight">
          {player.shortName}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-card-full p-4 flex flex-col justify-between gap-4 w-full max-w-[236px] select-none ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="display text-3xl font-bold leading-none text-white tabular">
            {ovrLabel}
          </div>
          <div className="text-xs font-bold text-[#60A5FA] mt-1">
            {player.position}
          </div>
        </div>
        <AvaiCrest size={28} />
      </div>

      <div className="h-32 rounded-sm bg-[#0E131D] border border-white/[0.06] flex items-center justify-center relative overflow-hidden">
        {player.photoUrl ? (
          <img
            src={player.photoUrl}
            alt={player.name}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <span className="display text-2xl font-bold text-[#334155]">
            {initials}
          </span>
        )}
        {player.number !== null && (
          <span className="absolute bottom-1.5 right-2 mono text-xs font-bold text-[#64748B] tabular">
            #{player.number}
          </span>
        )}
      </div>

      <div className="space-y-1">
        <div className="display text-lg font-bold text-white leading-tight truncate">
          {player.name}
        </div>
        <div className="flex items-center justify-between text-xs text-[#7E8796] tabular gap-2">
          <span className="truncate">{player.previousClub || "Avaí FC"}</span>
          <span className="shrink-0">
            {player.age !== null ? `${player.age} anos` : "2027"}
          </span>
        </div>
      </div>

      <div className="pt-2.5 border-t border-white/[0.08] grid grid-cols-3 text-center tabular">
        <div>
          <div className="text-[10px] text-[#64748B]">Jogos</div>
          <div className="text-sm font-bold text-white">
            {player.stats.geral.matches}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-[#64748B]">Gols</div>
          <div className="text-sm font-bold text-white">
            {player.stats.geral.goals}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-[#64748B]">Assist</div>
          <div className="text-sm font-bold text-white">
            {player.stats.geral.assists}
          </div>
        </div>
      </div>
    </div>
  );
}
