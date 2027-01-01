import type {
  DailyRecap,
  NewsItem,
  RecapEdition,
  RecapNewsEntry,
  RecapScope,
  RecapTransferEntry,
  RecapVerification,
  SeasonData,
  TransferItem,
} from "@/types/avai";

const TIMEZONE = "America/Sao_Paulo";

// Strictly exclude non-football noise, unrelated sports, and static site pages
const EXCLUDE_NOISE_RE =
  /(hava[ií]|xadrez|superliga|v[oô]lei|basquete|nata[cç][aã]o|surfe|t[eê]nis|f[oó]rmula 1|casa de praia|central de s[oó]cios|papai noel|hist[oó]ricas transfer[eê]ncias)/i;

// Core Avaí & ecosystem markers
const AVAI_CORE_RE =
  /(ava[ií]|ressacada|le[aã]o da ilha|azurra|bernardo franco|ari barros|j[uú]lio heerdt|pessi|\bcfa\b)/i;

// Competition & ecosystem markers (only Série C, Catarinense, Copa do Brasil)
const SERIE_C_RE = /(s[eé]rie c|brasileir[aã]o c|terceira divis[aã]o)/i;
const COPA_BRASIL_RE = /(copa do brasil)/i;
const CATARINENSE_RE =
  /(catarinense|estadual|\bfcf\b|barra fc|chapecoense|crici[uú]ma|brusque|figueirense|marc[ií]lio|herc[ií]lio|cambori[uú]|conc[oó]rdia|joinville|carlos renaux|augusto bauer)/i;

// Football context guard for competition-level items that don't mention Avaí directly
const FOOTBALL_CONTEXT_RE =
  /(futebol|clube|time|elenco|t[eé]cnico|zagueiro|volante|atacante|lateral|goleiro|meia|refor[cç]o|contrata|empr[eé]stimo|est[aá]dio|rodada|campeonato|estadual|s[eé]rie c|copa do brasil|balan[cç]o|conselho|torcida|jogo|partida|treino|les[aã]o|bid)/i;

// Distinguishes broad club analysis/roundups from individual transfer moves/rumours
const BROAD_NEWS_RE =
  /(maior quantidade de estrangeiros|da coer[eê]ncia nas contrata[cç][oõ]es|soma \d+ contrata[cç][oõ]es|intensifica contrata[cç][oõ]es|prepara elenco|elogia pr[eé]-temporada|comenta busca por refor[cç]os|j[aá] pode montar time titular|falam sobre expectativas|fala sobre expectativas|apto fisicamente|multa rescis[oó]ria maior)/i;

const TRANSFER_SIGNAL_RE =
  /(oficializa|anuncia a contrata[cç][aã]o|anuncia dois refor[cç]os|anuncia duas contrata[cç][oõ]es|novo refor[cç]o|contrata |empresta |emprestou |por empr[eé]stimo|apresenta .+ como refor[cç]|se despede .+ e encaminha|encaminha acerto|negocia com|sonda |interesse em|alvo do |rescis[aã]o|renova contrato|regularizado no bid)/i;

const CONFIRMED_MOVE_RE =
  /(oficializa|anuncia|anunciado|contrata |contratado|empresta |emprestou |por empr[eé]stimo|novo refor[cç]o|apresenta |chega ao |assinou|fechou|regularizado|no bid|renov)/i;

const RUMOR_SIGNAL_RE =
  /(rumor|sonda|sondagem|negocia|negociando|encaminha|pode contratar|pode fechar|interesse em|especula|alvo do|pr[oó]ximo de|perto de|em conversas|monitora|consulta)/i;

export function toBrtDateKey(iso: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  if (!y || !m || !day) return null;
  return `${y}-${m}-${day}`;
}

export function formatEditionDateLabel(dateKey: string): {
  dateLabel: string;
  shortDateLabel: string;
} {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) {
    return { dateLabel: dateKey, shortDateLabel: dateKey };
  }
  const utcMidday = new Date(Date.UTC(y, m - 1, d, 15, 0, 0));
  const full = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "long",
  }).format(utcMidday);
  const short = `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
  return { dateLabel: full, shortDateLabel: short };
}

export function cleanHeadline(raw: string): { title: string; detail?: string } {
  let text = String(raw || "")
    .replace(/https?:\/\/t\.co\/\S+/gi, "")
    .replace(/\s*\|\s*(ge|nd mais|nsc total|globo esporte)\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return { title: "" };

  // Split long multi-sentence wire blurbs into concise headline + detail
  if (text.length > 125) {
    const sentenceMatch = text.match(/^(.{45,140}?[.!?])\s+(.+)$/);
    if (sentenceMatch) {
      return {
        title: sentenceMatch[1].trim(),
        detail: sentenceMatch[2].trim().slice(0, 180),
      };
    }
  }

  return { title: text };
}

export function detectRecapScope(text: string): RecapScope | null {
  if (!text || EXCLUDE_NOISE_RE.test(text)) return null;

  if (AVAI_CORE_RE.test(text)) return "avai";
  if (SERIE_C_RE.test(text) && FOOTBALL_CONTEXT_RE.test(text)) return "serie_c";
  if (COPA_BRASIL_RE.test(text) && FOOTBALL_CONTEXT_RE.test(text)) {
    return "copa_do_brasil";
  }
  if (CATARINENSE_RE.test(text) && FOOTBALL_CONTEXT_RE.test(text)) {
    return "catarinense";
  }
  return null;
}

export function isTransferRecapNews(item: NewsItem, cleanedTitle: string): boolean {
  if (BROAD_NEWS_RE.test(cleanedTitle)) return false;
  if (item.category === "rumor") {
    return RUMOR_SIGNAL_RE.test(cleanedTitle);
  }
  if (TRANSFER_SIGNAL_RE.test(cleanedTitle)) return true;
  if (
    item.category === "mercado" &&
    /(refor[cç]o|contrata|empr[eé]stimo|anuncia|oficializa|apresenta|despede|rescis[aã]o|renova)/i.test(
      cleanedTitle
    )
  ) {
    return true;
  }
  return false;
}

export function classifyNewsVerification(
  item: NewsItem,
  cleanedTitle: string
): { verification: RecapVerification; statusLabel: string } {
  const hasConfirmed = CONFIRMED_MOVE_RE.test(cleanedTitle);
  const hasRumor = item.category === "rumor" || RUMOR_SIGNAL_RE.test(cleanedTitle);

  if (hasRumor && !hasConfirmed) {
    return {
      verification: "rumor",
      statusLabel: /negocia|encaminha/i.test(cleanedTitle)
        ? "Negociação"
        : "Rumor",
    };
  }
  return {
    verification: "confirmed",
    statusLabel: /empr[eé]stimo|emprest(a|ou)/i.test(cleanedTitle)
      ? "Empréstimo"
      : "Confirmado",
  };
}

function normalizeForDedup(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

const STOP_WORDS = new Set([
  "para",
  "com",
  "dos",
  "das",
  "que",
  "por",
  "uma",
  "mais",
  "sobre",
  "como",
  "pelo",
  "pela",
  "temporada",
  "2027",
  "avai",
  "novo",
  "nova",
]);

function isNearDuplicate(a: string, b: string): boolean {
  const tokA = normalizeForDedup(a);
  const tokB = normalizeForDedup(b);
  if (tokA.length === 0 || tokB.length === 0) return false;
  const setA = new Set(tokA);
  const setB = new Set(tokB);
  let overlap = 0;
  for (const w of setA) {
    if (setB.has(w)) overlap += 1;
  }
  const minSize = Math.min(setA.size, setB.size);
  return minSize > 0 && overlap / minSize >= 0.6;
}

function channelPriority(channel: NewsItem["channel"]): number {
  if (channel === "oficial") return 3;
  if (channel === "portal") return 2;
  return 1;
}

function buildTransferEntryFromRecord(t: TransferItem): RecapTransferEntry | null {
  if (!t.date || !/^\d{4}-\d{2}-\d{2}$/.test(t.date)) return null;

  const isRumor =
    t.type === "rumor" ||
    t.status === "Rumor" ||
    t.status === "Negociando" ||
    t.dealType === "Sondagem";

  const actionVerb =
    t.type === "entrada"
      ? "chega ao Avaí"
      : t.type === "saida"
      ? `deixa o Avaí rumo a ${t.toClub || t.club || "novo clube"}`
      : t.type === "renovacao"
      ? "renova permanência no Avaí"
      : "é monitorado pelo Avaí";

  const clubContext =
    t.type === "entrada" && t.fromClub && t.fromClub !== "Reforço 2027"
      ? ` (ex-${t.fromClub})`
      : "";

  return {
    id: `transfer-${t.id}`,
    headline: `${t.name} (${t.position}) ${actionVerb}${clubContext}`,
    detail: t.note || undefined,
    verification: isRumor ? "rumor" : "confirmed",
    statusLabel: isRumor ? t.status : t.status || t.dealType,
    scope: "avai",
    source: "Registro do Elenco",
    publishedAt: `${t.date}T12:00:00-03:00`,
    timeLabel: formatEditionDateLabel(t.date).shortDateLabel,
    playerId: t.playerId,
  };
}

export function buildDailyRecap(
  data: Pick<SeasonData, "meta" | "news" | "transfers" | "recap">,
  maxEditions = 4
): DailyRecap {
  // If a pre-built, non-empty structured recap already exists in data, use it
  if (
    data.recap &&
    Array.isArray(data.recap.editions) &&
    data.recap.editions.length > 0
  ) {
    return data.recap;
  }

  // Group in-scope news by BRT dateKey
  const byDate = new Map<
    string,
    {
      rawNews: { item: NewsItem; scope: RecapScope; title: string; detail?: string }[];
      transfers: RecapTransferEntry[];
      latestIso: string;
    }
  >();

  const ensureBucket = (dateKey: string, iso: string) => {
    let bucket = byDate.get(dateKey);
    if (!bucket) {
      bucket = { rawNews: [], transfers: [], latestIso: iso };
      byDate.set(dateKey, bucket);
    } else if (new Date(iso).getTime() > new Date(bucket.latestIso).getTime()) {
      bucket.latestIso = iso;
    }
    return bucket;
  };

  for (const item of data.news || []) {
    const { title, detail } = cleanHeadline(item.title);
    if (!title) continue;

    const scope = detectRecapScope(title);
    if (!scope) continue;

    const dateKey = toBrtDateKey(item.publishedAt);
    if (!dateKey) continue;

    const bucket = ensureBucket(dateKey, item.publishedAt);
    bucket.rawNews.push({ item, scope, title, detail });
  }

  // Include dated transfer records that have exact YYYY-MM-DD dates
  for (const t of data.transfers || []) {
    const entry = buildTransferEntryFromRecord(t);
    if (!entry) continue;
    const dateKey = t.date;
    const bucket = ensureBucket(dateKey, entry.publishedAt);
    bucket.transfers.push(entry);
  }

  const sortedDateKeys = Array.from(byDate.keys())
    .sort((a, b) => b.localeCompare(a))
    .slice(0, maxEditions);

  const editions: RecapEdition[] = [];

  for (const dateKey of sortedDateKeys) {
    const bucket = byDate.get(dateKey)!;
    // Prefer Avaí core first, then official/portal over X, then newer timestamp
    const ordered = [...bucket.rawNews].sort((a, b) => {
      const avaiDiff = (b.scope === "avai" ? 1 : 0) - (a.scope === "avai" ? 1 : 0);
      if (avaiDiff !== 0) return avaiDiff;
      const chDiff = channelPriority(b.item.channel) - channelPriority(a.item.channel);
      if (chDiff !== 0) return chDiff;
      return (
        new Date(b.item.publishedAt).getTime() - new Date(a.item.publishedAt).getTime()
      );
    });

    const newsEntries: RecapNewsEntry[] = [];
    const transferEntries: RecapTransferEntry[] = [];

    for (const entry of ordered) {
      const isTransfer = isTransferRecapNews(entry.item, entry.title);
      if (isTransfer) {
        if (transferEntries.some((existing) => isNearDuplicate(existing.headline, entry.title))) {
          continue;
        }
        const { verification, statusLabel } = classifyNewsVerification(
          entry.item,
          entry.title
        );
        transferEntries.push({
          id: `rt-${entry.item.id}`,
          headline: entry.title,
          detail: entry.detail || entry.item.summary,
          verification,
          statusLabel,
          scope: entry.scope,
          source: entry.item.source,
          handle: entry.item.handle,
          url: entry.item.url,
          publishedAt: entry.item.publishedAt,
          timeLabel: entry.item.timeLabel,
          newsId: entry.item.id,
        });
      } else {
        if (newsEntries.some((existing) => isNearDuplicate(existing.title, entry.title))) {
          continue;
        }
        newsEntries.push({
          id: `rn-${entry.item.id}`,
          title: entry.title,
          detail: entry.detail || entry.item.summary,
          scope: entry.scope,
          source: entry.item.source,
          handle: entry.item.handle,
          url: entry.item.url,
          publishedAt: entry.item.publishedAt,
          timeLabel: entry.item.timeLabel,
          newsId: entry.item.id,
        });
      }
    }

    // Merge dated TransferItem entries if not already duplicated by a news headline
    for (const tEntry of bucket.transfers) {
      const playerNamePrefix = tEntry.headline.split("(")[0].trim().toLowerCase();
      const duplicate = transferEntries.find(
        (existing) =>
          isNearDuplicate(existing.headline, tEntry.headline) ||
          (playerNamePrefix.length >= 5 &&
            existing.headline.toLowerCase().includes(playerNamePrefix))
      );
      if (duplicate) {
        if (!duplicate.detail && tEntry.detail) {
          duplicate.detail = tEntry.detail;
        }
        if (!duplicate.playerId && tEntry.playerId) {
          duplicate.playerId = tEntry.playerId;
        }
      } else {
        transferEntries.push(tEntry);
      }
    }

    // Sort transfers: confirmed first, then rumors; Avaí first within each group
    transferEntries.sort((a, b) => {
      const verDiff =
        (a.verification === "confirmed" ? 0 : 1) -
        (b.verification === "confirmed" ? 0 : 1);
      if (verDiff !== 0) return verDiff;
      return (b.scope === "avai" ? 1 : 0) - (a.scope === "avai" ? 1 : 0);
    });

    if (newsEntries.length === 0 && transferEntries.length === 0) continue;

    const { dateLabel, shortDateLabel } = formatEditionDateLabel(dateKey);
    editions.push({
      dateKey,
      dateLabel,
      shortDateLabel,
      updatedAt: bucket.latestIso,
      news: newsEntries,
      transfers: transferEntries,
    });
  }

  return {
    generatedAt: data.meta?.lastUpdated || new Date().toISOString(),
    shift: data.meta?.lastShift === "morning" ? "morning" : "night",
    editions,
  };
}

export interface RecapFreshness {
  state: "fresh" | "recent" | "stale" | "empty";
  daysOld: number | null;
  badgeLabel: string;
  notice?: string;
}

export function getRecapFreshness(
  recap: DailyRecap,
  referenceNow: Date = new Date()
): RecapFreshness {
  const latest = recap.editions[0];
  if (!latest || (latest.news.length === 0 && latest.transfers.length === 0)) {
    return {
      state: "empty",
      daysOld: null,
      badgeLabel: "Sem edição",
      notice:
        "Nenhuma atualização verificada sobre o Avaí ou suas competições foi coletada ainda.",
    };
  }

  const todayKey = toBrtDateKey(referenceNow.toISOString());
  if (!todayKey) {
    return {
      state: "recent",
      daysOld: null,
      badgeLabel: `Edição ${latest.shortDateLabel}`,
    };
  }

  const [ty, tm, td] = todayKey.split("-").map(Number);
  const [ey, em, ed] = latest.dateKey.split("-").map(Number);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const editionUtc = Date.UTC(ey, em - 1, ed);
  const daysOld = Math.max(0, Math.round((todayUtc - editionUtc) / 86_400_000));

  if (daysOld === 0) {
    return {
      state: "fresh",
      daysOld: 0,
      badgeLabel: "Atualizado hoje",
    };
  }

  if (daysOld === 1) {
    return {
      state: "recent",
      daysOld: 1,
      badgeLabel: `Edição de ${latest.shortDateLabel}`,
      notice: `Última edição coletada em ${latest.dateLabel}. Ainda não há coleta publicada para hoje.`,
    };
  }

  return {
    state: "stale",
    daysOld,
    badgeLabel: `Desatualizado · ${latest.shortDateLabel}`,
    notice: `Última edição verificada em ${latest.dateLabel} (há ${daysOld} dias). Nenhuma coleta nova desde então — exibindo apenas dados confirmados.`,
  };
}

export function getScopeLabel(scope: RecapScope): string {
  switch (scope) {
    case "avai":
      return "Avaí";
    case "serie_c":
      return "Série C";
    case "copa_do_brasil":
      return "Copa do Brasil";
    case "catarinense":
      return "Catarinense";
  }
}
