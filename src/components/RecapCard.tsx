"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Newspaper,
  Repeat2,
} from "lucide-react";
import {
  RecapNewsEntry,
  RecapScope,
  RecapTransferEntry,
  SeasonData,
} from "@/types/avai";
import {
  buildDailyRecap,
  getRecapFreshness,
  getScopeLabel,
} from "@/lib/recap";
import { AvaiCrest } from "@/components/AvaiCrest";

interface RecapCardProps {
  data: SeasonData;
  onOpenNews: (newsIndex?: number) => void;
  onGoToTransfers: () => void;
}

function ScopePill({ scope }: { scope: RecapScope }) {
  const styles: Record<RecapScope, string> = {
    avai: "bg-[#0B5ED7]/20 text-[#93C5FD] border-[#0B5ED7]/40",
    serie_c: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    catarinense: "bg-white/[0.06] text-[#CBD5E1] border-white/15",
    copa_do_brasil: "bg-amber-500/15 text-amber-200 border-amber-400/30",
  };

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${styles[scope]}`}
    >
      {getScopeLabel(scope)}
    </span>
  );
}

export function RecapCard({
  data,
  onOpenNews,
  onGoToTransfers,
}: RecapCardProps) {
  const recap = useMemo(() => buildDailyRecap(data, 5), [data]);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(
    recap.editions[0]?.dateKey || ""
  );
  const [shift, setShift] = useState<"morning" | "night">(
    data.meta.lastShift === "morning" ? "morning" : "night"
  );
  const [clientNow, setClientNow] = useState<Date | null>(null);

  useEffect(() => {
    setClientNow(new Date());
  }, []);

  useEffect(() => {
    if (
      recap.editions.length > 0 &&
      !recap.editions.some((e) => e.dateKey === selectedDateKey)
    ) {
      setSelectedDateKey(recap.editions[0].dateKey);
    }
  }, [recap.editions, selectedDateKey]);

  const activeEdition =
    recap.editions.find((e) => e.dateKey === selectedDateKey) ||
    recap.editions[0] ||
    null;

  const isLatestEdition =
    !!activeEdition && activeEdition.dateKey === recap.editions[0]?.dateKey;

  const freshness = useMemo(
    () =>
      getRecapFreshness(
        recap,
        clientNow ?? new Date(recap.generatedAt || Date.now())
      ),
    [recap, clientNow]
  );

  const activeBrief =
    shift === "morning" ? data.briefing.morning : data.briefing.night;

  const newsIndexById = useMemo(() => {
    const map = new Map<string, number>();
    data.news.forEach((n, idx) => map.set(n.id, idx));
    return map;
  }, [data.news]);

  const openLinkedNews = (newsId?: string, fallbackUrl?: string) => {
    if (newsId && newsIndexById.has(newsId)) {
      onOpenNews(newsIndexById.get(newsId)!);
      return;
    }
    if (fallbackUrl) {
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
    }
  };

  const confirmedCount =
    activeEdition?.transfers.filter((t) => t.verification === "confirmed")
      .length ?? 0;
  const rumorCount =
    activeEdition?.transfers.filter((t) => t.verification === "rumor").length ??
    0;

  const freshnessBadgeStyle =
    freshness.state === "fresh"
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
      : freshness.state === "stale"
      ? "bg-amber-500/15 text-amber-300 border-amber-400/35"
      : "bg-white/[0.06] text-[#94A3B8] border-white/15";

  const openingHook = !activeEdition
    ? "Nenhuma atualização atribuível foi coletada ainda."
    : isLatestEdition && freshness.state === "fresh"
    ? "Caso você não tenha acompanhado o Avaí e suas competições hoje:"
    : `Resumo completo da edição de ${activeEdition.dateLabel} sobre o Avaí e suas competições:`;

  return (
    <article
      aria-label="Recap do Dia Avaí Stats"
      className="rn-surface-deep flex flex-col overflow-hidden"
    >
      {/* Capa Editorial Datada (inspirada no cabeçalho de edição do formato de referência) */}
      <header className="px-5 sm:px-7 pt-6 pb-5 border-b border-white/[0.08] bg-gradient-to-br from-[#0B5ED7]/[0.20] via-[#0D1320] to-[#0B0D12] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <AvaiCrest size={22} />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#93C5FD]">
              Avaí Recap
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold border tabular ${freshnessBadgeStyle}`}
          >
            {freshness.state === "stale" ? (
              <AlertTriangle className="w-3 h-3 shrink-0" />
            ) : (
              <Clock className="w-3 h-3 shrink-0" />
            )}
            <span>{freshness.badgeLabel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="display text-3xl sm:text-4xl lg:text-[42px] font-bold uppercase tracking-tight text-white leading-none">
              {activeEdition
                ? activeEdition.dateLabel
                : "Sem edição disponível"}
            </h1>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              {openingHook}
            </p>
          </div>

          {/* Controles de Edição por Data + Turno 08h/20h (na edição mais recente) */}
          <div className="flex flex-wrap items-center gap-2">
            {recap.editions.length > 1 && (
              <div
                role="tablist"
                aria-label="Edições do Recap"
                className="inline-flex bg-[#090B0E] border border-white/10 p-0.5 text-xs tabular"
              >
                {recap.editions.map((ed) => {
                  const selected = activeEdition?.dateKey === ed.dateKey;
                  return (
                    <button
                      key={ed.dateKey}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setSelectedDateKey(ed.dateKey)}
                      className={`px-2.5 py-1 font-semibold transition-colors ${
                        selected
                          ? "bg-[#F4F6F9] text-[#090B0E]"
                          : "text-[#7E8796] hover:text-white"
                      }`}
                    >
                      {ed.shortDateLabel}
                    </button>
                  );
                })}
              </div>
            )}

            {isLatestEdition && (
              <div
                aria-label="Turno do resumo"
                className="inline-flex bg-[#090B0E] border border-white/10 p-0.5 text-xs tabular"
              >
                <button
                  type="button"
                  onClick={() => setShift("morning")}
                  className={`px-2.5 py-1 font-semibold transition-colors ${
                    shift === "morning"
                      ? "bg-[#0B5ED7] text-white"
                      : "text-[#7E8796] hover:text-white"
                  }`}
                >
                  08h
                </button>
                <button
                  type="button"
                  onClick={() => setShift("night")}
                  className={`px-2.5 py-1 font-semibold transition-colors ${
                    shift === "night"
                      ? "bg-[#0B5ED7] text-white"
                      : "text-[#7E8796] hover:text-white"
                  }`}
                >
                  20h
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Aviso honesto quando a edição mais recente está antiga / sem coleta hoje */}
        {isLatestEdition && freshness.notice && freshness.state !== "empty" && (
          <div
            className={`px-3.5 py-2.5 text-xs flex items-start gap-2 border-l-2 ${
              freshness.state === "stale"
                ? "border-amber-400 bg-amber-500/[0.08] text-amber-200/90"
                : "border-[#60A5FA]/60 bg-white/[0.03] text-[#94A3B8]"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{freshness.notice}</span>
          </div>
        )}
      </header>

      {/* Corpo Completo do Recap */}
      {!activeEdition ||
      (activeEdition.news.length === 0 &&
        activeEdition.transfers.length === 0) ? (
        <div className="p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Newspaper className="w-4 h-4 text-[#60A5FA]" />
            <span>Nenhuma atualização verificada nesta edição</span>
          </div>
          <p className="text-sm text-[#8A94A6] leading-relaxed max-w-2xl">
            {freshness.notice ||
              "Assim que novas notícias atribuíveis sobre o Avaí, Catarinense, Série C ou Copa do Brasil forem coletadas, o recap completo aparecerá aqui."}
          </p>
        </div>
      ) : (
        <div className="px-5 sm:px-7 py-6 space-y-7">
          {/* Destaque do turno (08h / 20h) na edição mais recente */}
          {isLatestEdition && activeBrief?.headline && (
            <div className="px-4 py-3 bg-[#11141B] border border-white/[0.08] border-l-2 border-l-[#0B5ED7]">
              <p className="text-xs sm:text-sm text-[#DCE4F2] leading-relaxed">
                <span className="font-bold text-[#60A5FA] uppercase tracking-wider text-[11px] mr-2">
                  {shift === "morning" ? "Agenda 08h" : "Fechamento 20h"}
                </span>
                <span>{activeBrief.headline}</span>
              </p>
            </div>
          )}

          {/* Bloco 1: Giro Completo do Dia (itens espaçados com '>' e sub-bullets '-') */}
          {activeEdition.news.length > 0 && (
            <section aria-label="No giro do dia" className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/[0.06]">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
                  No giro do dia
                </h2>
                <span className="text-xs text-[#64748B] tabular">
                  {activeEdition.news.length}{" "}
                  {activeEdition.news.length === 1 ? "item" : "itens"}
                </span>
              </div>

              <ul className="space-y-5">
                {activeEdition.news.map((item: RecapNewsEntry) => (
                  <li key={item.id} className="group">
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mono text-base font-bold text-[#3B82F6] leading-snug select-none shrink-0 mt-0.5"
                      >
                        &gt;
                      </span>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <ScopePill scope={item.scope} />
                          <span className="text-xs text-[#7E8796]">
                            {item.handle || item.source}
                          </span>
                          <span className="text-xs text-[#475569] tabular">
                            {item.timeLabel}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openLinkedNews(item.newsId, item.url)}
                          className="text-left group/link inline-flex items-start gap-1.5"
                        >
                          <span className="text-[15px] sm:text-base font-semibold text-white group-hover/link:text-[#93C5FD] transition-colors leading-snug">
                            {item.title}
                          </span>
                          <ArrowUpRight className="w-4 h-4 text-[#475569] group-hover/link:text-[#60A5FA] shrink-0 mt-0.5 transition-colors" />
                        </button>

                        {item.detail && (
                          <p className="text-sm text-[#94A3B8] leading-relaxed pl-4">
                            <span
                              aria-hidden="true"
                              className="mono text-[#64748B] mr-2"
                            >
                              -
                            </span>
                            {item.detail}
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Bloco 2: Mercado & Rumores (seção separada e mais compacta, estilo sub-lista '-') */}
          {activeEdition.transfers.length > 0 && (
            <section
              aria-label="Mercado e Rumores"
              className="pt-6 border-t border-white/[0.10] space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="mono text-base font-bold text-[#3B82F6] select-none"
                  >
                    &gt;
                  </span>
                  <Repeat2 className="w-4 h-4 text-[#60A5FA]" />
                  <h2 className="display text-base sm:text-lg font-bold text-white">
                    Mercado &amp; Rumores desta edição
                  </h2>
                  <span className="text-xs text-[#64748B] tabular">
                    {[
                      confirmedCount > 0
                        ? `${confirmedCount} ${
                            confirmedCount === 1 ? "confirmado" : "confirmados"
                          }`
                        : null,
                      rumorCount > 0
                        ? `${rumorCount} ${
                            rumorCount === 1 ? "rumor" : "rumores"
                          }`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onGoToTransfers}
                  className="text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
                >
                  Ver aba Transferências →
                </button>
              </div>

              <ul className="divide-y divide-white/[0.06] bg-[#11141B]/75 border border-white/[0.08]">
                {activeEdition.transfers.map((tr: RecapTransferEntry) => {
                  const isRumor = tr.verification === "rumor";
                  const rowBody = (
                    <div className="flex items-start justify-between gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                              isRumor
                                ? "bg-amber-500/15 text-amber-300 border-amber-400/35"
                                : "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                            }`}
                          >
                            {isRumor ? (
                              <HelpCircle className="w-2.5 h-2.5" />
                            ) : (
                              <CheckCircle2 className="w-2.5 h-2.5" />
                            )}
                            <span>{tr.statusLabel}</span>
                          </span>
                          {tr.scope !== "avai" && (
                            <ScopePill scope={tr.scope} />
                          )}
                          <span className="text-xs text-[#64748B]">
                            {tr.handle || tr.source}
                          </span>
                        </div>

                        <p className="text-sm font-medium text-[#E2E8F0] leading-snug">
                          <span
                            aria-hidden="true"
                            className="mono text-[#64748B] mr-2"
                          >
                            -
                          </span>
                          {tr.headline}
                        </p>

                        {tr.detail && (
                          <p className="text-xs text-[#94A3B8] leading-relaxed pl-4">
                            {tr.detail}
                          </p>
                        )}
                      </div>

                      <span className="text-xs text-[#64748B] shrink-0 tabular mt-0.5">
                        {tr.timeLabel}
                      </span>
                    </div>
                  );

                  return (
                    <li key={tr.id}>
                      {tr.newsId || tr.url ? (
                        <button
                          type="button"
                          onClick={() => openLinkedNews(tr.newsId, tr.url)}
                          className="w-full text-left hover:bg-white/[0.03] transition-colors"
                        >
                          {rowBody}
                        </button>
                      ) : tr.playerId ? (
                        <Link
                          href={`/atleta/${tr.playerId}`}
                          className="block hover:bg-white/[0.03] transition-colors"
                        >
                          {rowBody}
                        </Link>
                      ) : (
                        rowBody
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Rodapé Editorial de Transparência */}
      <footer className="px-5 sm:px-7 py-3.5 border-t border-white/[0.07] bg-[#090B0E]/60 text-[11px] text-[#64748B] flex flex-wrap items-center justify-between gap-2">
        <span>
          Cobertura: Avaí, Catarinense, Série C e Copa do Brasil
        </span>
        <span>
          Fontes atribuídas · Rumores sinalizados separadamente
        </span>
      </footer>
    </article>
  );
}
