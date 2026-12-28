import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const SEASON_PATH = path.join(ROOT, "data", "season.json");
const SOURCES_PATH = path.join(ROOT, "data", "sources.json");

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

function parseRssItems(xml, defaultSource, channel) {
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
    // Google News costuma anexar " - Nome do Portal" no final do título
    const dashIdx = title.lastIndexOf(" - ");
    if (dashIdx > 20 && title.slice(dashIdx + 3).length <= 45) {
      if (!sourceMatch) source = title.slice(dashIdx + 3).trim();
      title = title.slice(0, dashIdx).trim();
    }

    // Filtra apenas conteúdo realmente ligado ao Avaí FC / futebol
    const low = title.toLowerCase();
    const isAvai =
      low.includes("avaí") ||
      low.includes("avai") ||
      low.includes("ressacada") ||
      low.includes("leão da ilha");
    if (!isAvai) continue;

    // Descarta falsos positivos (ex: Havaí / ilhas / volei se não mencionar futebol/clube)
    if (low.includes("havaí") || low.includes("havai")) continue;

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

function classifyCategory(text) {
  const t = text.toLowerCase();
  if (/(dm|lesão|lesao|departamento médico|contund|machuc|transição física|cirurgia)/.test(t)) {
    return "dm";
  }
  if (/(rumor|sonda|negocia|interesse|pode contratar|especula|alvo)/.test(t)) {
    return "rumor";
  }
  if (/(contrata|reforço|reforco|anuncia|apresenta|bid|acerta|fecha com|saída|rescisão)/.test(t)) {
    return "mercado";
  }
  if (/(treino|pré-temporada|pre-temporada|escalação|escalacao|relacionados)/.test(t)) {
    return "treino";
  }
  if (/(oficial|nota|comunicado|fcf|cbf|tabela)/.test(t)) {
    return "oficial";
  }
  return "bastidores";
}

function classifyMood(text) {
  const t = text.toLowerCase();
  if (/(vitória|vence|reforço|aprov|elogia|confian|destaque|goleia|acerta|regularizado|libera|positivo|embal)/.test(t)) {
    return "positivo";
  }
  if (/(derrota|perde|crise|lesão|lesao|desfalque|polêmica|cobrança|preocupa|atraso|rebaix|crítica|dúvida)/.test(t)) {
    return "critico";
  }
  return "neutro";
}

function classifyTopic(text) {
  const t = text.toLowerCase();
  if (/(contrata|reforço|bid|mercado|saída|anuncia|zagueiro|volante|atacante|lateral|goleiro)/.test(t)) {
    return "mercado";
  }
  if (/(escalação|titular|treino|bernardo franco|formação|tática)/.test(t)) {
    return "escalacao";
  }
  if (/(diretoria|presidente|pessi|ari barros|saf|finança|orçamento)/.test(t)) {
    return "diretoria";
  }
  return "pos_jogo";
}

function formatTimeBRT(iso) {
  try {
    const d = new Date(iso);
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    return fmt.format(d);
  } catch {
    return "";
  }
}

async function fetchTextWithTimeout(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Avai2027DashboardBot/1.0 (+https://github.com/bertonclok/avai-2027)",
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
      ? `Você é editor do painel do Avaí FC (temporada 2027). Com base APENAS nestas manchetes reais abaixo (NÃO invente nenhum número, nome ou fato), gere um JSON estrito com {"headline": "frase curta e direta para a agenda da manhã (08h)", "bullets": ["bullet 1", "bullet 2", "bullet 3"]}.\n\nManchetes:\n${headlines}`
      : `Você é editor do painel do Avaí FC (temporada 2027). Com base APENAS nestas manchetes reais abaixo (NÃO invente nenhum número, nome ou fato), gere um JSON estrito com {"headline": "frase curta resumindo o dia do Avaí (20h)", "bullets": ["bullet 1", "bullet 2", "bullet 3"]}.\n\nManchetes:\n${headlines}`;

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
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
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

  // 1. Coleta real dos feeds RSS configurados
  let sourcesChecked = 0;
  const collected = [];

  for (const portal of sources.portals || []) {
    sourcesChecked += 1;
    const xml = await fetchTextWithTimeout(portal.url);
    if (xml) {
      const parsed = parseRssItems(xml, portal.name, portal.channel || "portal");
      collected.push(...parsed);
    }
  }

  // 2. Coleta pública focada em X/Twitter e Instagram via Google News RSS (custo zero)
  const socialQueries = [
    {
      name: "X — Avaí",
      platform: "x",
      url: "https://news.google.com/rss/search?q=(site:x.com+OR+site:twitter.com)+%22Ava%C3%AD%22&hl=pt-BR&gl=BR&ceid=BR:pt-419",
    },
    {
      name: "Instagram — Avaí",
      platform: "instagram",
      url: "https://news.google.com/rss/search?q=site:instagram.com+%22Ava%C3%AD%22+futebol&hl=pt-BR&gl=BR&ceid=BR:pt-419",
    },
  ];

  const socialCollected = [];
  for (const sq of socialQueries) {
    sourcesChecked += 1;
    const xml = await fetchTextWithTimeout(sq.url);
    if (xml) {
      const parsed = parseRssItems(xml, sq.name, sq.platform);
      socialCollected.push(...parsed);
    }
  }

  // 3. Processa entrada manual (se enviada via Captura Rápida com PIN)
  const manualRaw = process.env.MANUAL_ENTRY;
  if (manualRaw) {
    try {
      const manual = JSON.parse(manualRaw);
      if (manual?.title) {
        if (manual.target === "torcida") {
          season.fanPulse.posts.unshift({
            id: `manual-${Date.now()}`,
            author: manual.source || "Torcedor Azurra",
            handle: manual.source?.startsWith("@") ? manual.source : "@torcida_avai",
            platform: (manual.url || "").includes("instagram") ? "instagram" : "x",
            timeLabel: formatTimeBRT(nowIso),
            publishedAt: nowIso,
            topic: classifyTopic(manual.title),
            mood: classifyMood(manual.title),
            text: manual.title,
            url: manual.url || "https://x.com/search?q=Avai",
          });
        } else {
          collected.unshift({
            id: `manual-${Date.now()}`,
            title: manual.title,
            source: manual.source || "Captura Manual",
            channel: (manual.url || "").includes("instagram") ? "instagram" : "x",
            category: classifyCategory(manual.title),
            publishedAt: nowIso,
            timeLabel: formatTimeBRT(nowIso),
            url: manual.url || "https://avai.com.br",
          });
        }
      }
    } catch {
      // ignora payload malformado
    }
  }

  // 4. Deduplicação e ordenação cronológica real das notícias
  const seen = new Set();
  const mergedNews = [...collected, ...(season.news || [])]
    .filter((item) => {
      const key = item.title.toLowerCase().replace(/[^a-z0-9à-ÿ]/gi, "").slice(0, 55);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 30);

  const newItemsCount = collected.length;
  season.news = mergedNews;

  // 5. Atualiza Sentimento da Torcida estritamente a partir de itens reais coletados
  const socialPosts = socialCollected.map((item) => ({
    id: item.id,
    author: item.source,
    handle: item.channel === "x" ? "@x_avai" : "@insta_avai",
    platform: item.channel === "instagram" ? "instagram" : "x",
    timeLabel: item.timeLabel,
    publishedAt: item.publishedAt,
    topic: classifyTopic(item.title),
    mood: classifyMood(item.title),
    text: item.title,
    url: item.url,
  }));

  const seenPosts = new Set();
  const mergedPosts = [...socialPosts, ...(season.fanPulse.posts || [])]
    .filter((p) => {
      const key = p.text.toLowerCase().slice(0, 55);
      if (seenPosts.has(key)) return false;
      seenPosts.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 25);

  season.fanPulse.posts = mergedPosts;

  // Calcula termômetro real sobre as manchetes + posts coletados (zero número inventado)
  const corpusForMood = [
    ...mergedPosts.map((p) => p.text),
    ...mergedNews.slice(0, 15).map((n) => n.title),
  ];

  if (corpusForMood.length > 0) {
    let pos = 0;
    let neu = 0;
    let cri = 0;
    for (const txt of corpusForMood) {
      const m = classifyMood(txt);
      if (m === "positivo") pos += 1;
      else if (m === "critico") cri += 1;
      else neu += 1;
    }
    const total = corpusForMood.length;
    const posPct = Math.round((pos / total) * 100);
    const criPct = Math.round((cri / total) * 100);
    const neuPct = Math.max(0, 100 - posPct - criPct);

    season.fanPulse.sentiment = {
      positivePct: posPct,
      neutralPct: neuPct,
      criticalPct: criPct,
      sampleSize: total,
    };

    // Extrai temas reais mais mencionados nas manchetes coletadas
    const topicChecks = [
      ["Reforços e contratações", /(reforç|contrata|anuncia|apresenta)/i],
      ["Campeonato Catarinense", /(catarinense|estadual|barra)/i],
      ["Série C 2027", /(série c|serie c|acesso)/i],
      ["Bernardo Franco", /(bernardo franco|técnico|treino)/i],
      ["BID da CBF", /(\bbid\b|regulariz)/i],
      ["Base da Ressacada", /(base|sub-20|copinha|cria)/i],
    ];
    season.fanPulse.trendingTopics = topicChecks
      .map(([label, re]) => ({
        label,
        mentions: corpusForMood.filter((t) => re.test(t)).length,
      }))
      .filter((x) => x.mentions > 0)
      .sort((a, b) => b.mentions - a.mentions);
  }

  // 6. Atualiza Briefing (Manhã 08h ou Noite 20h) — Gemini free tier ou fallback determinístico real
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

  season.meta.lastUpdated = nowIso;
  season.meta.lastShift = shift;

  season.updateLog.unshift({
    timestamp: nowIso,
    trigger: triggerSource === "08:00" || triggerSource === "20:00" ? triggerSource : "manual",
    status: "ok",
    sourcesChecked,
    newItems: newItemsCount,
    note: `Coleta concluída (${mergedNews.length} notícias ativas, ${mergedPosts.length} posts sociais).`,
  });
  season.updateLog = season.updateLog.slice(0, 20);

  fs.writeFileSync(SEASON_PATH, JSON.stringify(season, null, 2) + "\n", "utf8");
  console.log(
    `[collect] OK — shift=${shift}, sources=${sourcesChecked}, collected=${newItemsCount}, activeNews=${mergedNews.length}, ai=${season.meta.aiSummarizerActive}`
  );
}

main().catch((err) => {
  console.error("[collect] Erro:", err);
  process.exit(1);
});
