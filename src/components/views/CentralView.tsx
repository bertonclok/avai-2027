"use client";

import { SeasonData } from "@/types/avai";
import { RecapCard } from "@/components/RecapCard";
import { CentralMiniPitch } from "@/components/CentralMiniPitch";

interface CentralViewProps {
  data: SeasonData;
  onOpenNews: (newsIndex?: number) => void;
  onGoToElenco: () => void;
  onGoToTransfers: () => void;
}

export function CentralView({
  data,
  onOpenNews,
  onGoToElenco,
  onGoToTransfers,
}: CentralViewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Coluna Principal (Esquerda): Recap Completo */}
      <div className="lg:col-span-9">
        <RecapCard
          data={data}
          onOpenNews={onOpenNews}
          onGoToTransfers={onGoToTransfers}
        />
      </div>

      {/* Coluna Direita: Campinho pequeno e clicável levando ao Elenco (nada abaixo por enquanto) */}
      <aside className="lg:col-span-3 lg:sticky lg:top-5">
        <CentralMiniPitch data={data} onGoToElenco={onGoToElenco} />
      </aside>
    </div>
  );
}
