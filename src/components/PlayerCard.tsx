"use client";

import { useEffect, useId, useState } from "react";
import { Player } from "@/types/avai";
import { resolvePlayerPhoto } from "@/lib/playerPhotos";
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

/**
 * Shared official-inspired Avaí 2027 studio backdrop:
 * Deep royal-to-navy Avaí blue base, bright cyan/azure top light flare,
 * flowing Avaí flag-wave ribbons, and a hairline vertical edge rail.
 * Used identically across every player card (cutout or initials fallback).
 */
function AvaiOfficialBackdrop() {
  const uid = useId().replace(/:/g, "");
  const baseId = `avaiBaseBg-${uid}`;
  const flareId = `avaiCyanFlare-${uid}`;
  const waveId = `avaiWaveLight-${uid}`;
  const fadeId = `avaiBottomFade-${uid}`;

  return (
    <svg
      viewBox="0 0 120 100"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={baseId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00237D" />
          <stop offset="52%" stopColor="#0035B8" />
          <stop offset="100%" stopColor="#001247" />
        </linearGradient>
        <radialGradient id={flareId} cx="56%" cy="14%" r="64%">
          <stop offset="0%" stopColor="#4CE0FF" stopOpacity="0.62" />
          <stop offset="38%" stopColor="#0A7CFF" stopOpacity="0.30" />
          <stop offset="100%" stopColor="#00144D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={waveId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#60D8FF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0038C2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={fadeId} x1="0%" y1="55%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#020C28" stopOpacity="0" />
          <stop offset="100%" stopColor="#020C28" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      <rect width="120" height="100" fill={`url(#${baseId})`} />
      <rect width="120" height="100" fill={`url(#${flareId})`} />

      {/* Flowing curved Avaí blue-and-white flag streaks (upper-left & lower-right) */}
      <path
        d="M -12 34 C 12 16, 30 6, 48 -6 L 26 -6 C 10 5, -4 14, -12 20 Z"
        fill={`url(#${waveId})`}
      />
      <path
        d="M -10 50 C 16 32, 36 18, 62 0 L 50 -4 C 26 12, 8 24, -10 38 Z"
        fill="#FFFFFF"
        fillOpacity="0.08"
      />
      <path
        d="M 74 102 C 92 84, 108 72, 128 62 L 128 46 C 104 58, 86 72, 62 102 Z"
        fill={`url(#${waveId})`}
      />
      <path
        d="M 92 102 C 106 90, 116 82, 128 76 L 128 68 C 114 75, 100 85, 82 102 Z"
        fill="#FFFFFF"
        fillOpacity="0.12"
      />

      {/* Subtle left margin vertical accent rail (inspired by official card rail) */}
      <line
        x1="5.5"
        y1="0"
        x2="5.5"
        y2="100"
        stroke="#7AE8FF"
        strokeOpacity="0.24"
        strokeWidth="0.6"
      />

      {/* Smooth dark-navy lower vignette so cutouts melt cleanly into the nameplate */}
      <rect width="120" height="100" fill={`url(#${fadeId})`} />
    </svg>
  );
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
 * Reusable broadcast-style PlayerCard inspired by Avaí FC's 2027 official card series.
 * - `compact`: Shared pitch frame with transparent player cutout over Avaí's blue/cyan
 *   flag-wave backdrop (no rectangular photo), legible position tag & nameplate, and a
 *   coherent monogram fallback when no verified official cutout exists.
 * - `full`: Spotlight card for Squad Hub & Athlete Profile using the same visual language.
 */
export function PlayerCard({
  player,
  variant = "compact",
  selected = false,
  isCaptain = false,
  outOfPosition = false,
  className = "",
}: PlayerCardProps) {
  const photoSrc = resolvePlayerPhoto(player);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoSrc]);

  const showPhoto = Boolean(photoSrc) && !imgFailed;
  const initials = getInitials(player.name);
  const ratingLabel = player.rating !== null ? player.rating.toFixed(1) : null;
  const ovrLabel = player.ovr !== null ? String(player.ovr) : "—";

  if (variant === "compact") {
    return (
      <div
        className={`p-card-compact group relative select-none ${
          selected
            ? "p-card-compact-selected"
            : outOfPosition
            ? "p-card-compact-oop"
            : ""
        } ${className}`}
      >
        {/* Top electric-cyan / Avaí-blue broadcast hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#0044CC] via-[#4CE0FF] to-[#0044CC]" />

        {isCaptain && (
          <span
            className="absolute -top-2 -right-2 w-4 h-4 rounded-[2px] bg-[#F59E0B] text-[#090B0E] text-[9px] font-extrabold flex items-center justify-center z-20 shadow-sm"
            title="Capitão (2x)"
          >
            C
          </span>
        )}

        {/* Shared official Avaí studio stage with player cutout */}
        <div className="p-card-stage relative w-full overflow-hidden flex items-end justify-center">
          <AvaiOfficialBackdrop />

          {showPhoto ? (
            <img
              src={photoSrc!}
              alt={player.name}
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setImgFailed(true)}
              className="p-card-cutout relative z-10 w-[92%] h-[96%] object-contain object-bottom"
            />
          ) : (
            <div className="relative z-10 w-full h-full flex flex-col items-center justify-center pb-0.5">
              {/* Restrained Avaí emblem ring + crisp broadcast monogram */}
              <div className="p-card-monogram rounded-full border border-[#7AE8FF]/35 bg-[#001857]/55 flex items-center justify-center shadow-[0_0_12px_rgba(76,224,255,0.22)]">
                <span className="p-card-initials display font-bold tracking-tight text-white">
                  {initials}
                </span>
              </div>
            </div>
          )}

          {/* Soft bottom gradient blending torso smoothly into nameplate */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5 z-10 bg-gradient-to-t from-[#020C28] to-transparent" />

          {/* Broadcast position badge */}
          <span className="p-card-pos absolute top-0 left-0 z-20 bg-[#001857]/90 border-r border-b border-[#4CE0FF]/40 text-[#9EEBFF] font-extrabold uppercase tracking-tight leading-none">
            {player.position}
          </span>

          {/* Rating chip (shown only when player has an official rating) */}
          {ratingLabel && (
            <span className="p-card-rating absolute top-0 right-0 z-20 bg-[#020C28]/88 text-white font-bold tabular leading-none">
              {ratingLabel}
            </span>
          )}
        </div>

        {/* Lower-third nameplate */}
        <div className="p-card-nameplate bg-[#020C28] border-t border-[#4CE0FF]/35 text-center">
          <span className="p-card-name block font-bold text-white truncate">
            {player.shortName}
          </span>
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

      <div className="relative w-full h-40 rounded-sm border border-[#4CE0FF]/25 flex items-end justify-center overflow-hidden">
        <AvaiOfficialBackdrop />
        {showPhoto ? (
          <img
            src={photoSrc!}
            alt={player.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="p-card-cutout relative z-10 w-[90%] h-[96%] object-contain object-bottom"
          />
        ) : (
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border border-[#7AE8FF]/40 bg-[#001857]/60 flex items-center justify-center shadow-[0_0_18px_rgba(76,224,255,0.22)]">
              <span className="display text-2xl font-bold text-white">
                {initials}
              </span>
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 z-10 bg-gradient-to-t from-[#020C28] to-transparent" />
        {player.number !== null && (
          <span className="absolute bottom-1.5 right-2 z-20 mono text-xs font-bold text-[#9EEBFF] bg-[#020C28]/80 px-1.5 py-0.5 rounded-[2px] tabular">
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
