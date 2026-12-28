"use client";

import React, { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { FormationName, Player, SeasonData } from "@/types/avai";
import { computeTeamRatings, FORMATIONS } from "@/lib/formations";
import {
  CoachAvatar,
  ExceptionBadge,
  F12StatBar,
  FormArrow,
  PlayerAvatar,
  PositionBadge,
} from "../PlayerTokens";
import { RegulationPitch } from "../RegulationPitch";
import { PlayerDetailPanel } from "../PlayerDetailPanel";

interface SquadBuilderViewProps {
  data: SeasonData;
  playersMap: Record<string, Player>;
  formation: FormationName;
  lineup: string[];
  selectedPlayerId: string;
  onChangeFormation: (f: FormationName) => void;
  onChangeLineup: (next: string[]) => void;
  onSelectPlayer: (id: string) => void;
  onReset: () => void;
}

export function SquadBuilderView({
  data,
  playersMap,
  formation,
  lineup,
  selectedPlayerId,
  onChangeFormation,
  onChangeLineup,
  onSelectPlayer,
  onReset,
}: SquadBuilderViewProps) {
  const [swapSlotIndex, setSwapSlotIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const ratings = computeTeamRatings(lineup, formation, playersMap);
  const slots = FORMATIONS[formation];
  const benchPlayers = data.squad.filter((p) => !lineup.includes(p.id));
  const selectedPlayer = playersMap[selectedPlayerId] ?? data.squad[0];
  const swapTarget =
    swapSlotIndex !== null ? playersMap[lineup[swapSlotIndex]] : null;

  function handlePitchClick(slotIdx: number, playerId: string) {
    onSelectPlayer(playerId);
    if (swapSlotIndex === null) {
      setSwapSlotIndex(slotIdx);
    } else if (swapSlotIndex === slotIdx) {
      setSwapSlotIndex(null);
    } else {
      const next = [...lineup];
      const temp = next[swapSlotIndex];
      next[swapSlotIndex] = next[slotIdx];
      next[slotIdx] = temp;
      onChangeLineup(next);
      setSwapSlotIndex(null);
    }
  }

  function handleBenchClick(benchId: string) {
    onSelectPlayer(benchId);
    if (swapSlotIndex !== null) {
      const next = [...lineup];
      next[swapSlotIndex] = benchId;
      onChangeLineup(next);
      setSwapSlotIndex(null);
    }
  }

  function handleCopyShareLink() {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      <section className="f12-panel rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded bg-[#152542] border border-[#2563EB]/70 flex flex-col items-center justify-center">
              <span className="text-[9.5px] font-bold text-[#93C5FD] leading-none">
                OVR
              </span>
              <span className="text-xl font-black text-white tabular leading-tight">
                {ratings.ovr !== null ? ratings.ovr : "—"}
              </span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Montar Escalação</h2>
              <p className="text-xs text-[#8C9BB2]">
                Encaixe tático atual:{" "}
                <strong className="text-white tabular">{ratings.fitPct}%</strong>{" "}
                — OVR e setores entram automaticamente com as notas reais de 2027.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 min-w-[240px]">
            <F12StatBar label="ATA" value={ratings.ata} accent="#10B981" />
            <F12StatBar label="MEI" value={ratings.mei} accent="#3B82F6" />
            <F12StatBar label="DEF" value={ratings.def} accent="#94A3B8" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded bg-[#090C11] border border-white/[0.09] p-0.5">
            {(Object.keys(FORMATIONS) as FormationName[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  onChangeFormation(f);
                  setSwapSlotIndex(null);
                }}
                className={`px-2.5 py-1 rounded-sm font-mono transition-colors ${
                  formation === f
                    ? "bg-[#1D6FE2] text-white font-semibold"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onReset();
              setSwapSlotIndex(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#151B26] hover:bg-[#1C2433] text-[#CBD5E1] border border-white/[0.09]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar provável</span>
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#15243D] hover:bg-[#1B2E4E] text-[#93C5FD] border border-[#2563EB]/40"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Link copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Compartilhar 11</span>
              </>
            )}
          </button>
        </div>
      </section>

      {swapSlotIndex !== null && swapTarget && (
        <div className="px-4 py-2.5 rounded-lg bg-[#13233E] border border-[#2563EB]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#DBEAFE]">
            Substituindo{" "}
            <strong className="text-white">
              {swapTarget.name} ({slots[swapSlotIndex].role})
            </strong>{" "}
            — clique em outro atleta no banco ou no campo para concluir a troca.
          </span>
          <button
            type="button"
            onClick={() => setSwapSlotIndex(null)}
            className="text-[#93C5FD] hover:underline font-medium"
          >
            Cancelar troca
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <aside className="lg:col-span-4 order-2 lg:order-1 f12-panel rounded-lg overflow-hidden flex flex-col">
          <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider uppercase text-white">
              Banco e Elenco
            </span>
            <span className="text-xs text-[#7D8BA1] tabular">
              {benchPlayers.length} reservas
            </span>
          </div>

          <div className="p-3.5 border-b border-white/[0.07] bg-[#0D1119] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CoachAvatar rating={data.coach.rating} size={34} />
              <div>
                <div className="text-xs font-semibold text-white">
                  {data.coach.name}
                </div>
                <div className="text-[11px] text-[#7D8BA1]">
                  Técnico — Executivo: {data.coach.executive}
                </div>
              </div>
            </div>
            <span className="text-xs font-mono text-[#60A5FA]">{formation}</span>
          </div>

          <div className="divide-y divide-white/[0.06] flex-1 max-h-[600px] overflow-y-auto">
            {benchPlayers.map((pl) => {
              const sel = selectedPlayerId === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => handleBenchClick(pl.id)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors ${
                    swapSlotIndex !== null
                      ? "hover:bg-[#152847]"
                      : sel
                      ? "bg-[#172133]"
                      : "hover:bg-white/[0.025]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PositionBadge pos={pl.position} />
                    <PlayerAvatar
                      player={pl}
                      size={34}
                      selected={sel}
                      badgeOvr={pl.ovr}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-[#EEF2F8] truncate">
                          {pl.name}
                        </span>
                        <ExceptionBadge exception={pl.exception} />
                      </div>
                      <div className="text-[11px] text-[#7D8BA1] tabular flex items-center gap-1.5">
                        <span>
                          Nota {pl.rating !== null ? pl.rating.toFixed(1) : "—"}
                        </span>
                        <FormArrow form={pl.form} />
                        {pl.isBase && (
                          <span className="text-[#60A5FA]">Base</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold shrink-0 tabular ${
                      swapSlotIndex !== null
                        ? "text-[#60A5FA]"
                        : "text-[#6E7D96]"
                    }`}
                  >
                    {swapSlotIndex !== null
                      ? "Entrar ⇄"
                      : pl.ovr !== null
                      ? `OVR ${pl.ovr}`
                      : "Ver"}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="lg:col-span-4 order-1 lg:order-2 f12-panel rounded-lg overflow-hidden flex flex-col">
          <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider uppercase text-white">
              Escalação em Campo
            </span>
            <span className="text-xs font-mono text-[#60A5FA]">{formation}</span>
          </div>
          <div className="p-3 flex-1 flex items-center justify-center bg-[#0A0E14]">
            <RegulationPitch
              lineupIds={lineup}
              playersMap={playersMap}
              formation={formation}
              mode="builder"
              selectedPlayerId={selectedPlayerId}
              swapSlotIndex={swapSlotIndex}
              onSelectSlot={handlePitchClick}
            />
          </div>
          <div className="px-4 py-2 bg-[#121722] border-t border-white/[0.08] flex items-center justify-between text-[11px] text-[#7D8BA1]">
            <span>Canto do avatar: OVR efetivo na posição</span>
            <span>Borda vermelha = fora de posição</span>
          </div>
        </section>

        <aside className="lg:col-span-4 order-3">
          {selectedPlayer && (
            <PlayerDetailPanel
              player={selectedPlayer}
              showRadar
              headerLeft={
                <span className="text-xs font-bold tracking-wider uppercase text-white">
                  Perfil do Atleta
                </span>
              }
            />
          )}
        </aside>
      </div>
    </div>
  );
}
