import React from "react";
import {
  Player,
  PlayerAttrs,
  PlayerException,
  PlayerForm,
  PlayerMatchRating,
  PositionCode,
} from "@/types/avai";
import { ovrColor, POS_COLORS, ratingColor } from "@/lib/formations";

export function PositionBadge({ pos }: { pos: PositionCode }) {
  const color = POS_COLORS[pos] || "#64748B";
  return (
    <span
      className="inline-flex items-center justify-center w-8 py-[1px] rounded text-[10px] font-bold tracking-tight shrink-0"
      style={{
        backgroundColor: `${color}28`,
        color,
        border: `1px solid ${color}55`,
      }}
    >
      {pos}
    </span>
  );
}

export function FormArrow({ form }: { form: PlayerForm }) {
  if (!form) return null;
  if (form === "up") {
    return (
      <span className="text-[#10B981] text-[10px] leading-none" title="Em alta">
        ▲
      </span>
    );
  }
  if (form === "down") {
    return (
      <span className="text-[#EF4444] text-[10px] leading-none" title="Em baixa">
        ▼
      </span>
    );
  }
  return (
    <span className="text-[#64748B] text-[10px] leading-none" title="Estável">
      ▶
    </span>
  );
}

export function ExceptionBadge({
  exception,
  label,
}: {
  exception?: PlayerException | "Rumor" | "No BID" | "Oficial" | "Aguardando BID" | null;
  label?: string;
}) {
  const text = label ?? exception;
  if (!text) return null;

  if (text === "DM" || text === "Suspenso") {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#381419] text-[#FB7185] border border-[#6E202B] whitespace-nowrap">
        {text}
      </span>
    );
  }
  if (text === "Sem BID" || text === "Aguardando BID" || text === "Pendurado") {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#33240D] text-[#FBBF24] border border-[#644616] whitespace-nowrap">
        {text}
      </span>
    );
  }
  if (text === "No BID" || text === "Oficial") {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#0E2B20] text-[#34D399] border border-[#19543D] whitespace-nowrap">
        {text}
      </span>
    );
  }
  return (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#1C2230] text-[#A5B4CF] border border-[#2F394D] whitespace-nowrap">
      {text}
    </span>
  );
}

export function F12StatBar({
  label,
  value,
  accent,
}: {
  label: string;
  value: number | null;
  accent?: string;
}) {
  const numeric = value ?? 0;
  const color =
    value === null
      ? "#334155"
      : accent ||
        (numeric >= 80
          ? "#10B981"
          : numeric >= 70
          ? "#3B82F6"
          : numeric >= 60
          ? "#F59E0B"
          : "#EF4444");
  const clamped = Math.max(0, Math.min(100, numeric));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs tabular">
        <span className="text-[#9AA8BE] font-medium">{label}</span>
        <span className="font-bold text-white">
          {value !== null ? value : "—"}
        </span>
      </div>
      <div className="h-1.5 rounded-sm bg-[#090C11] border border-white/[0.06] overflow-hidden">
        <div
          className="h-full transition-all duration-200"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function PlayerAvatar({
  player,
  size = 42,
  selected = false,
  badgeOvr = undefined,
  outOfPosition = false,
}: {
  player: Player;
  size?: number;
  selected?: boolean;
  badgeOvr?: number | null | undefined;
  outOfPosition?: boolean;
}) {
  const isGK = player.position === "GOL";
  const isOvrMode = badgeOvr !== undefined;
  const badgeVal = isOvrMode
    ? badgeOvr !== null
      ? String(badgeOvr)
      : "—"
    : player.rating !== null
    ? player.rating.toFixed(1)
    : "—";

  const badgeColors = isOvrMode
    ? ovrColor(badgeOvr ?? null)
    : ratingColor(player.rating);

  const initials = player.name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const centerText = player.number !== null ? String(player.number) : initials;

  const ringClass = selected
    ? "ring-2 ring-white shadow-[0_0_0_4px_rgba(37,99,235,0.5)]"
    : outOfPosition
    ? "ring-2 ring-[#EF4444]"
    : player.exception === "DM" || player.exception === "Suspenso"
    ? "ring-1 ring-[#FB7185]"
    : player.exception
    ? "ring-1 ring-[#FBBF24]"
    : "ring-1 ring-white/25";

  return (
    <div
      className="relative inline-block shrink-0"
      style={{ width: size, height: size }}
    >
      <div
        className={`w-full h-full rounded-full overflow-hidden ${ringClass} bg-[#0D131F] shadow-md`}
      >
        <svg viewBox="0 0 56 56" className="w-full h-full">
          <rect width="56" height="56" fill="#131B29" />
          <path
            d="M9 56C10 42 17 36 28 36C39 36 46 42 47 56Z"
            fill={isGK ? "#1F2937" : "#0E5FD8"}
          />
          {!isGK ? (
            <path
              d="M19 37.5V56M28 36V56M37 37.5V56"
              stroke="#F1F5F9"
              strokeWidth="3.2"
            />
          ) : (
            <path
              d="M22 37V56M34 37V56"
              stroke="#374151"
              strokeWidth="2"
            />
          )}
          <path
            d="M23 36.2L28 40.5L33 36.2"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1.6"
          />
          <text
            x="28"
            y="27"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={player.number !== null ? "16" : "13.5"}
            fontWeight="800"
          >
            {centerText}
          </text>
        </svg>
      </div>
      <span
        className="tabular absolute -bottom-1 -right-1.5 px-1.5 py-[1px] rounded text-[10.5px] font-extrabold leading-tight shadow border border-[#080A0E]"
        style={{ backgroundColor: badgeColors.bg, color: badgeColors.text }}
      >
        {badgeVal}
      </span>
    </div>
  );
}

export function CoachAvatar({
  rating,
  size = 34,
}: {
  rating: number | null;
  size?: number;
}) {
  const rs = ratingColor(rating);
  return (
    <div
      className="relative inline-block shrink-0"
      style={{ width: size, height: size }}
    >
      <div className="w-full h-full rounded-full overflow-hidden ring-1 ring-white/25 bg-[#121826]">
        <svg viewBox="0 0 56 56" className="w-full h-full">
          <rect width="56" height="56" fill="#131926" />
          <path
            d="M10 56C11 43 18 37 28 37C38 37 45 43 46 56Z"
            fill="#1E293B"
          />
          <path
            d="M24 37L28 46L32 37"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2"
          />
          <text
            x="28"
            y="27"
            textAnchor="middle"
            fill="#F1F5F9"
            fontSize="14"
            fontWeight="700"
          >
            BF
          </text>
        </svg>
      </div>
      <span
        className="tabular absolute -bottom-1 -right-1.5 px-1.5 py-[1px] rounded text-[10.5px] font-extrabold leading-tight border border-[#080A0E]"
        style={{ backgroundColor: rs.bg, color: rs.text }}
      >
        {rating !== null ? rating.toFixed(1) : "—"}
      </span>
    </div>
  );
}

export function MatchRatingChart({
  matches,
  height = 76,
}: {
  matches: PlayerMatchRating[];
  height?: number;
}) {
  if (!matches.length) {
    return (
      <div className="f12-subpanel rounded px-3 py-4 text-xs text-[#7D8BA1] text-center">
        Sem partidas oficiais disputadas em 2027. As notas por jogo serão preenchidas automaticamente a partir da estreia (10/01).
      </div>
    );
  }

  const ordered = [...matches].slice(0, 6).reverse();
  const w = 260;
  const h = 76;
  const minR = 5.5;
  const maxR = 9.2;

  const pts = ordered.map((m, i) => {
    const x =
      ordered.length === 1
        ? w / 2
        : 22 + (i * (w - 44)) / (ordered.length - 1);
    const y = 54 - ((m.rating - minR) / (maxR - minR)) * 38;
    return {
      x,
      y,
      r: m.rating,
      opp: m.opponent.slice(0, 3).toUpperCase(),
    };
  });

  const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full overflow-visible"
      style={{ height }}
    >
      <line
        x1="12"
        y1="16"
        x2={w - 12}
        y2="16"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="1"
      />
      <line
        x1="12"
        y1="36"
        x2={w - 12}
        y2="36"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="1"
      />
      <line
        x1="12"
        y1="54"
        x2={w - 12}
        y2="54"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="1"
      />
      {ordered.length > 1 && (
        <polyline points={poly} fill="none" stroke="#3B82F6" strokeWidth="2" />
      )}
      {pts.map((p, idx) => (
        <g key={idx}>
          <rect
            x={p.x - 3.5}
            y={p.y - 3.5}
            width="7"
            height="7"
            fill="#60A5FA"
          />
          <text
            x={p.x}
            y={p.y - 7}
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="10.5"
            fontWeight="600"
            className="tabular"
          >
            {p.r.toFixed(1)}
          </text>
          <text
            x={p.x}
            y="70"
            textAnchor="middle"
            fill="#64748B"
            fontSize="10"
          >
            {p.opp}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function FifaRadar({ attrs }: { attrs: PlayerAttrs | null }) {
  if (!attrs) {
    return (
      <div className="f12-subpanel rounded px-3 py-3 text-xs text-[#7D8BA1] text-center">
        Radar de desempenho será calculado automaticamente após os primeiros jogos oficiais de 2027.
      </div>
    );
  }

  const keys = Object.keys(attrs) as (keyof PlayerAttrs)[];
  const cx = 86;
  const cy = 66;
  const R = 44;

  const pt = (i: number, ratio: number): [number, number] => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return [cx + Math.cos(a) * R * ratio, cy + Math.sin(a) * R * ratio];
  };

  const vals = keys.map((k, i) => pt(i, attrs[k] / 100));

  return (
    <svg viewBox="0 0 172 134" className="w-44 h-[132px] mx-auto overflow-visible">
      {[0.35, 0.7, 1].map((r) => (
        <polygon
          key={r}
          points={keys.map((_, i) => pt(i, r).join(",")).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
      ))}
      <polygon
        points={vals.map((v) => v.join(",")).join(" ")}
        fill="#2563EB"
        fillOpacity="0.22"
        stroke="#60A5FA"
        strokeWidth="1.8"
      />
      {vals.map((v, idx) => (
        <rect
          key={idx}
          x={v[0] - 2.5}
          y={v[1] - 2.5}
          width="5"
          height="5"
          fill="#60A5FA"
        />
      ))}
      {keys.map((k, i) => {
        const [lx, ly] = pt(i, 1.28);
        return (
          <text
            key={k}
            x={lx}
            y={ly + 3}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="10"
            fontWeight="600"
          >
            {k} {attrs[k]}
          </text>
        );
      })}
    </svg>
  );
}
