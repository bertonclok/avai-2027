"use client";

import React, { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Player, SeasonData } from "@/types/avai";
import { computeTeamRatings, formatDateBR } from "@/lib/formations";
import { AvaiCrest } from "../AvaiCrest";
import {
  CoachAvatar,
  ExceptionBadge,
  F12StatBar,
} from "../PlayerTokens";
import { RegulationPitch } from "../RegulationPitch";
import { PlayerDetailPanel } from "../PlayerDetailPanel";

interface CentralViewProps {
  data: SeasonData;
  playersMap: Record<string, Player>;
  shift: "morning" | "night";
  onChangeShift: (s: "morning" | "night") => void;
  onNavigateTab: (tab: string) => void;
  onOpenBuilderWithPlayer: (playerId: string) => void;
}

export function CentralView({
  data,
  playersMap,
  shift,
  onChangeShift,
  onNavigateTab,
  onOpenBuilderWithPlayer,
}: CentralViewProps) {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [tableComp, setTableComp] = useState<"catarinense" | "serie_c">(
    "catarinense"
  );
  const [showAllNews, setShowAllNews] = useState(false);

  const briefing = data.briefing[shift];
  const team = computeTeamRatings(
    data.probableStarterIds,
    data.defaultFormation,
    playersMap
  );
  const clickedPlayer = selectedPlayerId ? playersMap[selectedPlayerId] : null;
  const visibleNews = showAllNews ? data.news.slice(0, 12) : data.news.slice(0, 6);
  const tableRows = data.standings[tableComp].slice(0, 5);
  const upcomingAndRecent = data.matches.slice(0, 4);
  const sentiment = data.fanPulse.sentiment;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* COLUNA 1 (ESQUERDA - 4 cols): RESUMO 20H / AGENDA 08H + NOTÍCIAS */}
      <section className="lg:col-span-4 order-2 lg:order-1 f12-panel rounded-lg overflow-hidden flex flex-col">
        <div className="f12-panel-header px-4 py-2 flex items-center justify-between gap-2">
          <div className="inline-flex rounded bg-[#090C11] border border-white/[0.09] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => onChangeShift("morning")}
              className={`px-2 py-0.5 rounded-sm font-semibold transition-colors ${
                shift === "morning"
                  ? "bg-[#1D6FE2] text-white"
                  : "text-[#8C9BB2] hover:text-white"
              }`}
            >
              Agenda 08h
            </button>
            <button
              type="button"
              onClick={() => onChangeShift("night")}
              className={`px-2 py-0.5 rounded-sm font-semibold transition-colors ${
                shift === "night"
                  ? "bg-[#1D6FE2] text-white"
                  : "text-[#8C9BB2] hover:text-white"
              }`}
            >
              Resumo 20h
            </button>
          </div>
          <span className="text-xs text-[#7D8BA1] tabular">
            {briefing.scheduledTime}
          </span>
        </div>

        <div className="px-4 py-3 bg-[#0E131D] border-b border-white/[0.08] space-y-2">
          <h2 className="text-xs font-semibold text-white leading-snug">
            {briefing.headline}
          </h2>
          <ul className="space-y-1.5 text-xs text-[#CBD5E1] leading-relaxed">
            {briefing.bullets.map((b, i) => (
              <li
                key={i}
                className="pl-3 relative before:content-[''] before:w-1.5 before:h-1.5 before:bg-[#2563EB] before:absolute before:left-0 before:top-1.5"
              >
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="px-4 py-2 bg-[#121722] border-b border-white/[0.07] flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#94A3B8]">
            Notícias
          </span>
          <button
            type="button"
            onClick={() => onNavigateTab("torcida")}
            className="text-xs text-[#60A5FA] hover:underline"
          >
            Sentimento da Torcida →
          </button>
        </div>

        <div className="px-4 py-2 flex-1 flex flex-col justify-between gap-3">
          <div className="divide-y divide-white/[0.06]">
            {visibleNews.length === 0 ? (
              <div className="py-6 text-xs text-[#7D8BA1] text-center">
                Aguardando coleta diária de notícias.
              </div>
            ) : (
              visibleNews.map((n) => (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block py-2.5 px-1.5 -mx-1.5 rounded hover:bg-white/[0.025] transition-colors space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#EEF2F8] leading-snug line-clamp-2">
                      {n.title}
                    </span>
                    <ExternalLink className="w-3 h-3 text-[#6E7D96] shrink-0 mt-0.5" />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#6E7D96] flex-wrap">
                    <span>{n.source}</span>
                    <span className="tabular">{n.timeLabel}</span>
                    {n.category === "dm" && <ExceptionBadge exception="DM" />}
                    {n.category === "rumor" && (
                      <ExceptionBadge exception="Rumor" />
                    )}
                  </div>
                </a>
              ))
            )}
          </div>

          {data.news.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllNews((v) => !v)}
              className="text-xs text-[#60A5FA] hover:underline text-left"
            >
              {showAllNews
                ? "Mostrar menos"
                : `Mostrar mais ${Math.min(6, data.news.length - 6)} notícias`}
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigateTab("torcida")}
            className="f12-subpanel rounded-md px-3 py-2.5 mb-2 flex items-center justify-between gap-3 hover:border-[#3B82F6]/60 transition-colors"
          >
            <div className="text-left">
              <div className="text-xs font-semibold text-white">
                Pulso da torcida no X
              </div>
              <div className="text-[11px] text-[#8C9BB2] tabular">
                {sentiment.sampleSize > 0 && sentiment.positivePct !== null
                  ? `${sentiment.positivePct}% otimista (${sentiment.sampleSize} menções)`
                  : "Abrir linha do tempo da torcida"}
              </div>
            </div>
            {sentiment.sampleSize > 0 && sentiment.positivePct !== null ? (
              <div className="w-24 h-1.5 rounded-sm bg-[#161C27] overflow-hidden flex shrink-0">
                <div
                  className="bg-[#10B981] h-full"
                  style={{ width: `${sentiment.positivePct}%` }}
                />
                <div
                  className="bg-[#64748B] h-full"
                  style={{ width: `${sentiment.neutralPct ?? 0}%` }}
                />
                <div
                  className="bg-[#EF4444] h-full"
                  style={{ width: `${sentiment.criticalPct ?? 0}%` }}
                />
              </div>
            ) : (
              <span className="text-xs text-[#60A5FA] shrink-0">Ver →</span>
            )}
          </button>
        </div>
      </section>

      {/* COLUNA 2 (CENTRO - 4 cols): CAMPO OFICIAL 68x105m + TÉCNICO */}
      <section className="lg:col-span-4 order-1 lg:order-2 f12-panel rounded-lg overflow-hidden flex flex-col">
        <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wider uppercase text-white">
              Prováveis Titulares
            </span>
            <span className="text-[11px] font-mono text-[#60A5FA]">
              {data.defaultFormation}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("builder")}
            className="text-xs text-[#60A5FA] hover:underline font-medium"
          >
            Simular →
          </button>
        </div>

        <div className="p-3 flex-1 flex items-center justify-center bg-[#0A0E14]">
          <RegulationPitch
            lineupIds={data.probableStarterIds}
            playersMap={playersMap}
            formation={data.defaultFormation}
            mode="central"
            selectedPlayerId={selectedPlayerId}
            onSelectSlot={(_, pid) => setSelectedPlayerId(pid)}
          />
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab("builder")}
          className="px-4 py-2.5 bg-[#121722] border-t border-white/[0.08] flex items-center justify-between hover:bg-[#161D2B] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <CoachAvatar rating={data.coach.rating} size={32} />
            <div className="text-left">
              <div className="text-xs font-semibold text-white">
                {data.coach.name}
              </div>
              <div className="text-[11px] text-[#8C9BB2]">
                Técnico — Abrir montagem do elenco
              </div>
            </div>
          </div>
          <span className="text-xs font-medium text-[#60A5FA]">Elenco →</span>
        </button>
      </section>

      {/* COLUNA 3 (DIREITA - 4 cols): STATS DO TIME ou PERFIL DO ATLETA CLICADO */}
      <section className="lg:col-span-4 order-3 flex flex-col">
        {clickedPlayer ? (
          <PlayerDetailPanel
            player={clickedPlayer}
            headerLeft={
              <button
                type="button"
                onClick={() => setSelectedPlayerId(null)}
                className="text-xs text-[#60A5FA] hover:underline font-medium"
              >
                ← Voltar para Stats do Time
              </button>
            }
            footerAction={
              <button
                type="button"
                onClick={() => onOpenBuilderWithPlayer(clickedPlayer.id)}
                className="w-full py-2.5 rounded-md bg-[#162236] hover:bg-[#1D2D47] text-[#93C5FD] text-xs font-semibold border border-[#2563EB]/40 transition-colors"
              >
                Abrir no Simulador de Escalação →
              </button>
            }
          />
        ) : (
          <div className="f12-panel rounded-lg overflow-hidden flex flex-col h-full">
            <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider uppercase text-white">
                Stats do Time
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab("stats")}
                className="text-xs text-[#60A5FA] hover:underline font-medium"
              >
                Tudo detalhado →
              </button>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                {/* 1. OVERALL DO TIME */}
                <button
                  type="button"
                  onClick={() => onNavigateTab("builder")}
                  className="w-full f12-subpanel rounded-md p-3.5 text-left hover:border-[#3B82F6]/60 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded bg-[#152542] border border-[#2563EB]/60 flex flex-col items-center justify-center">
                        <span className="text-[9px] font-bold text-[#93C5FD] leading-none">
                          OVR
                        </span>
                        <span className="text-base font-black text-white tabular leading-tight">
                          {team.ovr !== null ? team.ovr : "—"}
                        </span>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">
                          Overall do Time
                        </div>
                        <div className="text-[11px] text-[#7D8BA1]">
                          {team.ovr !== null
                            ? "Calculado sobre notas reais 2027"
                            : `Encaixe tático ${team.fitPct}% — OVR entra após estreia`}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#60A5FA]">Simular →</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <F12StatBar label="ATA" value={team.ata} accent="#10B981" />
                    <F12StatBar label="MEI" value={team.mei} accent="#3B82F6" />
                    <F12StatBar label="DEF" value={team.def} accent="#94A3B8" />
                  </div>
                </button>

                {/* 2. PARTIDAS */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-[#94A3B8]">
                      Partidas
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab("matches")}
                      className="text-[11px] text-[#6E7D96] hover:text-[#60A5FA]"
                    >
                      Ver todas →
                    </button>
                  </div>
                  <div className="f12-subpanel rounded-md divide-y divide-white/[0.06] px-3">
                    {upcomingAndRecent.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onNavigateTab("matches")}
                        className="w-full py-2 flex items-center justify-between gap-2 text-left hover:opacity-85"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#EEF2F8] truncate">
                            {m.homeTeam} × {m.awayTeam}
                          </div>
                          <div className="text-[11px] text-[#6E7D96] tabular">
                            {formatDateBR(m.date)} — {m.competition}
                          </div>
                        </div>
                        <div className="shrink-0 tabular">
                          {m.status === "encerrado" &&
                          m.scoreHome !== null &&
                          m.scoreAway !== null ? (
                            <span className="px-2 py-0.5 rounded-sm bg-[#10261D] text-xs font-bold text-[#10B981] border border-[#10B981]/35">
                              {m.scoreHome} - {m.scoreAway}
                            </span>
                          ) : (
                            <span className="text-xs text-[#94A3B8]">
                              {m.time}
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. CLASSIFICAÇÃO */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-[#94A3B8]">
                      Classificação
                    </span>
                    <div className="inline-flex rounded bg-[#090C11] border border-white/[0.09] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setTableComp("catarinense")}
                        className={`px-2 py-0.5 rounded-sm ${
                          tableComp === "catarinense"
                            ? "bg-[#1D6FE2] text-white font-medium"
                            : "text-[#94A3B8]"
                        }`}
                      >
                        Catarinense
                      </button>
                      <button
                        type="button"
                        onClick={() => setTableComp("serie_c")}
                        className={`px-2 py-0.5 rounded-sm ${
                          tableComp === "serie_c"
                            ? "bg-[#1D6FE2] text-white font-medium"
                            : "text-[#94A3B8]"
                        }`}
                      >
                        Série C
                      </button>
                    </div>
                  </div>
                  <div
                    onClick={() => onNavigateTab("stats")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") onNavigateTab("stats");
                    }}
                    className="cursor-pointer f12-subpanel rounded-md px-3 py-1.5 hover:border-[#3B82F6]/50 transition-colors"
                  >
                    {tableRows.length === 0 ? (
                      <div className="py-4 text-xs text-[#7D8BA1] text-center">
                        Tabela oficial da Série C 2027 ainda não divulgada pela CBF.
                      </div>
                    ) : (
                      <table className="w-full text-xs tabular">
                        <thead>
                          <tr className="text-[#6E7D96] border-b border-white/[0.07]">
                            <th className="text-left font-medium py-1 w-5">#</th>
                            <th className="text-left font-medium py-1">Clube</th>
                            <th className="text-right font-medium py-1 w-7">J</th>
                            <th className="text-right font-medium py-1 w-7">SG</th>
                            <th className="text-right font-medium py-1 w-7">P</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {tableRows.map((r) => (
                            <tr
                              key={r.team}
                              className={
                                r.isAvai
                                  ? "text-white font-semibold"
                                  : "text-[#CBD5E1]"
                              }
                            >
                              <td className="py-1.5">{r.pos}</td>
                              <td className="py-1.5 flex items-center gap-1.5">
                                {r.isAvai && <AvaiCrest size={13} />}
                                <span>{r.team}</span>
                              </td>
                              <td className="py-1.5 text-right text-[#94A3B8]">
                                {r.played}
                              </td>
                              <td className="py-1.5 text-right text-[#94A3B8]">
                                {r.gd}
                              </td>
                              <td className="py-1.5 text-right font-bold">
                                {r.pts}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab("stats")}
                className="w-full py-2.5 rounded-md bg-[#162236] hover:bg-[#1D2D47] text-[#93C5FD] text-xs font-semibold border border-[#2563EB]/40 transition-colors"
              >
                Abrir Estatísticas e Desempenho completo →
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
