import { NextResponse } from "next/server";

let lastDispatchEpochMs = 0;
const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutos para proteger cota

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const submittedPin = String(body?.pin ?? "").trim();
    const shift = ["auto", "morning", "night"].includes(body?.shift)
      ? body.shift
      : "auto";

    const expectedPin = process.env.REFRESH_PIN;
    if (!expectedPin) {
      return NextResponse.json(
        { error: "REFRESH_PIN não configurado nas variáveis da Vercel." },
        { status: 500 }
      );
    }

    if (!submittedPin || submittedPin !== expectedPin) {
      return NextResponse.json({ error: "PIN incorreto." }, { status: 401 });
    }

    const now = Date.now();
    const remainingMs = COOLDOWN_MS - (now - lastDispatchEpochMs);
    if (remainingMs > 0) {
      const mins = Math.ceil(remainingMs / 60000);
      return NextResponse.json(
        {
          error: `Coleta recente já disparada. Aguarde ${mins} min antes de acionar novamente.`,
        },
        { status: 429 }
      );
    }

    const token = process.env.GITHUB_DISPATCH_TOKEN;
    const repo = process.env.GITHUB_REPO || "bertonclok/avai-2027";
    if (!token) {
      return NextResponse.json(
        {
          error:
            "GITHUB_DISPATCH_TOKEN não configurado na Vercel para disparar o GitHub Actions.",
        },
        { status: 500 }
      );
    }

    const ghRes = await fetch(
      `https://api.github.com/repos/${repo}/actions/workflows/daily-update.yml/dispatches`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ref: "main",
          inputs: {
            shift,
            trigger_source: "manual",
          },
        }),
      }
    );

    if (!ghRes.ok) {
      const detail = await ghRes.text();
      return NextResponse.json(
        { error: `GitHub Actions retornou ${ghRes.status}: ${detail.slice(0, 140)}` },
        { status: 502 }
      );
    }

    lastDispatchEpochMs = now;
    return NextResponse.json({
      ok: true,
      message:
        "Coleta iniciada no GitHub Actions. Em cerca de 1 a 2 minutos o dashboard será republicado com os dados novos.",
    });
  } catch {
    return NextResponse.json(
      { error: "Requisição inválida." },
      { status: 400 }
    );
  }
}
