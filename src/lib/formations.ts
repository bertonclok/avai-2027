import { FormationName, Player, PositionCode } from "@/types/avai";

export interface FormationSlot {
  role: PositionCode;
  sector: "ATA" | "MEI" | "DEF";
  x: number;
  y: number;
}

export const FORMATIONS: Record<FormationName, FormationSlot[]> = {
  "4-2-3-1": [
    { role: "GOL", sector: "DEF", x: 50, y: 90.5 },
    { role: "LD", sector: "DEF", x: 83, y: 72.5 },
    { role: "ZAG", sector: "DEF", x: 63, y: 76.5 },
    { role: "ZAG", sector: "DEF", x: 37, y: 76.5 },
    { role: "LE", sector: "DEF", x: 17, y: 72.5 },
    { role: "VOL", sector: "MEI", x: 37, y: 55.5 },
    { role: "VOL", sector: "MEI", x: 63, y: 55.5 },
    { role: "PD", sector: "ATA", x: 81, y: 34.5 },
    { role: "MEI", sector: "MEI", x: 50, y: 38.0 },
    { role: "PE", sector: "ATA", x: 19, y: 34.5 },
    { role: "ATA", sector: "ATA", x: 50, y: 14.5 },
  ],
  "4-3-3": [
    { role: "GOL", sector: "DEF", x: 50, y: 90.5 },
    { role: "LD", sector: "DEF", x: 83, y: 73.0 },
    { role: "ZAG", sector: "DEF", x: 63, y: 76.5 },
    { role: "ZAG", sector: "DEF", x: 37, y: 76.5 },
    { role: "LE", sector: "DEF", x: 17, y: 73.0 },
    { role: "VOL", sector: "MEI", x: 50, y: 57.5 },
    { role: "MEI", sector: "MEI", x: 71, y: 45.0 },
    { role: "PD", sector: "ATA", x: 80, y: 22.0 },
    { role: "MEI", sector: "MEI", x: 29, y: 45.0 },
    { role: "PE", sector: "ATA", x: 20, y: 22.0 },
    { role: "ATA", sector: "ATA", x: 50, y: 14.5 },
  ],
  "4-4-2": [
    { role: "GOL", sector: "DEF", x: 50, y: 90.5 },
    { role: "LD", sector: "DEF", x: 83, y: 73.0 },
    { role: "ZAG", sector: "DEF", x: 63, y: 76.5 },
    { role: "ZAG", sector: "DEF", x: 37, y: 76.5 },
    { role: "LE", sector: "DEF", x: 17, y: 73.0 },
    { role: "VOL", sector: "MEI", x: 38, y: 52.0 },
    { role: "VOL", sector: "MEI", x: 62, y: 52.0 },
    { role: "PD", sector: "MEI", x: 83, y: 43.0 },
    { role: "ATA", sector: "ATA", x: 63, y: 18.0 },
    { role: "PE", sector: "MEI", x: 17, y: 43.0 },
    { role: "ATA", sector: "ATA", x: 37, y: 18.0 },
  ],
  "3-5-2": [
    { role: "GOL", sector: "DEF", x: 50, y: 90.5 },
    { role: "LD", sector: "MEI", x: 85, y: 52.0 },
    { role: "ZAG", sector: "DEF", x: 73, y: 76.0 },
    { role: "ZAG", sector: "DEF", x: 50, y: 78.5 },
    { role: "ZAG", sector: "DEF", x: 27, y: 76.0 },
    { role: "VOL", sector: "MEI", x: 39, y: 57.0 },
    { role: "VOL", sector: "MEI", x: 61, y: 57.0 },
    { role: "MEI", sector: "MEI", x: 50, y: 38.0 },
    { role: "ATA", sector: "ATA", x: 63, y: 17.5 },
    { role: "LE", sector: "MEI", x: 15, y: 52.0 },
    { role: "ATA", sector: "ATA", x: 37, y: 17.5 },
  ],
};

export const POS_COLORS: Record<PositionCode, string> = {
  GOL: "#D99B26",
  LD: "#2E86DE",
  ZAG: "#2E86DE",
  LE: "#2E86DE",
  VOL: "#1EA866",
  MEI: "#1EA866",
  PD: "#D9414E",
  PE: "#D9414E",
  ATA: "#D9414E",
};

export function effectiveOvr(
  player: Player,
  slotRole: PositionCode
): { ovr: number | null; fit: "exact" | "secondary" | "out" } {
  const fit: "exact" | "secondary" | "out" =
    player.position === slotRole
      ? "exact"
      : player.compatiblePositions.includes(slotRole)
      ? "secondary"
      : "out";

  if (player.ovr === null) {
    return { ovr: null, fit };
  }
  if (fit === "exact") return { ovr: player.ovr, fit };
  if (fit === "secondary") return { ovr: Math.max(50, player.ovr - 2), fit };
  return { ovr: Math.max(46, player.ovr - 11), fit };
}

export function computeTeamRatings(
  lineupIds: string[],
  formation: FormationName,
  playersMap: Record<string, Player>
): {
  ovr: number | null;
  ata: number | null;
  mei: number | null;
  def: number | null;
  fitPct: number;
} {
  const slots = FORMATIONS[formation];
  const buckets: Record<"ATA" | "MEI" | "DEF" | "ALL", number[]> = {
    ATA: [],
    MEI: [],
    DEF: [],
    ALL: [],
  };
  let fitPoints = 0;
  let totalSlots = 0;

  lineupIds.forEach((pid, idx) => {
    const player = playersMap[pid];
    const slot = slots[idx];
    if (!player || !slot) return;
    totalSlots += 1;
    const eff = effectiveOvr(player, slot.role);
    if (eff.fit === "exact") fitPoints += 1;
    else if (eff.fit === "secondary") fitPoints += 0.75;
    else fitPoints += 0.25;

    if (eff.ovr !== null) {
      buckets[slot.sector].push(eff.ovr);
      buckets.ALL.push(eff.ovr);
    }
  });

  const avg = (arr: number[]): number | null =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;

  return {
    ovr: avg(buckets.ALL),
    ata: avg(buckets.ATA),
    mei: avg(buckets.MEI),
    def: avg(buckets.DEF),
    fitPct: totalSlots > 0 ? Math.round((fitPoints / totalSlots) * 100) : 0,
  };
}

export function ratingColor(r: number | null): { bg: string; text: string } {
  if (r === null) return { bg: "#1E2634", text: "#94A3B8" };
  if (r >= 7.5) return { bg: "#10B981", text: "#031F15" };
  if (r >= 7.0) return { bg: "#2563EB", text: "#F4F8FF" };
  return { bg: "#F59E0B", text: "#241400" };
}

export function ovrColor(ovr: number | null): { bg: string; text: string } {
  if (ovr === null) return { bg: "#1E2634", text: "#94A3B8" };
  if (ovr >= 75) return { bg: "#10B981", text: "#031F15" };
  if (ovr >= 70) return { bg: "#2563EB", text: "#F4F8FF" };
  if (ovr >= 64) return { bg: "#F59E0B", text: "#241400" };
  return { bg: "#EF4444", text: "#FFF1F2" };
}

export function formatBRL(value: number | null): string {
  if (value === null) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return isoDate || "A definir";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}
