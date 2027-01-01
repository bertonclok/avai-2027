export type PositionCode =
  | "GOL"
  | "LD"
  | "ZAG"
  | "LE"
  | "VOL"
  | "MEI"
  | "PD"
  | "PE"
  | "ATA";

export type CompetitionKey = "geral" | "catarinense" | "copa_do_brasil" | "serie_c";

export type FormationName = "4-2-3-1" | "4-3-3" | "4-4-2" | "3-5-2";

export type PlayerException = "DM" | "Suspenso" | "Pendurado" | "Sem BID" | null;

export type PlayerForm = "up" | "flat" | "down" | null;

export type BaseCategory = "formado_cfa" | "jovem_contratado" | null;

export interface PlayerCompetitionStats {
  matches: number;
  starts: number;
  minutes: number;
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
  keyPasses: number;
  passAccuracy: number | null;
  tackles: number;
  interceptions: number;
  duelsWonPct: number | null;
  saves: number;
  cleanSheets: number;
  yellowCards: number;
  redCards: number;
  avgRating: number | null;
}

export interface PlayerMatchRating {
  matchId: string;
  date: string;
  opponent: string;
  competition: string;
  score: string;
  minutes: number;
  rating: number;
  goals: number;
  assists: number;
}

export interface PlayerAttrs {
  RIT: number;
  FIN: number;
  PAS: number;
  DRI: number;
  DEF: number;
  FIS: number;
}

export interface PlayerVideoRef {
  title: string;
  channel: string;
  url: string;
}

export interface Player {
  id: string;
  number: number | null;
  name: string;
  shortName: string;
  position: PositionCode;
  compatiblePositions: PositionCode[];
  age: number | null;
  born?: string | null;
  foot: "Destro" | "Canhoto" | "Ambidestro" | null;
  heightCm: number | null;
  contractUntil: string | null;
  previousClub: string | null;
  photoUrl?: string | null;
  bio?: string | null;
  career?: string[];
  videos?: PlayerVideoRef[];
  socials?: {
    instagram?: string | null;
    x?: string | null;
  };
  isNewSigning: boolean;
  isBase: boolean;
  baseCategory?: BaseCategory;
  exception: PlayerException;
  exceptionNote?: string;
  ovr: number | null;
  rating: number | null;
  form: PlayerForm;
  attrs: PlayerAttrs | null;
  stats: Record<CompetitionKey, PlayerCompetitionStats>;
  matchRatings: PlayerMatchRating[];
}

export interface LoanedPlayer {
  id: string;
  name: string;
  position: PositionCode;
  loanedTo: string;
  until: string | null;
  note: string;
}

export interface CoachInfo {
  name: string;
  announcedAt: string;
  preferredFormation: FormationName;
  record: { w: number; d: number; l: number };
  rating: number | null;
  executive: string;
  president: string;
  tacticalNotes: string[];
}

export interface TransferItem {
  id: string;
  playerId?: string | null;
  name: string;
  position: PositionCode;
  type: "entrada" | "saida" | "renovacao" | "rumor";
  club: string | null;
  fromClub?: string | null;
  toClub?: string | null;
  dealType: "Definitivo" | "Empréstimo" | "Fim de contrato" | "Rescisão" | "Sondagem" | "Anunciado";
  contractUntil?: string | null;
  status: "No BID" | "Oficial" | "Aguardando BID" | "Negociando" | "Rumor" | "Encerrado";
  date: string;
  note: string;
}

export interface MatchEvent {
  minute: number;
  type: "goal" | "assist" | "yellow" | "red" | "sub";
  team: "avai" | "opponent";
  player: string;
  detail?: string;
}

export interface MatchTeamStats {
  possession: [number, number];
  shots: [number, number];
  shotsOnTarget: [number, number];
  corners: [number, number];
  fouls: [number, number];
  offsides: [number, number];
  passAccuracy: [number, number];
  saves: [number, number];
  yellowCards: [number, number];
}

export interface MatchItem {
  id: string;
  date: string;
  time: string;
  competition: "Catarinense" | "Copa do Brasil" | "Série C" | "Jogo-treino";
  round: string;
  homeTeam: string;
  awayTeam: string;
  isAvaiHome: boolean;
  venue: string;
  status: "agendado" | "encerrado" | "adiado";
  scoreHome: number | null;
  scoreAway: number | null;
  broadcast?: string | null;
  referee?: string | null;
  attendance?: number | null;
  netRevenueBRL?: number | null;
  sourceCoverage: "Oficial FCF/CBF" | "Estatística Completa" | "Súmula Básica" | "Pré-jogo";
  topPlayer?: string | null;
  rivalForm?: ("V" | "E" | "D")[];
  rivalKeyPlayer?: string | null;
  headToHead?: string | null;
  stats?: MatchTeamStats;
  events?: MatchEvent[];
  lineupAvai?: string[];
}

export interface StandingRow {
  pos: number;
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  isAvai?: boolean;
  zone?: "g4" | "g8" | "z2" | "z4" | null;
}

export interface NewsItem {
  id: string;
  title: string;
  summary?: string;
  source: string;
  handle?: string | null;
  channel: "oficial" | "portal" | "youtube" | "x" | "instagram";
  category: "oficial" | "mercado" | "dm" | "treino" | "bastidores" | "rumor";
  publishedAt: string;
  timeLabel: string;
  url: string;
}

export interface FanPost {
  id: string;
  author: string;
  handle: string;
  avatarUrl?: string | null;
  platform: "x" | "instagram";
  timeLabel: string;
  publishedAt: string;
  topic: "escalacao" | "mercado" | "diretoria" | "pos_jogo";
  mood: "positivo" | "neutro" | "critico";
  text: string;
  url: string;
}

export interface ShiftBriefing {
  label: string;
  scheduledTime: string;
  updatedAt: string;
  headline: string;
  bullets: string[];
}

export type RecapScope = "avai" | "catarinense" | "serie_c" | "copa_do_brasil";

export type RecapVerification = "confirmed" | "rumor";

export interface RecapNewsEntry {
  id: string;
  title: string;
  detail?: string;
  scope: RecapScope;
  source: string;
  handle?: string | null;
  url: string;
  publishedAt: string;
  timeLabel: string;
  newsId?: string;
}

export interface RecapTransferEntry {
  id: string;
  headline: string;
  detail?: string;
  verification: RecapVerification;
  statusLabel: string;
  scope: RecapScope;
  source: string;
  handle?: string | null;
  url?: string;
  publishedAt: string;
  timeLabel: string;
  newsId?: string;
  playerId?: string | null;
}

export interface RecapEdition {
  dateKey: string; // YYYY-MM-DD (America/Sao_Paulo)
  dateLabel: string; // e.g. "28 de dezembro"
  shortDateLabel: string; // e.g. "28/12"
  updatedAt: string;
  news: RecapNewsEntry[];
  transfers: RecapTransferEntry[];
}

export interface DailyRecap {
  generatedAt: string;
  shift: "morning" | "night";
  editions: RecapEdition[];
}

export interface UpdateLogItem {
  timestamp: string;
  trigger: "08:00" | "20:00" | "manual";
  status: "ok" | "parcial";
  sourcesChecked: number;
  newItems: number;
  note: string;
}

export interface SeasonData {
  meta: {
    season: number;
    club: string;
    lastUpdated: string;
    lastShift: "morning" | "night";
    aiSummarizerActive: boolean;
  };
  briefing: {
    morning: ShiftBriefing;
    night: ShiftBriefing;
  };
  recap?: DailyRecap;
  coach: CoachInfo;
  defaultFormation: FormationName;
  probableStarterIds: string[];
  squad: Player[];
  loanedOut: LoanedPlayer[];
  transfers: TransferItem[];
  matches: MatchItem[];
  standings: {
    catarinense: StandingRow[];
    serie_c: StandingRow[];
  };
  teamAnalytics: {
    homeRecord: { w: number; d: number; l: number; gf: number; ga: number };
    awayRecord: { w: number; d: number; l: number; gf: number; ga: number };
    goalsByInterval: { range: string; scored: number; conceded: number }[];
    benchImpact: { goals: number; assists: number; subsUsed: number };
    ressacadaFinance: {
      avgAttendance: number | null;
      totalNetRevenueBRL: number | null;
      copaDoBrasilPrizeBRL: number | null;
    };
  };
  news: NewsItem[];
  fanPulse: {
    sentiment: {
      positivePct: number | null;
      neutralPct: number | null;
      criticalPct: number | null;
      sampleSize: number;
    };
    trendingTopics: { label: string; mentions: number }[];
    posts: FanPost[];
  };
  updateLog: UpdateLogItem[];
}
