"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SeasonData } from "@/types/avai";
import { ClubCrest } from "@/components/AvaiCrest";

type TransferSection = "avai" | "campeonatos" | "comissao";
type TypeFilter = "todos" | "entrada" | "saida" | "renovacao";

interface TransfersViewProps {
  data: SeasonData;
}

export function TransfersView({ data }: TransfersViewProps) {
  const [section, setSection] = useState<TransferSection>("avai");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todos");

  const filteredTransfers = useMemo(() => {
    if (typeFilter === "todos") return data.transfers;
    return data.transfers.filter((t) => t.type === typeFilter);
  }, [data.transfers, typeFilter]);

  const marketNews = useMemo(
    () =>
      data.news.filter(
        (n) =>
          n.category === "mercado" ||
          n.category === "rumor" ||
          /refor|contrat|anuncia|mercado|emprést/i.test(n.title)
      ),
    [data.news]
  );

  const counts = useMemo(
    () => ({
      entradas: data.transfers.filter((t) => t.type === "entrada").length,
      saidas: data.transfers.filter((t) => t.type === "saida").length,
      renovacoes: data.transfers.filter((t) => t.type === "renovacao").length,
    }),
    [data.transfers]
  );

  return (
    <div className="space-y-4">
      {/* Header EA FC 25 Transfer History */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <h1 className="display text-lg font-bold text-white">
            Transferências
          </h1>
          <div className="flex items-center gap-4 text-xs font-semibold">
            {(
              [
                ["avai", "Avaí"],
                ["campeonatos", "Campeonatos"],
                ["comissao", "Comissão"],
              ] as [TransferSection, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSection(k)}
                className={`pb-1 border-b-2 transition-colors ${
                  section === k
                    ? "border-[#0B5ED7] text-white"
                    : "border-transparent text-[#7E8796] hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {section === "avai" && (
          <div className="inline-flex bg-[#0E1117] border border-white/10 p-0.5 text-xs tabular">
            {(
              [
                ["todos", `Todas (${data.transfers.length})`],
                ["entrada", `Entradas (${counts.entradas})`],
                ["saida", `Saídas (${counts.saidas})`],
                ["renovacao", `Permanências (${counts.renovacoes})`],
              ] as [TypeFilter, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTypeFilter(k)}
                className={`px-2.5 py-1 font-semibold ${
                  typeFilter === k
                    ? "bg-[#0B5ED7] text-white"
                    : "text-[#7E8796] hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Aba Avaí — Transfer History rows */}
      {section === "avai" && (
        <div className="rn-surface overflow-hidden">
          <div className="px-5 py-2.5 bg-[#0B0D12] border-b border-white/[0.08] grid grid-cols-12 text-[11px] font-semibold text-[#64748B]">
            <span className="col-span-2">Data</span>
            <span className="col-span-4">Atleta</span>
            <span className="col-span-4 text-center">Movimentação</span>
            <span className="col-span-2 text-right">Status</span>
          </div>

          <div className="divide-y divide-white/[0.07]">
            {filteredTransfers.map((t, idx) => {
              const fromLabel = t.fromClub || (t.type === "entrada" ? t.club || "Mercado" : "Avaí FC");
              const toLabel = t.toClub || (t.type === "saida" ? t.club || "Livre" : "Avaí FC");

              return (
                <div
                  key={t.id}
                  className={`px-5 py-3.5 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 text-xs ${
                    idx === 0 ? "bg-[#141C2B]" : "hover:bg-white/[0.02]"
                  }`}
                >
                  <span className="sm:col-span-2 text-[#7E8796] tabular">
                    {t.date}
                  </span>

                  <div className="sm:col-span-4 flex items-center gap-2.5 min-w-0">
                    <span className="font-bold text-[#60A5FA] w-8 shrink-0">
                      {t.position}
                    </span>
                    {t.playerId ? (
                      <Link
                        href={`/atleta/${t.playerId}`}
                        className="font-bold text-white hover:text-[#60A5FA] truncate"
                      >
                        {t.name}
                      </Link>
                    ) : (
                      <span className="font-bold text-white truncate">
                        {t.name}
                      </span>
                    )}
                  </div>

                  <div className="sm:col-span-4 flex items-center justify-start sm:justify-center gap-2.5 text-[#CBD5E1]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ClubCrest team={fromLabel} size={20} />
                      <span className="truncate max-w-[100px]">{fromLabel}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ClubCrest team={toLabel} size={20} />
                      <span className="truncate max-w-[100px] font-semibold text-white">
                        {toLabel}
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-2 sm:text-right">
                    <span
                      className={`text-xs font-semibold ${
                        t.type === "saida"
                          ? "text-[#94A3B8]"
                          : t.status === "Aguardando BID"
                          ? "text-[#F59E0B]"
                          : "text-[#60A5FA]"
                      }`}
                    >
                      {t.dealType}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Aba Campeonatos — Radar de mercado dos rivais e campeonatos */}
      {section === "campeonatos" && (
        <div className="rn-surface divide-y divide-white/[0.07]">
          {marketNews.length === 0 ? (
            <div className="p-6 text-xs text-[#7E8796]">
              Nenhuma movimentação recente registrada nos campeonatos.
            </div>
          ) : (
            marketNews.slice(0, 15).map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3.5 flex items-baseline justify-between gap-4 hover:bg-white/[0.03] transition-colors"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-semibold text-white">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#60A5FA]">
                    {item.handle || item.source}
                  </div>
                </div>
                <span className="text-xs text-[#64748B] shrink-0 tabular">
                  {item.timeLabel}
                </span>
              </a>
            ))
          )}
        </div>
      )}

      {/* Aba Comissão — Comando 2027 */}
      {section === "comissao" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rn-surface p-5 space-y-2">
            <div className="text-xs text-[#64748B]">Técnico</div>
            <div className="display text-xl font-bold text-white">
              {data.coach.name}
            </div>
            <div className="text-xs text-[#8A94A6]">
              Anunciado em {data.coach.announcedAt}
            </div>
          </div>

          <div className="rn-surface p-5 space-y-2">
            <div className="text-xs text-[#64748B]">Executivo de Futebol</div>
            <div className="display text-xl font-bold text-white">
              {data.coach.executive}
            </div>
            <div className="text-xs text-[#8A94A6]">
              Reformulação do elenco 2027
            </div>
          </div>

          <div className="rn-surface p-5 space-y-2">
            <div className="text-xs text-[#64748B]">Presidente</div>
            <div className="display text-xl font-bold text-white">
              {data.coach.president}
            </div>
            <div className="text-xs text-[#8A94A6]">Gestão 2027</div>
          </div>
        </div>
      )}
    </div>
  );
}
