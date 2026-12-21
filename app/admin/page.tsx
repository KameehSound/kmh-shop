"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMarketplace } from "@/components/MarketplaceProvider";
import {
  BEAT_SECTIONS_META,
  type Beat,
  type BeatSection,
  type CatalogData,
  type LicenseTier,
  type LicenseTierId,
  getBeatSection,
} from "@/lib/types";

type AdminTab = "beats" | "licenses" | "settings";

interface BeatFormState {
  id: string;
  title: string;
  section: BeatSection;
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
  defaultSection: BeatSection = "urbano"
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
  const isRock = defaultSection === "rock-indie";
  return {
    id: "",
    title: "",
    section: defaultSection,
    bpm: isRock ? 124 : 130,
    key: isRock ? "E Major" : "C Minor",
    genre: isRock ? "Indie Rock" : "Trap",
    tagsInput: isRock ? "Guitars, Indie, Live Drums" : "Dark, 808",
    audioUrl: "",
    coverUrl: "/covers/aura.jpg",
    featured: true,
    soldOut: false,
    exclusiveOnly: false,
    prices: priceMap,
  };
}

function beatToForm(beat: Beat, licenses: LicenseTier[]): BeatFormState {
  const sec = getBeatSection(beat);
  const base = emptyBeatForm(licenses, sec);
  return {
    id: beat.id,
    title: beat.title,
    section: sec,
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

export default function AdminPage() {
  const { catalog, setCatalog, playBeat, currentBeat, isPlaying, showToast } =
    useMarketplace();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageMode, setStorageMode] = useState<"blob" | "github" | "local">(
    "local"
  );
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("beats");
  const [sectorFilter, setSectorFilter] = useState<"all" | BeatSection>("all");
  const [saving, setSaving] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Beat Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [beatForm, setBeatForm] = useState<BeatFormState>(() =>
    emptyBeatForm(catalog.licenses, "urbano")
  );

  // Editable copies for Licenses/Promo and Settings
  const [licensesDraft, setLicensesDraft] = useState(catalog.licenses);
  const [promoDraft, setPromoDraft] = useState(catalog.promo);
  const [settingsDraft, setSettingsDraft] = useState(catalog.settings);

  useEffect(() => {
    setLicensesDraft(catalog.licenses);
    setPromoDraft(catalog.promo);
    setSettingsDraft(catalog.settings);
  }, [catalog.licenses, catalog.promo, catalog.settings]);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
        if (data.storageMode) setStorageMode(data.storageMode);
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  const { urbanoTotal, rockIndieTotal, visibleBeats } = useMemo(() => {
    let u = 0;
    let r = 0;
    const list: Beat[] = [];
    for (const b of catalog.beats) {
      const sec = getBeatSection(b);
      if (sec === "rock-indie") r++;
      else u++;
      if (sectorFilter === "all" || sec === sectorFilter) {
        list.push(b);
      }
    }
    return { urbanoTotal: u, rockIndieTotal: r, visibleBeats: list };
  }, [catalog.beats, sectorFilter]);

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
      const modeNote =
        json.mode === "blob"
          ? " (guardado al instante en la nube)"
          : json.mode === "local+github" || json.mode === "github"
          ? " (sincronizado con GitHub)"
          : "";
      setStatusBanner(`${successMsg}${modeNote}`);
      showToast(successMsg);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al guardar.";
      setStatusBanner(`Error: ${msg}`);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file: File, kind: "beat" | "cover") => {
    if (kind === "beat") setUploadingAudio(true);
    else setUploadingCover(true);

    try {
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
      if (kind === "beat") {
        setBeatForm((prev) => ({ ...prev, audioUrl: data.url }));
      } else {
        setBeatForm((prev) => ({ ...prev, coverUrl: data.url }));
      }
      showToast(
        kind === "beat"
          ? "Audio subido correctamente"
          : "Portada subida correctamente"
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Error al subir archivo";
      setStatusBanner(`Error: ${msg}`);
    } finally {
      if (kind === "beat") setUploadingAudio(false);
      else setUploadingCover(false);
    }
  };

  const handleSaveBeat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beatForm.title.trim() || !beatForm.audioUrl.trim()) {
      setStatusBanner(
        "Completá al menos el título y el archivo/URL de audio."
      );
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
      section: beatForm.section,
      bpm: Number(beatForm.bpm) || 120,
      key: beatForm.key.trim() || "C Minor",
      genre:
        beatForm.genre.trim() ||
        (beatForm.section === "rock-indie" ? "Indie Rock" : "Trap"),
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

    const sectionLabel = BEAT_SECTIONS_META[record.section || "urbano"].label;
    const ok = await persistCatalog(
      { beats: nextBeats },
      editingId
        ? `"${record.title}" actualizado (${sectionLabel})`
        : `"${record.title}" publicado en ${sectionLabel}`
    );

    if (ok) {
      setFormOpen(false);
      setEditingId(null);
      setBeatForm(emptyBeatForm(catalog.licenses, beatForm.section));
    }
  };

  const handleToggleBeatFlag = async (
    beat: Beat,
    field: "featured" | "soldOut"
  ) => {
    const nextBeats = catalog.beats.map((b) =>
      b.id === beat.id ? { ...b, [field]: !b[field] } : b
    );
    await persistCatalog({ beats: nextBeats }, `"${beat.title}" actualizado`);
  };

  const handleSwitchBeatSection = async (beat: Beat) => {
    const currentSec = getBeatSection(beat);
    const nextSec: BeatSection =
      currentSec === "urbano" ? "rock-indie" : "urbano";
    const nextBeats = catalog.beats.map((b) =>
      b.id === beat.id ? { ...b, section: nextSec } : b
    );
    await persistCatalog(
      { beats: nextBeats },
      `"${beat.title}" movido a ${BEAT_SECTIONS_META[nextSec].label}`
    );
  };

  const handleDeleteBeat = async (beat: Beat) => {
    if (!window.confirm(`¿Seguro que querés eliminar "${beat.title}"?`)) return;
    const nextBeats = catalog.beats.filter((b) => b.id !== beat.id);
    await persistCatalog(
      { beats: nextBeats },
      `Beat "${beat.title}" eliminado`
    );
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(catalog, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "catalog.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (checkingAuth) {
    return (
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-36 text-center">
        <p className="text-sm text-slate-400">
          Verificando sesión de estudio...
        </p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="mx-auto max-w-md px-6 pb-24 pt-36">
        <div className="kmh-card p-8">
          <span className="section-tag">ACCESO PRIVADO</span>
          <h1 className="font-display-upper mt-2 text-3xl font-bold text-white">
            KAMEEH Studio Admin
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Ingresá tu clave de estudio para subir beats a las salas Urbano o
            Rock &amp; Indie, editar precios y gestionar promos.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password-input"
                className="mono-label block text-slate-400 mb-2"
              >
                CONTRASEÑA
              </label>
              <input
                id="admin-password-input"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-4 py-3 text-sm text-white focus:border-[#38bdf8] focus:outline-none"
              />
            </div>

            {authError && <p className="text-xs text-rose-400">{authError}</p>}

            <button
              type="submit"
              id="admin-login-submit-btn"
              className="btn-cobalt w-full py-3.5 text-sm cursor-pointer"
            >
              Ingresar al Panel →
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 pb-28 pt-32 md:px-8 md:pt-36">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="section-tag">PANEL DE CONTROL PRIVADO</span>
          <h1 className="font-display-upper mt-1 text-3xl font-bold text-white">
            Administración del Marketplace
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {storageMode === "blob"
              ? "Almacenamiento en la nube activo (Vercel Blob · sin tokens manuales)."
              : storageMode === "github"
              ? "Sincronización automática con GitHub activa."
              : "Almacenamiento local activo (en Vercel podés activar 'Vercel Blob' con 1 clic en la pestaña Storage para guardar en la nube sin tokens)."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="btn-studio rounded-full px-4 py-2 text-xs font-medium cursor-pointer"
          >
            Exportar catalog.json
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-studio rounded-full px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="mt-5 rounded-xl bg-[#0d1b36] border border-[#38bdf8]/45 px-4 py-3 text-xs text-white">
          {statusBanner}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: "beats", label: `Beats (${catalog.beats.length})` },
            { id: "licenses", label: "Licencias & Promo 2+1" },
            { id: "settings", label: "Pagos & Contacto" },
          ] as { id: AdminTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            id={`admin-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer transition ${
              tab === t.id
                ? "bg-[#2563eb] text-white"
                : "bg-[#0f1728] text-slate-400 border border-slate-800 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BEATS MANAGEMENT */}
      {tab === "beats" && (
        <section className="mt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Sector Inventory Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSectorFilter("all")}
                className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
                  sectorFilter === "all"
                    ? "bg-white text-[#06090f]"
                    : "bg-[#0f1728] text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                Todos ({catalog.beats.length})
              </button>
              <button
                type="button"
                onClick={() => setSectorFilter("urbano")}
                className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
                  sectorFilter === "urbano"
                    ? "bg-[#2563eb] text-white"
                    : "bg-[#0f1728] text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                Urbano &amp; Trap ({urbanoTotal})
              </button>
              <button
                type="button"
                onClick={() => setSectorFilter("rock-indie")}
                className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition ${
                  sectorFilter === "rock-indie"
                    ? "bg-[#0284c7] text-white"
                    : "bg-[#0f1728] text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                Rock &amp; Indie ({rockIndieTotal})
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                id="admin-new-urbano-btn"
                onClick={() => {
                  setEditingId(null);
                  setBeatForm(emptyBeatForm(catalog.licenses, "urbano"));
                  setFormOpen(true);
                }}
                className="btn-cobalt px-4 py-2.5 text-xs cursor-pointer"
              >
                + Subir Urbano / Trap
              </button>
              <button
                type="button"
                id="admin-new-rock-btn"
                onClick={() => {
                  setEditingId(null);
                  setBeatForm(emptyBeatForm(catalog.licenses, "rock-indie"));
                  setFormOpen(true);
                }}
                className="btn-outline-pill border-[#38bdf8]/50 px-4 py-2.5 text-xs text-[#7dd3fc] cursor-pointer"
              >
                + Subir Rock &amp; Indie
              </button>
            </div>
          </div>

          {/* Add / Edit Beat Form */}
          {formOpen && (
            <form
              onSubmit={handleSaveBeat}
              className="kmh-card p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-white">
                  {editingId ? "Editar Instrumental" : "Publicar Instrumental"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancelar ✕
                </button>
              </div>

              {/* Dual-Sector Choice inside Editor */}
              <div>
                <label className="mono-label block text-[#7dd3fc] mb-2">
                  SALA / SECTOR DEL MARKETPLACE (NO SE MEZCLAN AL REPRODUCIR)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(["urbano", "rock-indie"] as BeatSection[]).map((secId) => {
                    const meta = BEAT_SECTIONS_META[secId];
                    const selected = beatForm.section === secId;
                    return (
                      <button
                        key={secId}
                        type="button"
                        onClick={() =>
                          setBeatForm((prev) => ({
                            ...prev,
                            section: secId,
                            genre:
                              !editingId &&
                              (prev.genre === "Trap" ||
                                prev.genre === "Indie Rock")
                                ? secId === "rock-indie"
                                  ? "Indie Rock"
                                  : "Trap"
                                : prev.genre,
                          }))
                        }
                        className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                          selected
                            ? "border-[#38bdf8] bg-[#10223f] text-white"
                            : "border-slate-800 bg-[#0b1220] text-slate-400 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display-upper font-bold text-base">
                            {meta.label}
                          </span>
                          <span className="font-mono text-[10px] uppercase text-[#7dd3fc]">
                            {selected ? "● Seleccionado" : meta.code}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {meta.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="mono-label block text-slate-400 mb-1.5">
                    TÍTULO DEL INSTRUMENTAL
                  </label>
                  <input
                    type="text"
                    required
                    value={beatForm.title}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, title: e.target.value })
                    }
                    placeholder="Ej. Medianoche"
                    className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mono-label block text-slate-400 mb-1.5">
                    GÉNERO
                  </label>
                  <input
                    type="text"
                    value={beatForm.genre}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, genre: e.target.value })
                    }
                    placeholder={
                      beatForm.section === "rock-indie"
                        ? "Indie Rock, Post-Punk..."
                        : "Trap, Drill, R&B..."
                    }
                    className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {BEAT_SECTIONS_META[beatForm.section].suggestedGenres.map(
                      (g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            setBeatForm({ ...beatForm, genre: g })
                          }
                          className="rounded-md bg-slate-900 border border-slate-800 px-2 py-0.5 text-[10px] text-slate-300 hover:border-[#38bdf8] cursor-pointer"
                        >
                          {g}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mono-label block text-slate-400 mb-1.5">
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
                      className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-slate-400 mb-1.5">
                      KEY / ESCALA
                    </label>
                    <input
                      type="text"
                      value={beatForm.key}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, key: e.target.value })
                      }
                      placeholder="E Major"
                      className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Audio & Cover Uploads */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="studio-well p-4 space-y-2.5">
                  <span className="mono-label block text-[#7dd3fc]">
                    ARCHIVO DE AUDIO PREVIEW (MP3 / WAV)
                  </span>
                  <input
                    type="text"
                    value={beatForm.audioUrl}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, audioUrl: e.target.value })
                    }
                    placeholder="/beats/mi-track.mp3 o URL"
                    className="w-full rounded-lg bg-[#0f1728] border border-slate-800 px-3 py-2 text-xs text-white"
                  />
                  <label className="btn-studio inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs cursor-pointer">
                    <span>
                      {uploadingAudio
                        ? "Subiendo audio..."
                        : "Subir archivo MP3/WAV desde tu PC"}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      disabled={uploadingAudio}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(f, "beat");
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="studio-well p-4 flex items-center gap-4">
                  <img
                    src={beatForm.coverUrl || "/covers/aura.jpg"}
                    alt="Preview portada"
                    className="h-20 w-20 shrink-0 rounded-xl object-cover border border-slate-700"
                  />
                  <div className="flex-1 space-y-2">
                    <span className="mono-label block text-[#7dd3fc]">
                      PORTADA DEL INSTRUMENTAL
                    </span>
                    <input
                      type="text"
                      value={beatForm.coverUrl}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, coverUrl: e.target.value })
                      }
                      placeholder="/covers/portada.jpg"
                      className="w-full rounded-lg bg-[#0f1728] border border-slate-800 px-3 py-2 text-xs text-white"
                    />
                    <label className="btn-studio inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs cursor-pointer">
                      <span>
                        {uploadingCover
                          ? "Subiendo imagen..."
                          : "Subir imagen JPG/PNG"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingCover}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(f, "cover");
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Tags & Per-Beat License Prices */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mono-label block text-slate-400 mb-1.5">
                    TAGS (SEPARADOS POR COMA)
                  </label>
                  <input
                    type="text"
                    value={beatForm.tagsInput}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, tagsInput: e.target.value })
                    }
                    placeholder="Guitarras, Indie Rock, Analógico"
                    className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {(["mp3", "wav", "stems", "exclusive"] as LicenseTierId[]).map(
                    (tierId) => (
                      <div key={tierId}>
                        <label className="mono-label block text-slate-400 mb-1.5">
                          {tierId.toUpperCase()} ($)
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
                          className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-2.5 py-2.5 text-sm text-white"
                        />
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Flags & Save */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
                <div className="flex flex-wrap gap-5 text-xs text-white">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={beatForm.featured}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, featured: e.target.checked })
                      }
                      className="accent-[#38bdf8]"
                    />
                    Destacar en Home
                  </label>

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
                      className="accent-[#38bdf8]"
                    />
                    Solo licencia Exclusiva
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={beatForm.soldOut}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, soldOut: e.target.checked })
                      }
                      className="accent-[#38bdf8]"
                    />
                    Marcar como Vendido
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-cobalt px-7 py-3 text-sm cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? "Guardando..."
                    : editingId
                    ? "Guardar cambios"
                    : `Publicar en ${BEAT_SECTIONS_META[beatForm.section].label}`}
                </button>
              </div>
            </form>
          )}

          {/* Beats Inventory List */}
          <div className="space-y-2.5">
            {visibleBeats.length === 0 ? (
              <div className="kmh-card p-10 text-center text-sm text-slate-400">
                Todavía no cargaste instrumentales en esta sala. Usá{" "}
                <strong className="text-white">+ Subir Rock &amp; Indie</strong>{" "}
                o <strong className="text-white">+ Subir Urbano / Trap</strong>{" "}
                arriba para publicar el primero.
              </div>
            ) : (
              visibleBeats.map((beat) => {
                const active = currentBeat?.id === beat.id && isPlaying;
                const sec = getBeatSection(beat);
                const secMeta = BEAT_SECTIONS_META[sec];
                return (
                  <div
                    key={beat.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#0d1422] border border-slate-800 p-3.5"
                  >
                    <div className="flex items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => playBeat(beat)}
                        className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-700 cursor-pointer"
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

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-white">
                            {beat.title}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${
                              sec === "rock-indie"
                                ? "bg-[#0284c7]/25 text-[#7dd3fc] border border-[#38bdf8]/35"
                                : "bg-[#2563eb]/25 text-[#93c5fd] border border-[#3b82f6]/35"
                            }`}
                          >
                            {secMeta.shortLabel}
                          </span>
                          {beat.featured && (
                            <span className="rounded bg-[#2563eb]/20 px-2 py-0.5 text-[10px] font-bold text-[#7dd3fc]">
                              DESTACADO
                            </span>
                          )}
                          {beat.soldOut && (
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                              VENDIDO
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {beat.genre} • {beat.bpm} BPM • {beat.key} • MP3 $
                          {beat.prices?.mp3 ?? 24} / WAV $
                          {beat.prices?.wav ?? 39}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSwitchBeatSection(beat)}
                        className="btn-studio rounded-lg px-3 py-1.5 text-xs text-[#7dd3fc] cursor-pointer"
                      >
                        Pasar a{" "}
                        {sec === "urbano" ? "Rock & Indie" : "Urbano"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleBeatFlag(beat, "featured")}
                        className="btn-studio rounded-lg px-3 py-1.5 text-xs cursor-pointer"
                      >
                        {beat.featured ? "Quitar Home" : "Destacar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleBeatFlag(beat, "soldOut")}
                        className="btn-studio rounded-lg px-3 py-1.5 text-xs cursor-pointer"
                      >
                        {beat.soldOut ? "Reactivar" : "Marcar Vendido"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(beat.id);
                          setBeatForm(beatToForm(beat, catalog.licenses));
                          setFormOpen(true);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="btn-studio rounded-lg px-3 py-1.5 text-xs text-white cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBeat(beat)}
                        className="rounded-lg px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* TAB 2: LICENSES & PROMO */}
      {tab === "licenses" && (
        <section className="mt-8 space-y-6">
          <div className="kmh-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Promoción Automática en Carrito
              </h2>
              <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={promoDraft.enabled}
                  onChange={(e) =>
                    setPromoDraft({ ...promoDraft, enabled: e.target.checked })
                  }
                  className="accent-[#38bdf8]"
                />
                Promo activa
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mono-label block text-slate-400 mb-1.5">
                  COMPRANDO (CANTIDAD)
                </label>
                <input
                  type="number"
                  min={1}
                  value={promoDraft.buyCount}
                  onChange={(e) =>
                    setPromoDraft({
                      ...promoDraft,
                      buyCount: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mono-label block text-slate-400 mb-1.5">
                  GRATIS (CANTIDAD)
                </label>
                <input
                  type="number"
                  min={1}
                  value={promoDraft.freeCount}
                  onChange={(e) =>
                    setPromoDraft({
                      ...promoDraft,
                      freeCount: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mono-label block text-slate-400 mb-1.5">
                  TÍTULO DEL BANNER
                </label>
                <input
                  type="text"
                  value={promoDraft.title}
                  onChange={(e) =>
                    setPromoDraft({ ...promoDraft, title: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="mono-label block text-slate-400 mb-1.5">
                DESCRIPCIÓN DE LA PROMO
              </label>
              <input
                type="text"
                value={promoDraft.subtitle}
                onChange={(e) =>
                  setPromoDraft({ ...promoDraft, subtitle: e.target.value })
                }
                className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {licensesDraft.map((tier, idx) => (
              <div key={tier.id} className="kmh-card p-6 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="mono-label text-[#7dd3fc]">
                    NIVEL: {tier.id.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">
                      Precio base $
                    </span>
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
                      className="w-24 rounded-lg bg-[#151f32] border border-slate-700 px-2.5 py-1.5 text-sm font-bold text-[#7dd3fc]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mono-label block text-slate-400 mb-1">
                    NOMBRE VISIBLE
                  </label>
                  <input
                    type="text"
                    value={tier.name}
                    onChange={(e) => {
                      const copy = [...licensesDraft];
                      copy[idx] = { ...tier, name: e.target.value };
                      setLicensesDraft(copy);
                    }}
                    className="w-full rounded-lg bg-[#151f32] border border-slate-700/80 px-3 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mono-label block text-slate-400 mb-1">
                    ARCHIVOS INCLUIDOS
                  </label>
                  <input
                    type="text"
                    value={tier.filesIncluded}
                    onChange={(e) => {
                      const copy = [...licensesDraft];
                      copy[idx] = { ...tier, filesIncluded: e.target.value };
                      setLicensesDraft(copy);
                    }}
                    className="w-full rounded-lg bg-[#151f32] border border-slate-700/80 px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="mono-label block text-slate-400 mb-1">
                    LÍMITE DE STREAMS
                  </label>
                  <input
                    type="text"
                    value={tier.streamsLimit}
                    onChange={(e) => {
                      const copy = [...licensesDraft];
                      copy[idx] = { ...tier, streamsLimit: e.target.value };
                      setLicensesDraft(copy);
                    }}
                    className="w-full rounded-lg bg-[#151f32] border border-slate-700/80 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              persistCatalog(
                { licenses: licensesDraft, promo: promoDraft },
                "Licencias y promoción actualizadas"
              )
            }
            className="btn-cobalt px-8 py-3.5 text-sm cursor-pointer"
          >
            {saving ? "Guardando..." : "Guardar Licencias y Promo"}
          </button>
        </section>
      )}

      {/* TAB 3: PAYMENTS & CONTACT SETTINGS */}
      {tab === "settings" && (
        <section className="mt-8 max-w-3xl">
          <div className="kmh-card p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-white">
              Links de Cobro y Canales de Entrega
            </h2>

            <div>
              <label className="mono-label block text-slate-400 mb-1.5">
                LINK DE MERCADO PAGO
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
                className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-4 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="mono-label block text-slate-400 mb-1.5">
                LINK DE PAYPAL (PAYPAL.ME)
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
                className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-4 py-2.5 text-sm text-white"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mono-label block text-slate-400 mb-1.5">
                  NÚMERO DE WHATSAPP (CON CÓDIGO DE PAÍS)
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
                  className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-4 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mono-label block text-slate-400 mb-1.5">
                  EMAIL DE RECEPCIÓN DE PEDIDOS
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
                  className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-4 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mono-label block text-slate-400 mb-1.5">
                  INSTAGRAM URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.instagramUrl}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      instagramUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-4 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="mono-label block text-slate-400 mb-1.5">
                  ETIQUETA DE MONEDA (EJ. USD)
                </label>
                <input
                  type="text"
                  value={settingsDraft.currencyLabel}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      currencyLabel: e.target.value,
                    })
                  }
                  className="w-full rounded-xl bg-[#151f32] border border-slate-700/80 px-4 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="pt-3">
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  persistCatalog(
                    { settings: settingsDraft },
                    "Configuración de pagos y contacto guardada"
                  )
                }
                className="btn-cobalt px-8 py-3.5 text-sm cursor-pointer"
              >
                {saving ? "Guardando..." : "Guardar Configuración"}
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
