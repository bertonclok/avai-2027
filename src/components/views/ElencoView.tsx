"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import {
  CompetitionKey,
  MatchItem,
  Player,
  SeasonData,
} from "@/types/avai";
import { FORMATIONS, formatBRL } from "@/lib/formations";
import { RegulationPitch, PitchNodeItem } from "@/components/RegulationPitch";
import { AvaiCrest, ClubCrest } from "@/components/AvaiCrest";
import { SquadHubView } from "@/components/views/SquadHubView";

export type ElencoSubView =
  | "hub"
  | "squad_hub"
  | "calendar"
  | "report"
  | "team_stats"
  | "player_stats"
  | "table"
  | "fixtures";

interface ElencoViewProps {
  data: SeasonData;
  initialSubView?: ElencoSubView;
  onGoToNivaldinho: () => void;
}

export function ElencoView({
  data,
  initialSubView = "hub",
  onGoToNivaldinho,
}: ElencoViewProps) {
  const [subView, setSubView] = useState<ElencoSubView>(initialSubView);
  const [selectedHubPlayerId, setSelectedHubPlayerId] = useState<string | null>(
    null
  );
  const [calendarMonth, setCalendarMonth] = useState<"2027-01" | "2027-02">(
    "2027-01"
  );
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(
    data.matches[0]?.id || null
  );
  const [tableComp, setTableComp] = useState<"catarinense" | "serie_c">(
    "catarinense"
  );
  const [statsComp, setStatsComp] = useState<CompetitionKey>("geral");
  const [posFilter, setPosFilter] = useState<string>("ALL");
  const [compA, setCompA] = useState<string>(
    data.squad.find((p) => p.id === "nathan-pescador")?.id ||
      data.squad[0]?.id ||
      ""
  );
  const [compB, setCompB] = useState<string>(
    data.squad.find((p) => p.id === "denner-melz")?.id ||
      data.squad[1]?.id ||
      ""
  );
  const [fixtureFilter, setFixtureFilter] = useState<string>("Todas");

  const playersMap = useMemo(() => {
    const map: Record<string, Player> = {};
    data.squad.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [data.squad]);

  const pitchNodes: PitchNodeItem[] = useMemo(() => {
    const slots = FORMATIONS[data.defaultFormation];
    const items: PitchNodeItem[] = [];
    data.probableStarterIds.forEach((id, idx) => {
      const player = playersMap[id];
      const slot = slots[idx];
      if (!player || !slot) return;
      items.push({
        slotIndex: idx,
        x: slot.x,
        y: slot.y,
        role: slot.role,
        player,
      });
    });
    return items;
  }, [data.defaultFormation, data.probableStarterIds, playersMap]);

  const exceptionsCount = useMemo(
    () => data.squad.filter((p) => p.exception !== null).length,
    [data.squad]
  );

  const nextMatch =
    data.matches.find((m) => m.status === "agendado") || data.matches[0];

  // Sub-views
  if (subView === "squad_hub") {
    return (
      <SquadHubView
        squad={data.squad}
        initialPlayerId={selectedHubPlayerId}
        onBack={() => setSubView("hub")}
      />
    );
  }

  if (subView === "calendar") {
    const isJan = calendarMonth === "2027-01";
    const daysInMonth = isJan ? 31 : 28;
    // Jan 1 2027 = Friday (5), Feb 1 2027 = Monday (1)
    const startOffset = isJan ? 5 : 1;
    const matchByDay = new Map<number, MatchItem>();
    data.matches.forEach((m) => {
      const [dd, mm] = m.date.split("/");
      if ((isJan && mm === "01") || (!isJan && mm === "02")) {
        const dayNum = Number(dd);
        if (!Number.isNaN(dayNum)) matchByDay.set(dayNum, m);
      }
    });
    const activeMatch =
      data.matches.find((m) => m.id === selectedMatchId) || nextMatch;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView("hub")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Elenco</span>
            </button>
            <span className="text-xs text-[#64748B]">/</span>
            <h1 className="display text-lg font-bold text-white">Calendário</h1>
          </div>

          <div className="inline-flex bg-[#0E1117] border border-white/10 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setCalendarMonth("2027-01")}
              className={`px-3 py-1 font-semibold ${
                isJan ? "bg-[#0B5ED7] text-white" : "text-[#7E8796] hover:text-white"
              }`}
            >
              Jan 2027
            </button>
            <button
              type="button"
              onClick={() => setCalendarMonth("2027-02")}
              className={`px-3 py-1 font-semibold ${
                !isJan ? "bg-[#0B5ED7] text-white" : "text-[#7E8796] hover:text-white"
              }`}
            >
              Fev 2027
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 rn-surface p-4">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#64748B] pb-2">
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: startOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="h-20 bg-[#0B0D12]/40" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const match = matchByDay.get(day);
                const rival = match
                  ? match.isAvaiHome
                    ? match.awayTeam
                    : match.homeTeam
                  : null;
                const isSelected = match && activeMatch?.id === match.id;
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={!match}
                    onClick={() => match && setSelectedMatchId(match.id)}
                    className={`h-20 p-2 flex flex-col justify-between text-left border transition-colors ${
                      isSelected
                        ? "bg-[#0B5ED7] border-white/40 text-white"
                        : match
                        ? "bg-[#151B27] border-white/15 hover:border-white/40 text-white cursor-pointer"
                        : "bg-[#0B0D12] border-white/[0.05] text-[#64748B] cursor-default"
                    }`}
                  >
                    <span className="text-[11px] font-semibold tabular">
                      {String(day).padStart(2, "0")}
                    </span>
                    {match && rival && (
                      <div className="flex items-center gap-1.5">
                        <ClubCrest team={rival} size={18} />
                        <span className="text-[10px] font-bold truncate">
                          {match.isAvaiHome ? "C" : "F"}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4 rn-surface p-5 flex flex-col justify-between gap-4">
            {activeMatch ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#7E8796]">
                  <span>{activeMatch.competition}</span>
                  <span>{activeMatch.round}</span>
                </div>
                <div className="flex items-center justify-between gap-2 py-3 border-y border-white/[0.08]">
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <ClubCrest team={activeMatch.homeTeam} size={36} />
                    <span className="text-xs font-bold text-white text-center">
                      {activeMatch.homeTeam}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#7E8796] tabular">
                    {activeMatch.scoreHome !== null &&
                    activeMatch.scoreAway !== null
                      ? `${activeMatch.scoreHome} × ${activeMatch.scoreAway}`
                      : "×"}
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <ClubCrest team={activeMatch.awayTeam} size={36} />
                    <span className="text-xs font-bold text-white text-center">
                      {activeMatch.awayTeam}
                    </span>
                  </div>
                </div>
                <div className="space-y-2 text-xs tabular">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Data</span>
                    <span className="text-white font-semibold">
                      {activeMatch.date}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Horário</span>
                    <span className="text-white font-semibold">
                      {activeMatch.time}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#64748B]">Local</span>
                    <span className="text-white font-semibold text-right">
                      {activeMatch.venue}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setSubView("fixtures")}
              className="w-full py-2 bg-[#0B5ED7] hover:bg-[#146BE8] text-white text-xs font-bold"
            >
              Ver todas as partidas →
            </button>
          </aside>
        </div>
      </div>
    );
  }

  if (subView === "report") {
    const withExceptions = data.squad.filter((p) => p.exception !== null);
    const formadosCfa = data.squad.filter(
      (p) => p.baseCategory === "formado_cfa"
    );
    const jovensContratados = data.squad.filter(
      (p) => p.baseCategory === "jovem_contratado"
    );

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSubView("hub")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Elenco</span>
          </button>
          <span className="text-xs text-[#64748B]">/</span>
          <h1 className="display text-lg font-bold text-white">
            Relatório do Elenco
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Situação médica, disciplinar e BID */}
          <section className="lg:col-span-6 rn-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="display text-base font-bold text-white">
                DM, Suspensões e BID
              </h2>
              <span className="text-xs text-[#F59E0B] font-semibold tabular">
                {withExceptions.length} pendências
              </span>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {withExceptions.map((p) => (
                <Link
                  key={p.id}
                  href={`/atleta/${p.id}`}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] px-2 -mx-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {p.name}
                    </div>
                    <div className="text-xs text-[#7E8796]">
                      {p.position} — {p.exceptionNote || p.exception}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#F59E0B]/15 text-[#FCD34D] shrink-0">
                    {p.exception}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Base verificada: Formados no CFA vs Jovens Contratados */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <section className="rn-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="display text-base font-bold text-white">
                  Formados no CFA
                </h2>
                <span className="text-xs text-[#60A5FA] tabular">
                  {formadosCfa.length}
                </span>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {formadosCfa.map((p) => (
                  <Link
                    key={p.id}
                    href={`/atleta/${p.id}`}
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] px-2 -mx-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {p.name}
                      </div>
                      <div className="text-xs text-[#7E8796]">
                        {p.position} — {p.previousClub}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </Link>
                ))}
              </div>
            </section>

            <section className="rn-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="display text-base font-bold text-white">
                  Jovens Contratados / Transição
                </h2>
                <span className="text-xs text-[#94A3B8] tabular">
                  {jovensContratados.length}
                </span>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {jovensContratados.map((p) => (
                  <Link
                    key={p.id}
                    href={`/atleta/${p.id}`}
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] px-2 -mx-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {p.name}
                      </div>
                      <div className="text-xs text-[#7E8796]">
                        {p.position} — Formação: {p.previousClub}
                        {p.contractUntil ? ` (${p.contractUntil})` : ""}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </Link>
                ))}
              </div>
            </section>

            <section className="rn-surface p-5 space-y-2">
              <h2 className="display text-base font-bold text-white">
                Comissão Técnica
              </h2>
              <div className="grid grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <div className="text-[#64748B]">Técnico</div>
                  <div className="font-semibold text-white mt-0.5">
                    {data.coach.name}
                  </div>
                </div>
                <div>
                  <div className="text-[#64748B]">Executivo</div>
                  <div className="font-semibold text-white mt-0.5">
                    {data.coach.executive}
                  </div>
                </div>
                <div>
                  <div className="text-[#64748B]">Presidente</div>
                  <div className="font-semibold text-white mt-0.5">
                    {data.coach.president}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (subView === "team_stats") {
    const a = data.teamAnalytics;
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSubView("hub")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Elenco</span>
          </button>
          <span className="text-xs text-[#64748B]">/</span>
          <h1 className="display text-lg font-bold text-white">
            Stats do Time
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular">
          <section className="rn-surface p-5 space-y-2">
            <div className="text-xs text-[#64748B]">Ressacada (Casa)</div>
            <div className="display text-2xl font-bold text-white">
              {a.homeRecord.w}V {a.homeRecord.d}E {a.homeRecord.l}D
            </div>
            <div className="text-xs text-[#8A94A6]">
              Gols: {a.homeRecord.gf} pró / {a.homeRecord.ga} contra
            </div>
          </section>

          <section className="rn-surface p-5 space-y-2">
            <div className="text-xs text-[#64748B]">Visitante (Fora)</div>
            <div className="display text-2xl font-bold text-white">
              {a.awayRecord.w}V {a.awayRecord.d}E {a.awayRecord.l}D
            </div>
            <div className="text-xs text-[#8A94A6]">
              Gols: {a.awayRecord.gf} pró / {a.awayRecord.ga} contra
            </div>
          </section>

          <section className="rn-surface p-5 space-y-2">
            <div className="text-xs text-[#64748B]">Impacto do Banco</div>
            <div className="display text-2xl font-bold text-white">
              {a.benchImpact.goals}G {a.benchImpact.assists}A
            </div>
            <div className="text-xs text-[#8A94A6]">
              Substituições usadas: {a.benchImpact.subsUsed}
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 tabular">
          <section className="lg:col-span-7 rn-surface p-5 space-y-4">
            <h2 className="display text-base font-bold text-white">
              Gols por Faixa de Minuto
            </h2>
            <div className="divide-y divide-white/[0.06] text-xs">
              {a.goalsByInterval.map((slot) => (
                <div
                  key={slot.range}
                  className="py-2.5 flex items-center justify-between"
                >
                  <span className="text-[#8A94A6] w-20">{slot.range}&apos;</span>
                  <div className="flex-1 flex items-center gap-3 px-4">
                    <div className="flex-1 h-1.5 bg-[#0B0D12]">
                      <div
                        className="h-full bg-[#0B5ED7]"
                        style={{ width: `${Math.min(100, slot.scored * 18)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-white font-semibold">
                      {slot.scored} pró
                    </span>
                    <span className="text-[#7E8796]">
                      {slot.conceded} contra
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 rn-surface p-5 space-y-4">
            <h2 className="display text-base font-bold text-white">
              Público e Receita na Ressacada
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-white/[0.06]">
                <span className="text-[#64748B]">Média de público</span>
                <span className="font-bold text-white">
                  {a.ressacadaFinance.avgAttendance !== null
                    ? a.ressacadaFinance.avgAttendance.toLocaleString("pt-BR")
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/[0.06]">
                <span className="text-[#64748B]">Renda líquida acumulada</span>
                <span className="font-bold text-white">
                  {formatBRL(a.ressacadaFinance.totalNetRevenueBRL)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#64748B]">Premiação Copa do Brasil</span>
                <span className="font-bold text-white">
                  {formatBRL(a.ressacadaFinance.copaDoBrasilPrizeBRL)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (subView === "player_stats") {
    const playerA = playersMap[compA] || data.squad[0];
    const playerB = playersMap[compB] || data.squad[1];
    const sA = playerA?.stats[statsComp];
    const sB = playerB?.stats[statsComp];

    const filteredPlayers = data.squad.filter((p) => {
      if (posFilter === "ALL") return true;
      if (posFilter === "DEF") return ["LD", "ZAG", "LE"].includes(p.position);
      if (posFilter === "MEI") return ["VOL", "MEI"].includes(p.position);
      if (posFilter === "ATA") return ["PD", "PE", "ATA"].includes(p.position);
      return p.position === posFilter;
    });

    const compareRows: { label: string; a: string; b: string }[] =
      sA && sB
        ? [
            { label: "Jogos", a: String(sA.matches), b: String(sB.matches) },
            { label: "Minutos", a: `${sA.minutes}'`, b: `${sB.minutes}'` },
            { label: "Gols", a: String(sA.goals), b: String(sB.goals) },
            { label: "Assistências", a: String(sA.assists), b: String(sB.assists) },
            { label: "Finalizações", a: String(sA.shots), b: String(sB.shots) },
            { label: "Desarmes", a: String(sA.tackles), b: String(sB.tackles) },
            {
              label: "Passe %",
              a: sA.passAccuracy !== null ? `${sA.passAccuracy}%` : "—",
              b: sB.passAccuracy !== null ? `${sB.passAccuracy}%` : "—",
            },
            {
              label: "Nota média",
              a: sA.avgRating !== null ? sA.avgRating.toFixed(1) : "—",
              b: sB.avgRating !== null ? sB.avgRating.toFixed(1) : "—",
            },
          ]
        : [];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView("hub")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Elenco</span>
            </button>
            <span className="text-xs text-[#64748B]">/</span>
            <h1 className="display text-lg font-bold text-white">
              Stats e Comparador
            </h1>
          </div>

          <div className="inline-flex bg-[#0E1117] border border-white/10 p-0.5 text-xs">
            {(
              [
                ["geral", "Geral"],
                ["catarinense", "Catarinense"],
                ["copa_do_brasil", "Copa BR"],
                ["serie_c", "Série C"],
              ] as [CompetitionKey, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatsComp(k)}
                className={`px-2.5 py-1 font-semibold ${
                  statsComp === k
                    ? "bg-[#0B5ED7] text-white"
                    : "text-[#7E8796] hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* COMPARADOR LADO A LADO NO TOPO (como pedido no feedback!) */}
        <section className="rn-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="display text-base font-bold text-white">
              Comparador Lado a Lado
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={compA}
                onChange={(e) => setCompA(e.target.value)}
                className="bg-[#0B0D12] border border-white/15 px-3 py-1.5 text-white focus:outline-none focus:border-[#0B5ED7]"
              >
                {data.squad.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.position})
                  </option>
                ))}
              </select>
              <span className="text-[#64748B] font-bold">×</span>
              <select
                value={compB}
                onChange={(e) => setCompB(e.target.value)}
                className="bg-[#0B0D12] border border-white/15 px-3 py-1.5 text-white focus:outline-none focus:border-[#0B5ED7]"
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
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <Link
                href={`/atleta/${playerA.id}`}
                className="lg:col-span-3 rn-surface-deep p-4 hover:border-white/25 transition-colors"
              >
                <div className="text-xs font-bold text-[#60A5FA]">
                  {playerA.position}
                </div>
                <div className="display text-lg font-bold text-white mt-0.5">
                  {playerA.name}
                </div>
                <div className="text-xs text-[#7E8796] mt-1">
                  {playerA.previousClub || "Avaí FC"}
                </div>
              </Link>

              <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-2 tabular">
                {compareRows.map((row) => (
                  <div
                    key={row.label}
                    className="rn-surface-deep p-2.5 text-center"
                  >
                    <div className="text-[10px] text-[#64748B]">{row.label}</div>
                    <div className="mt-1 flex items-center justify-center gap-2 text-xs font-bold">
                      <span className="text-white">{row.a}</span>
                      <span className="text-[#475569]">/</span>
                      <span className="text-[#93C5FD]">{row.b}</span>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href={`/atleta/${playerB.id}`}
                className="lg:col-span-3 rn-surface-deep p-4 text-right hover:border-white/25 transition-colors"
              >
                <div className="text-xs font-bold text-[#93C5FD]">
                  {playerB.position}
                </div>
                <div className="display text-lg font-bold text-white mt-0.5">
                  {playerB.name}
                </div>
                <div className="text-xs text-[#7E8796] mt-1">
                  {playerB.previousClub || "Avaí FC"}
                </div>
              </Link>
            </div>
          )}
        </section>

        {/* Tabela completa do elenco */}
        <section className="rn-surface overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <h2 className="display text-base font-bold text-white">
              Estatísticas Individuais 2027
            </h2>
            <div className="flex items-center gap-1 text-xs">
              {["ALL", "GOL", "DEF", "MEI", "ATA"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setPosFilter(f)}
                  className={`px-2.5 py-1 font-semibold ${
                    posFilter === f
                      ? "bg-[#0B5ED7] text-white"
                      : "text-[#7E8796] hover:text-white"
                  }`}
                >
                  {f === "ALL" ? "Todos" : f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular">
              <thead>
                <tr className="bg-[#0B0D12] border-b border-white/[0.08] text-[#64748B]">
                  <th className="py-2.5 px-4 text-left font-semibold">Atleta</th>
                  <th className="py-2.5 px-2 text-left font-semibold">Pos</th>
                  <th className="py-2.5 px-2 text-right font-semibold">J</th>
                  <th className="py-2.5 px-2 text-right font-semibold">Min</th>
                  <th className="py-2.5 px-2 text-right font-semibold">G</th>
                  <th className="py-2.5 px-2 text-right font-semibold">A</th>
                  <th className="py-2.5 px-2 text-right font-semibold">Des</th>
                  <th className="py-2.5 px-2 text-right font-semibold">Passe%</th>
                  <th className="py-2.5 px-4 text-right font-semibold">Nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredPlayers.map((p) => {
                  const st = p.stats[statsComp];
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-2.5 px-4">
                        <Link
                          href={`/atleta/${p.id}`}
                          className="font-semibold text-white hover:text-[#60A5FA] inline-flex items-center gap-2"
                        >
                          <span>{p.name}</span>
                          {p.exception && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-[#F59E0B]/15 text-[#FCD34D]">
                              {p.exception}
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="py-2.5 px-2 font-bold text-[#8A94A6]">
                        {p.position}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[#CBD5E1]">
                        {st.matches}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[#94A3B8]">
                        {st.minutes}&apos;
                      </td>
                      <td className="py-2.5 px-2 text-right text-white font-semibold">
                        {st.goals}
                      </td>
                      <td className="py-2.5 px-2 text-right text-white font-semibold">
                        {st.assists}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[#94A3B8]">
                        {st.tackles}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[#94A3B8]">
                        {st.passAccuracy !== null ? `${st.passAccuracy}%` : "—"}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-white">
                        {st.avgRating !== null ? st.avgRating.toFixed(1) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (subView === "table") {
    const rows = data.standings[tableComp];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView("hub")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Elenco</span>
            </button>
            <span className="text-xs text-[#64748B]">/</span>
            <h1 className="display text-lg font-bold text-white">
              Classificação
            </h1>
          </div>

          <div className="inline-flex bg-[#0E1117] border border-white/10 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTableComp("catarinense")}
              className={`px-3 py-1 font-semibold ${
                tableComp === "catarinense"
                  ? "bg-[#0B5ED7] text-white"
                  : "text-[#7E8796] hover:text-white"
              }`}
            >
              Catarinense
            </button>
            <button
              type="button"
              onClick={() => setTableComp("serie_c")}
              className={`px-3 py-1 font-semibold ${
                tableComp === "serie_c"
                  ? "bg-[#0B5ED7] text-white"
                  : "text-[#7E8796] hover:text-white"
              }`}
            >
              Série C
            </button>
          </div>
        </div>

        <section className="rn-surface overflow-x-auto">
          <table className="w-full text-xs tabular">
            <thead>
              <tr className="bg-[#0B0D12] border-b border-white/[0.08] text-[#64748B]">
                <th className="py-2.5 px-4 text-left font-semibold w-10">#</th>
                <th className="py-2.5 px-2 text-left font-semibold">Clube</th>
                <th className="py-2.5 px-2 text-right font-semibold">J</th>
                <th className="py-2.5 px-2 text-right font-semibold">V</th>
                <th className="py-2.5 px-2 text-right font-semibold">E</th>
                <th className="py-2.5 px-2 text-right font-semibold">D</th>
                <th className="py-2.5 px-2 text-right font-semibold">GP</th>
                <th className="py-2.5 px-2 text-right font-semibold">GC</th>
                <th className="py-2.5 px-2 text-right font-semibold">SG</th>
                <th className="py-2.5 px-4 text-right font-semibold">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {rows.map((r) => (
                <tr
                  key={r.team}
                  className={
                    r.isAvai ? "bg-[#0B5ED7]/15 font-bold text-white" : "text-[#CBD5E1]"
                  }
                >
                  <td className="py-2.5 px-4 text-[#8A94A6]">{r.pos}</td>
                  <td className="py-2.5 px-2">
                    <div className="flex items-center gap-2.5">
                      <ClubCrest team={r.team} size={20} />
                      <span>{r.team}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-2 text-right">{r.played}</td>
                  <td className="py-2.5 px-2 text-right">{r.wins}</td>
                  <td className="py-2.5 px-2 text-right">{r.draws}</td>
                  <td className="py-2.5 px-2 text-right">{r.losses}</td>
                  <td className="py-2.5 px-2 text-right">{r.gf}</td>
                  <td className="py-2.5 px-2 text-right">{r.ga}</td>
                  <td className="py-2.5 px-2 text-right">{r.gd}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-white">
                    {r.pts}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    );
  }

  if (subView === "fixtures") {
    const filteredMatches =
      fixtureFilter === "Todas"
        ? data.matches
        : data.matches.filter((m) => m.competition === fixtureFilter);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView("hub")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Elenco</span>
            </button>
            <span className="text-xs text-[#64748B]">/</span>
            <h1 className="display text-lg font-bold text-white">Partidas</h1>
          </div>

          <div className="inline-flex bg-[#0E1117] border border-white/10 p-0.5 text-xs">
            {["Todas", "Catarinense", "Copa do Brasil", "Série C"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFixtureFilter(c)}
                className={`px-2.5 py-1 font-semibold ${
                  fixtureFilter === c
                    ? "bg-[#0B5ED7] text-white"
                    : "text-[#7E8796] hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="rn-surface divide-y divide-white/[0.07]">
          {filteredMatches.length === 0 ? (
            <div className="p-6 text-xs text-[#7E8796]">
              Nenhuma partida cadastrada nesta competição.
            </div>
          ) : (
            filteredMatches.map((m) => (
              <div
                key={m.id}
                className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 text-xs tabular hover:bg-white/[0.02]"
              >
                <div className="sm:col-span-3 flex items-center gap-2 text-[#8A94A6]">
                  <span className="font-semibold text-white">{m.date}</span>
                  <span>{m.time}</span>
                  <span className="text-[#64748B] truncate">{m.round}</span>
                </div>

                <div className="sm:col-span-5 flex items-center justify-center gap-3">
                  <div className="flex items-center gap-2 justify-end flex-1 min-w-0">
                    <span
                      className={`truncate ${
                        m.homeTeam.includes("Avaí")
                          ? "font-bold text-white"
                          : "text-[#CBD5E1]"
                      }`}
                    >
                      {m.homeTeam}
                    </span>
                    <ClubCrest team={m.homeTeam} size={22} />
                  </div>

                  <span className="px-2 py-0.5 bg-[#0B0D12] border border-white/10 font-bold text-white shrink-0">
                    {m.scoreHome !== null && m.scoreAway !== null
                      ? `${m.scoreHome} × ${m.scoreAway}`
                      : "×"}
                  </span>

                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <ClubCrest team={m.awayTeam} size={22} />
                    <span
                      className={`truncate ${
                        m.awayTeam.includes("Avaí")
                          ? "font-bold text-white"
                          : "text-[#CBD5E1]"
                      }`}
                    >
                      {m.awayTeam}
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-4 text-right text-[#7E8796] truncate">
                  {m.venue}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // HUB PRINCIPAL DE ELENCO (Fusão FIFA 14 SQUAD + SEASON com todos os 9 blocos mantidos)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Esquerda (5 cols): Escalação (Team Management) */}
      <section className="lg:col-span-5 rn-surface-deep p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="display text-base font-bold text-white">Escalação</h2>
          <div className="flex items-center gap-3">
            <span className="mono text-xs text-[#7E8796]">
              {data.defaultFormation}
            </span>
            <button
              type="button"
              onClick={onGoToNivaldinho}
              className="text-xs font-semibold text-[#60A5FA] hover:text-white"
            >
              Simular →
            </button>
          </div>
        </div>

        <RegulationPitch
          nodes={pitchNodes}
          maxWidthClass="max-w-[390px]"
          onSelectNode={(node) => {
            setSelectedHubPlayerId(node.player.id);
            setSubView("squad_hub");
          }}
        />
      </section>

      {/* Direita (7 cols): Bento grid com TODOS os blocos mantidos das referências img1 + img2 */}
      <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4 content-start">
        <button
          type="button"
          onClick={() => setSubView("squad_hub")}
          className="rn-surface rn-interactive p-5 text-left flex flex-col justify-between min-h-[132px]"
        >
          <div className="flex items-center justify-between">
            <span className="display text-base font-bold text-white">
              Squad Hub
            </span>
            <AvaiCrest size={26} />
          </div>
          <span className="text-xs text-[#60A5FA] font-semibold tabular">
            {data.squad.length} atletas →
          </span>
        </button>

        <button
          type="button"
          onClick={onGoToNivaldinho}
          className="rn-surface rn-interactive p-5 text-left flex flex-col justify-between min-h-[132px]"
        >
          <span className="display text-base font-bold text-white">
            Formações
          </span>
          <span className="text-xs text-[#7E8796]">Nivaldinho Simulator</span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("calendar")}
          className="rn-surface rn-interactive p-5 text-left flex flex-col justify-between min-h-[132px]"
        >
          <span className="display text-base font-bold text-white">
            Calendário
          </span>
          <span className="text-xs text-[#7E8796] tabular">
            {nextMatch ? `${nextMatch.date} ${nextMatch.awayTeam === "Avaí" ? nextMatch.homeTeam : nextMatch.awayTeam}` : "2027"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("report")}
          className="rn-surface rn-interactive p-5 text-left flex flex-col justify-between min-h-[132px]"
        >
          <span className="display text-base font-bold text-white">
            Relatório
          </span>
          <span className="text-xs text-[#F59E0B] font-semibold tabular">
            {exceptionsCount} sem BID
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("team_stats")}
          className="rn-surface rn-interactive p-5 text-left flex flex-col justify-between min-h-[132px]"
        >
          <span className="display text-base font-bold text-white">
            Stats do Time
          </span>
          <span className="text-xs text-[#7E8796]">Casa, fora e receita</span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("player_stats")}
          className="rn-surface rn-interactive p-5 text-left flex flex-col justify-between min-h-[132px]"
        >
          <span className="display text-base font-bold text-white">
            Stats e Comparador
          </span>
          <span className="text-xs text-[#60A5FA] font-semibold">
            Lado a lado →
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("table")}
          className="sm:col-span-2 rn-surface rn-interactive p-5 text-left flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="display text-base font-bold text-white">
              Classificação
            </span>
            <span className="text-xs text-[#7E8796]">Catarinense</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs tabular">
            {data.standings.catarinense.slice(0, 4).map((r) => (
              <div
                key={r.team}
                className="flex items-center justify-between text-[#CBD5E1]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[#64748B] w-3">{r.pos}</span>
                  <ClubCrest team={r.team} size={16} />
                  <span className="truncate">{r.team}</span>
                </div>
                <span className="font-bold text-white">{r.pts}</span>
              </div>
            ))}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSubView("fixtures")}
          className="rn-surface rn-interactive p-5 text-left flex flex-col justify-between min-h-[132px]"
        >
          <span className="display text-base font-bold text-white">
            Partidas
          </span>
          <span className="text-xs text-[#7E8796] tabular">
            {data.matches.length} jogos
          </span>
        </button>
      </div>
    </div>
  );
}
