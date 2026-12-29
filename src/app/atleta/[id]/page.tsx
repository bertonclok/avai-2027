import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { SeasonData } from "@/types/avai";
import { AthleteProfileClient } from "@/components/AthleteProfileClient";

export const revalidate = 300;

async function getSeasonData(): Promise<SeasonData> {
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
    // fallback local
  }
  const filePath = path.join(process.cwd(), "data", "season.json");
  const raw = await readFile(filePath, "utf-8");
  return JSON.parse(raw) as SeasonData;
}

export default async function AthletePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getSeasonData();
  const player = data.squad.find((p) => p.id === id);

  if (!player) {
    notFound();
  }

  const teammates = data.squad.filter(
    (p) => p.id !== player.id && p.position === player.position
  );

  return <AthleteProfileClient player={player} teammates={teammates} />;
}
