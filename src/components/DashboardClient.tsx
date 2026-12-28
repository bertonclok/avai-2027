"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { FormationName, Player, SeasonData } from "@/types/avai";
import { FORMATIONS } from "@/lib/formations";
import { AvaiCrest } from "./AvaiCrest";
import { RefreshModal } from "./RefreshModal";
import { CentralView } from "./views/CentralView";
import { SquadBuilderView } from "./views/SquadBuilderView";
import { StatsPerformanceView } from "./views/StatsPerformanceView";
import { MatchesView } from "./views/MatchesView";
import { MarketView } from "./views/MarketView";
import { FanSentimentView } from "./views/FanSentimentView";
import { SourcesView } from "./views/SourcesView";

type TabId =
  | "central"
  | "builder"
  | "stats"
  | "matches"
  | "market"
  | "torcida"
  | "sources";

const TABS: { id: TabId; label: string }[] = [
  { id: "central", label: "Central" },
  { id: "builder", label: "Montar Escalação" },
  { id: "stats", label: "Desempenho" },
  { id: "matches", label: "Partidas" },
  { id: "market", label: "Mercado" },
  { id: "torcida", label: "Sentimento da Torcida" },
  { id: "sources", label: "Fontes" },
];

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

interface DashboardClientProps {
  data: SeasonData;
  sources: SourcesConfig;
}

export function DashboardClient({ data, sources }: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const playersMap = useMemo(() => {
    const map: Record<string, Player> = {};
    data.squad.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [data.squad]);

  const rawTab = searchParams.get("tab") as TabId | null;
  const activeTab: TabId =
    rawTab && TABS.some((t) => t.id === rawTab) ? rawTab : "central";

  const [shift, setShift] = useState<"morning" | "night">(data.meta.lastShift);
  const [refreshOpen, setRefreshOpen] = useState(false);

  // Estado do Simulador de Escalação sincronizado na URL
  const urlFormation = searchParams.get("form") as FormationName | null;
  const initialFormation: FormationName =
    urlFormation && urlFormation in FORMATIONS
      ? urlFormation
      : data.defaultFormation;

  const urlLineupRaw = searchParams.get("xi");
  const initialLineup = useMemo(() => {
    if (urlLineupRaw) {
      const parts = urlLineupRaw.split(",").filter((id) => Boolean(playersMap[id]));
      if (parts.length === 11) return parts;
    }
    return data.probableStarterIds;
  }, [urlLineupRaw, playersMap, data.probableStarterIds]);

  const [formation, setFormation] = useState<FormationName>(initialFormation);
  const [lineup, setLineup] = useState<string[]>(initialLineup);
  const [builderSelectedPlayerId, setBuilderSelectedPlayerId] = useState<string>(
    data.probableStarterIds[8] ?? data.squad[0]?.id ?? ""
  );

  // Define turno padrão pelo horário local do usuário ao carregar
  useEffect(() => {
    const hour = new Date().getHours();
    setShift(hour >= 5 && hour < 18 ? "morning" : "night");
  }, []);

  function updateUrl(params: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(params).forEach(([k, v]) => {
      if (v === null) next.delete(k);
      else next.set(k, v);
    });
    const qs = next.toString();
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  }

  function navigateTab(tab: string) {
    updateUrl({ tab: tab === "central" ? null : tab });
  }

  function handleChangeFormation(nextForm: FormationName) {
    setFormation(nextForm);
    updateUrl({ tab: "builder", form: nextForm });
  }

  function handleChangeLineup(nextLineup: string[]) {
    setLineup(nextLineup);
    updateUrl({ tab: "builder", form: formation, xi: nextLineup.join(",") });
  }

  function handleResetBuilder() {
    setFormation(data.defaultFormation);
    setLineup(data.probableStarterIds);
    updateUrl({ tab: "builder", form: null, xi: null });
  }

  function handleOpenBuilderWithPlayer(playerId: string) {
    setBuilderSelectedPlayerId(playerId);
    updateUrl({ tab: "builder" });
  }

  const lastTime = data.meta.lastUpdated.slice(11, 16);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Topbar Estilo FIFA 12 */}
      <header className="f12-topbar sticky top-0 z-40">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-6 min-w-0">
            <button
              type="button"
              onClick={() => navigateTab("central")}
              className="py-3 flex items-center gap-2.5 shrink-0"
            >
              <AvaiCrest size={24} />
              <span className="text-sm font-black tracking-tight text-white">
                AVAÍ 2027
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-1 text-xs overflow-x-auto no-scrollbar">
              {TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => navigateTab(t.id)}
                    className={`px-3 py-3.5 border-b-2 whitespace-nowrap transition-colors ${
                      active
                        ? "border-[#2563EB] text-white font-semibold bg-white/[0.03]"
                        : "border-transparent text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0 py-2">
            <span className="hidden sm:inline text-xs text-[#7D8BA1] tabular">
              Coleta {lastTime}
            </span>
            <button
              type="button"
              onClick={() => setRefreshOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D6FE2] hover:bg-[#175DC0] text-white text-xs font-semibold transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        {/* Navegação Mobile horizontal */}
        <nav className="md:hidden bg-[#0F141D] border-t border-white/[0.08] px-3 flex items-center gap-1 text-xs overflow-x-auto no-scrollbar">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => navigateTab(t.id)}
                className={`px-2.5 py-2.5 border-b-2 whitespace-nowrap ${
                  active
                    ? "border-[#2563EB] text-white font-semibold"
                    : "border-transparent text-[#94A3B8]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-3 sm:px-5 py-4">
        {activeTab === "central" && (
          <CentralView
            data={data}
            playersMap={playersMap}
            shift={shift}
            onChangeShift={setShift}
            onNavigateTab={navigateTab}
            onOpenBuilderWithPlayer={handleOpenBuilderWithPlayer}
          />
        )}

        {activeTab === "builder" && (
          <SquadBuilderView
            data={data}
            playersMap={playersMap}
            formation={formation}
            lineup={lineup}
            selectedPlayerId={builderSelectedPlayerId}
            onChangeFormation={handleChangeFormation}
            onChangeLineup={handleChangeLineup}
            onSelectPlayer={setBuilderSelectedPlayerId}
            onReset={handleResetBuilder}
          />
        )}

        {activeTab === "stats" && (
          <StatsPerformanceView
            data={data}
            playersMap={playersMap}
            onOpenBuilderWithPlayer={handleOpenBuilderWithPlayer}
          />
        )}

        {activeTab === "matches" && <MatchesView data={data} />}

        {activeTab === "market" && <MarketView data={data} />}

        {activeTab === "torcida" && <FanSentimentView data={data} />}

        {activeTab === "sources" && (
          <SourcesView data={data} sources={sources} />
        )}
      </main>

      <RefreshModal
        open={refreshOpen}
        onClose={() => setRefreshOpen(false)}
        lastUpdated={data.meta.lastUpdated}
      />
    </div>
  );
}
