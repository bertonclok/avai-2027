import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const SEASON_PATH = path.join(ROOT, "data", "season.json");
const SOURCES_PATH = path.join(ROOT, "data", "sources.json");

// Palavras de contexto para contas curadas do X:
// captura Avaí + rivais diretos + campeonatos (Catarinense, Série C, Copa do Brasil) + mercado
const CONTEXT_REGEX =
  /(ava[ií]|ressacada|le[aã]o|azurra|bernardo franco|ari barros|pessi|catarinense|s[eé]rie c|copa do brasil|barra fc|chapecoense|crici[uú]ma|brusque|figueirense|marc[ií]lio|herc[ií]lio|cambori[uú]|conc[oó]rdia|bid|refor[cç]o|contrata|zagueiro|volante|atacante|lateral|goleiro|escal[aã]|treino|cfa|copinha)/i;

const EXCLUDE_NOISE_REGEX =
  /(hava[ií]|xadrez|superliga|v[oô]lei|basquete|nata[cç][aã]o|surfe|t[eê]nis|f[oó]rmula 1|casa de praia|central de s[oó]cios|papai noel|hist[oó]ricas transfer[eê]ncias)/i;

const RECAP_AVAI_RE =
  /(ava[ií]|ressacada|le[aã]o da ilha|azurra|bernardo franco|ari barros|j[uú]lio heerdt|pessi|\bcfa\b)/i;
const RECAP_SERIE_C_RE = /(s[eé]rie c|brasileir[aã]o c|terceira divis[aã]o)/i;
const RECAP_COPA_RE = /(copa do brasil)/i;
const RECAP_CATARINENSE_RE =
  /(catarinense|estadual|\bfcf\b|barra fc|chapecoense|crici[uú]ma|brusque|figueirense|marc[ií]lio|herc[ií]lio|cambori[uú]|conc[oó]rdia|joinville|carlos renaux|augusto bauer)/i;
const RECAP_FOOTBALL_RE =
  /(futebol|clube|time|elenco|t[eé]cnico|zagueiro|volante|atacante|lateral|goleiro|meia|refor[cç]o|contrata|empr[eé]stimo|est[aá]dio|rodada|campeonato|estadual|s[eé]rie c|copa do brasil|balan[cç]o|conselho|torcida|jogo|partida|treino|les[aã]o|bid)/i;
const RECAP_BROAD_NEWS_RE =
  /(maior quantidade de estrangeiros|da coer[eê]ncia nas contrata[cç][oõ]es|soma \d+ contrata[cç][oõ]es|intensifica contrata[cç][oõ]es|prepara elenco|elogia pr[eé]-temporada|comenta busca por refor[cç]os|j[aá] pode montar time titular|falam sobre expectativas|fala sobre expectativas|apto fisicamente|multa rescis[oó]ria maior)/i;
const RECAP_TRANSFER_RE =
  /(oficializa|anuncia a contrata[cç][aã]o|anuncia dois refor[cç]os|anuncia duas contrata[cç][oõ]es|novo refor[cç]o|contrata |empresta |emprestou |por empr[eé]stimo|apresenta .+ como refor[cç]|se despede .+ e encaminha|encaminha acerto|negocia com|sonda |interesse em|alvo do |rescis[aã]o|renova contrato|regularizado no bid)/i;
const RECAP_CONFIRMED_RE =
  /(oficializa|anuncia|anunciado|contrata |contratado|empresta |emprestou |por empr[eé]stimo|novo refor[cç]o|apresenta |chega ao |assinou|fechou|regularizado|no bid|renov)/i;
const RECAP_RUMOR_RE =
  /(rumor|sonda|sondagem|negocia|negociando|encaminha|pode contratar|pode fechar|interesse em|especula|alvo do|pr[oó]ximo de|perto de|em conversas|monitora|consulta)/i;

function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyCategory(text) {
  const t = text.toLowerCase();
  if (/(dm|lesão|lesao|departamento médico|contund|machuc|transição física|cirurgia)/.test(t)) return "dm";
  if (/(rumor|sonda|negocia|interesse|pode contratar|especula|alvo)/.test(t)) return "rumor";
  if (/(contrata|reforço|reforco|anuncia|apresenta|\bbid\b|acerta|fecha com|saída|rescisão|empréstimo|emprestimo)/.test(t)) return "mercado";
  if (/(treino|pré-temporada|pre-temporada|escalação|escalacao|relacionados)/.test(t)) return "treino";
  if (/(oficial|nota|comunicado|fcf|cbf|tabela)/.test(t)) return "oficial";
  return "bastidores";
}

function classifyMood(text) {
  const t = text.toLowerCase();
  if (/(vitória|vence|reforço|aprov|elogia|confian|destaque|goleia|acerta|regularizado|libera|positivo|embal|bem-vindo)/.test(t)) return "positivo";
  if (/(derrota|perde|crise|lesão|lesao|desfalque|polêmica|cobrança|preocupa|atraso|rebaix|crítica|dúvida)/.test(t)) return "critico";
  return "neutro";
}

function classifyTopic(text) {
  const t = text.toLowerCase();
  if (/(contrata|reforço|\bbid\b|mercado|saída|anuncia|zagueiro|volante|atacante|lateral|goleiro|empréstimo)/.test(t)) return "mercado";
  if (/(escalação|titular|treino|bernardo franco|formação|tática)/.test(t)) return "escalacao";
  if (/(diretoria|presidente|pessi|ari barros|saf|finança|orçamento)/.test(t)) return "diretoria";
  return "pos_jogo";
}

function formatTimeBRT(iso) {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function parseRssItems(xml, defaultSource, channel, strictAvaiOnly = true) {
  const items = [];
  const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const raw of matches) {
    const titleMatch = raw.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = raw.match(/<link>([\s\S]*?)<\/link>/i);
    const dateMatch = raw.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const sourceMatch = raw.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

    let title = decodeXmlEntities(titleMatch?.[1] || "");
    const url = decodeXmlEntities(linkMatch?.[1] || "");
    if (!title || !url) continue;

    let source = decodeXmlEntities(sourceMatch?.[1] || "") || defaultSource;
    const dashIdx = title.lastIndexOf(" - ");
    if (dashIdx > 20 && title.slice(dashIdx + 3).length <= 45) {
      if (!sourceMatch) source = title.slice(dashIdx + 3).trim();
      title = title.slice(0, dashIdx).trim();
    }

    const low = title.toLowerCase();
    if (low.includes("havaí") || low.includes("havai") || EXCLUDE_NOISE_REGEX.test(title)) continue;

    if (strictAvaiOnly) {
      const isAvai =
        low.includes("avaí") ||
        low.includes("avai") ||
        low.includes("ressacada") ||
        low.includes("leão da ilha");
      if (!isAvai) continue;
    } else {
      if (!CONTEXT_REGEX.test(title)) continue;
    }

    const publishedDate = dateMatch ? new Date(dateMatch[1]) : new Date();
    const iso = Number.isNaN(publishedDate.getTime())
      ? new Date().toISOString()
      : publishedDate.toISOString();

    items.push({
      id: crypto.createHash("sha1").update(title.toLowerCase()).digest("hex").slice(0, 12),
      title,
      source,
      channel,
      category: classifyCategory(title),
      publishedAt: iso,
      timeLabel: formatTimeBRT(iso),
      url,
    });
  }
  return items;
}

async function fetchTextWithTimeout(url, timeoutMs = 11000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "AvaiStatsBot/1.0 (+https://avai-2027.vercel.app)",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function summarizeWithGemini(newsItems, shiftMode) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || newsItems.length === 0) return null;

  const headlines = newsItems
    .slice(0, 15)
    .map((n, i) => `${i + 1}. [${n.source}] ${n.title}`)
    .join("\n");

  const prompt =
    shiftMode === "morning"
      ? `Você é editor do painel AVAÍ stats (temporada 2027). Com base APENAS nestas manchetes reais abaixo (NÃO invente nenhum número, nome ou fato), gere JSON estrito {"headline": "frase curta agenda manhã 08h", "bullets": ["item 1", "item 2", "item 3"]}.\n\nManchetes:\n${headlines}`
      : `Você é editor do painel AVAÍ stats (temporada 2027). Com base APENAS nestas manchetes reais abaixo (NÃO invente nenhum número, nome ou fato), gere JSON estrito {"headline": "frase curta resumo 20h", "bullets": ["item 1", "item 2", "item 3"]}.\n\nManchetes:\n${headlines}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    const parsed = JSON.parse(text);
    if (typeof parsed.headline === "string" && Array.isArray(parsed.bullets) && parsed.bullets.length > 0) {
      return {
        headline: parsed.headline.slice(0, 160),
        bullets: parsed.bullets.slice(0, 4).map((b) => String(b).slice(0, 220)),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function buildSeasonRecap(news, transfers, shift, nowIso) {
  const stopWords = new Set([
    "para", "com", "dos", "das", "que", "por", "uma", "mais", "sobre",
    "como", "pelo", "pela", "temporada", "2027", "avai", "novo", "nova",
  ]);
  const toTokens = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !stopWords.has(w));
  const nearDup = (a, b) => {
    const sa = new Set(toTokens(a));
    const sb = new Set(toTokens(b));
    if (!sa.size || !sb.size) return false;
    let overlap = 0;
    for (const w of sa) if (sb.has(w)) overlap += 1;
    return overlap / Math.min(sa.size, sb.size) >= 0.6;
  };
  const dateKeyOf = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(d);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    return y && m && day ? `${y}-${m}-${day}` : null;
  };
  const cleanTitle = (raw) => {
    const t = String(raw || "")
      .replace(/https?:\/\/t\.co\/\S+/gi, "")
      .replace(/\s*\|\s*(ge|nd mais|nsc total|globo esporte)\s*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (t.length > 125) {
      const m = t.match(/^(.{45,140}?[.!?])\s+(.+)$/);
      if (m) return { title: m[1].trim(), detail: m[2].trim().slice(0, 180) };
    }
    return { title: t };
  };
  const detectScope = (t) => {
    if (!t || EXCLUDE_NOISE_REGEX.test(t)) return null;
    if (RECAP_AVAI_RE.test(t)) return "avai";
    if (RECAP_SERIE_C_RE.test(t) && RECAP_FOOTBALL_RE.test(t)) return "serie_c";
    if (RECAP_COPA_RE.test(t) && RECAP_FOOTBALL_RE.test(t)) return "copa_do_brasil";
    if (RECAP_CATARINENSE_RE.test(t) && RECAP_FOOTBALL_RE.test(t)) return "catarinense";
    return null;
  };

  const buckets = new Map();
  const ensure = (k, iso) => {
    let b = buckets.get(k);
    if (!b) {
      b = { rawNews: [], transfers: [], latestIso: iso };
      buckets.set(k, b);
    } else if (new Date(iso).getTime() > new Date(b.latestIso).getTime()) {
      b.latestIso = iso;
    }
    return b;
  };

  for (const item of news || []) {
    const { title, detail } = cleanTitle(item.title);
    const scope = detectScope(title);
    const dk = dateKeyOf(item.publishedAt);
    if (!title || !scope || !dk) continue;
    ensure(dk, item.publishedAt).rawNews.push({ item, scope, title, detail });
  }

  for (const t of transfers || []) {
    if (!t.date || !/^\d{4}-\d{2}-\d{2}$/.test(t.date)) continue;
    const isRumor =
      t.type === "rumor" || t.status === "Rumor" || t.status === "Negociando" || t.dealType === "Sondagem";
    const action =
      t.type === "entrada"
        ? "chega ao Avaí"
        : t.type === "saida"
        ? `deixa o Avaí rumo a ${t.toClub || t.club || "novo clube"}`
        : t.type === "renovacao"
        ? "renova permanência no Avaí"
        : "é monitorado pelo Avaí";
    const fromSuffix =
      t.type === "entrada" && t.fromClub && t.fromClub !== "Reforço 2027" ? ` (ex-${t.fromClub})` : "";
    const [, m, d] = t.date.split("-");
    const iso = `${t.date}T12:00:00-03:00`;
    ensure(t.date, iso).transfers.push({
      id: `transfer-${t.id}`,
      headline: `${t.name} (${t.position}) ${action}${fromSuffix}`,
      detail: t.note || undefined,
      verification: isRumor ? "rumor" : "confirmed",
      statusLabel: isRumor ? t.status : t.status || t.dealType,
      scope: "avai",
      source: "Registro do Elenco",
      publishedAt: iso,
      timeLabel: `${d}/${m}`,
      playerId: t.playerId || null,
    });
  }

  const chPrio = (c) => (c === "oficial" ? 3 : c === "portal" ? 2 : 1);
  const editions = [];
  for (const dk of Array.from(buckets.keys()).sort((a, b) => b.localeCompare(a)).slice(0, 4)) {
    const b = buckets.get(dk);
    const ordered = [...b.rawNews].sort((a, c) => {
      const av = (c.scope === "avai" ? 1 : 0) - (a.scope === "avai" ? 1 : 0);
      if (av !== 0) return av;
      const ch = chPrio(c.item.channel) - chPrio(a.item.channel);
      if (ch !== 0) return ch;
      return new Date(c.item.publishedAt).getTime() - new Date(a.item.publishedAt).getTime();
    });
    const newsEntries = [];
    const transferEntries = [];
    for (const e of ordered) {
      const isTr =
        !RECAP_BROAD_NEWS_RE.test(e.title) &&
        (e.item.category === "rumor"
          ? RECAP_RUMOR_RE.test(e.title)
          : RECAP_TRANSFER_RE.test(e.title) ||
            (e.item.category === "mercado" &&
              /(refor[cç]o|contrata|empr[eé]stimo|anuncia|oficializa|apresenta|despede|rescis[aã]o|renova)/i.test(
                e.title
              )));
      if (isTr) {
        if (transferEntries.some((x) => nearDup(x.headline, e.title))) continue;
        const hasConf = RECAP_CONFIRMED_RE.test(e.title);
        const hasRum = e.item.category === "rumor" || RECAP_RUMOR_RE.test(e.title);
        const isRum = hasRum && !hasConf;
        transferEntries.push({
          id: `rt-${e.item.id}`,
          headline: e.title,
          detail: e.detail || e.item.summary,
          verification: isRum ? "rumor" : "confirmed",
          statusLabel: isRum
            ? /negocia|encaminha/i.test(e.title)
              ? "Negociação"
              : "Rumor"
            : /empr[eé]stimo|emprest(a|ou)/i.test(e.title)
            ? "Empréstimo"
            : "Confirmado",
          scope: e.scope,
          source: e.item.source,
          handle: e.item.handle,
          url: e.item.url,
          publishedAt: e.item.publishedAt,
          timeLabel: e.item.timeLabel,
          newsId: e.item.id,
        });
      } else {
        if (newsEntries.some((x) => nearDup(x.title, e.title))) continue;
        newsEntries.push({
          id: `rn-${e.item.id}`,
          title: e.title,
          detail: e.detail || e.item.summary,
          scope: e.scope,
          source: e.item.source,
          handle: e.item.handle,
          url: e.item.url,
          publishedAt: e.item.publishedAt,
          timeLabel: e.item.timeLabel,
          newsId: e.item.id,
        });
      }
    }
    for (const te of b.transfers) {
      const playerNamePrefix = te.headline.split("(")[0].trim().toLowerCase();
      const dup = transferEntries.find(
        (x) =>
          nearDup(x.headline, te.headline) ||
          (playerNamePrefix.length >= 5 &&
            x.headline.toLowerCase().includes(playerNamePrefix))
      );
      if (dup) {
        if (!dup.detail && te.detail) dup.detail = te.detail;
        if (!dup.playerId && te.playerId) dup.playerId = te.playerId;
      } else {
        transferEntries.push(te);
      }
    }
    transferEntries.sort((a, c) => {
      const vd = (a.verification === "confirmed" ? 0 : 1) - (c.verification === "confirmed" ? 0 : 1);
      if (vd !== 0) return vd;
      return (c.scope === "avai" ? 1 : 0) - (a.scope === "avai" ? 1 : 0);
    });
    if (!newsEntries.length && !transferEntries.length) continue;
    const [y, m, d] = dk.split("-").map(Number);
    const dateLabel = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "long",
    }).format(new Date(Date.UTC(y, m - 1, d, 15, 0, 0)));
    editions.push({
      dateKey: dk,
      dateLabel,
      shortDateLabel: `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`,
      updatedAt: b.latestIso,
      news: newsEntries,
      transfers: transferEntries,
    });
  }

  return { generatedAt: nowIso, shift, editions };
}

async function main() {
  const season = JSON.parse(fs.readFileSync(SEASON_PATH, "utf8"));
  const sources = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8"));

  const nowIso = new Date().toISOString();
  const brtHour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      hour12: false,
    }).format(new Date())
  );

  const requestedShift = process.env.SHIFT_MODE || "auto";
  const shift =
    requestedShift === "morning" || requestedShift === "night"
      ? requestedShift
      : brtHour >= 5 && brtHour < 18
      ? "morning"
      : "night";

  const triggerSource = process.env.TRIGGER_SOURCE || (shift === "morning" ? "08:00" : "20:00");

  let sourcesChecked = 0;
  const collectedNews = [];
  const collectedPosts = [];

  // 1. Portais RSS
  for (const portal of sources.portals || []) {
    sourcesChecked += 1;
    const xml = await fetchTextWithTimeout(portal.url);
    if (xml) {
      collectedNews.push(...parseRssItems(xml, portal.name, portal.channel || "portal", true));
    }
  }

  // 2. Coleta das 16 contas reais do X (em lotes para performance) + contexto amplo (Avaí, rivais, campeonatos, mercado)
  const xAccounts = sources.xTimelineAccounts || [];
  const batchSize = 4;
  for (let i = 0; i < xAccounts.length; i += batchSize) {
    const batch = xAccounts.slice(i, i + batchSize);
    const siteQuery = batch.map((a) => `site:x.com/${a.handle}`).join(" OR ");
    const url = `https://news.google.com/rss/search?q=(${encodeURIComponent(siteQuery)})&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
    sourcesChecked += 1;
    const xml = await fetchTextWithTimeout(url);
    if (!xml) continue;
    const parsed = parseRssItems(xml, "X", "x", false);
    for (const item of parsed) {
      // Tenta identificar exatamente qual conta da lista publicou
      const matchedAcc =
        batch.find(
          (a) =>
            item.url.toLowerCase().includes(a.handle.toLowerCase()) ||
            item.title.toLowerCase().includes(a.handle.toLowerCase()) ||
            item.source.toLowerCase().includes(a.name.toLowerCase())
        ) || batch[0];

      const realHandle = `@${matchedAcc.handle}`;
      const avatarUrl = `https://unavatar.io/x/${matchedAcc.handle}`;

      collectedPosts.push({
        id: item.id,
        author: matchedAcc.name,
        handle: realHandle,
        avatarUrl,
        platform: "x",
        timeLabel: item.timeLabel,
        publishedAt: item.publishedAt,
        topic: classifyTopic(item.title),
        mood: classifyMood(item.title),
        text: item.title,
        url: item.url,
      });

      // Contas jornalísticas selecionadas alimentam também o feed de Notícias
      if (matchedAcc.feedToNews) {
        collectedNews.push({
          ...item,
          source: matchedAcc.name,
          handle: realHandle,
          channel: "x",
        });
      }
    }
  }

  // 3. Coleta complementar de X oficial (@AvaiFC) e Instagram (@avaifc)
  const officialSocial = [
    {
      name: "Avaí FC",
      handle: "@AvaiFC",
      avatarUrl: "https://unavatar.io/x/AvaiFC",
      platform: "x",
      url: "https://news.google.com/rss/search?q=(site:x.com/AvaiFC+OR+site:x.com/Avaioficial)&hl=pt-BR&gl=BR&ceid=BR:pt-419",
    },
    {
      name: "Avaí FC",
      handle: "@avaifc",
      avatarUrl: "/crests/avai.png",
      platform: "instagram",
      url: "https://news.google.com/rss/search?q=site:instagram.com+%22Ava%C3%AD%22+futebol&hl=pt-BR&gl=BR&ceid=BR:pt-419",
    },
  ];

  for (const os of officialSocial) {
    sourcesChecked += 1;
    const xml = await fetchTextWithTimeout(os.url);
    if (!xml) continue;
    const parsed = parseRssItems(xml, os.name, os.platform, true);
    for (const item of parsed) {
      collectedPosts.push({
        id: item.id,
        author: os.name,
        handle: os.handle,
        avatarUrl: os.avatarUrl,
        platform: os.platform,
        timeLabel: item.timeLabel,
        publishedAt: item.publishedAt,
        topic: classifyTopic(item.title),
        mood: classifyMood(item.title),
        text: item.title,
        url: item.url,
      });
    }
  }

  // 4. Captura manual via Admin
  const manualRaw = process.env.MANUAL_ENTRY;
  if (manualRaw) {
    try {
      const manual = JSON.parse(manualRaw);
      if (manual?.title) {
        const handleClean = manual.source?.startsWith("@")
          ? manual.source
          : `@${String(manual.source || "avaifc").replace(/\s+/g, "")}`;
        if (manual.target === "torcida") {
          collectedPosts.unshift({
            id: `manual-${Date.now()}`,
            author: manual.source || "Torcida Azurra",
            handle: handleClean,
            avatarUrl: `https://unavatar.io/x/${handleClean.replace(/^@/, "")}`,
            platform: (manual.url || "").includes("instagram") ? "instagram" : "x",
            timeLabel: formatTimeBRT(nowIso),
            publishedAt: nowIso,
            topic: classifyTopic(manual.title),
            mood: classifyMood(manual.title),
            text: manual.title,
            url: manual.url || "https://x.com/search?q=Avai",
          });
        } else {
          collectedNews.unshift({
            id: `manual-${Date.now()}`,
            title: manual.title,
            source: manual.source || "Admin",
            handle: handleClean,
            channel: (manual.url || "").includes("instagram") ? "instagram" : "x",
            category: classifyCategory(manual.title),
            publishedAt: nowIso,
            timeLabel: formatTimeBRT(nowIso),
            url: manual.url || "https://avai.com.br",
          });
        }
      }
    } catch {
      // ignora payload inválido
    }
  }

  // 5. Deduplicação de notícias
  const seenNews = new Set();
  const mergedNews = [...collectedNews, ...(season.news || [])]
    .filter((item) => {
      const key = item.title.toLowerCase().replace(/[^a-z0-9à-ÿ]/gi, "").slice(0, 55);
      if (!key || seenNews.has(key)) return false;
      seenNews.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 35);

  season.news = mergedNews;

  // 6. Deduplicação de posts da timeline (descarta entradas antigas com handles genéricos @x_avai/@insta_avai)
  const existingValidPosts = (season.fanPulse?.posts || []).filter(
    (p) => p.handle !== "@x_avai" && p.handle !== "@insta_avai"
  );
  const seenPosts = new Set();
  const mergedPosts = [...collectedPosts, ...existingValidPosts]
    .filter((p) => {
      const key = p.text.toLowerCase().replace(/[^a-z0-9à-ÿ]/gi, "").slice(0, 55);
      if (!key || seenPosts.has(key)) return false;
      seenPosts.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 30);

  season.fanPulse.posts = mergedPosts;

  // 7. Termômetro real sobre itens coletados
  const corpus = [
    ...mergedPosts.map((p) => p.text),
    ...mergedNews.slice(0, 15).map((n) => n.title),
  ];

  if (corpus.length > 0) {
    let pos = 0;
    let neu = 0;
    let cri = 0;
    for (const txt of corpus) {
      const m = classifyMood(txt);
      if (m === "positivo") pos += 1;
      else if (m === "critico") cri += 1;
      else neu += 1;
    }
    const total = corpus.length;
    const posPct = Math.round((pos / total) * 100);
    const criPct = Math.round((cri / total) * 100);
    const neuPct = Math.max(0, 100 - posPct - criPct);

    season.fanPulse.sentiment = {
      positivePct: posPct,
      neutralPct: neuPct,
      criticalPct: criPct,
      sampleSize: total,
    };

    const topicChecks = [
      ["Reforços e contratações", /(reforç|contrata|anuncia|apresenta)/i],
      ["Campeonato Catarinense", /(catarinense|estadual|barra)/i],
      ["Série C 2027", /(série c|serie c|acesso)/i],
      ["Bernardo Franco", /(bernardo franco|técnico|treino)/i],
      ["BID da CBF", /(\bbid\b|regulariz)/i],
      ["Base", /(base|sub-20|copinha)/i],
    ];
    season.fanPulse.trendingTopics = topicChecks
      .map(([label, re]) => ({
        label,
        mentions: corpus.filter((t) => re.test(t)).length,
      }))
      .filter((x) => x.mentions > 0)
      .sort((a, b) => b.mentions - a.mentions);
  }

  // 8. Briefing 08h / 20h
  const aiBrief = await summarizeWithGemini(mergedNews, shift);
  if (aiBrief) {
    season.meta.aiSummarizerActive = true;
    season.briefing[shift] = {
      ...season.briefing[shift],
      updatedAt: nowIso,
      headline: aiBrief.headline,
      bullets: aiBrief.bullets,
    };
  } else if (mergedNews.length > 0) {
    season.briefing[shift] = {
      ...season.briefing[shift],
      updatedAt: nowIso,
      headline: mergedNews[0].title,
      bullets: mergedNews.slice(0, 3).map((n) => `${n.source}: ${n.title}`),
    };
  }

  season.recap = buildSeasonRecap(mergedNews, season.transfers || [], shift, nowIso);
  season.meta.lastUpdated = nowIso;
  season.meta.lastShift = shift;

  season.updateLog.unshift({
    timestamp: nowIso,
    trigger: triggerSource === "08:00" || triggerSource === "20:00" ? triggerSource : "manual",
    status: "ok",
    sourcesChecked,
    newItems: collectedNews.length + collectedPosts.length,
    note: `Coleta concluída (${mergedNews.length} notícias, ${mergedPosts.length} posts sociais).`,
  });
  season.updateLog = season.updateLog.slice(0, 20);

  fs.writeFileSync(SEASON_PATH, JSON.stringify(season, null, 2) + "\n", "utf8");
  console.log(
    `[collect] OK — shift=${shift}, sources=${sourcesChecked}, news=${mergedNews.length}, posts=${mergedPosts.length}`
  );
}

main().catch((err) => {
  console.error("[collect] Erro:", err);
  process.exit(1);
});
