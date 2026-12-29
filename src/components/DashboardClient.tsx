"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SeasonData } from "@/types/avai";
import { AvaiCrest } from "@/components/AvaiCrest";
import { CentralView } from "@/components/views/CentralView";
import { NewsReaderView } from "@/components/views/NewsReaderView";
import { ElencoView, ElencoSubView } from "@/components/views/ElencoView";
import { TransfersView } from "@/components/views/TransfersView";
import { NivaldinhoSimulatorView } from "@/components/views/NivaldinhoSimulatorView";
import { FanSentimentView } from "@/components/views/FanSentimentView";

type TabId =
  | "central"
  | "news"
  | "elenco"
  | "transferencias"
  | "nivaldinho"
  | "torcida";

const NAV_TABS: { id: Exclude<TabId, "news">; label: string }[] = [
  { id: "central", label: "Central" },
  { id: "elenco", label: "Elenco" },
  { id: "transferencias", label: "Transferências" },
  { id: "nivaldinho", label: "Nivaldinho Simulator" },
  { id: "torcida", label: "Torcida" },
];

export function DashboardClient({ data }: { data: SeasonData }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const parseTab = (raw: string | null): TabId => {
    if (
      raw === "central" ||
      raw === "news" ||
      raw === "elenco" ||
      raw === "transferencias" ||
      raw === "nivaldinho" ||
      raw === "torcida"
    ) {
      return raw;
    }
    return "central";
  };

  const [activeTab, setActiveTab] = useState<TabId>(() =>
    parseTab(searchParams.get("tab"))
  );
  const [selectedNewsIndex, setSelectedNewsIndex] = useState<number>(0);
  const [elencoSubView, setElencoSubView] = useState<ElencoSubView>("hub");
  const [elencoKey, setElencoKey] = useState<number>(0);

  useEffect(() => {
    setActiveTab(parseTab(searchParams.get("tab")));
  }, [searchParams]);

  const navigate = (tab: TabId) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "central") {
      params.delete("tab");
    } else {
      params.set("tab", tab);
    }
    const qs = params.toString();
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  };

  const openElencoAt = (sub: ElencoSubView) => {
    setElencoSubView(sub);
    setElencoKey((k) => k + 1);
    navigate("elenco");
  };

  const openNewsAt = (index = 0) => {
    setSelectedNewsIndex(index);
    navigate("news");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header minimalista Berriel — APENAS Escudo Real + AVAÍ stats (sem nome do técnico!) */}
      <header className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-5 pb-4">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate("central")}
            className="flex items-center gap-3 text-left group"
          >
            <AvaiCrest size={36} />
            <span className="display text-2xl font-bold leading-none text-white">
              AVAÍ{" "}
              <span className="text-[#3B82F6] font-semibold">stats</span>
            </span>
          </button>
        </div>
      </header>

      {/* Navegação FIFA 14 Trapezoidal — Unificada em todo o app */}
      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6">
        <nav
          aria-label="Navegação principal"
          className="f14-nav px-3 flex items-center gap-1 overflow-x-auto no-scrollbar"
        >
          {NAV_TABS.map((t) => {
            const isActive =
              activeTab === t.id ||
              (activeTab === "news" && t.id === "central");
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (t.id === "elenco") {
                    openElencoAt("hub");
                  } else {
                    navigate(t.id);
                  }
                }}
                className={`f14-tab ${
                  isActive ? "f14-tab-active" : ""
                } px-5 py-2.5 display text-sm font-bold whitespace-nowrap`}
              >
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Conteúdo principal */}
      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-5 flex-1">
        {activeTab === "central" && (
          <CentralView
            data={data}
            onOpenNews={openNewsAt}
            onGoToTorcida={() => navigate("torcida")}
            onGoToTable={() => openElencoAt("table")}
            onGoToMatches={() => openElencoAt("fixtures")}
          />
        )}

        {activeTab === "news" && (
          <NewsReaderView
            news={data.news}
            initialIndex={selectedNewsIndex}
            onBack={() => navigate("central")}
          />
        )}

        {activeTab === "elenco" && (
          <ElencoView
            key={elencoKey}
            data={data}
            initialSubView={elencoSubView}
            onGoToNivaldinho={() => navigate("nivaldinho")}
          />
        )}

        {activeTab === "transferencias" && <TransfersView data={data} />}

        {activeTab === "nivaldinho" && <NivaldinhoSimulatorView data={data} />}

        {activeTab === "torcida" && <FanSentimentView data={data} />}
      </main>
    </div>
  );
}
