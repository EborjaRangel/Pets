import { createHash, randomBytes } from "crypto";

export function createConsentToken() {
  const token = randomBytes(32).toString("hex");
  return {
    token,
    hash: hashConsentToken(token),
    expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
  };
}

export function hashConsentToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
