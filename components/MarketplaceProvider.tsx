"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import seedCatalog from "@/data/catalog.json";
import {
  type Beat,
  type CartItem,
  type CatalogData,
  type LicenseTier,
  type LicenseTierId,
  getBeatLicensePrice,
} from "@/lib/types";

export interface ResolvedCartLine {
  beat: Beat;
  license: LicenseTier;
  unitPrice: number;
  finalPrice: number;
  isFree: boolean;
}

interface MarketplaceContextValue {
  catalog: CatalogData;
  setCatalog: React.Dispatch<React.SetStateAction<CatalogData>>;
  refreshCatalog: () => Promise<void>;

  // Persistent Audio Player
  currentBeat: Beat | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playBeat: (beat: Beat) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;

  // License Picker Modal
  licenseModalBeat: Beat | null;
  openLicenseModal: (beat: Beat) => void;
  closeLicenseModal: () => void;

  // Cart & Promo Engine
  cart: CartItem[];
  resolvedCart: ResolvedCartLine[];
  subtotal: number;
  discountAmount: number;
  total: number;
  freeItemsCount: number;
  promoProgressText: string | null;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (beatId: string, licenseId: LicenseTierId) => void;
  removeFromCart: (beatId: string) => void;
  clearCart: () => void;

  // Toast feedback
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);
const CART_STORAGE_KEY = "kmh_marketplace_cart_v1";

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [catalog, setCatalog] = useState<CatalogData>(
    seedCatalog as unknown as CatalogData
  );

  // Audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentBeatId, setCurrentBeatId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);

  // Modals & drawers
  const [licenseModalBeatId, setLicenseModalBeatId] = useState<string | null>(
    null
  );
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (res.ok) {
        const fresh = (await res.json()) as CatalogData;
        if (fresh && Array.isArray(fresh.beats)) {
          setCatalog(fresh);
        }
      }
    } catch {
      // Fallback to bundled seedCatalog
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // Hydrate cart from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart, cartHydrated]);

  const currentBeat = useMemo(
    () => catalog.beats.find((b) => b.id === currentBeatId) || null,
    [catalog.beats, currentBeatId]
  );

  const licenseModalBeat = useMemo(
    () => catalog.beats.find((b) => b.id === licenseModalBeatId) || null,
    [catalog.beats, licenseModalBeatId]
  );

  // Sync volume/mute with <audio>
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const playBeat = useCallback(
    (beat: Beat) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (currentBeatId === beat.id) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else {
          audio.play().catch(() => {});
          setIsPlaying(true);
        }
        return;
      }

      setCurrentBeatId(beat.id);
      setCurrentTime(0);
      setDuration(0);
      audio.src = beat.audioUrl;
      audio.volume = isMuted ? 0 : volume;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    },
    [currentBeatId, isPlaying, isMuted, volume]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentBeatId) {
      const firstAvailable = catalog.beats.find((b) => !b.soldOut);
      if (firstAvailable) playBeat(firstAvailable);
      return;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      setIsPlaying(true);
    }
  }, [catalog.beats, currentBeatId, isPlaying, playBeat]);

  const availableBeats = useMemo(
    () => catalog.beats.filter((b) => Boolean(b.audioUrl)),
    [catalog.beats]
  );

  const playNext = useCallback(() => {
    if (availableBeats.length === 0) return;
    const idx = availableBeats.findIndex((b) => b.id === currentBeatId);
    const next = availableBeats[(idx + 1) % availableBeats.length];
    if (next) playBeat(next);
  }, [availableBeats, currentBeatId, playBeat]);

  const playPrev = useCallback(() => {
    if (availableBeats.length === 0) return;
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const idx = availableBeats.findIndex((b) => b.id === currentBeatId);
    const prevIdx =
      idx <= 0 ? availableBeats.length - 1 : idx - 1;
    const prev = availableBeats[prevIdx];
    if (prev) playBeat(prev);
  }, [availableBeats, currentBeatId, playBeat]);

  const seekTo = useCallback((seconds: number) => {
    if (!audioRef.current) return;
    const clamped = Math.max(0, Math.min(seconds, audioRef.current.duration || 0));
    audioRef.current.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((m) => !m);
  }, []);

  // License modal
  const openLicenseModal = useCallback((beat: Beat) => {
    setLicenseModalBeatId(beat.id);
  }, []);

  const closeLicenseModal = useCallback(() => {
    setLicenseModalBeatId(null);
  }, []);

  // Cart operations
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback(
    (beatId: string, licenseId: LicenseTierId) => {
      const beat = catalog.beats.find((b) => b.id === beatId);
      const license = catalog.licenses.find((l) => l.id === licenseId);
      if (!beat || !license) return;

      setCart((prev) => {
        const existingIdx = prev.findIndex((item) => item.beatId === beatId);
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = { beatId, licenseId };
          return copy;
        }
        return [...prev, { beatId, licenseId }];
      });

      setLicenseModalBeatId(null);
      showToast(`"${beat.title}" (${license.shortName}) agregado al carrito`);
    },
    [catalog.beats, catalog.licenses, showToast]
  );

  const removeFromCart = useCallback((beatId: string) => {
    setCart((prev) => prev.filter((item) => item.beatId !== beatId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Resolve cart items + automatic Promo calculation (e.g. 2+1 Gratis)
  const {
    resolvedCart,
    subtotal,
    discountAmount,
    total,
    freeItemsCount,
    promoProgressText,
  } = useMemo(() => {
    const baseLines: ResolvedCartLine[] = [];
    for (const item of cart) {
      const beat = catalog.beats.find((b) => b.id === item.beatId);
      const license = catalog.licenses.find((l) => l.id === item.licenseId);
      if (!beat || !license || beat.soldOut) continue;
      const unitPrice = getBeatLicensePrice(beat, license);
      baseLines.push({
        beat,
        license,
        unitPrice,
        finalPrice: unitPrice,
        isFree: false,
      });
    }

    const promo = catalog.promo;
    let freeCount = 0;
    let progressText: string | null = null;

    if (promo?.enabled && promo.buyCount > 0 && promo.freeCount > 0) {
      const groupSize = promo.buyCount + promo.freeCount;
      const eligibleIndices = baseLines
        .map((line, idx) => ({ line, idx }))
        .filter(({ line }) =>
          promo.appliesToExclusive ? true : !line.license.isExclusive
        );

      const totalFreeEarned =
        Math.floor(eligibleIndices.length / groupSize) * promo.freeCount;

      if (totalFreeEarned > 0) {
        // Discount the lowest-priced eligible items
        const sortedCheapest = [...eligibleIndices].sort(
          (a, b) => a.line.unitPrice - b.line.unitPrice
        );
        for (let i = 0; i < totalFreeEarned && i < sortedCheapest.length; i++) {
          const targetIdx = sortedCheapest[i].idx;
          baseLines[targetIdx] = {
            ...baseLines[targetIdx],
            finalPrice: 0,
            isFree: true,
          };
          freeCount++;
        }
      }

      const remainder = eligibleIndices.length % groupSize;
      if (eligibleIndices.length > 0 && remainder > 0) {
        const needed = groupSize - remainder;
        progressText =
          needed === 1
            ? `¡Sumá 1 beat Lease más y te llevás ${promo.freeCount} GRATIS!`
            : `Sumá ${needed} beats Lease más para activar ${promo.buyCount}+${promo.freeCount} GRATIS`;
      } else if (totalFreeEarned > 0) {
        progressText = `Promo ${promo.buyCount}+${promo.freeCount} aplicada: ${totalFreeEarned} licencia${
          totalFreeEarned > 1 ? "s" : ""
        } bonificada${totalFreeEarned > 1 ? "s" : ""} 100%`;
      }
    }

    const sub = baseLines.reduce((acc, l) => acc + l.unitPrice, 0);
    const tot = baseLines.reduce((acc, l) => acc + l.finalPrice, 0);
    const disc = Math.max(0, sub - tot);

    return {
      resolvedCart: baseLines,
      subtotal: sub,
      discountAmount: disc,
      total: tot,
      freeItemsCount: freeCount,
      promoProgressText: progressText,
    };
  }, [cart, catalog.beats, catalog.licenses, catalog.promo]);

  return (
    <MarketplaceContext.Provider
      value={{
        catalog,
        setCatalog,
        refreshCatalog,
        currentBeat,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        playBeat,
        togglePlay,
        playNext,
        playPrev,
        seekTo,
        setVolume,
        toggleMute,
        licenseModalBeat,
        openLicenseModal,
        closeLicenseModal,
        cart,
        resolvedCart,
        subtotal,
        discountAmount,
        total,
        freeItemsCount,
        promoProgressText,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        clearCart,
        toastMessage,
        showToast,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime || 0);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration || 0);
          }
        }}
        onEnded={playNext}
      />
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return ctx;
}
