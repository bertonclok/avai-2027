"use client";

import React, { useState } from "react";
import { CompetitionKey, Player, PositionCode, SeasonData } from "@/types/avai";
import { computeTeamRatings, formatBRL, ratingColor } from "@/lib/formations";
import { AvaiCrest } from "../AvaiCrest";
import {
  ExceptionBadge,
  F12StatBar,
  FormArrow,
  PositionBadge,
} from "../PlayerTokens";

interface StatsPerformanceViewProps {
  data: SeasonData;
  playersMap: Record<string, Player>;
  onOpenBuilderWithPlayer: (playerId: string) => void;
}

export function StatsPerformanceView({
  data,
  playersMap,
  onOpenBuilderWithPlayer,
}: StatsPerformanceViewProps) {
  const [compFilter, setCompFilter] = useState<CompetitionKey>("geral");
  const [posFilter, setPosFilter] = useState<"ALL" | PositionCode>("ALL");
  const [tableComp, setTableComp] = useState<"catarinense" | "serie_c">(
    "catarinense"
  );
  const [compareA, setCompareA] = useState<string>(
    data.squad[8]?.id ?? data.squad[0]?.id ?? ""
  );
  const [compareB, setCompareB] = useState<string>(
    data.squad[13]?.id ?? data.squad[1]?.id ?? ""
  );

  const team = computeTeamRatings(
    data.probableStarterIds,
    data.defaultFormation,
    playersMap
  );
  const rec = data.coach.record;
  const totalGames = rec.w + rec.d + rec.l;
  const pct =
    totalGames > 0
      ? (((rec.w * 3 + rec.d) / (totalGames * 3)) * 100).toFixed(1)
      : null;

  const filteredSquad = data.squad.filter(
    (p) => posFilter === "ALL" || p.position === posFilter
  );

  const playerA = playersMap[compareA] ?? data.squad[0];
  const playerB = playersMap[compareB] ?? data.squad[1];
  const fin = data.teamAnalytics.ressacadaFinance;
  const maxGoalBucket = Math.max(
    1,
    ...data.teamAnalytics.goalsByInterval.map((g) =>
      Math.max(g.scored, g.conceded)
    )
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 tabular">
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Overall do Time</div>
          <div className="text-xl font-black text-white mt-1">
            {team.ovr !== null ? team.ovr : "—"}
          </div>
          <div className="text-[11px] text-[#6E7D96] mt-1">
            {team.ovr !== null
              ? `ATA ${team.ata} / MEI ${team.mei} / DEF ${team.def}`
              : "Aguardando estreia (10/01)"}
          </div>
        </div>
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Aproveitamento 2027</div>
          <div className="text-xl font-black text-white mt-1">
            {pct !== null ? `${pct}%` : "—"}
          </div>
          <div className="text-[11px] text-[#6E7D96] mt-1">
            {rec.w}V — {rec.d}E — {rec.l}D ({totalGames} oficiais)
          </div>
        </div>
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Ressacada vs Fora</div>
          <div className="text-xl font-black text-white mt-1">
            {data.teamAnalytics.homeRecord.w}V / {data.teamAnalytics.awayRecord.w}V
          </div>
          <div className="text-[11px] text-[#6E7D96] mt-1">
            Casa {data.teamAnalytics.homeRecord.gf}:{data.teamAnalytics.homeRecord.ga} — Fora{" "}
            {data.teamAnalytics.awayRecord.gf}:{data.teamAnalytics.awayRecord.ga}
          </div>
        </div>
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Público e Renda</div>
          <div className="text-xl font-black text-white mt-1">
            {fin.avgAttendance !== null
              ? fin.avgAttendance.toLocaleString("pt-BR")
              : "—"}
          </div>
          <div className="text-[11px] text-[#6E7D96] mt-1">
            Renda líquida: {formatBRL(fin.totalNetRevenueBRL)}
          </div>
        </div>
        <div className="f12-panel rounded-lg p-3.5 col-span-2 lg:col-span-1">
          <div className="text-xs text-[#7D8BA1]">Copa do Brasil</div>
          <div className="text-xl font-black text-white mt-1">
            {formatBRL(fin.copaDoBrasilPrizeBRL)}
          </div>
          <div className="text-[11px] text-[#6E7D96] mt-1">
            Premiação acumulada 2027
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Classificação e Termômetro de Metas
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
                Catarinense (G-4)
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
                Série C (G-8)
              </button>
            </div>
          </div>

          <div className="p-4 overflow-x-auto">
            {data.standings[tableComp].length === 0 ? (
              <div className="py-10 text-xs text-[#7D8BA1] text-center">
                A classificação oficial da Série C 2027 será preenchida assim que a CBF publicar a tabela e iniciar o campeonato.
              </div>
            ) : (
              <table className="w-full text-xs tabular min-w-[440px]">
                <thead>
                  <tr className="text-[#7D8BA1] border-b border-white/[0.08]">
                    <th className="text-left py-2 w-7">#</th>
                    <th className="text-left py-2">Clube</th>
                    <th className="text-right py-2 w-9">J</th>
                    <th className="text-right py-2 w-9">V</th>
                    <th className="text-right py-2 w-9">E</th>
                    <th className="text-right py-2 w-9">D</th>
                    <th className="text-right py-2 w-10">SG</th>
                    <th className="text-right py-2 w-10">PTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {data.standings[tableComp].map((r) => (
                    <tr
                      key={r.team}
                      className={
                        r.isAvai
                          ? "bg-[#14233C]/70 text-white font-semibold"
                          : "text-[#CBD5E1]"
                      }
                    >
                      <td className="py-2 pl-1.5">
                        <span
                          className={
                            r.zone === "g4" || r.zone === "g8"
                              ? "text-[#10B981] font-bold"
                              : r.zone === "z2" || r.zone === "z4"
                              ? "text-[#FB7185] font-bold"
                              : ""
                          }
                        >
                          {r.pos}
                        </span>
                      </td>
                      <td className="py-2 flex items-center gap-2">
                        {r.isAvai && <AvaiCrest size={14} />}
                        <span>{r.team}</span>
                      </td>
                      <td className="py-2 text-right text-[#94A3B8]">{r.played}</td>
                      <td className="py-2 text-right text-[#94A3B8]">{r.wins}</td>
                      <td className="py-2 text-right text-[#94A3B8]">{r.draws}</td>
                      <td className="py-2 text-right text-[#94A3B8]">{r.losses}</td>
                      <td className="py-2 text-right text-[#94A3B8]">{r.gd}</td>
                      <td className="py-2 pr-1.5 text-right font-bold">{r.pts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="text-[11px] text-[#7D8BA1] mt-3">
              {tableComp === "catarinense"
                ? "Turno único de 9 rodadas: G-4 avança às semifinais em jogo único; 9º e 10º caem para a Série B estadual."
                : "Série C 2027: principal objetivo do clube na temporada."}
            </p>
          </div>
        </section>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <section className="f12-panel rounded-lg overflow-hidden">
            <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Gols por Faixa de Minuto
              </span>
              <span className="text-[11px] text-[#7D8BA1]">Pró / Contra</span>
            </div>
            <div className="p-4 space-y-2.5 text-xs tabular">
              {data.teamAnalytics.goalsByInterval.map((g) => (
                <div key={g.range} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#94A3B8]">{g.range}</span>
                    <span className="text-[#E2E8F0]">
                      {g.scored} pró / {g.conceded} contra
                    </span>
                  </div>
                  <div className="h-1.5 rounded-sm bg-[#090C11] flex gap-1">
                    <div
                      className="h-full bg-[#10B981]"
                      style={{ width: `${(g.scored / maxGoalBucket) * 50}%` }}
                    />
                    <div
                      className="h-full bg-[#EF4444]"
                      style={{ width: `${(g.conceded / maxGoalBucket) * 50}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="f12-panel rounded-lg overflow-hidden flex-1">
            <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Raio-X Tático ({data.coach.name})
              </span>
              <span className="text-xs font-mono text-[#60A5FA]">
                {data.coach.preferredFormation}
              </span>
            </div>
            <div className="p-4 space-y-2 text-xs text-[#CBD5E1] leading-relaxed">
              {data.coach.tacticalNotes.map((note, idx) => (
                <p
                  key={idx}
                  className="pl-3 relative before:content-[''] before:w-1.5 before:h-1.5 before:bg-[#2563EB] before:absolute before:left-0 before:top-1.5"
                >
                  {note}
                </p>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="f12-panel rounded-lg overflow-hidden">
        <div className="f12-panel-header px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Stats Completas do Elenco ({filteredSquad.length} atletas)
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={posFilter}
              onChange={(e) =>
                setPosFilter(e.target.value as "ALL" | PositionCode)
              }
              className="bg-[#090C11] border border-white/[0.1] rounded px-2 py-1 text-xs text-[#E2E8F0]"
            >
              <option value="ALL">Todas as posições</option>
              {(["GOL", "LD", "ZAG", "LE", "VOL", "MEI", "PD", "PE", "ATA"] as PositionCode[]).map(
                (pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                )
              )}
            </select>
            <select
              value={compFilter}
              onChange={(e) => setCompFilter(e.target.value as CompetitionKey)}
              className="bg-[#090C11] border border-white/[0.1] rounded px-2 py-1 text-xs text-[#E2E8F0]"
            >
              <option value="geral">Geral 2027</option>
              <option value="catarinense">Catarinense</option>
              <option value="copa_do_brasil">Copa do Brasil</option>
              <option value="serie_c">Série C</option>
            </select>
          </div>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-xs tabular min-w-[760px]">
            <thead>
              <tr className="text-[#7D8BA1] border-b border-white/[0.08]">
                <th className="text-left py-2">Atleta</th>
                <th className="text-left py-2">Pos</th>
                <th className="text-right py-2">Contrato</th>
                <th className="text-right py-2">Jogos</th>
                <th className="text-right py-2">Min</th>
                <th className="text-right py-2">G</th>
                <th className="text-right py-2">A</th>
                <th className="text-right py-2">Desarmes</th>
                <th className="text-right py-2">CA</th>
                <th className="text-right py-2">OVR</th>
                <th className="text-right py-2">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredSquad.map((pl) => {
                const st = pl.stats[compFilter] ?? pl.stats.geral;
                const rs = ratingColor(pl.rating);
                return (
                  <tr
                    key={pl.id}
                    onClick={() => onOpenBuilderWithPlayer(pl.id)}
                    className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                  >
                    <td className="py-2 font-medium text-white flex items-center gap-2">
                      <span>{pl.name}</span>
                      <FormArrow form={pl.form} />
                      <ExceptionBadge exception={pl.exception} />
                    </td>
                    <td className="py-2">
                      <PositionBadge pos={pl.position} />
                    </td>
                    <td className="py-2 text-right text-[#94A3B8]">
                      {pl.contractUntil ?? "—"}
                    </td>
                    <td className="py-2 text-right text-[#CBD5E1]">{st.matches}</td>
                    <td className="py-2 text-right text-[#94A3B8]">{st.minutes}&apos;</td>
                    <td className="py-2 text-right text-[#E2E8F0]">{st.goals}</td>
                    <td className="py-2 text-right text-[#E2E8F0]">{st.assists}</td>
                    <td className="py-2 text-right text-[#94A3B8]">{st.tackles}</td>
                    <td className="py-2 text-right text-[#94A3B8]">{st.yellowCards}</td>
                    <td className="py-2 text-right text-[#93C5FD] font-bold">
                      {pl.ovr !== null ? pl.ovr : "—"}
                    </td>
                    <td className="py-2 text-right">
                      <span
                        className="px-1.5 py-0.5 rounded font-bold text-[11px]"
                        style={{ backgroundColor: rs.bg, color: rs.text }}
                      >
                        {pl.rating !== null ? pl.rating.toFixed(1) : "—"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Comparador Lado a Lado
            </span>
            <div className="flex items-center gap-2 text-xs">
              <select
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                className="bg-[#090C11] border border-white/[0.1] rounded px-2 py-1 text-xs text-white"
              >
                {data.squad.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.position})
                  </option>
                ))}
              </select>
              <span className="text-[#7D8BA1]">×</span>
              <select
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                className="bg-[#090C11] border border-white/[0.1] rounded px-2 py-1 text-xs text-white"
              >
                {data.squad.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.position})
                  </option>
                ))}
              </select>
            </div>
          </div>
          {playerA && playerB && (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[playerA, playerB].map((pl) => {
                const st = pl.stats[compFilter] ?? pl.stats.geral;
                return (
                  <div key={pl.id} className="space-y-3">
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                      <div>
                        <div className="text-sm font-bold text-white">{pl.name}</div>
                        <div className="text-xs text-[#7D8BA1] tabular">
                          {pl.position} — OVR {pl.ovr !== null ? pl.ovr : "—"}
                        </div>
                      </div>
                      <span className="text-lg font-black text-[#60A5FA] tabular">
                        {pl.rating !== null ? pl.rating.toFixed(1) : "—"}
                      </span>
                    </div>
                    {pl.attrs ? (
                      <div className="space-y-2">
                        {(Object.entries(pl.attrs) as [string, number][]).map(
                          ([k, v]) => (
                            <F12StatBar key={k} label={k} value={v} />
                          )
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 text-xs tabular">
                        <div className="f12-subpanel rounded p-2">
                          <div className="text-[#7D8BA1] text-[10px]">Jogos</div>
                          <div className="font-bold text-white mt-0.5">{st.matches}</div>
                        </div>
                        <div className="f12-subpanel rounded p-2">
                          <div className="text-[#7D8BA1] text-[10px]">Gols</div>
                          <div className="font-bold text-white mt-0.5">{st.goals}</div>
                        </div>
                        <div className="f12-subpanel rounded p-2">
                          <div className="text-[#7D8BA1] text-[10px]">Assist.</div>
                          <div className="font-bold text-white mt-0.5">{st.assists}</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Base Integrada e Emprestados
            </span>
          </div>
          <div className="p-4 space-y-3">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Crias da Ressacada no elenco
              </div>
              <div className="divide-y divide-white/[0.06]">
                {data.squad
                  .filter((p) => p.isBase)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenBuilderWithPlayer(p.id)}
                      className="w-full py-2 flex items-center justify-between text-left hover:bg-white/[0.025] px-1.5 -mx-1.5 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <PositionBadge pos={p.position} />
                        <span className="text-xs font-medium text-white">
                          {p.name}
                        </span>
                      </div>
                      <span className="text-xs text-[#7D8BA1] tabular">
                        {p.contractUntil
                          ? `Contrato ${p.contractUntil}`
                          : "Integrado à pré-temporada"}
                      </span>
                    </button>
                  ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.08] space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Radar de transição / Emprestados
              </div>
              {data.loanedOut.map((l) => (
                <div
                  key={l.id}
                  className="f12-subpanel rounded p-3 text-xs space-y-1"
                >
                  <div className="flex justify-between font-semibold text-white">
                    <span>{l.name}</span>
                    <span className="text-[#60A5FA]">{l.loanedTo}</span>
                  </div>
                  <p className="text-[#8C9BB2] leading-relaxed">{l.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
