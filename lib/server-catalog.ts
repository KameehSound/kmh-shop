import fs from "fs/promises";
import path from "path";
import type { CatalogData } from "./types";

const CATALOG_REL_PATH = "data/catalog.json";
const CATALOG_ABS_PATH = path.join(process.cwd(), CATALOG_REL_PATH);

export function isGitHubSyncConfigured(): boolean {
  return Boolean(process.env.GITHUB_TOKEN?.trim());
}

function getGitHubRepo(): string {
  return process.env.GITHUB_REPO?.trim() || "KameehSound/kmh-shop";
}

function getGitHubBranch(): string {
  return process.env.GITHUB_BRANCH?.trim() || "main";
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
): Promise<{ mode: "local" | "github" | "local+github" }> {
  const formatted = JSON.stringify(data, null, 2) + "\n";
  let wroteLocal = false;
  let wroteGitHub = false;

  try {
    await fs.mkdir(path.dirname(CATALOG_ABS_PATH), { recursive: true });
    await fs.writeFile(CATALOG_ABS_PATH, formatted, "utf-8");
    wroteLocal = true;
  } catch {
    wroteLocal = false;
  }

  if (isGitHubSyncConfigured()) {
    wroteGitHub = await commitFileToGitHub(
      CATALOG_REL_PATH,
      Buffer.from(formatted, "utf-8"),
      "chore(catalog): update beat store catalog via KAMEEH Admin"
    );
  }

  if (wroteLocal && wroteGitHub) return { mode: "local+github" };
  if (wroteGitHub) return { mode: "github" };
  if (wroteLocal) return { mode: "local" };

  throw new Error(
    "El servidor tiene sistema de archivos de solo lectura. Configurá GITHUB_TOKEN en tus variables de entorno para guardar cambios directo al repositorio."
  );
}
