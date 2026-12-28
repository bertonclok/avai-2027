"use client";

import React, { useState } from "react";
import { SeasonData } from "@/types/avai";
import { ExceptionBadge, PositionBadge } from "../PlayerTokens";

interface MarketViewProps {
  data: SeasonData;
}

export function MarketView({ data }: MarketViewProps) {
  const [filter, setFilter] = useState<
    "todos" | "entrada" | "saida" | "renovacao" | "rumor"
  >("todos");

  const filtered = data.transfers.filter(
    (t) => filter === "todos" || t.type === filter
  );

  const exceptions = data.squad.filter((p) => p.exception !== null);
  const arrivalsCount = data.transfers.filter((t) => t.type === "entrada").length;
  const exitsCount = data.transfers.filter((t) => t.type === "saida").length;
  const retainedCount = data.transfers.filter((t) => t.type === "renovacao").length;

  return (
    <div className="space-y-4">
      {/* Resumo da Janela */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular">
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Reforços 2027</div>
          <div className="text-xl font-black text-[#10B981] mt-1">
            {arrivalsCount}
          </div>
        </div>
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Saídas confirmadas</div>
          <div className="text-xl font-black text-[#FB7185] mt-1">
            {exitsCount}
          </div>
        </div>
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Permanências</div>
          <div className="text-xl font-black text-[#60A5FA] mt-1">
            {retainedCount}
          </div>
        </div>
        <div className="f12-panel rounded-lg p-3.5">
          <div className="text-xs text-[#7D8BA1]">Pendências (DM / BID / Cartões)</div>
          <div className="text-xl font-black text-[#FBBF24] mt-1">
            {exceptions.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Tabela de Movimentações */}
        <section className="lg:col-span-8 f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Mercado da Bola 2027
            </span>
            <div className="flex items-center gap-1 text-xs">
              {(
                [
                  ["todos", "Todos"],
                  ["entrada", "Entradas"],
                  ["saida", "Saídas"],
                  ["renovacao", "Permanências"],
                  ["rumor", "Rumores"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  className={`px-2 py-1 rounded ${
                    filter === k
                      ? "bg-[#1D6FE2] text-white font-medium"
                      : "text-[#94A3B8] hover:text-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {filtered.length === 0 ? (
              <div className="p-6 text-xs text-[#7D8BA1] text-center">
                Nenhuma movimentação registrada nesta categoria.
              </div>
            ) : (
              filtered.map((t) => (
                <div
                  key={t.id}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <PositionBadge pos={t.position} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-white">
                          {t.name}
                        </span>
                        <span className="text-[11px] text-[#7D8BA1]">
                          {t.club ? `${t.dealType} — ${t.club}` : t.dealType}
                        </span>
                      </div>
                      <p className="text-xs text-[#94A3B8] mt-0.5">{t.note}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {t.contractUntil && (
                      <span className="text-[11px] text-[#7D8BA1] tabular">
                        Até {t.contractUntil}
                      </span>
                    )}
                    <ExceptionBadge label={t.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Quadro de Exceções: DM, Suspensos, Pendurados e BID */}
        <aside className="lg:col-span-4 f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              DM, BID e Disciplina
            </span>
            <span className="text-xs text-[#7D8BA1] tabular">
              {exceptions.length} alertas
            </span>
          </div>
          <div className="divide-y divide-white/[0.06] max-h-[580px] overflow-y-auto">
            {exceptions.length === 0 ? (
              <div className="p-6 text-xs text-[#7D8BA1] text-center">
                Todo o elenco regularizado e sem baixas no momento.
              </div>
            ) : (
              exceptions.map((p) => (
                <div
                  key={p.id}
                  className="px-4 py-2.5 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white flex items-center gap-2">
                      <PositionBadge pos={p.position} />
                      <span className="truncate">{p.name}</span>
                    </div>
                    {p.exceptionNote && (
                      <p className="text-[11px] text-[#8C9BB2] mt-1">
                        {p.exceptionNote}
                      </p>
                    )}
                  </div>
                  <ExceptionBadge exception={p.exception} />
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
