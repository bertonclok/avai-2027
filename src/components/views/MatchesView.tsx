"use client";

import React, { useState } from "react";
import { MatchItem, SeasonData } from "@/types/avai";
import { formatBRL, formatDateBR } from "@/lib/formations";
import { AvaiCrest, RivalCrest } from "../AvaiCrest";

interface MatchesViewProps {
  data: SeasonData;
}

export function MatchesView({ data }: MatchesViewProps) {
  const [compFilter, setCompFilter] = useState<string>("Todas");
  const [venueFilter, setVenueFilter] = useState<"todos" | "casa" | "fora">(
    "todos"
  );
  const [selectedId, setSelectedId] = useState<string>(
    data.matches[0]?.id ?? ""
  );

  const filtered = data.matches.filter((m) => {
    if (compFilter !== "Todas" && m.competition !== compFilter) return false;
    if (venueFilter === "casa" && !m.isAvaiHome) return false;
    if (venueFilter === "fora" && m.isAvaiHome) return false;
    return true;
  });

  const selected: MatchItem | undefined =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? data.matches[0];

  const statRows: {
    label: string;
    key: keyof NonNullable<MatchItem["stats"]>;
    suffix?: string;
  }[] = [
    { label: "Posse de bola", key: "possession", suffix: "%" },
    { label: "Finalizações", key: "shots" },
    { label: "No alvo", key: "shotsOnTarget" },
    { label: "Precisão de passe", key: "passAccuracy", suffix: "%" },
    { label: "Escanteios", key: "corners" },
    { label: "Defesas", key: "saves" },
    { label: "Faltas", key: "fouls" },
    { label: "Impedimentos", key: "offsides" },
    { label: "Cartões amarelos", key: "yellowCards" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Lista de Partidas */}
      <section className="lg:col-span-6 f12-panel rounded-lg overflow-hidden">
        <div className="f12-panel-header px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Calendário e Resultados 2027
          </span>
          <div className="flex items-center gap-2 text-xs">
            <select
              value={compFilter}
              onChange={(e) => setCompFilter(e.target.value)}
              className="bg-[#090C11] border border-white/[0.1] rounded px-2 py-1 text-xs text-[#E2E8F0]"
            >
              <option value="Todas">Todas</option>
              <option value="Catarinense">Catarinense</option>
              <option value="Copa do Brasil">Copa do Brasil</option>
              <option value="Série C">Série C</option>
            </select>
            <select
              value={venueFilter}
              onChange={(e) =>
                setVenueFilter(e.target.value as "todos" | "casa" | "fora")
              }
              className="bg-[#090C11] border border-white/[0.1] rounded px-2 py-1 text-xs text-[#E2E8F0]"
            >
              <option value="todos">Ressacada e Fora</option>
              <option value="casa">Ressacada</option>
              <option value="fora">Fora</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {filtered.map((m) => {
            const active = selected?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
                  active ? "bg-[#162236]" : "hover:bg-white/[0.025]"
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-semibold text-white flex items-center gap-2">
                    <span className="truncate">
                      {m.homeTeam} × {m.awayTeam}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#7D8BA1] tabular">
                    {formatDateBR(m.date)} — {m.competition} ({m.round}) —{" "}
                    {m.venue}
                  </div>
                </div>
                <div className="shrink-0 text-right tabular">
                  {m.status === "encerrado" &&
                  m.scoreHome !== null &&
                  m.scoreAway !== null ? (
                    <span className="px-2 py-0.5 rounded bg-[#0E261C] text-xs font-bold text-[#10B981] border border-[#10B981]/35">
                      {m.scoreHome} - {m.scoreAway}
                    </span>
                  ) : (
                    <span className="text-xs text-[#94A3B8]">{m.time}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Ficha Completa da Partida Selecionada */}
      <section className="lg:col-span-6 f12-panel rounded-lg overflow-hidden">
        {selected ? (
          <>
            <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                {selected.competition} — {selected.round}
              </span>
              <span className="text-[11px] text-[#7D8BA1]">
                Fonte: {selected.sourceCoverage}
              </span>
            </div>

            <div className="p-4 space-y-5">
              {/* Placar / Confronto */}
              <div className="f12-subpanel rounded-lg p-4 flex items-center justify-between gap-4">
                <div className="flex flex-col items-center gap-1.5 flex-1 text-center">
                  {selected.homeTeam === "Avaí" ? (
                    <AvaiCrest size={36} />
                  ) : (
                    <RivalCrest name={selected.homeTeam} size={36} />
                  )}
                  <span className="text-xs font-semibold text-white">
                    {selected.homeTeam}
                  </span>
                </div>

                <div className="text-center shrink-0 tabular">
                  {selected.status === "encerrado" &&
                  selected.scoreHome !== null &&
                  selected.scoreAway !== null ? (
                    <div className="text-2xl font-black text-white">
                      {selected.scoreHome} — {selected.scoreAway}
                    </div>
                  ) : (
                    <div className="text-base font-bold text-[#60A5FA]">
                      {formatDateBR(selected.date)}
                    </div>
                  )}
                  <div className="text-[11px] text-[#7D8BA1] mt-0.5">
                    {selected.time} — {selected.venue}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1.5 flex-1 text-center">
                  {selected.awayTeam === "Avaí" ? (
                    <AvaiCrest size={36} />
                  ) : (
                    <RivalCrest name={selected.awayTeam} size={36} />
                  )}
                  <span className="text-xs font-semibold text-white">
                    {selected.awayTeam}
                  </span>
                </div>
              </div>

              {/* Informações Operacionais & Borderô */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular">
                <div className="f12-subpanel rounded p-2.5">
                  <div className="text-[10.5px] text-[#7D8BA1]">Arbitragem</div>
                  <div className="text-white font-medium mt-0.5">
                    {selected.referee || "A definir"}
                  </div>
                </div>
                <div className="f12-subpanel rounded p-2.5">
                  <div className="text-[10.5px] text-[#7D8BA1]">Onde assistir</div>
                  <div className="text-white font-medium mt-0.5">
                    {selected.broadcast || "A confirmar"}
                  </div>
                </div>
                <div className="f12-subpanel rounded p-2.5">
                  <div className="text-[10.5px] text-[#7D8BA1]">Público</div>
                  <div className="text-white font-medium mt-0.5">
                    {selected.attendance
                      ? selected.attendance.toLocaleString("pt-BR")
                      : "—"}
                  </div>
                </div>
                <div className="f12-subpanel rounded p-2.5">
                  <div className="text-[10.5px] text-[#7D8BA1]">Renda líquida</div>
                  <div className="text-white font-medium mt-0.5">
                    {formatBRL(selected.netRevenueBRL ?? null)}
                  </div>
                </div>
              </div>

              {selected.headToHead && (
                <div className="f12-subpanel rounded p-3 text-xs text-[#CBD5E1] leading-relaxed">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1">
                    Contexto Pré-Jogo
                  </div>
                  {selected.headToHead}
                </div>
              )}

              {/* Stats Comparativas da Partida */}
              {selected.stats ? (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    Estatísticas da Partida
                  </div>
                  {statRows.map((row) => {
                    const [hVal, aVal] = selected.stats![row.key];
                    const total = hVal + aVal || 1;
                    return (
                      <div key={row.key} className="space-y-1 text-xs tabular">
                        <div className="flex justify-between">
                          <span className="font-semibold text-white">
                            {hVal}
                            {row.suffix ?? ""}
                          </span>
                          <span className="text-[#8C9BB2]">{row.label}</span>
                          <span className="font-semibold text-white">
                            {aVal}
                            {row.suffix ?? ""}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-sm bg-[#090C11] flex gap-1 overflow-hidden">
                          <div
                            className="bg-[#2563EB] h-full"
                            style={{ width: `${(hVal / total) * 100}%` }}
                          />
                          <div
                            className="bg-[#64748B] h-full"
                            style={{ width: `${(aVal / total) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="f12-subpanel rounded p-4 text-xs text-[#7D8BA1] text-center">
                  Estatísticas completas da partida, linha do tempo e escalações oficiais serão carregadas automaticamente após o apito final.
                </div>
              )}
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
