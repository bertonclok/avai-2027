"use client";

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { FanPost, SeasonData } from "@/types/avai";

type TopicFilter = "todos" | "mercado" | "escalacao" | "diretoria" | "pos_jogo";

function PostAvatar({ post }: { post: FanPost }) {
  const [imgError, setImgError] = useState(false);
  const initials = post.author
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  if (post.avatarUrl && !imgError) {
    return (
      <img
        src={post.avatarUrl}
        alt={post.author}
        width={38}
        height={38}
        onError={() => setImgError(true)}
        className="w-9 h-9 rounded-full object-cover bg-[#161C27] border border-white/10 shrink-0"
      />
    );
  }

  return (
    <div className="w-9 h-9 rounded-full bg-[#192233] border border-white/10 shrink-0 flex items-center justify-center text-xs font-bold text-[#93C5FD]">
      {initials || "AV"}
    </div>
  );
}

export function FanSentimentView({ data }: { data: SeasonData }) {
  const [topic, setTopic] = useState<TopicFilter>("todos");

  const filteredPosts = useMemo(() => {
    if (topic === "todos") return data.fanPulse.posts;
    return data.fanPulse.posts.filter((p) => p.topic === topic);
  }, [data.fanPulse.posts, topic]);

  const { sentiment, trendingTopics } = data.fanPulse;

  const topics: { id: TopicFilter; label: string }[] = [
    { id: "todos", label: "Todos" },
    { id: "mercado", label: "Mercado" },
    { id: "escalacao", label: "Escalação" },
    { id: "diretoria", label: "Diretoria" },
    { id: "pos_jogo", label: "Pós-jogo" },
  ];

  return (
    <div className="space-y-4">
      {/* Barra superior limpa */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display text-lg font-bold text-white">
          Pulso da Torcida
        </h1>
        <div className="inline-flex bg-[#0E1117] border border-white/10 p-0.5 text-xs">
          {topics.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTopic(t.id)}
              className={`px-2.5 py-1 font-semibold transition-colors ${
                topic === t.id
                  ? "bg-[#0B5ED7] text-white"
                  : "text-[#7E8796] hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline pura estilo X + Termômetro lateral */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rn-surface divide-y divide-white/[0.07]">
          {filteredPosts.length === 0 ? (
            <div className="p-6 text-xs text-[#7E8796]">
              Nenhum post encontrado para este filtro na coleta atual.
            </div>
          ) : (
            filteredPosts.map((post) => (
              <article
                key={post.id}
                className="p-5 flex items-start gap-3.5 hover:bg-white/[0.02] transition-colors"
              >
                <PostAvatar post={post} />

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-white truncate">
                        {post.author}
                      </span>
                      <span className="text-[#60A5FA] truncate">
                        {post.handle}
                      </span>
                    </div>
                    <span className="text-[#64748B] shrink-0 tabular">
                      {post.timeLabel}
                    </span>
                  </div>

                  <p className="text-sm text-[#DCE4F2] leading-relaxed whitespace-pre-line break-words">
                    {post.text}
                  </p>

                  <div className="pt-1 flex items-center justify-between text-[11px] text-[#64748B]">
                    <span className="uppercase">{post.platform}</span>
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#8A94A6] hover:text-white transition-colors"
                    >
                      <span>Abrir original</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Sidebar: Termômetro + Temas em alta */}
        <aside className="lg:col-span-4 space-y-4">
          <section className="rn-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="display text-base font-bold text-white">
                Termômetro 24h
              </h2>
              <span className="text-xs text-[#64748B] tabular">
                {sentiment.sampleSize} posts
              </span>
            </div>

            <div className="space-y-2.5 text-xs tabular">
              {[
                { label: "Otimista", pct: sentiment.positivePct, color: "#10B981" },
                { label: "Neutro", pct: sentiment.neutralPct, color: "#3B82F6" },
                { label: "Crítico", pct: sentiment.criticalPct, color: "#EF4444" },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>{row.label}</span>
                    <span className="font-bold text-white">
                      {row.pct !== null ? `${row.pct}%` : "—"}
                    </span>
                  </div>
                  <div className="h-1 bg-[#0B0D12]">
                    <div
                      className="h-full"
                      style={{
                        width: `${row.pct ?? 0}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {trendingTopics.length > 0 && (
            <section className="rn-surface p-5 space-y-3">
              <h2 className="display text-base font-bold text-white">
                Assuntos em alta
              </h2>
              <div className="divide-y divide-white/[0.06] text-xs tabular">
                {trendingTopics.map((item) => (
                  <div
                    key={item.label}
                    className="py-2 flex items-center justify-between"
                  >
                    <span className="text-[#CBD5E1]">{item.label}</span>
                    <span className="text-[#64748B] font-semibold">
                      {item.mentions}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
