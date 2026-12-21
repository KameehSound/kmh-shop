import { NextResponse } from "next/server";
import { readCatalog } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const catalog = await readCatalog();
    return NextResponse.json(catalog, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    console.error("Failed to read catalog:", error);
    return NextResponse.json(
      { error: "No se pudo cargar el catálogo." },
      { status: 500 }
    );
  }
}
