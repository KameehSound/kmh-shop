"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { upload as blobClientUpload } from "@vercel/blob/client";
import { useMarketplace } from "@/components/MarketplaceProvider";
import { analyzeBeatAudioFile } from "@/lib/audio-analyzer";
import {
  BEAT_ROOMS_META,
  BEAT_ROOMS_ORDER,
  type Beat,
  type BeatRoom,
  type CatalogData,
  type LicenseTier,
  type LicenseTierId,
  getBeatRoom,
} from "@/lib/types";

type AdminTab = "beats" | "payments";

interface BeatFormState {
  id: string;
  title: string;
  room: BeatRoom;
  bpm: number;
  key: string;
  genre: string;
  tagsInput: string;
  audioUrl: string;
  coverUrl: string;
  featured: boolean;
  soldOut: boolean;
  exclusiveOnly: boolean;
  prices: Record<LicenseTierId, number>;
}

function emptyBeatForm(
  licenses: LicenseTier[],
  room: BeatRoom = "trap"
): BeatFormState {
  const priceMap: Record<LicenseTierId, number> = {
    mp3: 24,
    wav: 39,
    stems: 79,
    exclusive: 240,
  };
  for (const l of licenses) {
    priceMap[l.id] = l.defaultPrice;
  }
  const meta = BEAT_ROOMS_META[room];
  return {
    id: "",
    title: "",
    room,
    bpm: meta.defaultBpm,
    key: meta.defaultKey,
    genre: meta.defaultGenre,
    tagsInput: "",
    audioUrl: "",
    coverUrl: "/covers/aura.jpg",
    featured: true,
    soldOut: false,
    exclusiveOnly: false,
    prices: priceMap,
  };
}

function beatToForm(beat: Beat, licenses: LicenseTier[]): BeatFormState {
  const room = getBeatRoom(beat);
  const base = emptyBeatForm(licenses, room);
  return {
    id: beat.id,
    title: beat.title,
    room,
    bpm: beat.bpm,
    key: beat.key,
    genre: beat.genre,
    tagsInput: (beat.tags || []).join(", "),
    audioUrl: beat.audioUrl,
    coverUrl: beat.coverUrl,
    featured: Boolean(beat.featured),
    soldOut: Boolean(beat.soldOut),
    exclusiveOnly: Boolean(beat.exclusiveOnly),
    prices: {
      mp3: beat.prices?.mp3 ?? base.prices.mp3,
      wav: beat.prices?.wav ?? base.prices.wav,
      stems: beat.prices?.stems ?? base.prices.stems,
      exclusive: beat.prices?.exclusive ?? base.prices.exclusive,
    },
  };
}

function cleanFileSlug(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot >= 0 ? name.slice(dot).toLowerCase() : "";
  const raw = dot >= 0 ? name.slice(0, dot) : name;
  const slug = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "track"}${ext}`;
}

export default function AdminPage() {
  const { catalog, setCatalog, playBeat, currentBeat, isPlaying, showToast } =
    useMarketplace();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [blobConfigured, setBlobConfigured] = useState(false);
  const [storageMode, setStorageMode] = useState<"blob" | "github" | "local">(
    "local"
  );
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("beats");
  const [roomFilter, setRoomFilter] = useState<"all" | BeatRoom>("all");
  const [saving, setSaving] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState<number | null>(null);
  const [analyzingAudio, setAnalyzingAudio] = useState(false);
  const [detectedInfo, setDetectedInfo] = useState<string | null>(null);
  const [lastPublishedBeat, setLastPublishedBeat] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Beat Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [beatForm, setBeatForm] = useState<BeatFormState>(() =>
    emptyBeatForm(catalog.licenses, "trap")
  );

  // Payments, Promo & Licenses Drafts
  const [licensesDraft, setLicensesDraft] = useState(catalog.licenses);
  const [promoDraft, setPromoDraft] = useState(catalog.promo);
  const [settingsDraft, setSettingsDraft] = useState(catalog.settings);

  useEffect(() => {
    setLicensesDraft(catalog.licenses);
    setPromoDraft(catalog.promo);
    setSettingsDraft({
      ...catalog.settings,
      mexicoClabe: catalog.settings.mexicoClabe || {
        enabled: true,
        clabe: "734180020024841903",
        bankName: "Finco Pay",
        beneficiary: "Gabriel Cazas",
      },
    });
  }, [catalog.licenses, catalog.promo, catalog.settings]);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
        setBlobConfigured(Boolean(data.blobConfigured));
        if (data.storageMode) setStorageMode(data.storageMode);
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  const { counts, visibleBeats } = useMemo(() => {
    const c: Record<BeatRoom, number> = { trap: 0, rnb: 0, "indie-rock": 0 };
    const list: Beat[] = [];
    for (const b of catalog.beats) {
      const r = getBeatRoom(b);
      c[r] += 1;
      if (roomFilter === "all" || r === roomFilter) list.push(b);
    }
    return { counts: c, visibleBeats: list };
  }, [catalog.beats, roomFilter]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passwordInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Contraseña incorrecta.");
      return;
    }
    setAuthenticated(true);
    setBlobConfigured(Boolean(data.blobConfigured));
    if (data.storageMode) setStorageMode(data.storageMode);
    setPasswordInput("");
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const persistCatalog = async (
    nextCatalog: Partial<CatalogData>,
    successMsg: string
  ) => {
    setSaving(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextCatalog),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Error al guardar cambios.");
      }
      if (json.catalog) {
        setCatalog(json.catalog as CatalogData);
      }
      setStatusBanner(successMsg);
      showToast(successMsg);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al guardar.";
      setStatusBanner(`Error: ${msg}`);
      showToast(`Error: ${msg}`);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file: File, kind: "beat" | "cover") => {
    if (kind === "beat") {
      setUploadingAudio(true);
      setAudioProgress(Math.max(0.1, Math.round((file.size / (1024 * 1024)) * 10) / 10));
    } else {
      setUploadingCover(true);
    }
    setStatusBanner(null);

    try {
      // Auto-suggest beat title & run real audio DSP detection for BPM + Key
      if (kind === "beat") {
        const rawBase = file.name.replace(/\.[^.]+$/, "");
        const bpmMatch = rawBase.match(/\b(\d{2,3})\s*(?:bpm)?\b/i);
        const explicitFileBpm =
          bpmMatch && Number(bpmMatch[1]) >= 60 && Number(bpmMatch[1]) <= 240
            ? Number(bpmMatch[1])
            : null;
        const cleanTitle = rawBase
          .replace(/\b\d{2,3}\s*(?:bpm)?\b/gi, "")
          .replace(/[-_]+/g, " ")
          .trim();

        setBeatForm((prev) => ({
          ...prev,
          title: prev.title.trim() ? prev.title : cleanTitle || prev.title,
          bpm: explicitFileBpm ?? prev.bpm,
        }));

        // Run browser Web Audio DSP in parallel with cloud upload
        setAnalyzingAudio(true);
        setDetectedInfo(null);
        analyzeBeatAudioFile(file, beatForm.room)
          .then((detected) => {
            const finalBpm = explicitFileBpm ?? detected.bpm;
            setBeatForm((prev) => ({
              ...prev,
              bpm: finalBpm,
              key: detected.key,
            }));
            setDetectedInfo(
              `Detectado del audio: ${finalBpm} BPM · ${detected.key}`
            );
          })
          .catch(() => {
            // Keep manual/default values if decoding fails
          })
          .finally(() => {
            setAnalyzingAudio(false);
          });
      }

      let uploadedUrl = "";

      if (blobConfigured) {
        const folder = kind === "cover" ? "covers" : "beats";
        const pathname = `${folder}/${cleanFileSlug(file.name)}`;
        const useMultipart = file.size > 40 * 1024 * 1024;
        try {
          // Private store first (matches kmh-shop-blob Private store without wasted retries)
          const privBlob = await blobClientUpload(pathname, file, {
            access: "private",
            handleUploadUrl: "/api/admin/blob-upload",
            multipart: useMultipart,
            contentType: file.type || undefined,
          });
          uploadedUrl = `/api/media?path=${encodeURIComponent(
            privBlob.pathname
          )}`;
        } catch {
          // Fallback in case store is configured as Public
          const pubBlob = await blobClientUpload(pathname, file, {
            access: "public",
            handleUploadUrl: "/api/admin/blob-upload",
            multipart: useMultipart,
            contentType: file.type || undefined,
          });
          uploadedUrl = pubBlob.url;
        }
      } else {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("kind", kind);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "No se pudo subir el archivo.");
        }
        uploadedUrl = data.url;
      }

      if (kind === "beat") {
        setBeatForm((prev) => ({ ...prev, audioUrl: uploadedUrl }));
        showToast("Audio cargado listo para publicar");
      } else {
        setBeatForm((prev) => ({ ...prev, coverUrl: uploadedUrl }));
        showToast("Portada cargada");
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Error al subir archivo.";
      setStatusBanner(`Error: ${msg}`);
      showToast(`Error: ${msg}`);
    } finally {
      if (kind === "beat") {
        setUploadingAudio(false);
        setAudioProgress(null);
      } else {
        setUploadingCover(false);
      }
    }
  };

  const handleSaveBeat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beatForm.title.trim()) {
      setStatusBanner("Poné el nombre del beat antes de publicar.");
      return;
    }
    if (!beatForm.audioUrl.trim()) {
      setStatusBanner("Subí el archivo MP3 o WAV del beat primero.");
      return;
    }

    const slug =
      editingId ||
      `${beatForm.title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")}-${Date.now().toString().slice(-4)}`;

    const record: Beat = {
      id: slug,
      title: beatForm.title.trim(),
      room: beatForm.room,
      bpm: Number(beatForm.bpm) || 120,
      key: beatForm.key.trim() || "C Minor",
      genre:
        beatForm.genre.trim() || BEAT_ROOMS_META[beatForm.room].defaultGenre,
      tags: beatForm.tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      audioUrl: beatForm.audioUrl.trim(),
      coverUrl: beatForm.coverUrl.trim() || "/covers/aura.jpg",
      featured: beatForm.featured,
      soldOut: beatForm.soldOut,
      exclusiveOnly: beatForm.exclusiveOnly,
      prices: beatForm.prices,
      createdAt: editingId
        ? catalog.beats.find((b) => b.id === editingId)?.createdAt ||
          new Date().toISOString()
        : new Date().toISOString(),
    };

    const nextBeats = editingId
      ? catalog.beats.map((b) => (b.id === editingId ? record : b))
      : [record, ...catalog.beats];

    const roomName = BEAT_ROOMS_META[record.room || "trap"].label;
    const ok = await persistCatalog(
      { beats: nextBeats },
      editingId
        ? `"${record.title}" guardado en ${roomName}`
        : `¡"${record.title}" publicado en la sala ${roomName}!`
    );

    if (ok) {
      setLastPublishedBeat({ id: record.id, title: record.title });
      setDetectedInfo(null);
      setFormOpen(false);
      setEditingId(null);
      setBeatForm(emptyBeatForm(catalog.licenses, beatForm.room));
    }
  };

  const handleChangeBeatRoom = async (beat: Beat, nextRoom: BeatRoom) => {
    const nextBeats = catalog.beats.map((b) =>
      b.id === beat.id
        ? {
            ...b,
            room: nextRoom,
          }
        : b
    );
    await persistCatalog(
      { beats: nextBeats },
      `"${beat.title}" movido a ${BEAT_ROOMS_META[nextRoom].label}`
    );
  };

  const handleToggleSoldOut = async (beat: Beat) => {
    const nextBeats = catalog.beats.map((b) =>
      b.id === beat.id ? { ...b, soldOut: !b.soldOut } : b
    );
    await persistCatalog(
      { beats: nextBeats },
      beat.soldOut
        ? `"${beat.title}" reactivado en la tienda`
        : `"${beat.title}" marcado como Vendido`
    );
  };

  const handleDeleteBeat = async (beat: Beat) => {
    if (!window.confirm(`¿Eliminar "${beat.title}" de la tienda?`)) return;
    const nextBeats = catalog.beats.filter((b) => b.id !== beat.id);
    await persistCatalog(
      { beats: nextBeats },
      `"${beat.title}" eliminado`
    );
  };

  const openNewBeatForRoom = (room: BeatRoom) => {
    setEditingId(null);
    setBeatForm(emptyBeatForm(catalog.licenses, room));
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (checkingAuth) {
    return (
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-36 text-center">
        <p className="text-sm text-white/50">Entrando al estudio...</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="mx-auto max-w-md px-6 pb-24 pt-36">
        <div className="crivas-card p-8">
          <span className="section-dash" />
          <h1 className="font-display-upper mt-4 text-3xl font-black text-white">
            PANEL KAMEEH
          </h1>
          <p className="mt-2 text-sm text-white/55">
            Ingresá tu clave para subir beats a Trap, R&amp;B o Indie / Rock y
            editar tus métodos de cobro.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              id="admin-password-input"
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Tu clave"
              className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/15 px-4 py-3.5 text-sm text-white focus:border-[#c2021f] focus:outline-none"
            />

            {authError && <p className="text-xs text-[#ff3b56]">{authError}</p>}

            <button
              type="submit"
              id="admin-login-submit-btn"
              className="btn-crimson w-full py-3.5 text-sm cursor-pointer"
            >
              Entrar a mi panel →
            </button>
          </form>
        </div>
      </main>
    );
  }

  const mxDraft = settingsDraft.mexicoClabe || {
    enabled: true,
    clabe: "",
    bankName: "",
    beneficiary: "",
  };

  return (
    <main className="mx-auto max-w-5xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      {/* Clean Owner Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mono-label text-[#ff3b56]">MODO DUEÑO · KAMEEH</span>
            {storageMode === "blob" && (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                ● Nube Blob conectada
              </span>
            )}
          </div>
          <h1 className="font-display-upper mt-1 text-3xl font-black text-white">
            GESTIÓN SIMPLE DE TU TIENDA
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTab("beats")}
            className={`rounded-full px-5 py-2 text-xs font-bold uppercase cursor-pointer transition ${
              tab === "beats"
                ? "bg-white text-black"
                : "bg-[#141414] text-white/60 border border-white/10 hover:text-white"
            }`}
          >
            Mis Beats ({catalog.beats.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("payments")}
            className={`rounded-full px-5 py-2 text-xs font-bold uppercase cursor-pointer transition ${
              tab === "payments"
                ? "bg-white text-black"
                : "bg-[#141414] text-white/60 border border-white/10 hover:text-white"
            }`}
          >
            Cobros &amp; Promo
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full px-3.5 py-2 text-xs text-white/45 hover:text-white cursor-pointer"
          >
            Salir
          </button>
        </div>
      </div>

      {/* 1-Time Vercel Blob Tip (only shown if neither Blob nor GitHub is connected yet) */}
      {storageMode === "local" && (
        <div className="mt-5 rounded-[14px] bg-[#141414] border border-white/15 p-4 text-xs text-white/75 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <strong className="text-white">
              💡 Para subir MP3/WAV directo desde la web sin tocar código ni GitHub:
            </strong>{" "}
            en tu panel de Vercel abrí <code className="text-white">kmh-shop</code>{" "}
            → pestaña <strong className="text-white">Storage</strong> →{" "}
            <strong className="text-white">Create Database → Blob → Connect</strong>.
            Se hace 1 sola vez en 15 segundos y nunca necesitás tokens manuales.
          </div>
        </div>
      )}

      {statusBanner && (
        <div className="mt-5 rounded-[12px] bg-[#1c090c] border border-[#c2021f]/50 px-4 py-3 text-xs text-white">
          {statusBanner}
        </div>
      )}

      {lastPublishedBeat && (
        <div className="mt-4 rounded-[12px] bg-[#141414] border border-white/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="mono-label text-[10px] text-[#ff3b56] block">
              ENLACE DIRECTO PARA YOUTUBE ({lastPublishedBeat.title.toUpperCase()})
            </span>
            <code className="mt-1 block truncate font-mono text-xs text-white select-all">
              https://www.kameeh.shop/beats/{lastPublishedBeat.id}
            </code>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const origin =
                  typeof window !== "undefined"
                    ? window.location.origin
                    : "https://www.kameeh.shop";
                navigator.clipboard?.writeText(
                  `${origin}/beats/${lastPublishedBeat.id}`
                );
                showToast("Link copiado listo para pegar en YouTube");
              }}
              className="btn-crimson px-4 py-2 text-xs cursor-pointer"
            >
              🔗 Copiar link para YouTube
            </button>
            <Link
              href={`/beats/${lastPublishedBeat.id}`}
              target="_blank"
              className="btn-outline-pill px-3.5 py-2 text-xs"
            >
              Abrir ↗
            </Link>
          </div>
        </div>
      )}

      {/* =========================================================
          VIEW 1: SIMPLE BEAT UPLOADER & ROOM MANAGER
      ========================================================= */}
      {tab === "beats" && (
        <section className="mt-7 space-y-6">
          {/* Quick "Upload to Room" Action Buttons */}
          {!formOpen && (
            <div className="crivas-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display-upper text-lg font-bold text-white">
                  SUBIR UN BEAT NUEVO
                </h2>
                <p className="text-xs text-white/55 mt-0.5">
                  Elegí directo a qué sala querés cargarlo:
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => openNewBeatForRoom("trap")}
                  className="btn-crimson px-5 py-2.5 text-xs cursor-pointer"
                >
                  + Subir a Trap
                </button>
                <button
                  type="button"
                  onClick={() => openNewBeatForRoom("rnb")}
                  className="btn-outline-pill px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  + Subir a R&amp;B
                </button>
                <button
                  type="button"
                  onClick={() => openNewBeatForRoom("indie-rock")}
                  className="btn-outline-pill px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  + Subir a Indie / Rock
                </button>
              </div>
            </div>
          )}

          {/* Ultra-Simple 3-Step Upload / Edit Card */}
          {formOpen && (
            <form
              onSubmit={handleSaveBeat}
              className="crivas-card p-6 sm:p-8 space-y-6 border border-white/20"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="font-display-upper text-xl font-black text-white">
                  {editingId ? "EDITAR BEAT" : "SUBIR NUEVO BEAT"}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="text-xs text-white/55 hover:text-white cursor-pointer"
                >
                  Cerrar ✕
                </button>
              </div>

              {/* STEP 1: ROOM */}
              <div>
                <span className="mono-label block text-white/55 mb-2">
                  1 · ¿EN QUÉ SALA VA A SONAR?
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {BEAT_ROOMS_ORDER.map((rId) => {
                    const meta = BEAT_ROOMS_META[rId];
                    const active = beatForm.room === rId;
                    return (
                      <button
                        key={rId}
                        type="button"
                        onClick={() =>
                          setBeatForm((prev) => ({
                            ...prev,
                            room: rId,
                            genre: editingId ? prev.genre : meta.defaultGenre,
                            bpm: editingId ? prev.bpm : meta.defaultBpm,
                          }))
                        }
                        className={`rounded-[12px] py-3.5 px-3 text-center font-display-upper text-sm sm:text-base font-bold transition cursor-pointer border ${
                          active
                            ? "bg-[#c2021f] border-[#c2021f] text-white"
                            : "bg-[#1e1e1e] border-white/10 text-white/60 hover:text-white"
                        }`}
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2: FILES (AUDIO + COVER) */}
              <div>
                <span className="mono-label block text-white/55 mb-2">
                  2 · ARCHIVOS DEL BEAT
                </span>
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Audio Drop Box */}
                  <label className="flex flex-col justify-between rounded-[12px] bg-[#0d0d0d] border border-dashed border-white/25 hover:border-[#c2021f] p-4 cursor-pointer transition">
                    <div>
                      <span className="text-xs font-bold uppercase text-white">
                        {beatForm.audioUrl
                          ? "✓ Audio cargado"
                          : "🎵 Subir Audio (MP3 o WAV)"}
                      </span>
                      <p className="mt-1 text-xs text-white/45 truncate">
                        {uploadingAudio
                          ? audioProgress !== null
                            ? `Subiendo audio (${audioProgress} MB)... esperá unos segundos`
                            : "Subiendo audio..."
                          : beatForm.audioUrl ||
                            "Tocá acá para elegir el archivo desde tu compu o celu"}
                      </p>
                    </div>
                    <span className="mt-3 inline-block self-start rounded-full bg-[#1e1e1e] border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white">
                      {uploadingAudio ? "Subiendo..." : "Elegir audio"}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      disabled={uploadingAudio}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.currentTarget.value = "";
                        if (f) handleFileUpload(f, "beat");
                      }}
                      className="hidden"
                    />
                  </label>

                  {/* Cover Drop Box */}
                  <label className="flex items-center gap-4 rounded-[12px] bg-[#0d0d0d] border border-dashed border-white/25 hover:border-[#c2021f] p-4 cursor-pointer transition">
                    <img
                      src={beatForm.coverUrl || "/covers/aura.jpg"}
                      alt="Portada"
                      className="h-16 w-16 shrink-0 rounded-[10px] object-cover border border-white/15"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-bold uppercase text-white block">
                        🖼️ Portada (JPG o PNG)
                      </span>
                      <p className="mt-0.5 text-xs text-white/45">
                        {uploadingCover
                          ? "Subiendo imagen..."
                          : "Tocá para cambiar la imagen"}
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-[#1e1e1e] border border-white/15 px-3.5 py-1 text-xs font-semibold text-white">
                        {uploadingCover ? "Subiendo..." : "Elegir portada"}
                      </span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingCover}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.currentTarget.value = "";
                        if (f) handleFileUpload(f, "cover");
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* STEP 3: NAME, BPM, KEY & SUBGENRE */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="mono-label text-white/55">
                    3 · DATOS DEL BEAT
                  </span>
                  {analyzingAudio ? (
                    <span className="rounded-full bg-white/10 px-3 py-0.5 font-mono text-[11px] text-white/80">
                      🎛️ Detectando BPM y Escala del audio...
                    </span>
                  ) : detectedInfo ? (
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-500/40 px-3 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                      ✓ {detectedInfo}
                    </span>
                  ) : null}
                </div>
                <div className="grid gap-3.5 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-white/60 mb-1">
                      Nombre del beat *
                    </label>
                    <input
                      type="text"
                      required
                      value={beatForm.title}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, title: e.target.value })
                      }
                      placeholder="Ej. Medianoche"
                      className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-white/60 mb-1">
                      BPM
                    </label>
                    <input
                      type="number"
                      min={50}
                      max={260}
                      value={beatForm.bpm}
                      onChange={(e) =>
                        setBeatForm({
                          ...beatForm,
                          bpm: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-white/60 mb-1">
                      Escala / Key
                    </label>
                    <input
                      type="text"
                      value={beatForm.key}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, key: e.target.value })
                      }
                      placeholder="E Minor"
                      className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>

                {/* Quick Subgenre Chips */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-white/45">Subgénero:</span>
                  {BEAT_ROOMS_META[beatForm.room].suggestedGenres.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setBeatForm({ ...beatForm, genre: g })}
                      className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition ${
                        beatForm.genre === g
                          ? "bg-white text-black font-bold"
                          : "bg-[#1e1e1e] text-white/65 hover:text-white"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Collapsible Optional Prices & Flags */}
              <details className="rounded-[12px] bg-[#0d0d0d] border border-white/10 p-4">
                <summary className="cursor-pointer text-xs font-semibold text-white/75 select-none">
                  Opciones extra (precios individuales, tags o marcar solo exclusivo)
                </summary>
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(
                      ["mp3", "wav", "stems", "exclusive"] as LicenseTierId[]
                    ).map((tierId) => (
                      <div key={tierId}>
                        <label className="mono-label block text-white/45 mb-1">
                          {tierId.toUpperCase()} ($ USD)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={beatForm.prices[tierId]}
                          onChange={(e) =>
                            setBeatForm({
                              ...beatForm,
                              prices: {
                                ...beatForm.prices,
                                [tierId]: Number(e.target.value),
                              },
                            })
                          }
                          className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/12 px-3 py-2 text-sm text-white"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs text-white/50 mb-1">
                      Tags opcionales (separados por coma)
                    </label>
                    <input
                      type="text"
                      value={beatForm.tagsInput}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, tagsInput: e.target.value })
                      }
                      placeholder="Guitarras, Analógico, Late Night"
                      className="w-full rounded-[8px] bg-[#1e1e1e] border border-white/12 px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <div className="flex flex-wrap gap-5 text-xs text-white/80">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={beatForm.exclusiveOnly}
                        onChange={(e) =>
                          setBeatForm({
                            ...beatForm,
                            exclusiveOnly: e.target.checked,
                          })
                        }
                        className="accent-[#c2021f]"
                      />
                      Vender solo como Exclusivo
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={beatForm.soldOut}
                        onChange={(e) =>
                          setBeatForm({
                            ...beatForm,
                            soldOut: e.target.checked,
                          })
                        }
                        className="accent-[#c2021f]"
                      />
                      Marcar como Vendido
                    </label>
                  </div>
                </div>
              </details>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="btn-outline-pill px-5 py-3 text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingAudio || uploadingCover}
                  className="btn-crimson px-8 py-3 text-sm cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? "Publicando..."
                    : editingId
                    ? "Guardar cambios"
                    : `Publicar en ${BEAT_ROOMS_META[beatForm.room].label}`}
                </button>
              </div>
            </form>
          )}

          {/* Room Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRoomFilter("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase cursor-pointer transition ${
                roomFilter === "all"
                  ? "bg-white text-black"
                  : "bg-[#141414] text-white/55 border border-white/10 hover:text-white"
              }`}
            >
              Todos ({catalog.beats.length})
            </button>
            {BEAT_ROOMS_ORDER.map((rId) => (
              <button
                key={rId}
                type="button"
                onClick={() => setRoomFilter(rId)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase cursor-pointer transition ${
                  roomFilter === rId
                    ? "bg-[#c2021f] text-white"
                    : "bg-[#141414] text-white/55 border border-white/10 hover:text-white"
                }`}
              >
                {BEAT_ROOMS_META[rId].label} ({counts[rId]})
              </button>
            ))}
          </div>

          {/* Clean Beat List */}
          <div className="space-y-2.5">
            {visibleBeats.length === 0 ? (
              <div className="crivas-card p-10 text-center text-sm text-white/55">
                Todavía no hay beats en esta sala. Tocá{" "}
                <strong className="text-white">+ Subir</strong> arriba para
                cargar el primero.
              </div>
            ) : (
              visibleBeats.map((beat) => {
                const active = currentBeat?.id === beat.id && isPlaying;
                const bRoom = getBeatRoom(beat);
                return (
                  <div
                    key={beat.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-[14px] bg-[#141414] border border-white/10 p-3.5"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => playBeat(beat)}
                        className="relative h-13 w-13 shrink-0 overflow-hidden rounded-[8px] border border-white/15 cursor-pointer"
                      >
                        <img
                          src={beat.coverUrl}
                          alt={beat.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs text-white">
                          {active ? "❚❚" : "▶"}
                        </span>
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/beats/${beat.id}`}
                            target="_blank"
                            className="font-display-upper font-bold text-white truncate hover:underline decoration-[#c2021f] underline-offset-4"
                          >
                            {beat.title}
                          </Link>
                          {beat.soldOut && (
                            <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white/70">
                              VENDIDO
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/50">
                          {beat.genre} · {beat.bpm} BPM · {beat.key}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* 1-Click Copy Direct Beat Link for YouTube */}
                      <button
                        type="button"
                        onClick={() => {
                          const origin =
                            typeof window !== "undefined"
                              ? window.location.origin
                              : "https://www.kameeh.shop";
                          navigator.clipboard?.writeText(
                            `${origin}/beats/${beat.id}`
                          );
                          showToast(
                            `Link directo de "${beat.title}" copiado para YouTube`
                          );
                        }}
                        className="btn-studio rounded-lg px-3 py-1.5 text-xs font-semibold text-white hover:border-[#c2021f] cursor-pointer"
                      >
                        🔗 Copiar link
                      </button>

                      {/* Direct 1-Click Room Switcher Pills */}
                      <div
                        role="group"
                        aria-label={`Sala de ${beat.title}`}
                        className="inline-flex rounded-lg bg-[#0d0d0d] border border-white/12 p-0.5"
                      >
                        {BEAT_ROOMS_ORDER.map((rId) => {
                          const isCurrentRoom = bRoom === rId;
                          return (
                            <button
                              key={rId}
                              type="button"
                              disabled={saving || isCurrentRoom}
                              onClick={() => handleChangeBeatRoom(beat, rId)}
                              className={`rounded-[6px] px-2.5 py-1 text-[11px] font-bold transition ${
                                isCurrentRoom
                                  ? "bg-[#c2021f] text-white cursor-default"
                                  : "text-white/50 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                              }`}
                            >
                              {BEAT_ROOMS_META[rId].label}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleSoldOut(beat)}
                        className="btn-studio rounded-lg px-3 py-1.5 text-xs cursor-pointer"
                      >
                        {beat.soldOut ? "Reactivar" : "Vendido"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(beat.id);
                          setBeatForm(beatToForm(beat, catalog.licenses));
                          setFormOpen(true);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="btn-studio rounded-lg px-3 py-1.5 text-xs cursor-pointer"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteBeat(beat)}
                        className="rounded-lg px-2.5 py-1.5 text-xs text-[#ff3b56] hover:bg-[#c2021f]/15 cursor-pointer"
                      >
                        Borrar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* =========================================================
          VIEW 2: PAYMENTS (MP, PAYPAL, MEXICO CLABE) & PROMO 2+1
      ========================================================= */}
      {tab === "payments" && (
        <section className="mt-7 space-y-6">
          {/* Mexico CLABE Card */}
          <div className="crivas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display-upper text-lg font-bold text-white">
                  MÉXICO · TRANSFERENCIA SPEI (CLABE)
                </h2>
                <p className="text-xs text-white/50">
                  Tus clientes de México pueden copiar tu CLABE directo en el
                  carrito.
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={mxDraft.enabled !== false}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      mexicoClabe: { ...mxDraft, enabled: e.target.checked },
                    })
                  }
                  className="accent-[#c2021f]"
                />
                Activo en carrito
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mono-label block text-white/50 mb-1.5">
                  CLABE (18 DÍGITOS)
                </label>
                <input
                  type="text"
                  value={mxDraft.clabe}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      mexicoClabe: { ...mxDraft, clabe: e.target.value },
                    })
                  }
                  placeholder="734180020024841903"
                  className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm font-mono text-white"
                />
              </div>

              <div>
                <label className="mono-label block text-white/50 mb-1.5">
                  BANCO / ENTIDAD
                </label>
                <input
                  type="text"
                  value={mxDraft.bankName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      mexicoClabe: { ...mxDraft, bankName: e.target.value },
                    })
                  }
                  placeholder="Finco Pay"
                  className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mono-label block text-white/50 mb-1.5">
                  BENEFICIARIO
                </label>
                <input
                  type="text"
                  value={mxDraft.beneficiary}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      mexicoClabe: { ...mxDraft, beneficiary: e.target.value },
                    })
                  }
                  placeholder="Gabriel Cazas"
                  className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
          </div>

          {/* Mercado Pago, PayPal & Contact */}
          <div className="crivas-card p-6 space-y-4">
            <h2 className="font-display-upper text-lg font-bold text-white">
              MERCADO PAGO, PAYPAL Y CONTACTO
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mono-label block text-white/50 mb-1.5">
                  LINK DE MERCADO PAGO (ARGENTINA)
                </label>
                <input
                  type="url"
                  value={settingsDraft.mercadoPagoUrl}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      mercadoPagoUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mono-label block text-white/50 mb-1.5">
                  LINK DE PAYPAL (INTERNACIONAL)
                </label>
                <input
                  type="url"
                  value={settingsDraft.paypalUrl}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      paypalUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mono-label block text-white/50 mb-1.5">
                  WHATSAPP (CON CÓDIGO DE PAÍS)
                </label>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      whatsappNumber: e.target.value,
                    })
                  }
                  className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mono-label block text-white/50 mb-1.5">
                  EMAIL DE PEDIDOS
                </label>
                <input
                  type="email"
                  value={settingsDraft.contactEmail}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      contactEmail: e.target.value,
                    })
                  }
                  className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
          </div>

          {/* Promo & Default License Prices */}
          <div className="crivas-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display-upper text-lg font-bold text-white">
                PROMO AUTOMÁTICA Y PRECIOS BASE
              </h2>
              <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={promoDraft.enabled}
                  onChange={(e) =>
                    setPromoDraft({ ...promoDraft, enabled: e.target.checked })
                  }
                  className="accent-[#c2021f]"
                />
                Promo {promoDraft.buyCount}+{promoDraft.freeCount} activa
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {licensesDraft.map((tier, idx) => (
                <div key={tier.id}>
                  <label className="mono-label block text-white/50 mb-1">
                    {tier.shortName} ($ USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tier.defaultPrice}
                    onChange={(e) => {
                      const copy = [...licensesDraft];
                      copy[idx] = {
                        ...tier,
                        defaultPrice: Number(e.target.value),
                      };
                      setLicensesDraft(copy);
                    }}
                    className="w-full rounded-[10px] bg-[#1e1e1e] border border-white/12 px-3 py-2 text-sm font-bold text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              persistCatalog(
                {
                  settings: settingsDraft,
                  promo: promoDraft,
                  licenses: licensesDraft,
                },
                "Métodos de cobro, precios y promo guardados"
              )
            }
            className="btn-crimson px-8 py-3.5 text-sm cursor-pointer"
          >
            {saving ? "Guardando..." : "Guardar todos los cambios"}
          </button>
        </section>
      )}
    </main>
  );
}
