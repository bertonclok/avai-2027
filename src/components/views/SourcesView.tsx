"use client";

import React, { useState } from "react";
import { Lock } from "lucide-react";
import { SeasonData } from "@/types/avai";

interface SourcesConfig {
  portals: { name: string; channel: string; url: string }[];
  youtube: { name: string; handle: string; note: string }[];
  socialAccounts: {
    official: { platform: string; handle: string; role: string }[];
    pressAndSetoristas: { platform: string; handle: string; role: string }[];
    fanCommunity: { platform: string; handle: string; role: string }[];
  };
  federations: { name: string; url: string; provides: string }[];
}

interface SourcesViewProps {
  data: SeasonData;
  sources: SourcesConfig;
}

export function SourcesView({ data, sources }: SourcesViewProps) {
  const [pin, setPin] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [sourceName, setSourceName] = useState("Instagram / X");
  const [target, setTarget] = useState<"news" | "torcida">("news");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/manual-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, title, url, source: sourceName, target }),
      });
      const body = await res.json();
      if (!res.ok) {
        setFeedback(body.error || "Não foi possível registrar.");
      } else {
        setFeedback(body.message || "Registro enviado para atualização.");
        setTitle("");
        setUrl("");
      }
    } catch {
      setFeedback("Erro de conexão ao enviar registro.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Fontes Monitoradas */}
      <div className="lg:col-span-7 space-y-4">
        <section className="f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Portais, Federações e YouTube Monitorados
            </span>
            <span className="text-xs text-[#7D8BA1]">
              Coleta automática: 08:00 e 20:00 BRT
            </span>
          </div>
          <div className="p-4 space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Portais e Feeds RSS
              </div>
              <div className="divide-y divide-white/[0.06]">
                {sources.portals.map((p) => (
                  <div
                    key={p.name}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-white font-medium">{p.name}</span>
                    <span className="text-[#7D8BA1] uppercase text-[10px]">
                      {p.channel}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-white/[0.08]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Canais YouTube (Coletivas e Pós-jogo)
              </div>
              <div className="divide-y divide-white/[0.06]">
                {sources.youtube.map((yt) => (
                  <div
                    key={yt.name}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-white font-medium">{yt.name}</span>
                    <span className="text-[#8C9BB2]">{yt.note}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-white/[0.08]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Perfis X e Instagram (Oficiais, Setoristas e Torcida)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  ...sources.socialAccounts.official,
                  ...sources.socialAccounts.pressAndSetoristas,
                  ...sources.socialAccounts.fanCommunity,
                ].map((acc) => (
                  <div
                    key={`${acc.platform}-${acc.handle}`}
                    className="f12-subpanel rounded px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-white font-mono text-[11px]">
                      {acc.handle}
                    </span>
                    <span className="text-[#7D8BA1] text-[11px] truncate">
                      {acc.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Histórico de Coletas */}
        <section className="f12-panel rounded-lg overflow-hidden">
          <div className="f12-panel-header px-4 py-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Histórico de Atualizações
            </span>
          </div>
          <div className="divide-y divide-white/[0.06] text-xs">
            {data.updateLog.slice(0, 8).map((log, idx) => (
              <div
                key={`${log.timestamp}-${idx}`}
                className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="text-white font-medium">{log.note}</span>
                  <div className="text-[11px] text-[#7D8BA1] tabular">
                    Gatilho: {log.trigger} — {log.sourcesChecked} fontes —{" "}
                    {log.newItems} itens
                  </div>
                </div>
                <span className="text-[11px] text-[#7D8BA1] font-mono">
                  {log.timestamp.slice(0, 16).replace("T", " ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Captura Rápida protegida por PIN (Instagram Story / Post fechado do X) */}
      <aside className="lg:col-span-5 f12-panel rounded-lg overflow-hidden">
        <div className="f12-panel-header px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Captura Rápida (X / Instagram)
          </span>
          <Lock className="w-3.5 h-3.5 text-[#7D8BA1]" />
        </div>
        <form onSubmit={handleManualSubmit} className="p-4 space-y-3 text-xs">
          <p className="text-[#8C9BB2] leading-relaxed">
            Saiu um furo em Story do Instagram ou conta fechada no X? Cole aqui com seu PIN para disparar a atualização e registrar direto no painel.
          </p>

          <div className="space-y-1">
            <label className="text-[#CBD5E1] font-medium block">Destino</label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value as "news" | "torcida")}
              className="w-full bg-[#090C11] border border-white/[0.1] rounded px-2.5 py-2 text-white"
            >
              <option value="news">Notícias e Radar (Central)</option>
              <option value="torcida">Sentimento da Torcida (Timeline X)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[#CBD5E1] font-medium block">
              Título ou texto do post
            </label>
            <textarea
              required
              rows={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Cole o texto do post ou resumo do furo..."
              className="w-full bg-[#090C11] border border-white/[0.1] rounded px-2.5 py-2 text-white placeholder:text-[#4B5870]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[#CBD5E1] font-medium block">Fonte / @perfil</label>
              <input
                type="text"
                required
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                className="w-full bg-[#090C11] border border-white/[0.1] rounded px-2.5 py-2 text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[#CBD5E1] font-medium block">PIN</label>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Seu PIN"
                className="w-full bg-[#090C11] border border-white/[0.1] rounded px-2.5 py-2 text-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[#CBD5E1] font-medium block">Link (opcional)</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://x.com/... ou https://instagram.com/..."
              className="w-full bg-[#090C11] border border-white/[0.1] rounded px-2.5 py-2 text-white placeholder:text-[#4B5870]"
            />
          </div>

          {feedback && (
            <div className="p-2.5 rounded bg-[#142238] border border-[#2563EB]/40 text-[#DBEAFE]">
              {feedback}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2 rounded bg-[#1D6FE2] hover:bg-[#175DC0] disabled:opacity-50 text-white font-semibold"
          >
            {submitting ? "Enviando..." : "Registrar no painel"}
          </button>
        </form>
      </aside>
    </div>
  );
}
