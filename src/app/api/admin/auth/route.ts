import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "avai_admin_session";

function signToken(pin: string): string {
  return crypto
    .createHmac("sha256", `${pin}-avai-stats-2027`)
    .update("admin-authenticated")
    .digest("hex");
}

export async function GET() {
  const expectedPin = process.env.REFRESH_PIN || "2027";
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  const authenticated = token === signToken(expectedPin);
  return NextResponse.json({ authenticated });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { pin?: string };
    const expectedPin = process.env.REFRESH_PIN || "2027";
    if (!body.pin || body.pin.trim() !== expectedPin) {
      return NextResponse.json(
        { ok: false, error: "PIN inválido." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_NAME, signToken(expectedPin), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Requisição inválida." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
