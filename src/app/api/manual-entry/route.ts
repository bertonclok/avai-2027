import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const submittedPin = String(body?.pin ?? "").trim();
    const title = String(body?.title ?? "").trim().slice(0, 280);
    const source = String(body?.source ?? "Instagram / X").trim().slice(0, 60);
    const url = String(body?.url ?? "").trim().slice(0, 400);
    const target = body?.target === "torcida" ? "torcida" : "news";

    const expectedPin = process.env.REFRESH_PIN;
    if (!expectedPin || submittedPin !== expectedPin) {
      return NextResponse.json({ error: "PIN incorreto." }, { status: 401 });
    }

    if (title.length < 6) {
      return NextResponse.json(
        { error: "Informe um título ou texto válido." },
        { status: 400 }
      );
    }

    const token = process.env.GITHUB_DISPATCH_TOKEN;
    const repo = process.env.GITHUB_REPO || "bertonclok/avai-2027";
    if (!token) {
      return NextResponse.json(
        { error: "GITHUB_DISPATCH_TOKEN não configurado na Vercel." },
        { status: 500 }
      );
    }

    const manualPayload = JSON.stringify({ title, source, url, target });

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
            shift: "auto",
            trigger_source: "manual",
            manual_entry: manualPayload,
          },
        }),
      }
    );

    if (!ghRes.ok) {
      const detail = await ghRes.text();
      return NextResponse.json(
        { error: `Falha ao registrar (${ghRes.status}): ${detail.slice(0, 120)}` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        "Registro enviado. O workflow vai incorporar esse post e republicar o dashboard em ~1 a 2 minutos.",
    });
  } catch {
    return NextResponse.json(
      { error: "Requisição inválida." },
      { status: 400 }
    );
  }
}
