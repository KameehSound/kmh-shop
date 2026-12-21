import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { readCatalog, writeCatalog } from "@/lib/server-catalog";
import type { CatalogData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "No autorizado. Iniciá sesión en el panel Admin." },
      { status: 401 }
    );
  }

  try {
    const incoming = (await request.json()) as Partial<CatalogData>;
    const current = await readCatalog();

    const updated: CatalogData = {
      beats: Array.isArray(incoming.beats) ? incoming.beats : current.beats,
      licenses: Array.isArray(incoming.licenses)
        ? incoming.licenses
        : current.licenses,
      promo: incoming.promo ? { ...current.promo, ...incoming.promo } : current.promo,
      settings: incoming.settings
        ? { ...current.settings, ...incoming.settings }
        : current.settings,
      portfolio: Array.isArray(incoming.portfolio)
        ? incoming.portfolio
        : current.portfolio,
    };

    const result = await writeCatalog(updated);
    return NextResponse.json({
      ok: true,
      mode: result.mode,
      catalog: updated,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No se pudo guardar el catálogo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
