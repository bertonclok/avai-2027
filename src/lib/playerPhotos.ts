import { Player } from "@/types/avai";

/**
 * Verified official Avaí FC transparent player cutouts stored under /public/players.
 *
 * Official sources (zero invented portraits, zero non-Avaí club jerseys):
 * - Official @AvaiFC 2027 announcement card series (X, Dec 2026):
 *   gabriel-souza, hudson, breyner-camilo, iago-santos, valdir-junior, denner-melz
 * - Official @AvaiFC 2027 Ressacada presentation studio photos (X, Dec 2026):
 *   thiago-rodrigues, nathan-pescador
 * - Official Avaí FC squad cutouts (avai.com.br, 2026):
 *   pedrao, pedro-cuiaba, william, kaua-fernandes
 */
export const VERIFIED_LOCAL_PLAYER_PHOTOS: Record<string, string> = {
  "thiago-rodrigues": "/players/thiago-rodrigues.png",
  "gabriel-souza": "/players/gabriel-souza.png",
  hudson: "/players/hudson.png",
  "nathan-pescador": "/players/nathan-pescador.png",
  "breyner-camilo": "/players/breyner-camilo.png",
  "iago-santos": "/players/iago-santos.png",
  "valdir-junior": "/players/valdir-junior.png",
  "denner-melz": "/players/denner-melz.png",
  pedrao: "/players/pedrao.png",
  "pedro-cuiaba": "/players/pedro-cuiaba.png",
  william: "/players/william.png",
  "kaua-fernandes": "/players/kaua-fernandes.png",
};

export function resolvePlayerPhoto(
  player: Pick<Player, "id" | "photoUrl">
): string | null {
  const localVerified = VERIFIED_LOCAL_PLAYER_PHOTOS[player.id];
  if (localVerified) return localVerified;
  const raw = typeof player.photoUrl === "string" ? player.photoUrl.trim() : "";
  if (raw.length > 0) return raw;
  return null;
}
