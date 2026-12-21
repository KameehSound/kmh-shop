import fs from "fs/promises";
import path from "path";
import { get, list, put } from "@vercel/blob";
import type { CatalogData } from "./types";

const CATALOG_REL_PATH = "data/catalog.json";
const CATALOG_ABS_PATH = path.join(process.cwd(), CATALOG_REL_PATH);
const BLOB_CATALOG_PATHNAME = "catalog/catalog.json";

export function resolveBlobToken(): string | undefined {
  const direct = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (direct) return direct;

  for (const [key, val] of Object.entries(process.env)) {
    if (
      typeof val === "string" &&
      (val.trim().startsWith("vercel_blob_rw_") ||
        (key.endsWith("_READ_WRITE_TOKEN") && val.trim().length > 12))
    ) {
      return val.trim();
    }
  }
  return undefined;
}

export function isBlobStorageConfigured(): boolean {
  return Boolean(
    resolveBlobToken() ||
      (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)
  );
}

export function isGitHubSyncConfigured(): boolean {
  return Boolean(process.env.GITHUB_TOKEN?.trim());
}

export function getStorageModeLabel(): "blob" | "github" | "local" {
  if (isBlobStorageConfigured()) return "blob";
  if (isGitHubSyncConfigured()) return "github";
  return "local";
}

function getGitHubRepo(): string {
  return process.env.GITHUB_REPO?.trim() || "KameehSound/kmh-shop";
}

function getGitHubBranch(): string {
  return process.env.GITHUB_BRANCH?.trim() || "main";
}

async function fetchBlobCatalog(): Promise<CatalogData | null> {
  if (!isBlobStorageConfigured()) return null;
  const token = resolveBlobToken();
  try {
    const { blobs } = await list({
      prefix: BLOB_CATALOG_PATHNAME,
      limit: 5,
      token,
    });
    const match =
      blobs.find((b) => b.pathname === BLOB_CATALOG_PATHNAME) || blobs[0];
    if (!match?.url) return null;

    const isPrivateUrl = match.url.includes(".private.blob.vercel-storage.com");

    if (!isPrivateUrl) {
      const pubRes = await fetch(`${match.url}?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (pubRes.ok) {
        return (await pubRes.json()) as CatalogData;
      }
    }

    // Private store fallback via @vercel/blob get()
    const priv = await get(match.pathname, {
      access: "private",
      useCache: false,
      token,
    });
    if (priv && priv.statusCode === 200 && priv.stream) {
      const text = await new Response(priv.stream).text();
      return JSON.parse(text) as CatalogData;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeBlobCatalog(formattedJson: string): Promise<boolean> {
  if (!isBlobStorageConfigured()) return false;
  const token = resolveBlobToken();

  // Try public access first; if store was created as Private, fall back to private access
  try {
    await put(BLOB_CATALOG_PATHNAME, formattedJson, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
      token,
    });
    return true;
  } catch {
    try {
      await put(BLOB_CATALOG_PATHNAME, formattedJson, {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
        cacheControlMaxAge: 0,
        token,
      });
      return true;
    } catch {
      return false;
    }
  }
}

async function fetchGitHubFile(repoPath: string): Promise<{
  contentBase64: string;
  sha: string;
} | null> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return null;
  const repo = getGitHubRepo();
  const branch = getGitHubBranch();
  const res = await fetch(
    `https://api.github.com/repos/${repo}/contents/${encodeURIComponent(
      repoPath
    ).replace(/%2F/g, "/")}?ref=${encodeURIComponent(branch)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    }
  );
  if (!res.ok) return null;
  const json = (await res.json()) as { content?: string; sha?: string };
  if (!json.content || !json.sha) return null;
  return { contentBase64: json.content, sha: json.sha };
}

export async function commitFileToGitHub(
  repoPath: string,
  buffer: Buffer,
  commitMessage: string
): Promise<boolean> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return false;
  const repo = getGitHubRepo();
  const branch = getGitHubBranch();

  const existing = await fetchGitHubFile(repoPath);
  const body: Record<string, string> = {
    message: commitMessage,
    content: buffer.toString("base64"),
    branch,
  };
  if (existing?.sha) {
    body.sha = existing.sha;
  }

  const res = await fetch(
    `https://api.github.com/repos/${repo}/contents/${encodeURIComponent(
      repoPath
    ).replace(/%2F/g, "/")}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  return res.ok;
}

export async function readCatalog(): Promise<CatalogData> {
  if (isBlobStorageConfigured()) {
    const blobCatalog = await fetchBlobCatalog();
    if (blobCatalog && Array.isArray(blobCatalog.beats)) {
      return blobCatalog;
    }
  }

  if (isGitHubSyncConfigured()) {
    try {
      const ghFile = await fetchGitHubFile(CATALOG_REL_PATH);
      if (ghFile) {
        const decoded = Buffer.from(ghFile.contentBase64, "base64").toString(
          "utf-8"
        );
        return JSON.parse(decoded) as CatalogData;
      }
    } catch {
      // Fall back to local disk catalog
    }
  }

  const raw = await fs.readFile(CATALOG_ABS_PATH, "utf-8");
  return JSON.parse(raw) as CatalogData;
}

export async function writeCatalog(
  data: CatalogData
): Promise<{ mode: "blob" | "local" | "github" | "local+github" }> {
  const formatted = JSON.stringify(data, null, 2) + "\n";
  let wroteBlob = false;
  let wroteLocal = false;
  let wroteGitHub = false;

  if (isBlobStorageConfigured()) {
    wroteBlob = await writeBlobCatalog(formatted);
  }

  try {
    await fs.mkdir(path.dirname(CATALOG_ABS_PATH), { recursive: true });
    await fs.writeFile(CATALOG_ABS_PATH, formatted, "utf-8");
    wroteLocal = true;
  } catch {
    wroteLocal = false;
  }

  if (!wroteBlob && isGitHubSyncConfigured()) {
    wroteGitHub = await commitFileToGitHub(
      CATALOG_REL_PATH,
      Buffer.from(formatted, "utf-8"),
      "chore(catalog): update beat store catalog via KAMEEH Admin"
    );
  }

  if (wroteBlob) return { mode: "blob" };
  if (wroteLocal && wroteGitHub) return { mode: "local+github" };
  if (wroteGitHub) return { mode: "github" };
  if (wroteLocal) return { mode: "local" };

  throw new Error(
    "Falta vincular el Blob al proyecto kmh-shop en Vercel (Storage → seleccioná tu Blob → Connect Project → kmh-shop)."
  );
}
