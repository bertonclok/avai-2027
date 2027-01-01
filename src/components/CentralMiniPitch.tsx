"use client";

import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { SeasonData } from "@/types/avai";
import { FORMATIONS, POS_COLORS } from "@/lib/formations";

interface CentralMiniPitchProps {
  data: SeasonData;
  onGoToElenco: () => void;
}

export function CentralMiniPitch({
  data,
  onGoToElenco,
}: CentralMiniPitchProps) {
  const formation = data.defaultFormation || "4-2-3-1";
  const slots = FORMATIONS[formation] || FORMATIONS["4-2-3-1"];

  const markers = useMemo(() => {
    const byId = new Map(data.squad.map((p) => [p.id, p]));
    return slots.map((slot, idx) => {
      const pid = data.probableStarterIds?.[idx];
      const player = pid ? byId.get(pid) : undefined;
      return {
        key: `${slot.role}-${idx}`,
        x: slot.x,
        y: slot.y,
        role: slot.role,
        label: player?.shortName || slot.role,
        color: POS_COLORS[slot.role] || "#3B82F6",
      };
    });
  }, [data.probableStarterIds, data.squad, slots]);

  return (
    <button
      type="button"
      onClick={onGoToElenco}
      aria-label={`Abrir Elenco (${formation})`}
      className="group w-full max-w-[270px] mx-auto lg:mx-0 lg:ml-auto rn-surface rn-interactive p-3.5 flex flex-col gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#60A5FA]">
            Elenco · {formation}
          </div>
          <div className="display text-sm font-bold text-white leading-tight mt-0.5">
            Time-base 2027
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#94A3B8] group-hover:text-white transition-colors shrink-0">
          <span>Abrir</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Campinho compacto clicável (proporção oficial 2:3) */}
      <div className="relative w-full aspect-[740/1110] overflow-hidden border border-[#1B5233] bg-[#0E3820] group-hover:border-[#2E7D50] transition-colors">
        <svg
          viewBox="0 0 740 1110"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect width="740" height="1110" fill="#0E3820" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <rect
              key={i}
              x="0"
              y={30 + i * 105}
              width="740"
              height="105"
              fill={i % 2 === 0 ? "#114226" : "#0E3820"}
            />
          ))}
          <g fill="none" stroke="rgba(255,255,255,0.34)" strokeWidth="4">
            <rect x="30" y="30" width="680" height="1050" />
            <line x1="30" y1="555" x2="710" y2="555" />
            <circle cx="370" cy="555" r="91.5" />
            <circle cx="370" cy="555" r="5" fill="rgba(255,255,255,0.45)" />

            <rect x="168.4" y="30" width="403.2" height="165" />
            <rect x="278.4" y="30" width="183.2" height="55" />
            <path d="M 296.9 195 A 91.5 91.5 0 0 0 443.1 195" />

            <rect x="168.4" y="915" width="403.2" height="165" />
            <rect x="278.4" y="1025" width="183.2" height="55" />
            <path d="M 296.9 915 A 91.5 91.5 0 0 1 443.1 915" />
          </g>
        </svg>

        {markers.map((m) => (
          <div
            key={m.key}
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              transform: "translate(-50%, -50%)",
            }}
            className="absolute flex flex-col items-center pointer-events-none"
          >
            <span
              style={{ backgroundColor: m.color }}
              className="w-3.5 h-3.5 rounded-full border border-white/85 shadow-sm transition-transform group-hover:scale-110"
            />
            <span className="mt-0.5 px-1 bg-[#090B0E]/85 text-[8px] font-semibold text-white leading-tight whitespace-nowrap max-w-[54px] truncate">
              {m.label}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-[11px] text-[#7E8796] tabular">
        <span>{data.squad.length} atletas no elenco</span>
        <span className="text-[#60A5FA] font-semibold group-hover:underline">
          Ver elenco →
        </span>
      </div>
    </button>
  );
}
