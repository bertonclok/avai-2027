"use client";

import React, { useState } from "react";
import { CompetitionKey, Player } from "@/types/avai";
import { ratingColor } from "@/lib/formations";
import {
  ExceptionBadge,
  F12StatBar,
  FifaRadar,
  FormArrow,
  MatchRatingChart,
  PlayerAvatar,
  PositionBadge,
} from "./PlayerTokens";

interface PlayerDetailPanelProps {
  player: Player;
  showRadar?: boolean;
  headerLeft: React.ReactNode;
  headerRight?: React.ReactNode;
  footerAction?: React.ReactNode;
}

const COMP_LABELS: { key: CompetitionKey; label: string }[] = [
  { key: "geral", label: "Geral" },
  { key: "catarinense", label: "Catarinense" },
  { key: "copa_do_brasil", label: "Copa BR" },
  { key: "serie_c", label: "Série C" },
];

export function PlayerDetailPanel({
  player,
  showRadar = false,
  headerLeft,
  headerRight,
  footerAction,
}: PlayerDetailPanelProps) {
  const [comp, setComp] = useState<CompetitionKey>("geral");
  const s = player.stats[comp] ?? player.stats.geral;
  const rs = ratingColor(player.rating);
  const isGK = player.position === "GOL";

  const metaParts: string[] = [];
  if (player.number !== null) metaParts.push(`#${player.number}`);
  if (player.age !== null) metaParts.push(`${player.age} anos`);
  if (player.foot) metaParts.push(player.foot);

  const secondaryParts: string[] = [];
  if (player.heightCm !== null) secondaryParts.push(`${player.heightCm} cm`);
  if (player.contractUntil) secondaryParts.push(`Contrato até ${player.contractUntil}`);
  if (player.previousClub) secondaryParts.push(player.previousClub);

  const kpis: [string, string | number][] = isGK
    ? [
        ["Jogos", s.matches],
        ["Minutos", `${s.minutes}'`],
        ["Defesas", s.saves],
        ["Sem sofrer", s.cleanSheets],
        ["Passe %", s.passAccuracy !== null ? `${s.passAccuracy}%` : "—"],
        ["Cartões", `${s.yellowCards}A / ${s.redCards}V`],
      ]
    : [
        ["Jogos", s.matches],
        ["Minutos", `${s.minutes}'`],
        ["Gols", s.goals],
        ["Assist.", s.assists],
        ["Desarmes", s.tackles],
        ["Passe %", s.passAccuracy !== null ? `${s.passAccuracy}%` : "—"],
      ];

  return (
    <div className="f12-panel rounded-lg overflow-hidden flex flex-col h-full">
      <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between gap-2">
        <div>{headerLeft}</div>
        {headerRight ?? (
          <span className="text-xs font-mono text-[#7D8BA1]">
            OVR {player.ovr !== null ? player.ovr : "—"}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-3 min-w-0">
              <PlayerAvatar player={player} size={52} selected />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-base font-bold text-white truncate">
                    {player.name}
                  </h3>
                  <ExceptionBadge exception={player.exception} />
                </div>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <PositionBadge pos={player.position} />
                  {metaParts.length > 0 && (
                    <span className="text-xs text-[#94A3B8] tabular">
                      {metaParts.join(" — ")}
                    </span>
                  )}
                  <FormArrow form={player.form} />
                </div>
                {secondaryParts.length > 0 && (
                  <div className="text-[11px] text-[#6E7D96] mt-0.5 tabular">
                    {secondaryParts.join(" — ")}
                  </div>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] uppercase text-[#7D8BA1]">Nota</div>
              <div
                className="text-2xl font-black tabular leading-none mt-0.5"
                style={{ color: player.rating !== null ? rs.bg : "#94A3B8" }}
              >
                {player.rating !== null ? player.rating.toFixed(1) : "—"}
              </div>
            </div>
          </div>

          {player.exceptionNote && (
            <div className="px-3 py-2 rounded bg-[#231B0E] border border-[#5B4218] text-xs text-[#FCD34D]">
              {player.exceptionNote}
            </div>
          )}

          {showRadar && (
            <div className="py-0.5">
              <FifaRadar attrs={player.attrs} />
            </div>
          )}

          {player.attrs && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {(Object.entries(player.attrs) as [string, number][]).map(
                ([label, val]) => (
                  <F12StatBar key={label} label={label} value={val} />
                )
              )}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Stats 2027
              </span>
              <div className="inline-flex rounded bg-[#090C11] border border-white/[0.08] p-0.5 text-[11px]">
                {COMP_LABELS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setComp(c.key)}
                    className={`px-1.5 py-0.5 rounded-sm transition-colors ${
                      comp === c.key
                        ? "bg-[#1D6FE2] text-white font-medium"
                        : "text-[#8C9BB2] hover:text-white"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {kpis.map(([lbl, val]) => (
                <div key={lbl} className="f12-subpanel rounded px-2.5 py-2">
                  <div className="text-[10.5px] text-[#7D8BA1]">{lbl}</div>
                  <div className="text-sm font-bold text-white tabular mt-0.5">
                    {val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#E2E8F0]">
                Nota por partida
              </span>
              <span className="text-[#7D8BA1]">Temporada 2027</span>
            </div>
            <MatchRatingChart matches={player.matchRatings} height={74} />
          </div>
        </div>

        {footerAction}
      </div>
    </div>
  );
}
