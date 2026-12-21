import { NextResponse, type NextRequest } from "next/server";
import { get } from "@vercel/blob";
import { resolveBlobToken } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get("path") || "";

  // Restrict strictly to public beat audio & cover folders
  if (
    !pathname ||
    (!pathname.startsWith("beats/") && !pathname.startsWith("covers/"))
  ) {
    return NextResponse.json({ error: "Ruta inválida." }, { status: 400 });
  }

  const token = resolveBlobToken();
  const range = request.headers.get("range");
  const forwardHeaders: Record<string, string> = {};
  if (range) forwardHeaders.Range = range;

  try {
    const result = await get(pathname, {
      access: "private",
      token,
      headers: Object.keys(forwardHeaders).length ? forwardHeaders : undefined,
    });

    if (!result || !result.stream) {
      return NextResponse.json({ error: "No encontrado." }, { status: 404 });
    }

    const resHeaders = new Headers();
    if (result.blob.contentType) {
      resHeaders.set("Content-Type", result.blob.contentType);
    }
    const passthrough = [
      "content-length",
      "content-range",
      "accept-ranges",
      "etag",
    ];
    for (const h of passthrough) {
      const val = result.headers.get(h);
      if (val) resHeaders.set(h, val);
    }
    resHeaders.set("Cache-Control", "public, max-age=31536000, immutable");

    const status = result.headers.get("content-range") ? 206 : 200;
    return new Response(result.stream, { status, headers: resHeaders });
  } catch {
    return NextResponse.json(
      { error: "No se pudo leer el archivo multimedia." },
      { status: 404 }
    );
  }
}
