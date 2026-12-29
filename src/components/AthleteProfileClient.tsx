"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Play } from "lucide-react";
import { CompetitionKey, Player } from "@/types/avai";
import { AvaiCrest } from "@/components/AvaiCrest";
import { PlayerCard } from "@/components/PlayerCard";

interface AthleteProfileClientProps {
  player: Player;
  teammates: Player[];
}

export function AthleteProfileClient({
  player,
  teammates,
}: AthleteProfileClientProps) {
  const [comp, setComp] = useState<CompetitionKey>("geral");
  const st = player.stats[comp];

  const ratingPoints = player.matchRatings;

  return (
    <div className="min-h-screen">
      {/* Header unificado Ressacada Night (sem técnico!) */}
      <header className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-5 pb-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <AvaiCrest size={34} />
          <span className="display text-2xl font-bold leading-none text-white">
            AVAÍ <span className="text-[#3B82F6] font-semibold">stats</span>
          </span>
        </Link>

        <Link
          href="/?tab=elenco"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao Elenco</span>
        </Link>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 pb-12 space-y-5">
        {/* Hero */}
        <section className="rn-surface p-6 flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="space-y-4 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="text-[#60A5FA]">{player.position}</span>
              {player.exception && (
                <span className="px-2 py-0.5 bg-[#F59E0B]/15 text-[#FCD34D]">
                  {player.exception}
                </span>
              )}
              {player.baseCategory === "formado_cfa" && (
                <span className="px-2 py-0.5 bg-[#0B5ED7]/20 text-[#93C5FD]">
                  Formado no CFA
                </span>
              )}
              {player.baseCategory === "jovem_contratado" && (
                <span className="px-2 py-0.5 bg-white/10 text-[#CBD5E1]">
                  Jovem Contratado
                </span>
              )}
            </div>

            <h1 className="display text-3xl sm:text-4xl font-bold text-white leading-tight">
              {player.name}
            </h1>

            {player.bio && (
              <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-2xl">
                {player.bio}
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 text-xs tabular">
              <div>
                <div className="text-[#64748B]">Nascimento</div>
                <div className="font-semibold text-white mt-0.5">
                  {player.born || (player.age ? `${player.age} anos` : "—")}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Altura / Pé</div>
                <div className="font-semibold text-white mt-0.5">
                  {player.heightCm
                    ? `${(player.heightCm / 100).toFixed(2).replace(".", ",")} m`
                    : "—"}
                  {player.foot ? ` (${player.foot})` : ""}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Clube anterior</div>
                <div className="font-semibold text-white mt-0.5">
                  {player.previousClub || "—"}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Contrato</div>
                <div className="font-semibold text-white mt-0.5">
                  {player.contractUntil || "—"}
                </div>
              </div>
            </div>

            {/* Redes Sociais */}
            {(player.socials?.instagram || player.socials?.x) && (
              <div className="flex items-center gap-3 pt-1">
                {player.socials.instagram && (
                  <a
                    href={player.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B0D12] border border-white/10 text-xs text-[#CBD5E1] hover:text-white"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {player.socials.x && (
                  <a
                    href={player.socials.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B0D12] border border-white/10 text-xs text-[#CBD5E1] hover:text-white"
                  >
                    <span>X</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="shrink-0 mx-auto md:mx-0">
            <PlayerCard player={player} variant="full" />
          </div>
        </section>

        {/* Estatísticas por competição + Gráfico de Notas (linhas retas + pontos quadrados) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-7 rn-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display text-lg font-bold text-white">
                Estatísticas 2027
              </h2>
              <div className="inline-flex bg-[#0B0D12] border border-white/10 p-0.5 text-xs">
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
                    onClick={() => setComp(k)}
                    className={`px-2.5 py-1 font-semibold ${
                      comp === k
                        ? "bg-[#0B5ED7] text-white"
                        : "text-[#7E8796] hover:text-white"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular">
              {[
                ["Jogos", String(st.matches)],
                ["Titular", String(st.starts)],
                ["Minutos", `${st.minutes}'`],
                ["Nota média", st.avgRating !== null ? st.avgRating.toFixed(1) : "—"],
                ["Gols", String(st.goals)],
                ["Assistências", String(st.assists)],
                ["Finalizações", String(st.shots)],
                ["No alvo", String(st.shotsOnTarget)],
                ["Passes decisivos", String(st.keyPasses)],
                [
                  "Acerto de passe",
                  st.passAccuracy !== null ? `${st.passAccuracy}%` : "—",
                ],
                ["Desarmes", String(st.tackles)],
                ["Interceptações", String(st.interceptions)],
                [
                  "Duelos ganhos",
                  st.duelsWonPct !== null ? `${st.duelsWonPct}%` : "—",
                ],
                ["Defesas / SG", `${st.saves} / ${st.cleanSheets}`],
                ["Amarelos", String(st.yellowCards)],
                ["Vermelhos", String(st.redCards)],
              ].map(([label, val]) => (
                <div key={label} className="rn-surface-deep p-3">
                  <div className="text-[11px] text-[#64748B]">{label}</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {val}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Evolução de Nota por Partida (Straight line + square points) */}
          <section className="lg:col-span-5 rn-surface p-5 flex flex-col justify-between gap-4">
            <h2 className="display text-lg font-bold text-white">
              Nota por Partida
            </h2>

            {ratingPoints.length === 0 ? (
              <div className="rn-surface-deep p-6 text-xs text-[#7E8796] flex-1 flex items-center justify-center text-center">
                Sem partidas oficiais disputadas em 2027. As notas entram automaticamente após a estreia em 10/01.
              </div>
            ) : (
              <div className="space-y-4">
                <svg
                  viewBox="0 0 360 150"
                  className="w-full h-40 rn-surface-deep p-2"
                >
                  {[5, 6, 7, 8, 9].map((v) => {
                    const y = 135 - ((v - 4) / 6) * 115;
                    return (
                      <g key={v}>
                        <line
                          x1="28"
                          y1={y}
                          x2="348"
                          y2={y}
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="1"
                        />
                        <text
                          x="4"
                          y={y + 3}
                          fill="#64748B"
                          fontSize="9"
                        >
                          {v}
                        </text>
                      </g>
                    );
                  })}
                  <polyline
                    fill="none"
                    stroke="#0B5ED7"
                    strokeWidth="2"
                    points={ratingPoints
                      .map((m, idx) => {
                        const x =
                          ratingPoints.length === 1
                            ? 188
                            : 36 + (idx / (ratingPoints.length - 1)) * 304;
                        const y = 135 - ((m.rating - 4) / 6) * 115;
                        return `${x},${y}`;
                      })
                      .join(" ")}
                  />
                  {ratingPoints.map((m, idx) => {
                    const x =
                      ratingPoints.length === 1
                        ? 188
                        : 36 + (idx / (ratingPoints.length - 1)) * 304;
                    const y = 135 - ((m.rating - 4) / 6) * 115;
                    return (
                      <rect
                        key={m.matchId}
                        x={x - 3.5}
                        y={y - 3.5}
                        width="7"
                        height="7"
                        fill="#F4F6F9"
                        stroke="#0B5ED7"
                        strokeWidth="1.5"
                      />
                    );
                  })}
                </svg>

                <div className="divide-y divide-white/[0.06] text-xs tabular">
                  {ratingPoints.map((m) => (
                    <div
                      key={m.matchId}
                      className="py-2 flex items-center justify-between"
                    >
                      <span className="text-[#CBD5E1]">
                        {m.date} {m.opponent} ({m.score})
                      </span>
                      <span className="font-bold text-white">
                        {m.rating.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Histórico de Clubes + Vídeos "Currículo" no YouTube */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-6 rn-surface p-5 space-y-4">
            <h2 className="display text-lg font-bold text-white">
              Histórico de Clubes
            </h2>
            {player.career && player.career.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {player.career.map((club, idx) => (
                  <div key={`${club}-${idx}`} className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1.5 border ${
                        club.includes("Avaí")
                          ? "bg-[#0B5ED7]/20 border-[#0B5ED7] text-white font-bold"
                          : "bg-[#0B0D12] border-white/[0.08] text-[#CBD5E1]"
                      }`}
                    >
                      {club}
                    </span>
                    {idx < (player.career?.length || 0) - 1 && (
                      <span className="text-[#64748B]">→</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[#7E8796]">
                Histórico em atualização.
              </div>
            )}
          </section>

          <section className="lg:col-span-6 rn-surface p-5 space-y-4">
            <h2 className="display text-lg font-bold text-white">
              Vídeos e Lances (YouTube)
            </h2>
            <div className="divide-y divide-white/[0.07]">
              {(player.videos || []).map((v) => (
                <a
                  key={v.url}
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 flex items-center justify-between gap-3 hover:bg-white/[0.03] px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 bg-[#0B0D12] border border-white/10 flex items-center justify-center text-[#60A5FA] shrink-0">
                      <Play className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {v.title}
                      </div>
                      <div className="text-xs text-[#7E8796]">{v.channel}</div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Outros atletas da posição */}
        {teammates.length > 0 && (
          <section className="rn-surface p-5 space-y-3">
            <h2 className="display text-base font-bold text-white">
              Mesma posição no elenco
            </h2>
            <div className="flex flex-wrap gap-2">
              {teammates.map((t) => (
                <Link
                  key={t.id}
                  href={`/atleta/${t.id}`}
                  className="px-3 py-1.5 bg-[#0B0D12] border border-white/10 hover:border-white/30 text-xs font-semibold text-white transition-colors"
                >
                  {t.name} ({t.position})
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
