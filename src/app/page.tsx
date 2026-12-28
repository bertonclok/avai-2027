import React, { Suspense } from "react";
import fs from "node:fs";
import path from "node:path";
import { SeasonData } from "@/types/avai";
import { DashboardClient } from "@/components/DashboardClient";

// ISR: cacheado por 5 minutos na borda da Vercel (custo zero para visitantes)
// e reflete automaticamente cada commit do GitHub Actions (08h, 20h ou botão Atualizar).
export const revalidate = 300;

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

function readLocalJson<T>(relativePath: string): T {
  const fullPath = path.join(process.cwd(), relativePath);
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw) as T;
}

async function loadSeasonData(): Promise<SeasonData> {
  const repo = process.env.GITHUB_REPO || "bertonclok/avai-2027";
  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/${repo}/main/data/season.json`,
      { next: { revalidate: 300 } }
    );
    if (res.ok) {
      return (await res.json()) as SeasonData;
    }
  } catch {
    // fallback para arquivo local empacotado
  }
  return readLocalJson<SeasonData>("data/season.json");
}

export default async function HomePage() {
  const [data, sources] = await Promise.all([
    loadSeasonData(),
    Promise.resolve(readLocalJson<SourcesConfig>("data/sources.json")),
  ]);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-[#7D8BA1]">
          Carregando Avaí 2027...
        </div>
      }
    >
      <DashboardClient data={data} sources={sources} />
    </Suspense>
  );
}
