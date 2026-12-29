"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Player } from "@/types/avai";
import { PlayerCard } from "@/components/PlayerCard";
import { AvaiCrest } from "@/components/AvaiCrest";

type HubTab = "status" | "stats" | "atributos" | "contratos";
type SectorFilter = "ALL" | "ATA" | "MEI" | "DEF" | "GOL";

interface SquadHubViewProps {
  squad: Player[];
  initialPlayerId?: string | null;
  onBack: () => void;
}

function getSector(pos: Player["position"]): "GOL" | "DEF" | "MEI" | "ATA" {
  if (pos === "GOL") return "GOL";
  if (pos === "LD" || pos === "ZAG" || pos === "LE") return "DEF";
  if (pos === "VOL" || pos === "MEI") return "MEI";
  return "ATA";
}

export function SquadHubView({
  squad,
  initialPlayerId,
  onBack,
}: SquadHubViewProps) {
  const [hubTab, setHubTab] = useState<HubTab>("status");
  const [sector, setSector] = useState<SectorFilter>("ALL");
  const [selectedId, setSelectedId] = useState<string>(
    initialPlayerId || squad[0]?.id || ""
  );

  const counts = useMemo(() => {
    const c = { ATA: 0, MEI: 0, DEF: 0, GOL: 0 };
    squad.forEach((p) => {
      c[getSector(p.position)] += 1;
    });
    return c;
  }, [squad]);

  const filtered = useMemo(() => {
    if (sector === "ALL") return squad;
    return squad.filter((p) => getSector(p.position) === sector);
  }, [squad, sector]);

  const selected =
    filtered.find((p) => p.id === selectedId) ||
    squad.find((p) => p.id === selectedId) ||
    filtered[0];

  const tabs: { id: HubTab; label: string }[] = [
    { id: "status", label: "Status" },
    { id: "stats", label: "Stats" },
    { id: "atributos", label: "Atributos" },
    { id: "contratos", label: "Contratos" },
  ];

  return (
    <div className="space-y-4">
      {/* Header FC 25 unificado */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Elenco</span>
          </button>
          <span className="text-xs text-[#64748B]">/</span>
          <h1 className="display text-lg font-bold text-white">Squad Hub</h1>

          <div className="flex items-center gap-4 text-xs font-semibold ml-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setHubTab(t.id)}
                className={`pb-1 border-b-2 transition-colors ${
                  hubTab === t.id
                    ? "border-[#0B5ED7] text-white"
                    : "border-transparent text-[#7E8796] hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Composição do Elenco (FC 25) */}
        <div className="flex items-center gap-3 text-xs text-[#8A94A6] tabular">
          <AvaiCrest size={20} />
          {(["ALL", "ATA", "MEI", "DEF", "GOL"] as SectorFilter[]).map((s) => {
            const val = s === "ALL" ? squad.length : counts[s];
            const label = s === "ALL" ? "Total" : s;
            const active = sector === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSector(s)}
                className={`px-2 py-0.5 transition-colors ${
                  active
                    ? "bg-[#0B5ED7] text-white font-bold"
                    : "hover:text-white"
                }`}
              >
                {label} {val}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista esquerda + Spotlight direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 rn-surface overflow-hidden">
          <div className="px-4 py-2.5 bg-[#0B0D12] border-b border-white/[0.08] grid grid-cols-12 text-[11px] font-semibold text-[#64748B]">
            <span className="col-span-2">Pos</span>
            <span className="col-span-5">Atleta</span>
            <span className="col-span-2 text-right">
              {hubTab === "stats"
                ? "Jogos"
                : hubTab === "contratos"
                ? "Vínculo"
                : "Idade"}
            </span>
            <span className="col-span-3 text-right">
              {hubTab === "stats"
                ? "G / A"
                : hubTab === "contratos"
                ? "Origem"
                : "Nota"}
            </span>
          </div>

          <div className="divide-y divide-white/[0.06] max-h-[540px] overflow-y-auto">
            {filtered.map((p) => {
              const isSel = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full px-4 py-2.5 grid grid-cols-12 items-center text-xs text-left transition-colors ${
                    isSel
                      ? "bg-[#0B5ED7] text-white"
                      : "hover:bg-white/[0.03] text-[#CBD5E1]"
                  }`}
                >
                  <span className="col-span-2 font-bold">{p.position}</span>
                  <div className="col-span-5 flex items-center gap-2 min-w-0 pr-2">
                    <span className="font-semibold truncate">{p.name}</span>
                    {p.exception && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 shrink-0 font-semibold ${
                          isSel
                            ? "bg-white/20 text-white"
                            : p.exception === "DM" || p.exception === "Suspenso"
                            ? "bg-[#EF4444]/15 text-[#FCA5A5]"
                            : "bg-[#F59E0B]/15 text-[#FCD34D]"
                        }`}
                      >
                        {p.exception}
                      </span>
                    )}
                  </div>
                  <span className="col-span-2 text-right tabular">
                    {hubTab === "stats"
                      ? p.stats.geral.matches
                      : hubTab === "contratos"
                      ? p.contractUntil || "—"
                      : p.age ?? "—"}
                  </span>
                  <span className="col-span-3 text-right tabular font-semibold truncate pl-2">
                    {hubTab === "stats"
                      ? `${p.stats.geral.goals} / ${p.stats.geral.assists}`
                      : hubTab === "contratos"
                      ? p.previousClub || "—"
                      : p.rating !== null
                      ? p.rating.toFixed(1)
                      : "—"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Painel Direito */}
        {selected && (
          <div className="lg:col-span-6 rn-surface p-6 flex flex-col justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
              <div className="space-y-4 flex-1 min-w-0">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#60A5FA]">
                    <span>{selected.position}</span>
                    {selected.exception && (
                      <span className="px-1.5 py-0.5 bg-[#F59E0B]/15 text-[#FCD34D] text-[10px]">
                        {selected.exception}
                      </span>
                    )}
                  </div>
                  <h2 className="display text-3xl font-bold text-white mt-0.5 leading-tight">
                    {selected.name}
                  </h2>
                </div>

                {selected.bio && (
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {selected.bio}
                  </p>
                )}

                {hubTab === "status" && (
                  <div className="grid grid-cols-2 gap-3 text-xs tabular pt-1">
                    <div>
                      <div className="text-[#64748B]">Origem</div>
                      <div className="font-semibold text-white mt-0.5">
                        {selected.previousClub || "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Idade</div>
                      <div className="font-semibold text-white mt-0.5">
                        {selected.age !== null ? `${selected.age} anos` : "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Altura</div>
                      <div className="font-semibold text-white mt-0.5">
                        {selected.heightCm
                          ? `${(selected.heightCm / 100).toFixed(2).replace(".", ",")} m`
                          : "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Contrato</div>
                      <div className="font-semibold text-white mt-0.5">
                        {selected.contractUntil || "—"}
                      </div>
                    </div>
                  </div>
                )}

                {hubTab === "stats" && (
                  <div className="grid grid-cols-3 gap-3 text-xs tabular pt-1">
                    <div className="rn-surface-deep p-2.5">
                      <div className="text-[#64748B]">Jogos</div>
                      <div className="text-base font-bold text-white mt-0.5">
                        {selected.stats.geral.matches}
                      </div>
                    </div>
                    <div className="rn-surface-deep p-2.5">
                      <div className="text-[#64748B]">Minutos</div>
                      <div className="text-base font-bold text-white mt-0.5">
                        {selected.stats.geral.minutes}&apos;
                      </div>
                    </div>
                    <div className="rn-surface-deep p-2.5">
                      <div className="text-[#64748B]">Gols</div>
                      <div className="text-base font-bold text-white mt-0.5">
                        {selected.stats.geral.goals}
                      </div>
                    </div>
                    <div className="rn-surface-deep p-2.5">
                      <div className="text-[#64748B]">Assistências</div>
                      <div className="text-base font-bold text-white mt-0.5">
                        {selected.stats.geral.assists}
                      </div>
                    </div>
                    <div className="rn-surface-deep p-2.5">
                      <div className="text-[#64748B]">Desarmes</div>
                      <div className="text-base font-bold text-white mt-0.5">
                        {selected.stats.geral.tackles}
                      </div>
                    </div>
                    <div className="rn-surface-deep p-2.5">
                      <div className="text-[#64748B]">Passe %</div>
                      <div className="text-base font-bold text-white mt-0.5">
                        {selected.stats.geral.passAccuracy !== null
                          ? `${selected.stats.geral.passAccuracy}%`
                          : "—"}
                      </div>
                    </div>
                  </div>
                )}

                {hubTab === "atributos" && (
                  <div className="grid grid-cols-3 gap-3 text-xs tabular pt-1">
                    {(["RIT", "FIN", "PAS", "DRI", "DEF", "FIS"] as const).map(
                      (k) => (
                        <div key={k} className="rn-surface-deep p-2.5">
                          <div className="text-[#64748B]">{k}</div>
                          <div className="text-base font-bold text-white mt-0.5">
                            {selected.attrs ? selected.attrs[k] : "—"}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}

                {hubTab === "contratos" && (
                  <div className="space-y-3 text-xs pt-1">
                    <div className="grid grid-cols-2 gap-3 tabular">
                      <div>
                        <div className="text-[#64748B]">Vínculo até</div>
                        <div className="font-semibold text-white mt-0.5">
                          {selected.contractUntil || "Não divulgado"}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#64748B]">Situação BID</div>
                        <div className="font-semibold text-white mt-0.5">
                          {selected.exception || "Regular"}
                        </div>
                      </div>
                    </div>
                    {selected.career && selected.career.length > 0 && (
                      <div>
                        <div className="text-[#64748B] mb-1">Histórico</div>
                        <div className="flex flex-wrap gap-1.5">
                          {selected.career.map((club) => (
                            <span
                              key={club}
                              className="px-2 py-0.5 bg-[#0B0D12] border border-white/[0.08] text-[#CBD5E1]"
                            >
                              {club}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="shrink-0 mx-auto sm:mx-0">
                <PlayerCard player={selected} variant="full" />
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
              <div className="text-xs text-[#64748B]">
                {selected.born || "Temporada 2027"}
              </div>
              <Link
                href={`/atleta/${selected.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B5ED7] hover:bg-[#146BE8] text-white text-xs font-bold transition-colors"
              >
                <span>Perfil completo e vídeos</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
