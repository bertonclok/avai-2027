"use client";

import { useRef, useState } from "react";
import { Player } from "@/types/avai";
import { PlayerCard } from "./PlayerCard";

export interface PitchNodeItem {
  slotIndex: number;
  x: number; // 0..100
  y: number; // 0..100
  role: string;
  player: Player;
  outOfPosition?: boolean;
  isCaptain?: boolean;
}

interface RegulationPitchProps {
  nodes: PitchNodeItem[];
  selectedSlotIndex?: number | null;
  selectedPlayerId?: string | null;
  draggable?: boolean;
  onSelectNode?: (node: PitchNodeItem) => void;
  onMoveNode?: (slotIndex: number, x: number, y: number) => void;
  maxWidthClass?: string;
}

export function RegulationPitch({
  nodes,
  selectedSlotIndex,
  selectedPlayerId,
  draggable = false,
  onSelectNode,
  onMoveNode,
  maxWidthClass = "max-w-[380px]",
}: RegulationPitchProps) {
  const pitchRef = useRef<HTMLDivElement | null>(null);
  const [draggingSlot, setDraggingSlot] = useState<number | null>(null);
  const didMoveRef = useRef(false);

  const clamp = (val: number, min: number, max: number) =>
    Math.min(max, Math.max(min, val));

  const updatePointerPos = (slotIndex: number, clientX: number, clientY: number) => {
    if (!pitchRef.current || !onMoveNode) return;
    const rect = pitchRef.current.getBoundingClientRect();
    const x = clamp(((clientX - rect.left) / rect.width) * 100, 9, 91);
    const y = clamp(((clientY - rect.top) / rect.height) * 100, 8, 92);
    onMoveNode(slotIndex, Math.round(x * 10) / 10, Math.round(y * 10) / 10);
  };

  return (
    <div
      ref={pitchRef}
      className={`regulation-pitch-wrap relative w-full ${maxWidthClass} mx-auto overflow-hidden border border-[#1B5233] select-none touch-none`}
    >
      {/* Campo oficial 68m x 105m rigoroso */}
      <svg
        viewBox="0 0 740 1110"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <rect width="740" height="1110" fill="#0E3820" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <rect
            key={i}
            x="0"
            y={30 + i * 105}
            width="740"
            height="105"
            fill={i % 2 === 0 ? "#114226" : "#0E3820"}
          />
        ))}
        <g fill="none" stroke="rgba(255,255,255,0.34)" strokeWidth="3">
          <rect x="30" y="30" width="680" height="1050" />
          <line x1="30" y1="555" x2="710" y2="555" />
          <circle cx="370" cy="555" r="91.5" />
          <circle cx="370" cy="555" r="4" fill="rgba(255,255,255,0.45)" />

          {/* Área superior */}
          <rect x="168.4" y="30" width="403.2" height="165" />
          <rect x="278.4" y="30" width="183.2" height="55" />
          <circle cx="370" cy="140" r="3.5" fill="rgba(255,255,255,0.45)" />
          <path d="M 296.9 195 A 91.5 91.5 0 0 0 443.1 195" />

          {/* Área inferior */}
          <rect x="168.4" y="915" width="403.2" height="165" />
          <rect x="278.4" y="1025" width="183.2" height="55" />
          <circle cx="370" cy="970" r="3.5" fill="rgba(255,255,255,0.45)" />
          <path d="M 296.9 915 A 91.5 91.5 0 0 1 443.1 915" />

          {/* Escanteios */}
          <path d="M 30 44 A 14 14 0 0 0 44 30" />
          <path d="M 696 30 A 14 14 0 0 0 710 44" />
          <path d="M 30 1066 A 14 14 0 0 1 44 1080" />
          <path d="M 696 1080 A 14 14 0 0 1 710 1066" />
        </g>
      </svg>

      {/* Cards posicionados */}
      {nodes.map((node) => {
        const isSelected =
          selectedSlotIndex === node.slotIndex ||
          (selectedPlayerId !== undefined &&
            selectedPlayerId !== null &&
            selectedPlayerId === node.player.id);
        const isDragging = draggingSlot === node.slotIndex;

        return (
          <div
            key={`${node.slotIndex}-${node.player.id}`}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              transform: "translate(-50%, -50%)",
            }}
            onPointerDown={(e) => {
              if (!draggable) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setDraggingSlot(node.slotIndex);
              didMoveRef.current = false;
            }}
            onPointerMove={(e) => {
              if (!draggable || draggingSlot !== node.slotIndex) return;
              didMoveRef.current = true;
              updatePointerPos(node.slotIndex, e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (draggable && draggingSlot === node.slotIndex) {
                e.currentTarget.releasePointerCapture(e.pointerId);
                setDraggingSlot(null);
              }
            }}
            onClick={() => {
              if (didMoveRef.current) {
                didMoveRef.current = false;
                return;
              }
              onSelectNode?.(node);
            }}
            role="button"
            tabIndex={0}
            aria-label={`${node.player.name} (${node.player.position})`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectNode?.(node);
              }
            }}
            className={`absolute ${
              isDragging
                ? "z-40 cursor-grabbing scale-105"
                : isSelected
                ? "z-30"
                : "z-10 hover:z-30"
            } ${draggable ? "cursor-grab" : "cursor-pointer"} focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-[3px]`}
          >
            <PlayerCard
              player={node.player}
              variant="compact"
              selected={isSelected}
              isCaptain={node.isCaptain}
              outOfPosition={node.outOfPosition}
            />
          </div>
        );
      })}
    </div>
  );
}
