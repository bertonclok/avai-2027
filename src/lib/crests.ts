export const CLUB_CREST_MAP: Record<string, { src: string; code: string }> = {
  "avaí": { src: "/crests/avai.png", code: "AVA" },
  "avaí fc": { src: "/crests/avai.png", code: "AVA" },
  "avai": { src: "/crests/avai.png", code: "AVA" },
  "barra": { src: "/crests/barra.png", code: "BAR" },
  "barra fc": { src: "/crests/barra.png", code: "BAR" },
  "brusque": { src: "/crests/brusque.png", code: "BRU" },
  "camboriú": { src: "/crests/camboriu.png", code: "CAM" },
  "camboriu": { src: "/crests/camboriu.png", code: "CAM" },
  "chapecoense": { src: "/crests/chapecoense.png", code: "CHA" },
  "concórdia": { src: "/crests/concordia.png", code: "CON" },
  "concordia": { src: "/crests/concordia.png", code: "CON" },
  "criciúma": { src: "/crests/criciuma.png", code: "CRI" },
  "criciuma": { src: "/crests/criciuma.png", code: "CRI" },
  "hercílio luz": { src: "/crests/hercilio-luz.png", code: "HER" },
  "hercilio luz": { src: "/crests/hercilio-luz.png", code: "HER" },
  "marcílio dias": { src: "/crests/marcilio-dias.png", code: "MAR" },
  "marcilio dias": { src: "/crests/marcilio-dias.png", code: "MAR" },
  "santa catarina": { src: "/crests/santa-catarina.png", code: "SCA" },
  "náutico": { src: "/crests/nautico.png", code: "NAU" },
  "nautico": { src: "/crests/nautico.png", code: "NAU" },
  "vitória": { src: "/crests/vitoria.png", code: "VIT" },
  "vitoria": { src: "/crests/vitoria.png", code: "VIT" },
  "torreense / vitória": { src: "/crests/vitoria.png", code: "VIT" },
  "vitória / vasco": { src: "/crests/vitoria.png", code: "VIT" },
  "cruzeiro": { src: "/crests/cruzeiro.png", code: "CRU" },
  "vasco": { src: "/crests/vasco.png", code: "VAS" },
  "operário-pr": { src: "/crests/operario-pr.png", code: "OPE" },
  "grêmio": { src: "/crests/gremio.png", code: "GRE" },
  "grêmio / remo": { src: "/crests/remo.png", code: "REM" },
  "remo": { src: "/crests/remo.png", code: "REM" },
  "deportes quindío": { src: "/crests/quindio.png", code: "QUI" },
  "figueirense": { src: "/crests/figueirense.png", code: "FIG" },
  "ituano / náutico": { src: "/crests/nautico.png", code: "NAU" },
};

export function getClubCrest(teamName: string | null | undefined): {
  src: string | null;
  code: string;
} {
  if (!teamName) return { src: null, code: "—" };
  const key = teamName.trim().toLowerCase();
  if (CLUB_CREST_MAP[key]) return CLUB_CREST_MAP[key];

  for (const [k, v] of Object.entries(CLUB_CREST_MAP)) {
    if (key.includes(k)) return v;
  }

  const abbr = teamName
    .replace(/FC|EC|SC|CLUBE|FUTEBOL/gi, "")
    .trim()
    .slice(0, 3)
    .toUpperCase();
  return { src: null, code: abbr || "—" };
}
