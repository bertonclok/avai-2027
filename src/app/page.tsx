import React, { Suspense } from "react";
import fs from "node:fs";
import path from "node:path";
import { SeasonData } from "@/types/avai";
import { DashboardClient } from "@/components/DashboardClient";

// ISR: cacheado por 5 minutos na borda da Vercel (custo zero)
// e reflete automaticamente cada commit do GitHub Actions (08h, 20h ou admin).
export const revalidate = 300;

function readLocalSeason(): SeasonData {
  const fullPath = path.join(process.cwd(), "data/season.json");
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw) as SeasonData;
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
  return readLocalSeason();
}

export default async function HomePage() {
  const data = await loadSeasonData();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-[#7E8796]">
          Carregando AVAÍ stats...
        </div>
      }
    >
      <DashboardClient data={data} />
    </Suspense>
  );
}
