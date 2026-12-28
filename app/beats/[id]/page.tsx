import React from "react";
import type { Metadata } from "next";
import { readCatalog } from "@/lib/server-catalog";
import { BeatDetailClient } from "@/components/BeatDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const catalog = await readCatalog();
    const beat = catalog.beats.find((b) => b.id === id);
    if (beat) {
      const title = `${beat.title} (${beat.bpm} BPM · ${beat.key}) — KAMEEH Beat Store`;
      const description = `Escuchá y licenciá "${beat.title}" (${beat.genre}, ${beat.bpm} BPM, ${beat.key}) producido por Kameeh. Licencias MP3, WAV, Stems y Exclusiva sin marcas de voz.`;
      return {
        title,
        description,
        openGraph: {
          title,
          description,
          images: beat.coverUrl ? [beat.coverUrl] : undefined,
        },
      };
    }
  } catch {
    // Fallback metadata
  }
  return {
    title: "Beat — KAMEEH Beat Store",
  };
}

export default async function BeatDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let initialBeat = null;
  try {
    const catalog = await readCatalog();
    initialBeat = catalog.beats.find((b) => b.id === id) || null;
  } catch {
    initialBeat = null;
  }

  return <BeatDetailClient beatId={id} initialBeat={initialBeat} />;
}
