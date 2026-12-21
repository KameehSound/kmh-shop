export type LicenseTierId = "mp3" | "wav" | "stems" | "exclusive";

export type BeatSection = "urbano" | "rock-indie";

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
  section?: BeatSection;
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

export interface PaymentSettings {
  mercadoPagoUrl: string;
  paypalUrl: string;
  whatsappNumber: string;
  instagramUrl: string;
  contactEmail: string;
  currencyLabel: string;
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

const ROCK_INDIE_GENRE_REGEX =
  /rock|indie|punk|shoegaze|dream\s*pop|alt|alternative|grunge|band|guitar|ac[uú]stic/i;

export function getBeatSection(beat: Pick<Beat, "section" | "genre">): BeatSection {
  if (beat.section === "rock-indie" || beat.section === "urbano") {
    return beat.section;
  }
  if (beat.genre && ROCK_INDIE_GENRE_REGEX.test(beat.genre)) {
    return "rock-indie";
  }
  return "urbano";
}

export const BEAT_SECTIONS_META: Record<
  BeatSection,
  {
    id: BeatSection;
    code: string;
    label: string;
    shortLabel: string;
    tagline: string;
    description: string;
    suggestedGenres: string[];
  }
> = {
  urbano: {
    id: "urbano",
    code: "SECTOR 01",
    label: "Urbano & Trap",
    shortLabel: "Urbano",
    tagline: "Trap · Drill · R&B · Emotional · 808",
    description:
      "808s profundos, baterías modernas y texturas nocturnas listas para barras y melodías urbanas.",
    suggestedGenres: ["Trap", "Drill", "R&B", "Emotional", "Reggaetón", "Boombap"],
  },
  "rock-indie": {
    id: "rock-indie",
    code: "SECTOR 02",
    label: "Rock & Indie",
    shortLabel: "Rock & Indie",
    tagline: "Indie Rock · Alt Rock · Post-Punk · Dream Pop",
    description:
      "Guitarras orgánicas, bajos con carácter, baterías vivas y atmósferas analógicas sin cruzar con el catálogo urbano.",
    suggestedGenres: [
      "Indie Rock",
      "Alt Rock",
      "Post-Punk",
      "Dream Pop",
      "Bedroom Indie",
      "Shoegaze",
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
