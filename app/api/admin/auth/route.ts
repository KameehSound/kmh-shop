import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import {
  getStorageModeLabel,
  isBlobStorageConfigured,
  isGitHubSyncConfigured,
} from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    storageMode: getStorageModeLabel(),
    blobConfigured: isBlobStorageConfigured(),
    githubSyncConfigured: isGitHubSyncConfigured(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };

    if (!body.password || !verifyAdminPassword(body.password)) {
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
      maxAge: 60 * 60 * 24 * 30, // 30 days so owner doesn't have to log in constantly
    });

    return NextResponse.json({
      ok: true,
      authenticated: true,
      storageMode: getStorageModeLabel(),
      blobConfigured: isBlobStorageConfigured(),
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
