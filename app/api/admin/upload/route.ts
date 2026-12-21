import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  commitFileToGitHub,
  isBlobStorageConfigured,
  isGitHubSyncConfigured,
} from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

function sanitizeFilename(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  const base = path
    .basename(originalName, ext)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const safeBase = base || `asset-${Date.now()}`;
  return `${safeBase}-${Date.now().toString().slice(-5)}${ext}`;
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = (formData.get("kind") as string) || "beat";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No se recibió ningún archivo." },
        { status: 400 }
      );
    }

    const folder = kind === "cover" ? "covers" : "beats";
    const safeName = sanitizeFilename(file.name);
    const relPublicPath = `public/${folder}/${safeName}`;
    const absPublicPath = path.join(process.cwd(), relPublicPath);

    // 1. Prefer Vercel Blob in cloud production (instant CDN URL, no redeploy wait)
    if (isBlobStorageConfigured()) {
      const blob = await put(`${folder}/${safeName}`, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type || undefined,
      });
      return NextResponse.json({
        ok: true,
        url: blob.url,
        filename: safeName,
        mode: "blob",
      });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const publicUrl = `/${folder}/${safeName}`;

    let savedLocal = false;
    let savedGitHub = false;

    try {
      await fs.mkdir(path.dirname(absPublicPath), { recursive: true });
      await fs.writeFile(absPublicPath, buffer);
      savedLocal = true;
    } catch {
      savedLocal = false;
    }

    if (isGitHubSyncConfigured()) {
      savedGitHub = await commitFileToGitHub(
        relPublicPath,
        buffer,
        `chore(assets): upload ${folder}/${safeName} via KAMEEH Admin`
      );
    }

    if (!savedLocal && !savedGitHub) {
      return NextResponse.json(
        {
          error:
            "En Vercel activá 'Vercel Blob' con 1 clic en la pestaña Storage del proyecto para subir audios y portadas sin tokens manuales.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      url: publicUrl,
      filename: safeName,
      mode: savedGitHub ? "github" : "local",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al subir archivo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
