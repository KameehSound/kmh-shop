export type LicenseTierId = "mp3" | "wav" | "stems" | "exclusive";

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
