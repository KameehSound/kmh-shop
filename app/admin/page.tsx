"use client";

import React, { useEffect, useState } from "react";
import { useMarketplace } from "@/components/MarketplaceProvider";
import type {
  Beat,
  CatalogData,
  LicenseTier,
  LicenseTierId,
} from "@/lib/types";

type AdminTab = "beats" | "licenses" | "settings";

interface BeatFormState {
  id: string;
  title: string;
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

function emptyBeatForm(licenses: LicenseTier[]): BeatFormState {
  const priceMap: Record<LicenseTierId, number> = {
    mp3: 24,
    wav: 39,
    stems: 79,
    exclusive: 240,
  };
  for (const l of licenses) {
    priceMap[l.id] = l.defaultPrice;
  }
  return {
    id: "",
    title: "",
    bpm: 130,
    key: "C Minor",
    genre: "Trap",
    tagsInput: "Dark, 808",
    audioUrl: "",
    coverUrl: "/covers/aura.jpg",
    featured: true,
    soldOut: false,
    exclusiveOnly: false,
    prices: priceMap,
  };
}

function beatToForm(beat: Beat, licenses: LicenseTier[]): BeatFormState {
  const base = emptyBeatForm(licenses);
  return {
    id: beat.id,
    title: beat.title,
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
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [githubSyncConfigured, setGithubSyncConfigured] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("beats");
  const [saving, setSaving] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Beat Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [beatForm, setBeatForm] = useState<BeatFormState>(() =>
    emptyBeatForm(catalog.licenses)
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
        setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
        setGithubSyncConfigured(Boolean(data.githubSyncConfigured));
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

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
    setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
    setGithubSyncConfigured(Boolean(data.githubSyncConfigured));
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
        json.mode === "local+github" || json.mode === "github"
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
      const msg = err instanceof Error ? err.message : "Error al subir archivo";
      setStatusBanner(`Error: ${msg}`);
    } finally {
      if (kind === "beat") setUploadingAudio(false);
      else setUploadingCover(false);
    }
  };

  const handleSaveBeat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beatForm.title.trim() || !beatForm.audioUrl.trim()) {
      setStatusBanner("Completá al menos el título y el archivo/URL de audio.");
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
      bpm: Number(beatForm.bpm) || 120,
      key: beatForm.key.trim() || "C Minor",
      genre: beatForm.genre.trim() || "Trap",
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

    const ok = await persistCatalog(
      { beats: nextBeats },
      editingId
        ? `Beat "${record.title}" actualizado`
        : `Beat "${record.title}" publicado en el catálogo`
    );

    if (ok) {
      setFormOpen(false);
      setEditingId(null);
      setBeatForm(emptyBeatForm(catalog.licenses));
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
        <p className="text-sm text-[#9a9a9a]">Verificando sesión de estudio...</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="mx-auto max-w-md px-6 pb-24 pt-36">
        <div className="studio-panel rounded-3xl p-8">
          <span className="mono-label text-[#ff3b56]">ACCESO PRIVADO</span>
          <h1 className="font-display-upper mt-2 text-3xl font-bold text-[#ffffff]">
            KAMEEH Studio Admin
          </h1>
          <p className="mt-2 text-sm text-[#9a9a9a]">
            Ingresá tu clave de administrador para gestionar beats, portadas,
            licencias y promociones.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password-input"
                className="mono-label block text-[#9a9a9a] mb-2"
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
                className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.12)] px-4 py-3 text-sm text-[#ffffff] focus:border-[#ff3b56] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-400">{authError}</p>
            )}

            <button
              type="submit"
              id="admin-login-submit-btn"
              className="btn-gold w-full rounded-full py-3.5 text-sm cursor-pointer"
            >
              Ingresar al Panel →
            </button>
          </form>

          {usingDefaultPassword && (
            <p className="mt-5 rounded-xl bg-[#141414] border border-[rgba(255,255,255,0.08)] p-3 text-xs text-[#9a9a9a]">
              Clave inicial configurada:{" "}
              <code className="text-[#ff3b56]">kameeh-admin-2026</code>. En
              producción definí la variable de entorno{" "}
              <code className="text-[#ffffff]">ADMIN_PASSWORD</code> para usar
              tu propia contraseña privada.
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 pb-28 pt-32 md:px-8 md:pt-36">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[rgba(255,255,255,0.08)]">
        <div>
          <span className="mono-label text-[#ff3b56]">
            PANEL DE CONTROL PRIVADO
          </span>
          <h1 className="font-display-upper mt-1 text-3xl font-bold text-[#ffffff]">
            Administración del Marketplace
          </h1>
          <p className="mt-1 text-xs text-[#9a9a9a]">
            {githubSyncConfigured
              ? "Sincronización automática con GitHub activa."
              : "Modo repositorio local activo (para guardar desde Vercel en vivo, configurá GITHUB_TOKEN en variables de entorno)."}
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
            className="btn-studio rounded-full px-4 py-2 text-xs font-medium text-[#9a9a9a] cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="mt-5 rounded-xl bg-[#181713] border border-[#ff3b56]/40 px-4 py-3 text-xs text-[#ffffff]">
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
                ? "bg-[#c2021f] text-white"
                : "bg-[#141414] text-[#9a9a9a] border border-[rgba(255,255,255,0.08)] hover:text-[#ffffff]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BEATS MANAGEMENT */}
      {tab === "beats" && (
        <section className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#ffffff]">
              Catálogo de Beats
            </h2>
            <button
              type="button"
              id="admin-new-beat-btn"
              onClick={() => {
                setEditingId(null);
                setBeatForm(emptyBeatForm(catalog.licenses));
                setFormOpen((v) => !v);
              }}
              className="btn-gold rounded-full px-5 py-2.5 text-xs sm:text-sm cursor-pointer"
            >
              {formOpen && !editingId ? "Cerrar formulario" : "+ Subir nuevo beat"}
            </button>
          </div>

          {/* Add / Edit Beat Form */}
          {formOpen && (
            <form
              onSubmit={handleSaveBeat}
              className="studio-panel rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-4">
                <h3 className="text-lg font-bold text-[#ffffff]">
                  {editingId ? "Editar Beat" : "Publicar Nuevo Beat"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="text-xs text-[#9a9a9a] hover:text-[#ffffff] cursor-pointer"
                >
                  Cancelar ✕
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="mono-label block text-[#9a9a9a] mb-1.5">
                    TÍTULO DEL BEAT
                  </label>
                  <input
                    type="text"
                    required
                    value={beatForm.title}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, title: e.target.value })
                    }
                    placeholder="Ej. Nocturno"
                    className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3.5 py-2.5 text-sm text-[#ffffff]"
                  />
                </div>

                <div>
                  <label className="mono-label block text-[#9a9a9a] mb-1.5">
                    GÉNERO
                  </label>
                  <input
                    type="text"
                    value={beatForm.genre}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, genre: e.target.value })
                    }
                    placeholder="Trap, Drill, R&B..."
                    className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3.5 py-2.5 text-sm text-[#ffffff]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                      className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3 py-2.5 text-sm text-[#ffffff]"
                    />
                  </div>
                  <div>
                    <label className="mono-label block text-[#9a9a9a] mb-1.5">
                      KEY / ESCALA
                    </label>
                    <input
                      type="text"
                      value={beatForm.key}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, key: e.target.value })
                      }
                      placeholder="F# Minor"
                      className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3 py-2.5 text-sm text-[#ffffff]"
                    />
                  </div>
                </div>
              </div>

              {/* Audio & Cover Uploads */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="studio-well rounded-xl p-4 space-y-2.5">
                  <span className="mono-label block text-[#ff3b56]">
                    ARCHIVO DE AUDIO PREVIEW (MP3 / WAV)
                  </span>
                  <input
                    type="text"
                    value={beatForm.audioUrl}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, audioUrl: e.target.value })
                    }
                    placeholder="/beats/mi-beat.mp3 o URL externa"
                    className="w-full rounded-lg bg-[#141414] border border-[rgba(255,255,255,0.1)] px-3 py-2 text-xs text-[#ffffff]"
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

                <div className="studio-well rounded-xl p-4 flex items-center gap-4">
                  <img
                    src={beatForm.coverUrl || "/covers/aura.jpg"}
                    alt="Preview portada"
                    className="h-20 w-20 shrink-0 rounded-xl object-cover border border-[rgba(255,255,255,0.12)]"
                  />
                  <div className="flex-1 space-y-2">
                    <span className="mono-label block text-[#ff3b56]">
                      PORTADA DEL BEAT
                    </span>
                    <input
                      type="text"
                      value={beatForm.coverUrl}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, coverUrl: e.target.value })
                      }
                      placeholder="/covers/portada.jpg"
                      className="w-full rounded-lg bg-[#141414] border border-[rgba(255,255,255,0.1)] px-3 py-2 text-xs text-[#ffffff]"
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
                  <label className="mono-label block text-[#9a9a9a] mb-1.5">
                    TAGS (SEPARADOS POR COMA)
                  </label>
                  <input
                    type="text"
                    value={beatForm.tagsInput}
                    onChange={(e) =>
                      setBeatForm({ ...beatForm, tagsInput: e.target.value })
                    }
                    placeholder="Dark Trap, Duki Type, 808"
                    className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3.5 py-2.5 text-sm text-[#ffffff]"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {(["mp3", "wav", "stems", "exclusive"] as LicenseTierId[]).map(
                    (tierId) => (
                      <div key={tierId}>
                        <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                          className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-2.5 py-2.5 text-sm text-[#ffffff]"
                        />
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Flags & Save */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(255,255,255,0.08)] pt-4">
                <div className="flex flex-wrap gap-5 text-xs text-[#ffffff]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={beatForm.featured}
                      onChange={(e) =>
                        setBeatForm({ ...beatForm, featured: e.target.checked })
                      }
                      className="accent-[#ff3b56]"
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
                      className="accent-[#ff3b56]"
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
                      className="accent-[#ff3b56]"
                    />
                    Marcar como Vendido
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-gold rounded-full px-7 py-3 text-sm cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? "Guardando..."
                    : editingId
                    ? "Guardar cambios"
                    : "Publicar Beat"}
                </button>
              </div>
            </form>
          )}

          {/* Beats Inventory List */}
          <div className="space-y-2.5">
            {catalog.beats.map((beat) => {
              const active = currentBeat?.id === beat.id && isPlaying;
              return (
                <div
                  key={beat.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#141414] border border-[rgba(255,255,255,0.08)] p-3.5"
                >
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => playBeat(beat)}
                      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl cursor-pointer"
                    >
                      <img
                        src={beat.coverUrl}
                        alt={beat.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs text-[#ffffff]">
                        {active ? "❚❚" : "▶"}
                      </span>
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#ffffff]">
                          {beat.title}
                        </span>
                        {beat.featured && (
                          <span className="rounded bg-[#ff3b56]/20 px-2 py-0.5 text-[10px] font-bold text-[#ff3b56]">
                            DESTACADO
                          </span>
                        )}
                        {beat.soldOut && (
                          <span className="rounded bg-red-950 px-2 py-0.5 text-[10px] font-bold text-red-300">
                            VENDIDO
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#9a9a9a]">
                        {beat.genre} • {beat.bpm} BPM • {beat.key} • MP3 $
                        {beat.prices?.mp3 ?? 24} / WAV ${beat.prices?.wav ?? 39}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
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
                      className="btn-studio rounded-lg px-3 py-1.5 text-xs text-[#d4a853] cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBeat(beat)}
                      className="rounded-lg px-3 py-1.5 text-xs text-red-400 hover:bg-red-950/40 cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: LICENSES & PROMO */}
      {tab === "licenses" && (
        <section className="mt-8 space-y-6">
          {/* Promo Block */}
          <div className="studio-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#ffffff]">
                Promoción Automática en Carrito
              </h2>
              <label className="flex items-center gap-2 text-xs text-[#ffffff] cursor-pointer">
                <input
                  type="checkbox"
                  checked={promoDraft.enabled}
                  onChange={(e) =>
                    setPromoDraft({ ...promoDraft, enabled: e.target.checked })
                  }
                  className="accent-[#d4a853]"
                />
                Promo activa
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                  className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3.5 py-2.5 text-sm text-[#ffffff]"
                />
              </div>
              <div>
                <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                  className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3.5 py-2.5 text-sm text-[#ffffff]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mono-label block text-[#9a9a9a] mb-1.5">
                  TÍTULO DEL BANNER
                </label>
                <input
                  type="text"
                  value={promoDraft.title}
                  onChange={(e) =>
                    setPromoDraft({ ...promoDraft, title: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3.5 py-2.5 text-sm text-[#ffffff]"
                />
              </div>
            </div>

            <div>
              <label className="mono-label block text-[#9a9a9a] mb-1.5">
                DESCRIPCIÓN DE LA PROMO
              </label>
              <input
                type="text"
                value={promoDraft.subtitle}
                onChange={(e) =>
                  setPromoDraft({ ...promoDraft, subtitle: e.target.value })
                }
                className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3.5 py-2.5 text-sm text-[#ffffff]"
              />
            </div>
          </div>

          {/* License Tiers */}
          <div className="grid gap-4 md:grid-cols-2">
            {licensesDraft.map((tier, idx) => (
              <div
                key={tier.id}
                className="studio-panel rounded-2xl p-6 space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="mono-label text-[#d4a853]">
                    NIVEL: {tier.id.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#9a9a9a]">Precio base $</span>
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
                      className="w-24 rounded-lg bg-[#1e1e1e] border border-[rgba(255,255,255,0.12)] px-2.5 py-1.5 text-sm font-bold text-[#d4a853]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mono-label block text-[#9a9a9a] mb-1">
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
                    className="w-full rounded-lg bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3 py-2 text-sm text-[#ffffff]"
                  />
                </div>

                <div>
                  <label className="mono-label block text-[#9a9a9a] mb-1">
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
                    className="w-full rounded-lg bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3 py-2 text-xs text-[#ffffff]"
                  />
                </div>

                <div>
                  <label className="mono-label block text-[#9a9a9a] mb-1">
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
                    className="w-full rounded-lg bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-3 py-2 text-xs text-[#ffffff]"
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
            className="btn-gold rounded-full px-8 py-3.5 text-sm cursor-pointer"
          >
            {saving ? "Guardando..." : "Guardar Licencias y Promo"}
          </button>
        </section>
      )}

      {/* TAB 3: PAYMENTS & CONTACT SETTINGS */}
      {tab === "settings" && (
        <section className="mt-8 max-w-3xl">
          <div className="studio-panel rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-[#ffffff]">
              Links de Cobro y Canales de Entrega
            </h2>

            <div>
              <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-4 py-2.5 text-sm text-[#ffffff]"
              />
            </div>

            <div>
              <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-4 py-2.5 text-sm text-[#ffffff]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                  className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-4 py-2.5 text-sm text-[#ffffff]"
                />
              </div>

              <div>
                <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                  className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-4 py-2.5 text-sm text-[#ffffff]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                  className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-4 py-2.5 text-sm text-[#ffffff]"
                />
              </div>

              <div>
                <label className="mono-label block text-[#9a9a9a] mb-1.5">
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
                  className="w-full rounded-xl bg-[#1e1e1e] border border-[rgba(255,255,255,0.1)] px-4 py-2.5 text-sm text-[#ffffff]"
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
                className="btn-gold rounded-full px-8 py-3.5 text-sm cursor-pointer"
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
