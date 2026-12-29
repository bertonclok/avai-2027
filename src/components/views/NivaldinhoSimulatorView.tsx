"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Crown,
  Download,
  Heart,
  LogOut,
  MessageSquare,
  RotateCcw,
  Send,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { FormationName, Player, SeasonData } from "@/types/avai";
import { FORMATIONS } from "@/lib/formations";
import { getSupabaseClient } from "@/lib/supabase";
import { RegulationPitch, PitchNodeItem } from "@/components/RegulationPitch";
import { getInitials } from "@/components/PlayerCard";

interface BoardSlot {
  playerId: string;
  x: number;
  y: number;
  role: string;
}

interface LeagueLineupRow {
  id: string;
  user_id: string;
  round_key: string;
  title: string;
  formation: string;
  slots: BoardSlot[];
  captain_id: string | null;
  points: number;
  created_at: string;
  profiles?: { display_name: string } | null;
}

interface CommentRow {
  id: string;
  lineup_id: string;
  user_id: string;
  body: string;
  created_at: string;
  profiles?: { display_name: string } | null;
}

const FANTASY_RULES = [
  { label: "Gol", pts: "+8.0", positive: true },
  { label: "Assistência", pts: "+5.0", positive: true },
  { label: "Jogo sem sofrer gol (GOL/DEF)", pts: "+5.0", positive: true },
  { label: "Defesa difícil (GOL)", pts: "+1.5", positive: true },
  { label: "Finalização no alvo", pts: "+1.2", positive: true },
  { label: "Desarme", pts: "+1.2", positive: true },
  { label: "Cartão amarelo", pts: "-2.0", positive: false },
  { label: "Pênalti perdido", pts: "-4.0", positive: false },
  { label: "Cartão vermelho / Gol contra", pts: "-5.0", positive: false },
  { label: "Capitão (C)", pts: "2×", positive: true },
];

type SimMode = "prancheta" | "liga" | "ranking" | "regras";

export function NivaldinhoSimulatorView({ data }: { data: SeasonData }) {
  const playersMap = useMemo(() => {
    const map: Record<string, Player> = {};
    data.squad.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [data.squad]);

  const activeRoundMatch =
    data.matches.find((m) => m.status === "agendado") || data.matches[0];
  const roundKey = activeRoundMatch
    ? `${activeRoundMatch.id}`
    : "2027-r1";
  const roundLabel = activeRoundMatch
    ? `${activeRoundMatch.round} — ${activeRoundMatch.homeTeam} × ${activeRoundMatch.awayTeam}`
    : "Temporada 2027";

  const buildPresetSlots = useCallback(
    (formation: FormationName, ids: string[]): BoardSlot[] => {
      const preset = FORMATIONS[formation];
      return preset.map((s, idx) => ({
        playerId: ids[idx] || data.squad[idx]?.id || "",
        x: s.x,
        y: s.y,
        role: s.role,
      }));
    },
    [data.squad]
  );

  const [mode, setMode] = useState<SimMode>("prancheta");
  const [formationLabel, setFormationLabel] = useState<string>(
    data.defaultFormation
  );
  const [slots, setSlots] = useState<BoardSlot[]>(() =>
    buildPresetSlots(data.defaultFormation, data.probableStarterIds)
  );
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [captainId, setCaptainId] = useState<string>(
    data.probableStarterIds[8] || data.probableStarterIds[0] || ""
  );
  const [lineupTitle, setLineupTitle] = useState<string>("Meu 11 do Leão");
  const [exporting, setExporting] = useState(false);

  // Supabase Auth & League state
  const [user, setUser] = useState<{ id: string; email: string; name: string } | null>(
    null
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [feedLineups, setFeedLineups] = useState<LeagueLineupRow[]>([]);
  const [likesByLineup, setLikesByLineup] = useState<Record<string, string[]>>({});
  const [commentsByLineup, setCommentsByLineup] = useState<
    Record<string, CommentRow[]>
  >({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [compareIds, setCompareIds] = useState<[string, string]>(["", ""]);
  const [publishMsg, setPublishMsg] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const loadLeagueData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const [{ data: lineupsData }, { data: likesData }, { data: commentsData }] =
      await Promise.all([
        supabase
          .from("lineups")
          .select("*, profiles(display_name)")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase.from("lineup_likes").select("lineup_id, user_id"),
        supabase
          .from("lineup_comments")
          .select("*, profiles(display_name)")
          .order("created_at", { ascending: true })
          .limit(200),
      ]);

    if (lineupsData) {
      const rows = lineupsData as unknown as LeagueLineupRow[];
      setFeedLineups(rows);
      if (rows.length >= 2) {
        setCompareIds((prev) =>
          prev[0] && prev[1] ? prev : [rows[0].id, rows[1].id]
        );
      }
    }

    if (likesData) {
      const grouped: Record<string, string[]> = {};
      likesData.forEach((lk: { lineup_id: string; user_id: string }) => {
        if (!grouped[lk.lineup_id]) grouped[lk.lineup_id] = [];
        grouped[lk.lineup_id].push(lk.user_id);
      });
      setLikesByLineup(grouped);
    }

    if (commentsData) {
      const grouped: Record<string, CommentRow[]> = {};
      (commentsData as unknown as CommentRow[]).forEach((c) => {
        if (!grouped[c.lineup_id]) grouped[c.lineup_id] = [];
        grouped[c.lineup_id].push(c);
      });
      setCommentsByLineup(grouped);
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const syncUser = async () => {
      const {
        data: { user: u },
      } = await supabase.auth.getUser();
      if (!u) {
        setUser(null);
        return;
      }
      const { data: prof } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", u.id)
        .maybeSingle();
      setUser({
        id: u.id,
        email: u.email || "",
        name: prof?.display_name || u.email?.split("@")[0] || "Avaiano",
      });
    };

    syncUser();
    loadLeagueData();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      syncUser();
      loadLeagueData();
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadLeagueData]);

  const starterIdSet = useMemo(
    () => new Set(slots.map((s) => s.playerId)),
    [slots]
  );

  const benchPlayers = useMemo(
    () => data.squad.filter((p) => !starterIdSet.has(p.id)),
    [data.squad, starterIdSet]
  );

  const pitchNodes: PitchNodeItem[] = useMemo(() => {
    const out: PitchNodeItem[] = [];
    slots.forEach((slot, idx) => {
      const player = playersMap[slot.playerId];
      if (!player) return;
      out.push({
        slotIndex: idx,
        x: slot.x,
        y: slot.y,
        role: slot.role,
        player,
        isCaptain: player.id === captainId,
      });
    });
    return out;
  }, [slots, playersMap, captainId]);

  const applyPreset = (f: FormationName) => {
    const currentIds = slots.map((s) => s.playerId);
    setSlots(buildPresetSlots(f, currentIds));
    setFormationLabel(f);
  };

  const resetProbable = () => {
    setSlots(buildPresetSlots(data.defaultFormation, data.probableStarterIds));
    setFormationLabel(data.defaultFormation);
    setCaptainId(data.probableStarterIds[8] || data.probableStarterIds[0] || "");
    setSelectedSlot(null);
  };

  const handleMoveNode = (slotIndex: number, x: number, y: number) => {
    setFormationLabel("Livre");
    setSlots((prev) =>
      prev.map((s, idx) => (idx === slotIndex ? { ...s, x, y } : s))
    );
  };

  const handleSwapBench = (benchPlayerId: string) => {
    if (selectedSlot === null) return;
    const oldId = slots[selectedSlot]?.playerId;
    setSlots((prev) =>
      prev.map((s, idx) =>
        idx === selectedSlot ? { ...s, playerId: benchPlayerId } : s
      )
    );
    if (oldId === captainId) {
      setCaptainId(benchPlayerId);
    }
    setSelectedSlot(null);
  };

  // Exportar Print 1080x1350 PNG pronto pro WhatsApp
  const handleExportPng = async () => {
    setExporting(true);
    try {
      const W = 1080;
      const H = 1350;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background Ressacada Night
      ctx.fillStyle = "#090B0E";
      ctx.fillRect(0, 0, W, H);

      // Header bar
      ctx.fillStyle = "#11141B";
      ctx.fillRect(48, 36, W - 96, 112);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 36, W - 96, 112);

      // Load Avaí real crest
      const crest = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = "/crests/avai.png";
      });
      if (crest) {
        ctx.drawImage(crest, 74, 58, 68, 68);
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 38px sans-serif";
      ctx.fillText("AVAÍ stats", 160, 92);
      ctx.fillStyle = "#60A5FA";
      ctx.font = "600 22px sans-serif";
      ctx.fillText(
        `${lineupTitle || "Meu 11"} — ${formationLabel}${
          user?.name ? ` (${user.name})` : ""
        }`,
        160,
        126
      );

      // Pitch rect (2:3 exact ratio inside canvas)
      const pW = 740;
      const pH = 1110;
      const pX = (W - pW) / 2;
      const pY = 180;

      ctx.fillStyle = "#0E3820";
      ctx.fillRect(pX, pY, pW, pH);

      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#114226" : "#0E3820";
        ctx.fillRect(pX, pY + 30 + i * 105, pW, 105);
      }

      // Regulation lines
      ctx.strokeStyle = "rgba(255,255,255,0.38)";
      ctx.lineWidth = 3;
      ctx.strokeRect(pX + 30, pY + 30, 680, 1050);
      ctx.beginPath();
      ctx.moveTo(pX + 30, pY + 555);
      ctx.lineTo(pX + 710, pY + 555);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pX + 370, pY + 555, 91.5, 0, Math.PI * 2);
      ctx.stroke();

      // Top & bottom boxes
      ctx.strokeRect(pX + 168.4, pY + 30, 403.2, 165);
      ctx.strokeRect(pX + 278.4, pY + 30, 183.2, 55);
      ctx.strokeRect(pX + 168.4, pY + 915, 403.2, 165);
      ctx.strokeRect(pX + 278.4, pY + 1025, 183.2, 55);

      // Draw each compact PlayerCard
      slots.forEach((s) => {
        const player = playersMap[s.playerId];
        if (!player) return;
        const cx = pX + (s.x / 100) * pW;
        const cy = pY + (s.y / 100) * pH;
        const cardW = 108;
        const cardH = 116;
        const x0 = cx - cardW / 2;
        const y0 = cy - cardH / 2;

        ctx.fillStyle = "#0D1118";
        ctx.fillRect(x0, y0, cardW, cardH);
        ctx.strokeStyle =
          player.id === captainId ? "#F59E0B" : "rgba(255,255,255,0.35)";
        ctx.lineWidth = player.id === captainId ? 3 : 1.5;
        ctx.strokeRect(x0, y0, cardW, cardH);

        // Pos & rating
        ctx.fillStyle = "#8A94A6";
        ctx.font = "700 14px sans-serif";
        ctx.fillText(player.position, x0 + 8, y0 + 20);
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "right";
        ctx.fillText(
          player.rating !== null ? player.rating.toFixed(1) : "—",
          x0 + cardW - 8,
          y0 + 20
        );
        ctx.textAlign = "left";

        // Avatar box
        ctx.fillStyle = "#161C27";
        ctx.fillRect(cx - 24, y0 + 28, 48, 48);
        ctx.fillStyle = "#DCE4F2";
        ctx.font = "700 18px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(getInitials(player.name), cx, y0 + 58);

        // Name footer
        ctx.fillStyle = "#080A0F";
        ctx.fillRect(x0 + 1, y0 + 84, cardW - 2, 31);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 14px sans-serif";
        ctx.fillText(player.shortName, cx, y0 + 104);
        ctx.textAlign = "left";

        if (player.id === captainId) {
          ctx.fillStyle = "#F59E0B";
          ctx.fillRect(x0 + cardW - 22, y0 - 10, 24, 24);
          ctx.fillStyle = "#090B0E";
          ctx.font = "800 14px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("C", x0 + cardW - 10, y0 + 7);
          ctx.textAlign = "left";
        }
      });

      // Footer watermark
      ctx.fillStyle = "#64748B";
      ctx.font = "600 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `Nivaldinho Simulator — avai-2027.vercel.app`,
        W / 2,
        H - 22
      );

      const link = document.createElement("a");
      link.download = `avai-nivaldinho-${formationLabel.toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setExporting(false);
    }
  };

  // Auth submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthMsg("Supabase não configurado neste ambiente.");
      return;
    }
    setAuthLoading(true);
    setAuthMsg(null);
    try {
      if (authMode === "signup") {
        const displayName = nameInput.trim() || emailInput.split("@")[0];
        const { data: signUpData, error } = await supabase.auth.signUp({
          email: emailInput.trim(),
          password: passwordInput,
        });
        if (error) throw error;
        if (signUpData.user) {
          await supabase.from("profiles").upsert({
            id: signUpData.user.id,
            display_name: displayName,
          });
        }
        if (!signUpData.session) {
          setAuthMsg(
            "Conta criada! Confira seu e-mail para confirmar ou faça login."
          );
        } else {
          setAuthModalOpen(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: emailInput.trim(),
          password: passwordInput,
        });
        if (error) throw error;
        setAuthModalOpen(false);
      }
    } catch (err) {
      setAuthMsg(err instanceof Error ? err.message : "Erro ao autenticar.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  const handlePublishLineup = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setPublishing(true);
    setPublishMsg(null);
    try {
      await supabase.from("profiles").upsert({
        id: user.id,
        display_name: user.name,
      });

      const { error } = await supabase.from("lineups").upsert(
        {
          user_id: user.id,
          round_key: roundKey,
          title: lineupTitle.trim() || "Meu 11 do Leão",
          formation: formationLabel,
          slots,
          captain_id: captainId || null,
        },
        { onConflict: "user_id,round_key" }
      );
      if (error) throw error;
      setPublishMsg("Escalação publicada na liga!");
      await loadLeagueData();
    } catch (err) {
      setPublishMsg(
        err instanceof Error ? err.message : "Erro ao publicar escalação."
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleToggleLike = async (lineupId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const liked = (likesByLineup[lineupId] || []).includes(user.id);
    if (liked) {
      await supabase
        .from("lineup_likes")
        .delete()
        .eq("lineup_id", lineupId)
        .eq("user_id", user.id);
    } else {
      await supabase
        .from("lineup_likes")
        .insert({ lineup_id: lineupId, user_id: user.id });
    }
    await loadLeagueData();
  };

  const handleAddComment = async (lineupId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const body = (commentDrafts[lineupId] || "").trim();
    if (!body) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.from("lineup_comments").insert({
      lineup_id: lineupId,
      user_id: user.id,
      body,
    });
    setCommentDrafts((prev) => ({ ...prev, [lineupId]: "" }));
    await loadLeagueData();
  };

  // Ranking agregado por usuário
  const leaderboard = useMemo(() => {
    const map = new Map<
      string,
      { name: string; points: number; rounds: number }
    >();
    feedLineups.forEach((row) => {
      const curr = map.get(row.user_id) || {
        name: row.profiles?.display_name || "Avaiano",
        points: 0,
        rounds: 0,
      };
      curr.points += Number(row.points || 0);
      curr.rounds += 1;
      map.set(row.user_id, curr);
    });
    return Array.from(map.entries())
      .map(([uid, v]) => ({ uid, ...v }))
      .sort((a, b) => b.points - a.points);
  }, [feedLineups]);

  const selectedSlotPlayer =
    selectedSlot !== null ? playersMap[slots[selectedSlot]?.playerId] : null;

  return (
    <div className="space-y-4">
      {/* Header do Nivaldinho Simulator */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          <h1 className="display text-lg font-bold text-white">
            Nivaldinho Simulator
          </h1>
          <div className="flex items-center gap-4 text-xs font-semibold">
            {(
              [
                ["prancheta", "Prancheta"],
                ["liga", `Liga (${feedLineups.length})`],
                ["ranking", "Ranking"],
                ["regras", "Pontuação"],
              ] as [SimMode, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`pb-1 border-b-2 transition-colors ${
                  mode === k
                    ? "border-[#0B5ED7] text-white"
                    : "border-transparent text-[#7E8796] hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {user ? (
            <>
              <span className="px-2.5 py-1.5 bg-[#11141B] border border-white/10 text-white font-semibold inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>{user.name}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="p-1.5 bg-[#11141B] border border-white/10 text-[#94A3B8] hover:text-white"
                title="Sair"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-3 py-1.5 bg-[#0B5ED7] hover:bg-[#146BE8] text-white font-bold"
            >
              Entrar na Liga
            </button>
          )}
        </div>
      </div>

      {/* MODO 1: PRANCHETA LIVRE ARRASTÁVEL + EXPORTAR PNG */}
      {mode === "prancheta" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Esquerda: Banco e Controles */}
          <section className="lg:col-span-4 rn-surface p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#64748B] font-semibold">
                  Esquema base
                </span>
                <span className="mono text-[#60A5FA] font-bold">
                  {formationLabel}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 text-xs">
                {(["4-2-3-1", "4-3-3", "4-4-2", "3-5-2"] as FormationName[]).map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => applyPreset(f)}
                      className={`py-1.5 font-semibold border transition-colors ${
                        formationLabel === f
                          ? "bg-[#0B5ED7] border-[#0B5ED7] text-white"
                          : "bg-[#0B0D12] border-white/10 text-[#8A94A6] hover:text-white"
                      }`}
                    >
                      {f}
                    </button>
                  )
                )}
              </div>
            </div>

            {selectedSlotPlayer ? (
              <div className="rn-surface-deep p-3.5 space-y-3 border-[#0B5ED7]/60">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#60A5FA] font-bold">
                      Selecionado em campo
                    </div>
                    <div className="text-sm font-bold text-white">
                      {selectedSlotPlayer.name} ({selectedSlotPlayer.position})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCaptainId(selectedSlotPlayer.id)}
                    className={`px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1 ${
                      captainId === selectedSlotPlayer.id
                        ? "bg-[#F59E0B] text-[#090B0E]"
                        : "bg-[#11141B] border border-white/15 text-white hover:border-white/40"
                    }`}
                  >
                    <Crown className="w-3 h-3" />
                    <span>
                      {captainId === selectedSlotPlayer.id
                        ? "Capitão 2×"
                        : "Definir Capitão"}
                    </span>
                  </button>
                </div>
                <div className="text-[11px] text-[#94A3B8]">
                  Clique em qualquer reserva abaixo para trocar.
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#7E8796]">
                Arraste qualquer card livremente no gramado ou clique em um titular para trocar com o banco e definir o capitão.
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">Banco</span>
                <span className="text-[#64748B] tabular">
                  {benchPlayers.length} reservas
                </span>
              </div>
              <div className="divide-y divide-white/[0.06] max-h-[380px] overflow-y-auto border-t border-white/[0.07]">
                {benchPlayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSwapBench(p.id)}
                    disabled={selectedSlot === null}
                    className={`w-full py-2.5 px-2 flex items-center justify-between text-xs text-left transition-colors ${
                      selectedSlot !== null
                        ? "hover:bg-[#0B5ED7]/25 cursor-pointer"
                        : "opacity-75 cursor-default"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-bold text-[#60A5FA] w-8 shrink-0">
                        {p.position}
                      </span>
                      <span className="font-semibold text-white truncate">
                        {p.name}
                      </span>
                    </div>
                    <span className="text-[#64748B] tabular shrink-0">
                      {selectedSlot !== null ? "Entrar →" : "—"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Centro: Prancheta Oficial 68x105 Arrastável */}
          <section className="lg:col-span-5 rn-surface-deep p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">{roundLabel}</span>
              <button
                type="button"
                onClick={resetProbable}
                className="inline-flex items-center gap-1 text-[#8A94A6] hover:text-white"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restaurar</span>
              </button>
            </div>

            <RegulationPitch
              nodes={pitchNodes}
              selectedSlotIndex={selectedSlot}
              draggable={true}
              maxWidthClass="max-w-[390px]"
              onMoveNode={handleMoveNode}
              onSelectNode={(node) =>
                setSelectedSlot((prev) =>
                  prev === node.slotIndex ? null : node.slotIndex
                )
              }
            />
          </section>

          {/* Direita: Publicar na Liga + Print WhatsApp */}
          <aside className="lg:col-span-3 space-y-4">
            <section className="rn-surface p-4 space-y-3">
              <h2 className="display text-base font-bold text-white">
                Compartilhar e Publicar
              </h2>

              <div className="space-y-1.5">
                <label className="text-[11px] text-[#7E8796]">
                  Nome da sua escalação
                </label>
                <input
                  type="text"
                  value={lineupTitle}
                  onChange={(e) => setLineupTitle(e.target.value)}
                  maxLength={42}
                  className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0B5ED7]"
                />
              </div>

              <button
                type="button"
                onClick={handleExportPng}
                disabled={exporting}
                className="w-full py-2.5 bg-[#192233] hover:bg-[#23304A] border border-white/15 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {exporting ? "Gerando PNG..." : "Baixar Print WhatsApp (PNG)"}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePublishLineup}
                disabled={publishing}
                className="w-full py-2.5 bg-[#0B5ED7] hover:bg-[#146BE8] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Users className="w-3.5 h-3.5" />
                <span>
                  {publishing
                    ? "Publicando..."
                    : user
                    ? "Publicar na Liga"
                    : "Entrar para Publicar"}
                </span>
              </button>

              {publishMsg && (
                <div className="text-xs text-[#60A5FA] font-medium">
                  {publishMsg}
                </div>
              )}
            </section>

            <section className="rn-surface p-4 space-y-2 text-xs">
              <div className="font-bold text-white">Resumo da Escalação</div>
              <div className="flex justify-between text-[#8A94A6]">
                <span>Esquema</span>
                <span className="text-white font-semibold">
                  {formationLabel}
                </span>
              </div>
              <div className="flex justify-between text-[#8A94A6]">
                <span>Capitão (2×)</span>
                <span className="text-[#F59E0B] font-semibold">
                  {playersMap[captainId]?.shortName || "—"}
                </span>
              </div>
              <div className="flex justify-between text-[#8A94A6]">
                <span>Titulares</span>
                <span className="text-white font-semibold tabular">
                  {slots.length}/11
                </span>
              </div>
            </section>
          </aside>
        </div>
      )}

      {/* MODO 2: LIGA DOS AMIGOS (Feed + Curtidas + Comentários + Comparador Lado a Lado) */}
      {mode === "liga" && (
        <div className="space-y-4">
          {feedLineups.length >= 2 && (
            <section className="rn-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="display text-base font-bold text-white">
                  Comparar Escalações
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={compareIds[0]}
                    onChange={(e) =>
                      setCompareIds([e.target.value, compareIds[1]])
                    }
                    className="bg-[#0B0D12] border border-white/15 px-3 py-1.5 text-white"
                  >
                    {feedLineups.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.profiles?.display_name || "Avaiano"} — {l.title}
                      </option>
                    ))}
                  </select>
                  <span className="text-[#64748B] font-bold">×</span>
                  <select
                    value={compareIds[1]}
                    onChange={(e) =>
                      setCompareIds([compareIds[0], e.target.value])
                    }
                    className="bg-[#0B0D12] border border-white/15 px-3 py-1.5 text-white"
                  >
                    {feedLineups.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.profiles?.display_name || "Avaiano"} — {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(() => {
                const a = feedLineups.find((l) => l.id === compareIds[0]);
                const b = feedLineups.find((l) => l.id === compareIds[1]);
                if (!a || !b) return null;
                const setA = new Set((a.slots || []).map((s) => s.playerId));
                const setB = new Set((b.slots || []).map((s) => s.playerId));
                const common = Array.from(setA).filter((id) => setB.has(id));
                const onlyA = Array.from(setA).filter((id) => !setB.has(id));
                const onlyB = Array.from(setB).filter((id) => !setA.has(id));

                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="rn-surface-deep p-3.5 space-y-2">
                      <div className="font-bold text-[#60A5FA]">
                        Só em {a.profiles?.display_name || "A"} ({onlyA.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {onlyA.map((id) => (
                          <span
                            key={id}
                            className="px-2 py-0.5 bg-[#11141B] border border-white/10 text-white"
                          >
                            {playersMap[id]?.shortName || id}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rn-surface-deep p-3.5 space-y-2">
                      <div className="font-bold text-white">
                        Em comum ({common.length}/11)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {common.map((id) => (
                          <span
                            key={id}
                            className="px-2 py-0.5 bg-[#0B5ED7]/20 border border-[#0B5ED7]/40 text-white"
                          >
                            {playersMap[id]?.shortName || id}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rn-surface-deep p-3.5 space-y-2">
                      <div className="font-bold text-[#93C5FD]">
                        Só em {b.profiles?.display_name || "B"} ({onlyB.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {onlyB.map((id) => (
                          <span
                            key={id}
                            className="px-2 py-0.5 bg-[#11141B] border border-white/10 text-white"
                          >
                            {playersMap[id]?.shortName || id}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>
          )}

          {feedLineups.length === 0 ? (
            <div className="rn-surface p-8 text-center space-y-3">
              <div className="display text-lg font-bold text-white">
                Nenhuma escalação publicada ainda
              </div>
              <div className="text-xs text-[#7E8796]">
                Monte seu 11 na prancheta e seja o primeiro a inaugurar a liga de 2027.
              </div>
              <button
                type="button"
                onClick={() => setMode("prancheta")}
                className="px-4 py-2 bg-[#0B5ED7] text-white text-xs font-bold"
              >
                Montar minha escalação
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedLineups.map((item) => {
                const likes = likesByLineup[item.id] || [];
                const comments = commentsByLineup[item.id] || [];
                const isLiked = user ? likes.includes(user.id) : false;
                return (
                  <article
                    key={item.id}
                    className="rn-surface p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold text-[#60A5FA]">
                            {item.profiles?.display_name || "Avaiano"}
                          </div>
                          <h3 className="display text-lg font-bold text-white">
                            {item.title}
                          </h3>
                        </div>
                        <div className="text-right text-xs tabular">
                          <div className="font-bold text-white">
                            {item.formation}
                          </div>
                          <div className="text-[#64748B]">
                            {Number(item.points || 0).toFixed(1)} pts
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {(item.slots || []).map((s, i) => {
                          const p = playersMap[s.playerId];
                          const isCap = s.playerId === item.captain_id;
                          return (
                            <span
                              key={`${item.id}-${i}`}
                              className={`px-2 py-1 border ${
                                isCap
                                  ? "bg-[#F59E0B]/15 border-[#F59E0B]/50 text-[#FCD34D] font-bold"
                                  : "bg-[#0B0D12] border-white/[0.08] text-[#CBD5E1]"
                              }`}
                            >
                              {p ? p.shortName : s.playerId}
                              {isCap ? " (C)" : ""}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/[0.08] space-y-3">
                      <div className="flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => handleToggleLike(item.id)}
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            isLiked
                              ? "text-[#EF4444]"
                              : "text-[#8A94A6] hover:text-white"
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked ? "fill-current" : ""
                            }`}
                          />
                          <span className="tabular">{likes.length}</span>
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[#8A94A6]">
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="tabular">{comments.length}</span>
                        </span>
                      </div>

                      {comments.length > 0 && (
                        <div className="space-y-1.5 text-xs">
                          {comments.slice(-3).map((c) => (
                            <div key={c.id} className="text-[#CBD5E1]">
                              <span className="font-bold text-white mr-1.5">
                                {c.profiles?.display_name || "Avaiano"}
                              </span>
                              <span>{c.body}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentDrafts[item.id] || ""}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleAddComment(item.id);
                          }}
                          placeholder="Comentar..."
                          className="flex-1 bg-[#0B0D12] border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#0B5ED7]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddComment(item.id)}
                          className="px-3 py-1.5 bg-[#192233] hover:bg-[#0B5ED7] text-white"
                          aria-label="Enviar comentário"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODO 3: RANKING DA LIGA */}
      {mode === "ranking" && (
        <section className="rn-surface overflow-hidden">
          <div className="px-5 py-3 bg-[#0B0D12] border-b border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#F59E0B]" />
              <h2 className="display text-base font-bold text-white">
                Ranking Nivaldinho 2027
              </h2>
            </div>
            <span className="text-xs text-[#64748B] tabular">
              {leaderboard.length} técnicos
            </span>
          </div>

          {leaderboard.length === 0 ? (
            <div className="p-6 text-xs text-[#7E8796]">
              O ranking será preenchido assim que os participantes publicarem suas escalações.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06] text-xs tabular">
              {leaderboard.map((row, idx) => (
                <div
                  key={row.uid}
                  className="px-5 py-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 font-bold text-[#64748B]">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-white">{row.name}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-[#7E8796]">
                      {row.rounds} rodada{row.rounds > 1 ? "s" : ""}
                    </span>
                    <span className="font-bold text-white">
                      {row.points.toFixed(1)} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MODO 4: REGRAS DE PONTUAÇÃO FANTASY */}
      {mode === "regras" && (
        <section className="rn-surface p-5 space-y-4">
          <h2 className="display text-base font-bold text-white">
            Sistema de Pontuação (Scouts Oficiais)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs tabular">
            {FANTASY_RULES.map((r) => (
              <div
                key={r.label}
                className="rn-surface-deep px-4 py-3 flex items-center justify-between"
              >
                <span className="text-[#CBD5E1]">{r.label}</span>
                <span
                  className={`font-bold ${
                    r.positive ? "text-[#10B981]" : "text-[#EF4444]"
                  }`}
                >
                  {r.pts}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal de Login / Cadastro na Liga */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className="rn-surface w-full max-w-sm p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="display text-lg font-bold text-white">
                {authMode === "signup"
                  ? "Criar perfil na Liga"
                  : "Entrar na Liga"}
              </h3>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="text-xs text-[#7E8796] hover:text-white"
              >
                Fechar
              </button>
            </div>

            <div className="grid grid-cols-2 bg-[#0B0D12] border border-white/10 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthMsg(null);
                }}
                className={`py-1.5 font-semibold ${
                  authMode === "signup"
                    ? "bg-[#0B5ED7] text-white"
                    : "text-[#7E8796]"
                }`}
              >
                Criar conta
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthMsg(null);
                }}
                className={`py-1.5 font-semibold ${
                  authMode === "login"
                    ? "bg-[#0B5ED7] text-white"
                    : "text-[#7E8796]"
                }`}
              >
                Já tenho conta
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
              {authMode === "signup" && (
                <div className="space-y-1">
                  <label className="text-[#8A94A6]">Nome ou apelido</label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Ex: Henrique"
                    className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#0B5ED7]"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[#8A94A6]">E-mail</label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#0B5ED7]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#8A94A6]">Senha (mín. 6 dígitos)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#0B5ED7]"
                />
              </div>

              {authMsg && <div className="text-[#F59E0B]">{authMsg}</div>}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-[#0B5ED7] hover:bg-[#146BE8] text-white font-bold"
              >
                {authLoading
                  ? "Aguarde..."
                  : authMode === "signup"
                  ? "Criar e entrar"
                  : "Entrar"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
