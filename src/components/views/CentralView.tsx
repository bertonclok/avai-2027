"use client";

import { useState } from "react";
import { SeasonData } from "@/types/avai";
import { AvaiCrest, ClubCrest } from "@/components/AvaiCrest";

interface CentralViewProps {
  data: SeasonData;
  onOpenNews: (newsIndex?: number) => void;
  onGoToTorcida: () => void;
  onGoToTable: () => void;
  onGoToMatches: () => void;
}

export function CentralView({
  data,
  onOpenNews,
  onGoToTorcida,
  onGoToTable,
  onGoToMatches,
}: CentralViewProps) {
  const [shift, setShift] = useState<"morning" | "night">(
    data.meta.lastShift === "morning" ? "morning" : "night"
  );
  const [tableComp, setTableComp] = useState<"catarinense" | "serie_c">("catarinense");

  const activeBrief = shift === "morning" ? data.briefing.morning : data.briefing.night;
  const nextMatch =
    data.matches.find((m) => m.status === "agendado") || data.matches[0];
  const featuredNews = data.news[0];
  const newsList = data.news.slice(0, 5);
  const latestFanPosts = data.fanPulse.posts.slice(0, 3);
  const standings = data.standings[tableComp].slice(0, 6);

  const briefDate = activeBrief.updatedAt
    ? new Date(activeBrief.updatedAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      })
    : "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* COLUNA ESQUERDA (6 cols) */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        {/* Linha Superior: Resumo 08h/20h + Próximo Jogo lado a lado */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <section className="sm:col-span-7 rn-surface p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex bg-[#090B0E] border border-white/10 p-0.5 text-xs">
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
              <span className="text-xs text-[#7E8796] tabular">{briefDate}</span>
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-white leading-snug">
                {activeBrief.headline}
              </p>
              {activeBrief.bullets[0] && (
                <p className="text-xs text-[#94A3B8] leading-relaxed line-clamp-2">
                  {activeBrief.bullets[0]}
                </p>
              )}
            </div>
          </section>

          {/* Próximo Jogo */}
          {nextMatch && (
            <button
              type="button"
              onClick={onGoToMatches}
              className="sm:col-span-5 rn-surface rn-interactive p-4 flex flex-col justify-between gap-3 text-left"
            >
              <div className="flex items-center justify-between text-xs text-[#7E8796]">
                <span>{nextMatch.competition}</span>
                <span className="tabular">{nextMatch.date}</span>
              </div>

              <div className="flex items-center justify-between gap-2 py-1">
                <div className="flex items-center gap-2 min-w-0">
                  <ClubCrest team={nextMatch.homeTeam} size={22} />
                  <span className="text-sm font-bold text-white truncate">
                    {nextMatch.homeTeam}
                  </span>
                </div>
                <span className="text-xs text-[#64748B] shrink-0">×</span>
                <div className="flex items-center gap-2 min-w-0 justify-end">
                  <span className="text-sm font-bold text-white truncate">
                    {nextMatch.awayTeam}
                  </span>
                  <ClubCrest team={nextMatch.awayTeam} size={22} />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#7E8796] tabular gap-2">
                <span>{nextMatch.time}</span>
                <span className="truncate">{nextMatch.venue}</span>
              </div>
            </button>
          )}
        </div>

        {/* Bloco Grande: NOTÍCIAS (abre Leitor FIFA 18) */}
        <section className="rn-surface-deep p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="display text-xl font-bold text-white">Notícias</h2>
              <button
                type="button"
                onClick={() => onOpenNews(0)}
                className="text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
              >
                Abrir →
              </button>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {newsList.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenNews(idx)}
                  className="w-full py-3 flex items-baseline justify-between gap-4 text-left hover:bg-white/[0.03] px-2 -mx-2 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div
                      className={`${
                        idx === 0
                          ? "text-base font-bold text-white"
                          : "text-sm font-medium text-[#CBD5E1]"
                      } leading-snug line-clamp-2`}
                    >
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {item.handle || item.source}
                    </div>
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0 tabular">
                    {item.timeLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* COLUNA DIREITA (6 cols) */}
      <div className="lg:col-span-6 flex flex-col gap-4">
        {/* Destaque Principal */}
        {featuredNews && (
          <button
            type="button"
            onClick={() => onOpenNews(0)}
            className="rn-surface rn-interactive p-5 flex items-center justify-between gap-5 text-left min-h-[146px]"
          >
            <div className="space-y-2 min-w-0">
              <div className="text-xs font-semibold text-[#60A5FA]">
                {featuredNews.handle || featuredNews.source}
              </div>
              <h2 className="display text-2xl font-bold text-white leading-tight line-clamp-2">
                {featuredNews.title}
              </h2>
              <div className="text-xs text-[#7E8796] tabular">
                {featuredNews.timeLabel}
              </div>
            </div>
            <AvaiCrest size={56} className="hidden sm:block" />
          </button>
        )}

        {/* Linha Inferior: Pulso da Torcida + Tabela */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
          {/* Pulso da Torcida */}
          <section className="rn-surface p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="display text-base font-bold text-white">
                  Pulso da torcida
                </h3>
                <button
                  type="button"
                  onClick={onGoToTorcida}
                  className="text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
                >
                  Timeline →
                </button>
              </div>

              <div className="divide-y divide-white/[0.07]">
                {latestFanPosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={onGoToTorcida}
                    className="w-full py-2.5 space-y-1 text-left hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-[#60A5FA] truncate">
                        {post.handle}
                      </span>
                      <span className="text-[#64748B] shrink-0 tabular">
                        {post.timeLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#DCE4F2] leading-relaxed line-clamp-2">
                      {post.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Tabela */}
          <section className="rn-surface p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onGoToTable}
                  className="display text-base font-bold text-white hover:text-[#60A5FA] transition-colors"
                >
                  Tabela
                </button>
                <div className="inline-flex bg-[#090B0E] border border-white/10 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setTableComp("catarinense")}
                    className={`px-2 py-0.5 font-semibold ${
                      tableComp === "catarinense"
                        ? "bg-[#0B5ED7] text-white"
                        : "text-[#7E8796] hover:text-white"
                    }`}
                  >
                    SC
                  </button>
                  <button
                    type="button"
                    onClick={() => setTableComp("serie_c")}
                    className={`px-2 py-0.5 font-semibold ${
                      tableComp === "serie_c"
                        ? "bg-[#0B5ED7] text-white"
                        : "text-[#7E8796] hover:text-white"
                    }`}
                  >
                    Série C
                  </button>
                </div>
              </div>

              <div className="divide-y divide-white/[0.06] text-xs tabular">
                <div className="pb-1.5 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>Clube</span>
                  <div className="flex gap-4">
                    <span className="w-4 text-right">J</span>
                    <span className="w-5 text-right">PTS</span>
                  </div>
                </div>
                {standings.map((row) => (
                  <button
                    key={row.team}
                    type="button"
                    onClick={onGoToTable}
                    className={`w-full py-2 flex items-center justify-between text-left hover:bg-white/[0.02] ${
                      row.isAvai ? "font-bold text-white" : "text-[#94A3B8]"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3.5 text-[#64748B] shrink-0">
                        {row.pos}
                      </span>
                      <ClubCrest team={row.team} size={18} />
                      <span className="truncate">{row.team}</span>
                    </div>
                    <div className="flex gap-4 shrink-0">
                      <span className="w-4 text-right">{row.played}</span>
                      <span className="w-5 text-right font-bold text-white">
                        {row.pts}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
