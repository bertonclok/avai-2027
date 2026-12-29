import crypto from "node:crypto";
import { cookies } from "next/headers";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { SeasonData } from "@/types/avai";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

function isAuthenticated(token: string | undefined): boolean {
  if (!token) return false;
  const expectedPin = process.env.REFRESH_PIN || "2027";
  const expected = crypto
    .createHmac("sha256", `${expectedPin}-avai-stats-2027`)
    .update("admin-authenticated")
    .digest("hex");
  return token === expected;
}

export default async function AdminPage() {
  const store = await cookies();
  const authed = isAuthenticated(store.get("avai_admin_session")?.value);

  const [seasonRaw, sourcesRaw] = await Promise.all([
    readFile(path.join(process.cwd(), "data", "season.json"), "utf-8"),
    readFile(path.join(process.cwd(), "data", "sources.json"), "utf-8"),
  ]);

  const data = JSON.parse(seasonRaw) as SeasonData;
  const sourcesJson = JSON.parse(sourcesRaw) as {
    portals?: { name: string; url: string; channel?: string }[];
    xTimelineAccounts?: { name: string; handle: string; role: string; feedToNews?: boolean }[];
  };

  const sources = {
    portals: (sourcesJson.portals || []).map((f) => ({
      name: f.name,
      type: f.channel || "RSS",
      url: f.url,
    })),
    xAccounts: (sourcesJson.xTimelineAccounts || []).map((a) => ({
      ...a,
      handle: a.handle.startsWith("@") ? a.handle : `@${a.handle}`,
    })),
  };

  return (
    <AdminClient
      initialAuthenticated={authed}
      data={data}
      sources={sources}
    />
  );
}
