import React, { Suspense } from "react";
import fs from "node:fs";
import path from "node:path";
import { SeasonData } from "@/types/avai";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-static";

function readJsonFile<T>(relativePath: string): T {
  const fullPath = path.join(process.cwd(), relativePath);
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw) as T;
}

export default function HomePage() {
  const data = readJsonFile<SeasonData>("data/season.json");
  const sources = readJsonFile<{
    portals: { name: string; channel: string; url: string }[];
    youtube: { name: string; handle: string; note: string }[];
    socialAccounts: {
      official: { platform: string; handle: string; role: string }[];
      pressAndSetoristas: { platform: string; handle: string; role: string }[];
      fanCommunity: { platform: string; handle: string; role: string }[];
    };
    federations: { name: string; url: string; provides: string }[];
  }>("data/sources.json");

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
