"use client";

import React from "react";
import {
  BEAT_ROOMS_META,
  BEAT_ROOMS_ORDER,
  type BeatRoom,
} from "@/lib/types";
import { useMarketplace } from "./MarketplaceProvider";

export function RoomTabs() {
  const { activeRoom, setActiveRoom, roomCounts, showToast } = useMarketplace();

  const handleCopyRoomLink = () => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://www.kameeh.shop";
    const url = `${origin}/beats?sala=${activeRoom}`;
    navigator.clipboard?.writeText(url);
    showToast(
      `Link directo de ${BEAT_ROOMS_META[activeRoom].label} copiado`
    );
  };

  return (
    <div className="mb-6 space-y-2.5">
      <div className="grid grid-cols-3 gap-2 rounded-[14px] bg-[#141414] border border-white/12 p-1.5">
        {BEAT_ROOMS_ORDER.map((roomId: BeatRoom) => {
          const meta = BEAT_ROOMS_META[roomId];
          const active = activeRoom === roomId;
          const count = roomCounts[roomId] || 0;
          return (
            <button
              key={roomId}
              type="button"
              id={`room-tab-${roomId}`}
              onClick={() => setActiveRoom(roomId)}
              aria-pressed={active}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-[10px] px-3 py-3 text-center transition cursor-pointer ${
                active
                  ? "bg-[#c2021f] text-white shadow-[0_8px_24px_-6px_rgba(194,2,31,0.68)]"
                  : "text-white/55 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <span className="font-display-upper text-sm sm:text-base font-black tracking-wide">
                {meta.label}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  active
                    ? "bg-black/30 text-white"
                    : "bg-white/[0.06] text-white/50"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="font-mono text-[11px] uppercase tracking-wider text-white/40">
          ● SALA{" "}
          <span className="text-white/80">
            {BEAT_ROOMS_META[activeRoom].label.toUpperCase()}
          </span>{" "}
          ({BEAT_ROOMS_META[activeRoom].subtitle}) — Reproducción aislada sin
          mezclar estilos
        </p>

        <button
          type="button"
          onClick={handleCopyRoomLink}
          className="font-mono text-[11px] text-white/50 hover:text-white underline decoration-[#c2021f] underline-offset-4 cursor-pointer"
        >
          Compartir link de esta sala ↗
        </button>
      </div>
    </div>
  );
}
