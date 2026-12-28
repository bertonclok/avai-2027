"use client";

import React, { useState } from "react";
import { ExternalLink } from "lucide-react";
import { SeasonData } from "@/types/avai";
import { F12StatBar } from "../PlayerTokens";

interface FanSentimentViewProps {
  data: SeasonData;
}

export function FanSentimentView({ data }: FanSentimentViewProps) {
  const [topic, setTopic] = useState<
    "todos" | "escalacao" | "mercado" | "diretoria" | "pos_jogo"
  >("todos");

  const posts = data.fanPulse.posts.filter(
    (p) => topic === "todos" || p.topic === topic
  );
  const s = data.fanPulse.sentiment;

  const moodDot = (m: "positivo" | "neutro" | "critico") =>
    m === "positivo"
      ? "bg-[#10B981]"
      : m === "critico"
      ? "bg-[#EF4444]"
      : "bg-[#64748B]";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Timeline Estilo X */}
      <section className="lg:col-span-8 f12-panel rounded-lg overflow-hidden">
        <div className="f12-panel-header px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Sentimento da Torcida
          </span>
          <div className="flex items-center gap-1 text-xs">
            {(
              [
                ["todos", "Todos"],
                ["mercado", "Mercado"],
                ["escalacao", "Escalação"],
                ["diretoria", "Diretoria"],
                ["pos_jogo", "Pós-jogo"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTopic(k)}
                className={`px-2 py-1 rounded ${
                  topic === k
                    ? "bg-[#1D6FE2] text-white font-medium"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-white/[0.07]">
          {posts.length === 0 ? (
            <div className="p-8 text-xs text-[#8C9BB2] text-center space-y-2">
              <p>
                Nenhuma postagem coletada para este filtro na última rodada automática.
              </p>
              <p className="text-[#6E7D96]">
                A coleta diária (08h e 20h) busca menções públicas do Avaí no X/YouTube/portais e você também pode registrar posts específicos na aba Fontes.
              </p>
            </div>
          ) : (
            posts.map((t) => {
              const initials = t.author
                .split(" ")
                .filter(Boolean)
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();
              return (
                <article
                  key={t.id}
                  className="p-4 hover:bg-white/[0.015] transition-colors flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-full bg-[#151D2C] border border-white/10 shrink-0 flex items-center justify-center text-xs font-bold text-[#93C5FD]">
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-semibold text-white truncate">
                          {t.author}
                        </span>
                        <span className="text-xs text-[#6E7D96] truncate">
                          {t.handle}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-xs text-[#6E7D96] tabular">
                        <span
                          className={`w-2 h-2 rounded-full ${moodDot(t.mood)}`}
                          title={`Tom: ${t.mood}`}
                        />
                        <span>{t.timeLabel}</span>
                      </div>
                    </div>
                    <p className="text-sm text-[#DCE4F2] leading-relaxed">
                      {t.text}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-xs text-[#6E7D96]">
                      <span className="uppercase text-[10px] tracking-wider">
                        {t.platform === "x" ? "X / Twitter" : "Instagram"}
                      </span>
                      <a
                        href={t.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#60A5FA] hover:underline"
                      >
                        <span>Abrir original</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Termômetro & Assuntos */}
      <aside className="lg:col-span-4 space-y-4">
        <section className="f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Termômetro 24h
            </span>
            <span className="text-xs text-[#7D8BA1] tabular">
              {s.sampleSize} itens
            </span>
          </div>
          <div className="p-4 space-y-3 text-xs tabular">
            <F12StatBar
              label="Otimista (%)"
              value={s.positivePct}
              accent="#10B981"
            />
            <F12StatBar
              label="Neutro / Informativo (%)"
              value={s.neutralPct}
              accent="#64748B"
            />
            <F12StatBar
              label="Crítico / Cobrança (%)"
              value={s.criticalPct}
              accent="#EF4444"
            />
          </div>
        </section>

        <section className="f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Temas em Alta na Coleta
            </span>
          </div>
          <div className="p-4 divide-y divide-white/[0.06] text-xs">
            {data.fanPulse.trendingTopics.length === 0 ? (
              <div className="text-[#7D8BA1] py-2">
                Os temas aparecem automaticamente conforme a coleta encontra menções.
              </div>
            ) : (
              data.fanPulse.trendingTopics.map((tp) => (
                <div
                  key={tp.label}
                  className="py-2 flex items-center justify-between"
                >
                  <span className="text-[#E2E8F0]">{tp.label}</span>
                  <span className="text-[#7D8BA1] tabular">
                    {tp.mentions} menções
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}
