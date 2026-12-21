import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "kmh_admin_session";
const DEFAULT_ADMIN_PASSWORD = "kameeh-admin-2026";

export function getAdminPassword(): { password: string; isDefault: boolean } {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    return { password: envPass, isDefault: false };
  }
  return { password: DEFAULT_ADMIN_PASSWORD, isDefault: true };
}

function getSigningSecret(): string {
  const { password } = getAdminPassword();
  return process.env.ADMIN_SESSION_SECRET || `kmh-studio-secret::${password}`;
}

export function createAdminToken(): string {
  const payload = "kmh-admin-authorized-v1";
  const hmac = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${hmac}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = createAdminToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(session);
}
