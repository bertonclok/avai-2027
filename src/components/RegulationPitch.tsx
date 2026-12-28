"use client";

import React from "react";
import { FormationName, Player } from "@/types/avai";
import { effectiveOvr, FORMATIONS, POS_COLORS } from "@/lib/formations";
import { PlayerAvatar } from "./PlayerTokens";

interface RegulationPitchProps {
  lineupIds: string[];
  playersMap: Record<string, Player>;
  formation: FormationName;
  mode: "central" | "builder";
  selectedPlayerId: string | null;
  swapSlotIndex?: number | null;
  onSelectSlot: (slotIndex: number, playerId: string) => void;
}

export function RegulationPitch({
  lineupIds,
  playersMap,
  formation,
  mode,
  selectedPlayerId,
  swapSlotIndex = null,
  onSelectSlot,
}: RegulationPitchProps) {
  const slots = FORMATIONS[formation];

  return (
    <div className="regulation-pitch-wrap relative w-full max-w-[400px] mx-auto rounded-lg border border-[#1F5838] overflow-hidden select-none">
      <svg
        viewBox="0 0 740 1110"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <radialGradient id="ressacada-floodlights" cx="50%" cy="48%" r="65%">
            <stop offset="0%" stopColor="#1E7B44" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#0E4224" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#04150B" stopOpacity="0.68" />
          </radialGradient>
        </defs>

        <rect width="740" height="1110" fill="#0D3C22" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((band) => (
          <rect
            key={band}
            x="0"
            y={30 + band * 105}
            width="740"
            height="105"
            fill={band % 2 === 0 ? "#114A2B" : "#0D3C22"}
          />
        ))}
        <rect width="740" height="1110" fill="url(#ressacada-floodlights)" />

        <g fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="3">
          <rect x="30" y="30" width="680" height="1050" />
          <line x1="30" y1="555" x2="710" y2="555" />
          <circle cx="370" cy="555" r="91.5" />
          <circle
            cx="370"
            cy="555"
            r="5"
            fill="rgba(255,255,255,0.55)"
            stroke="none"
          />

          <rect x="168.4" y="30" width="403.2" height="165" />
          <rect x="278.4" y="30" width="183.2" height="55" />
          <circle
            cx="370"
            cy="140"
            r="4.5"
            fill="rgba(255,255,255,0.55)"
            stroke="none"
          />
          <path d="M 296.9 195 A 91.5 91.5 0 0 0 443.1 195" />
          <rect
            x="333.4"
            y="10"
            width="73.2"
            height="20"
            fill="rgba(255,255,255,0.08)"
            strokeWidth="2.5"
          />

          <rect x="168.4" y="915" width="403.2" height="165" />
          <rect x="278.4" y="1025" width="183.2" height="55" />
          <circle
            cx="370"
            cy="970"
            r="4.5"
            fill="rgba(255,255,255,0.55)"
            stroke="none"
          />
          <path d="M 296.9 915 A 91.5 91.5 0 0 1 443.1 915" />
          <rect
            x="333.4"
            y="1080"
            width="73.2"
            height="20"
            fill="rgba(255,255,255,0.08)"
            strokeWidth="2.5"
          />

          <path d="M 30 46 A 16 16 0 0 0 46 30" />
          <path d="M 694 30 A 16 16 0 0 0 710 46" />
          <path d="M 30 1064 A 16 16 0 0 1 46 1080" />
          <path d="M 694 1080 A 16 16 0 0 1 710 1064" />
        </g>
      </svg>

      {lineupIds.map((id, idx) => {
        const player = playersMap[id];
        const slot = slots[idx];
        if (!player || !slot) return null;

        const isBuilder = mode === "builder";
        const eff = isBuilder ? effectiveOvr(player, slot.role) : null;
        const outOfPos = Boolean(isBuilder && eff && eff.fit === "out");
        const isTarget = isBuilder && swapSlotIndex === idx;
        const isSelected = selectedPlayerId === id || isTarget;
        const posColor = POS_COLORS[slot.role];

        return (
          <button
            key={`${slot.role}-${idx}-${id}`}
            type="button"
            onClick={() => onSelectSlot(idx, id)}
            style={{
              left: `${slot.x}%`,
              top: `${slot.y}%`,
              transform: "translate(-50%, -50%)",
            }}
            className={`absolute pitch-node ${
              isSelected ? "pitch-node-active" : ""
            } flex flex-col items-center gap-1 focus:outline-none`}
          >
            <PlayerAvatar
              player={player}
              size={40}
              selected={isSelected}
              badgeOvr={isBuilder ? eff?.ovr ?? null : undefined}
              outOfPosition={outOfPos}
            />
            <span
              className={`flex items-center gap-1 px-1.5 py-[2px] rounded text-[10.5px] font-semibold leading-none whitespace-nowrap shadow-md ${
                isSelected
                  ? "bg-[#1D6FE2] text-white"
                  : outOfPos
                  ? "bg-[#3B1318] text-[#FDA4AF] border border-[#EF4444]/60"
                  : "bg-[#090D14]/90 text-[#F1F5F9] border border-white/15"
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-sm shrink-0"
                style={{ backgroundColor: isSelected ? "#FFFFFF" : posColor }}
              />
              <span>{player.shortName}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
