export type LicenseTierId = "mp3" | "wav" | "stems" | "exclusive";

export type BeatRoom = "trap" | "rnb" | "indie-rock";

export interface LicenseTier {
  id: LicenseTierId;
  name: string;
  shortName: string;
  badge?: string;
  defaultPrice: number;
  filesIncluded: string;
  streamsLimit: string;
  features: string[];
  isExclusive?: boolean;
}

export interface Beat {
  id: string;
  title: string;
  bpm: number;
  key: string;
  genre: string;
  room?: BeatRoom;
  tags: string[];
  audioUrl: string;
  coverUrl: string;
  featured?: boolean;
  soldOut?: boolean;
  exclusiveOnly?: boolean;
  prices?: Partial<Record<LicenseTierId, number>>;
  createdAt: string;
}

export interface PromoConfig {
  enabled: boolean;
  buyCount: number;
  freeCount: number;
  title: string;
  subtitle: string;
  appliesToExclusive: boolean;
}

export interface MexicoClabeSettings {
  enabled: boolean;
  clabe: string;
  bankName: string;
  beneficiary: string;
}

export interface PaymentSettings {
  mercadoPagoUrl: string;
  paypalUrl: string;
  whatsappNumber: string;
  instagramUrl: string;
  contactEmail: string;
  currencyLabel: string;
  mexicoClabe?: MexicoClabeSettings;
}

export interface PortfolioItem {
  id: string;
  title: string;
  role: string;
  views: string;
  videoId: string;
  featured?: boolean;
}

export interface CatalogData {
  beats: Beat[];
  licenses: LicenseTier[];
  promo: PromoConfig;
  settings: PaymentSettings;
  portfolio: PortfolioItem[];
}

export interface CartItem {
  beatId: string;
  licenseId: LicenseTierId;
}

const INDIE_ROCK_REGEX =
  /indie|rock|punk|shoegaze|dream\s*pop|alt|alternative|grunge|band|guitar|ac[uú]stic/i;
const RNB_REGEX = /r&b|rnb|soul|emotional|melodic|smooth/i;

export function getBeatRoom(beat: Pick<Beat, "room" | "genre">): BeatRoom {
  if (
    beat.room === "trap" ||
    beat.room === "rnb" ||
    beat.room === "indie-rock"
  ) {
    return beat.room;
  }
  const g = beat.genre || "";
  if (INDIE_ROCK_REGEX.test(g)) return "indie-rock";
  if (RNB_REGEX.test(g)) return "rnb";
  return "trap";
}

export const BEAT_ROOMS_ORDER: BeatRoom[] = ["trap", "rnb", "indie-rock"];

export const BEAT_ROOMS_META: Record<
  BeatRoom,
  {
    id: BeatRoom;
    label: string;
    subtitle: string;
    emptyTitle: string;
    emptyDescription: string;
    defaultGenre: string;
    defaultBpm: number;
    defaultKey: string;
    suggestedGenres: string[];
  }
> = {
  trap: {
    id: "trap",
    label: "Trap",
    subtitle: "Trap · Drill · 808",
    emptyTitle: "SALA TRAP & DRILL",
    emptyDescription:
      "Nuevos beats de Trap y Drill en preparación. También podés encargar un beat exclusivo hecho a medida.",
    defaultGenre: "Trap",
    defaultBpm: 138,
    defaultKey: "C# Minor",
    suggestedGenres: ["Trap", "Drill", "Hard Trap", "Dark Trap", "Club"],
  },
  rnb: {
    id: "rnb",
    label: "R&B",
    subtitle: "R&B · Melodic · Smooth",
    emptyTitle: "SALA R&B & MELODIC",
    emptyDescription:
      "Nuevos instrumentales de R&B y Melodic en preparación, aislados del resto del catálogo.",
    defaultGenre: "R&B",
    defaultBpm: 98,
    defaultKey: "A Minor",
    suggestedGenres: ["R&B", "Emotional", "Melodic", "Neo Soul", "Late Night"],
  },
  "indie-rock": {
    id: "indie-rock",
    label: "Indie / Rock",
    subtitle: "Indie Rock · Alt · Guitarras",
    emptyTitle: "SALA EXCLUSIVA INDIE / ROCK",
    emptyDescription:
      "Sala 100% separada del catálogo urbano: acá solo suenan guitarras, bajos orgánicos y baterías de Indie & Rock sin cruzarse nunca con Trap.",
    defaultGenre: "Indie Rock",
    defaultBpm: 124,
    defaultKey: "E Major",
    suggestedGenres: [
      "Indie Rock",
      "Alt Rock",
      "Post-Punk",
      "Dream Pop",
      "Bedroom Indie",
    ],
  },
};

export function getBeatLicensePrice(
  beat: Beat,
  license: LicenseTier
): number {
  const custom = beat.prices?.[license.id];
  if (typeof custom === "number" && !Number.isNaN(custom) && custom >= 0) {
    return custom;
  }
  return license.defaultPrice;
}
