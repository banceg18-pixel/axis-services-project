import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";

export const dynamic = "force-dynamic";

// No built-in credentials: the local administration stays closed until
// ADMIN_PASSWORD and ADMIN_SECRET are set (src/middleware.ts checks the same token).
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASSWORD || "";
const SECRET = process.env.ADMIN_SECRET || "";

function generateToken(): string {
  return createHmac("sha256", SECRET).update(`${ADMIN_USER}:${ADMIN_PASS}`).digest("hex");
}

export async function POST(request: Request) {
  try {
    if (!ADMIN_PASS || !SECRET) {
      return NextResponse.json(
        { error: { message: "Administration locale désactivée : utilisez WordPress." } },
        { status: 503 }
      );
    }
    const { username, password } = await request.json();

    if (username === ADMIN_USER && password === ADMIN_PASS) {
      const token = generateToken();
      const response = NextResponse.json({ success: true });
      response.cookies.set("mj_admin_session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
      return response;
    }

    return NextResponse.json(
      { error: { message: "Identifiant ou mot de passe incorrect." } },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: { message: "Erreur serveur." } },
      { status: 500 }
    );
  }
}
