"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Lock, LogOut, RefreshCw, Send } from "lucide-react";
import { SeasonData } from "@/types/avai";
import { AvaiCrest } from "@/components/AvaiCrest";

interface SourceRegistry {
  portals: { name: string; type: string; url: string }[];
  xAccounts: { name: string; handle: string; role: string; feedToNews?: boolean }[];
}

interface AdminClientProps {
  initialAuthenticated: boolean;
  data: SeasonData;
  sources: SourceRegistry;
}

export function AdminClient({
  initialAuthenticated,
  data,
  sources,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Refresh state
  const [refreshPin, setRefreshPin] = useState("");
  const [refreshStatus, setRefreshStatus] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Captura Rápida state
  const [entrySource, setEntrySource] = useState("");
  const [entryUrl, setEntryUrl] = useState("");
  const [entryText, setEntryText] = useState("");
  const [entryTarget, setEntryTarget] = useState<"torcida" | "news">("torcida");
  const [entryMsg, setEntryMsg] = useState<string | null>(null);
  const [entrySending, setEntrySending] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "PIN inválido.");
      }
      setRefreshPin(pin);
      setAuthenticated(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Erro ao entrar.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setPin("");
  };

  const handleTriggerRefresh = async () => {
    const usedPin = refreshPin || pin;
    if (!usedPin) {
      setRefreshStatus("Digite o PIN de confirmação abaixo para disparar a coleta.");
      return;
    }
    setRefreshing(true);
    setRefreshStatus(null);
    try {
      const res = await fetch("/api/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: usedPin }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Falha ao acionar coleta.");
      setRefreshStatus(
        json.message || "Coleta acionada no GitHub Actions! Atualize em ~1 min."
      );
    } catch (err) {
      setRefreshStatus(err instanceof Error ? err.message : "Erro na coleta.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleManualEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const usedPin = refreshPin || pin;
    if (!usedPin) {
      setEntryMsg("Informe o PIN no bloco de Atualização para enviar.");
      return;
    }
    setEntrySending(true);
    setEntryMsg(null);
    try {
      const res = await fetch("/api/manual-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: usedPin,
          title: entryText,
          source: entrySource || "X / Instagram",
          url: entryUrl,
          target: entryTarget,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Falha ao registrar.");
      setEntryMsg(json.message || "Post salvo com sucesso!");
      setEntryText("");
      setEntryUrl("");
    } catch (err) {
      setEntryMsg(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setEntrySending(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-5 pb-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <AvaiCrest size={34} />
          <span className="display text-2xl font-bold leading-none text-white">
            AVAÍ <span className="text-[#3B82F6] font-semibold">stats</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
          {authenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#11141B] border border-white/10 text-xs text-[#94A3B8] hover:text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 pb-12">
        {!authenticated ? (
          <div className="max-w-sm mx-auto mt-16 rn-surface p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#60A5FA]" />
              <h1 className="display text-lg font-bold text-white">
                Painel Administrativo
              </h1>
            </div>
            <form onSubmit={handleLogin} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[#8A94A6]">PIN de acesso</label>
                <input
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#0B5ED7]"
                  placeholder="Digite o PIN"
                />
              </div>
              {authError && <div className="text-[#EF4444]">{authError}</div>}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-[#0B5ED7] hover:bg-[#146BE8] text-white font-bold"
              >
                {authLoading ? "Verificando..." : "Entrar"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-5 mt-4">
            {/* Linha Superior: Atualização + Captura Rápida */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-5 rn-surface p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="display text-base font-bold text-white">
                    Atualização Manual
                  </h2>
                  <span className="text-xs text-[#7E8796] tabular">
                    {new Date(data.meta.lastUpdated).toLocaleString("pt-BR")}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="text-[#8A94A6]">
                    Confirme o PIN para disparo
                  </label>
                  <input
                    type="password"
                    value={refreshPin}
                    onChange={(e) => setRefreshPin(e.target.value)}
                    placeholder="PIN"
                    className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#0B5ED7]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleTriggerRefresh}
                  disabled={refreshing}
                  className="w-full py-2.5 bg-[#0B5ED7] hover:bg-[#146BE8] text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                  />
                  <span>
                    {refreshing ? "Disparando coleta..." : "Atualizar agora"}
                  </span>
                </button>

                {refreshStatus && (
                  <div className="text-xs text-[#60A5FA]">{refreshStatus}</div>
                )}

                <div className="pt-3 border-t border-white/[0.08] space-y-2">
                  <div className="text-xs font-bold text-white">
                    Últimas execuções
                  </div>
                  <div className="divide-y divide-white/[0.06] text-xs tabular">
                    {data.updateLog.slice(0, 5).map((log, i) => (
                      <div
                        key={`${log.timestamp}-${i}`}
                        className="py-2 flex items-center justify-between gap-2 text-[#94A3B8]"
                      >
                        <span className="truncate">{log.note}</span>
                        <span className="shrink-0 text-[#64748B]">
                          {log.trigger}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="lg:col-span-7 rn-surface p-5 space-y-4">
                <h2 className="display text-base font-bold text-white">
                  Captura Rápida (X / Instagram)
                </h2>
                <form onSubmit={handleManualEntry} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={entrySource}
                      onChange={(e) => setEntrySource(e.target.value)}
                      placeholder="Fonte ou @handle"
                      className="bg-[#0B0D12] border border-white/15 px-3 py-2 text-white"
                    />
                    <select
                      value={entryTarget}
                      onChange={(e) =>
                        setEntryTarget(e.target.value as "torcida" | "news")
                      }
                      className="bg-[#0B0D12] border border-white/15 px-3 py-2 text-white"
                    >
                      <option value="torcida">Publicar na Timeline Torcida</option>
                      <option value="news">Publicar em Notícias</option>
                    </select>
                  </div>
                  <input
                    type="url"
                    required
                    value={entryUrl}
                    onChange={(e) => setEntryUrl(e.target.value)}
                    placeholder="Link original do post"
                    className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-white"
                  />
                  <textarea
                    required
                    rows={3}
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    placeholder="Texto do post..."
                    className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-white"
                  />
                  {entryMsg && <div className="text-[#60A5FA]">{entryMsg}</div>}
                  <button
                    type="submit"
                    disabled={entrySending}
                    className="px-4 py-2 bg-[#0B5ED7] hover:bg-[#146BE8] text-white font-bold inline-flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{entrySending ? "Salvando..." : "Salvar post"}</span>
                  </button>
                </form>
              </section>
            </div>

            {/* Fontes Monitoradas (16 contas X + Portais) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-7 rn-surface p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="display text-base font-bold text-white">
                    Contas Monitoradas no X
                  </h2>
                  <span className="text-xs text-[#60A5FA] tabular">
                    {sources.xAccounts.length} perfis
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {sources.xAccounts.map((acc) => (
                    <a
                      key={acc.handle}
                      href={`https://x.com/${acc.handle.replace(/^@/, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rn-surface-deep px-3 py-2.5 flex items-center justify-between gap-2 hover:border-white/25 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">
                          {acc.name}
                        </div>
                        <div className="text-[#60A5FA] truncate">
                          {acc.handle}
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                    </a>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-5 rn-surface p-5 space-y-3">
                <h2 className="display text-base font-bold text-white">
                  Portais e Feeds RSS
                </h2>
                <div className="divide-y divide-white/[0.06] text-xs">
                  {sources.portals.map((p) => (
                    <a
                      key={p.url}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 flex items-center justify-between gap-2 hover:text-white text-[#CBD5E1]"
                    >
                      <span>{p.name}</span>
                      <span className="text-[#64748B]">{p.type}</span>
                    </a>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
