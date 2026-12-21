import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  getAdminPassword,
  isAdminAuthenticated,
} from "@/lib/admin-auth";
import { isGitHubSyncConfigured } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const { isDefault } = getAdminPassword();
  return NextResponse.json({
    authenticated,
    usingDefaultPassword: isDefault,
    githubSyncConfigured: isGitHubSyncConfigured(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const { password: expected, isDefault } = getAdminPassword();

    if (!body.password || body.password !== expected) {
      return NextResponse.json(
        { error: "Contraseña incorrecta." },
        { status: 401 }
      );
    }

    const token = createAdminToken();
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14, // 14 days
    });

    return NextResponse.json({
      ok: true,
      authenticated: true,
      usingDefaultPassword: isDefault,
      githubSyncConfigured: isGitHubSyncConfigured(),
    });
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  return NextResponse.json({ ok: true, authenticated: false });
}
