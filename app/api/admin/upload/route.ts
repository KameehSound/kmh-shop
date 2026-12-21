import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  commitFileToGitHub,
  isBlobStorageConfigured,
  isGitHubSyncConfigured,
  resolveBlobToken,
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

    if (isBlobStorageConfigured()) {
      const token = resolveBlobToken();
      try {
        const blob = await put(`${folder}/${safeName}`, file, {
          access: "public",
          addRandomSuffix: true,
          contentType: file.type || undefined,
          token,
        });
        return NextResponse.json({
          ok: true,
          url: blob.url,
          filename: safeName,
          mode: "blob",
        });
      } catch {
        const privBlob = await put(`${folder}/${safeName}`, file, {
          access: "private",
          addRandomSuffix: true,
          contentType: file.type || undefined,
          token,
        });
        return NextResponse.json({
          ok: true,
          url: `/api/media?path=${encodeURIComponent(privBlob.pathname)}`,
          filename: safeName,
          mode: "blob-private",
        });
      }
    }

    const relPublicPath = `public/${folder}/${safeName}`;
    const absPublicPath = path.join(process.cwd(), relPublicPath);
    const publicUrl = `/${folder}/${safeName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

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
            "Falta vincular tu Blob al proyecto kmh-shop en Vercel (Storage → tu Blob → Connect Project → kmh-shop).",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      url: publicUrl,
      filename: safeName,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al subir archivo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
