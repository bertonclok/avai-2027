"use client";

import { useMemo, useState } from "react";
import { ExternalLink, ArrowLeft } from "lucide-react";
import { NewsItem } from "@/types/avai";
import { AvaiCrest } from "@/components/AvaiCrest";

type NewsTab = "ultimas" | "clube" | "mercado" | "torcida";

interface NewsReaderViewProps {
  news: NewsItem[];
  initialIndex?: number;
  onBack: () => void;
}

export function NewsReaderView({
  news,
  initialIndex = 0,
  onBack,
}: NewsReaderViewProps) {
  const [tab, setTab] = useState<NewsTab>("ultimas");
  const [selectedId, setSelectedId] = useState<string | null>(
    news[initialIndex]?.id || news[0]?.id || null
  );

  const filtered = useMemo(() => {
    if (tab === "ultimas") return news;
    if (tab === "clube") {
      return news.filter(
        (n) =>
          n.channel === "oficial" ||
          n.category === "oficial" ||
          n.category === "treino" ||
          n.category === "dm"
      );
    }
    if (tab === "mercado") {
      return news.filter(
        (n) => n.category === "mercado" || n.category === "rumor"
      );
    }
    return news.filter((n) => n.channel === "x" || n.channel === "instagram");
  }, [news, tab]);

  const active =
    filtered.find((n) => n.id === selectedId) || filtered[0] || news[0];

  const tabs: { id: NewsTab; label: string }[] = [
    { id: "ultimas", label: "Últimas" },
    { id: "clube", label: "Clube" },
    { id: "mercado", label: "Mercado" },
    { id: "torcida", label: "X e Setoristas" },
  ];

  return (
    <div className="space-y-4">
      {/* Breadcrumb + Sub-abas estilo FIFA 18 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Central</span>
          </button>
          <span className="text-xs text-[#64748B]">/</span>
          <h1 className="display text-lg font-bold text-white">Notícias</h1>
        </div>

        <div className="flex items-center gap-1 bg-[#0E1117] border border-white/10 p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setSelectedId(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-[#F4F6F9] text-[#090B0E]"
                  : "text-[#8A94A6] hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split Reader FIFA 18 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[540px]">
        <aside className="lg:col-span-4 rn-surface divide-y divide-white/[0.07] max-h-[620px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-6 text-xs text-[#7E8796]">
              Nenhuma publicação nesta categoria.
            </div>
          ) : (
            filtered.map((item) => {
              const isSel = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full p-4 text-left transition-colors ${
                    isSel
                      ? "bg-[#0B5ED7] text-white"
                      : "hover:bg-white/[0.03] text-[#CBD5E1]"
                  }`}
                >
                  <div className="text-sm font-bold leading-snug">
                    {item.title}
                  </div>
                  <div
                    className={`text-xs mt-1.5 flex items-center justify-between tabular ${
                      isSel ? "text-white/80" : "text-[#64748B]"
                    }`}
                  >
                    <span className="truncate">
                      {item.handle || item.source}
                    </span>
                    <span className="shrink-0">{item.timeLabel}</span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        <article className="lg:col-span-8 rn-surface-deep p-6 sm:p-8 flex flex-col justify-between gap-8">
          {active ? (
            <>
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div className="flex items-center gap-3">
                    <AvaiCrest size={28} />
                    <div>
                      <div className="text-xs font-bold text-[#60A5FA]">
                        {active.source}
                      </div>
                      {active.handle && (
                        <div className="text-[11px] text-[#7E8796]">
                          {active.handle}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-[#7E8796] tabular">
                    {active.timeLabel}
                  </span>
                </div>

                <h2 className="display text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {active.title}
                </h2>

                {active.summary && (
                  <p className="text-base text-[#CBD5E1] leading-relaxed">
                    {active.summary}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={onBack}
                  className="text-xs text-[#94A3B8] hover:text-white transition-colors"
                >
                  ← Voltar para Central
                </button>

                <a
                  href={active.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B5ED7] hover:bg-[#146BE8] text-white text-xs font-bold transition-colors"
                >
                  <span>Abrir matéria original</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </>
          ) : (
            <div className="text-sm text-[#7E8796]">
              Selecione uma notícia à esquerda.
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
