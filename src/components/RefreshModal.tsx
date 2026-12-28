"use client";

import React, { useState } from "react";
import { Lock, RefreshCw, X } from "lucide-react";

interface RefreshModalProps {
  open: boolean;
  onClose: () => void;
  lastUpdated: string;
}

export function RefreshModal({
  open,
  onClose,
  lastUpdated,
}: RefreshModalProps) {
  const [pin, setPin] = useState("");
  const [shift, setShift] = useState<"auto" | "morning" | "night">("auto");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    setIsError(false);

    try {
      const res = await fetch("/api/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, shift }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIsError(true);
        setStatusMsg(data.error || "Falha ao acionar atualização.");
      } else {
        setIsError(false);
        setStatusMsg(
          data.message ||
            "Coleta disparada no GitHub Actions. Os dados serão atualizados em ~1 a 2 minutos."
        );
        setPin("");
      }
    } catch {
      setIsError(true);
      setStatusMsg("Erro de rede ao tentar atualizar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Atualizar dados do dashboard"
    >
      <div className="f12-panel rounded-lg w-full max-w-md overflow-hidden shadow-2xl">
        <div className="f12-panel-header px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#60A5FA]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Atualizar Dados Agora
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#8C9BB2] hover:text-white p-1"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4 text-xs">
          <div className="text-[#94A3B8] space-y-1">
            <p>
              A coleta roda automaticamente todo dia às{" "}
              <strong className="text-white">08:00</strong> e{" "}
              <strong className="text-white">20:00</strong>. Use seu PIN para
              forçar uma atualização imediata sem expor sua cota na Vercel.
            </p>
            <p className="text-[11px] text-[#6E7D96] font-mono">
              Última coleta: {lastUpdated.slice(0, 16).replace("T", " ")}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-[#CBD5E1] font-medium block">
              Turno do resumo
            </label>
            <select
              value={shift}
              onChange={(e) =>
                setShift(e.target.value as "auto" | "morning" | "night")
              }
              className="w-full bg-[#090C11] border border-white/[0.12] rounded px-3 py-2 text-white"
            >
              <option value="auto">Automático (conforme horário atual)</option>
              <option value="morning">Agenda da Manhã (08h)</option>
              <option value="night">Resumo da Noite (20h)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[#CBD5E1] font-medium block">
              PIN de segurança
            </label>
            <input
              type="password"
              required
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Digite seu PIN"
              className="w-full bg-[#090C11] border border-white/[0.12] rounded px-3 py-2 text-white placeholder:text-[#4B5870]"
            />
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded border text-xs ${
                isError
                  ? "bg-[#341519] border-[#6E202B] text-[#FDA4AF]"
                  : "bg-[#0F261D] border-[#1D5942] text-[#A7F3D0]"
              }`}
            >
              {statusMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded bg-[#141A24] text-[#CBD5E1] hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#1D6FE2] hover:bg-[#175DC0] disabled:opacity-50 text-white font-semibold"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>{loading ? "Disparando..." : "Atualizar agora"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
