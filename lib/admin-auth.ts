import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "kmh_admin_session";

// Scrypt parameters and hash for Kameeh's configured studio password (never stored in plaintext)
const BUILTIN_SALT = "071e21695fa586ee24807c6e08f51964";
const BUILTIN_SCRYPT_HEX =
  "1dfb9d6ecfeb2ea16868278413cc668e68c9657662b8653a7b60aedb177b539f";

export function verifyAdminPassword(candidate: string): boolean {
  if (!candidate) return false;

  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    const a = Buffer.from(candidate);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  try {
    const derived = crypto.scryptSync(candidate, BUILTIN_SALT, 32, {
      N: 32768,
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    });
    const expected = Buffer.from(BUILTIN_SCRYPT_HEX, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function getSigningSecret(): string {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `kmh-studio-secret::${envPass || BUILTIN_SCRYPT_HEX}`
  );
}

export function createAdminToken(): string {
  const payload = "kmh-admin-authorized-v2";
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
