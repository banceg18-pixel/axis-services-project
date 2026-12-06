import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Symmetric encryption of secrets stored in the database (RDP passwords,
 * provider credentials): AES-256-GCM with the 32-byte key in
 * `DATA_ENCRYPTION_KEY` (64 hex characters).
 *
 * Stored format: `v1:<iv b64>:<tag b64>:<ciphertext b64>`.
 */

const SCHEME = "v1";

function key(): Buffer {
  const raw = process.env.DATA_ENCRYPTION_KEY;
  if (!raw || !/^[0-9a-fA-F]{64}$/.test(raw)) {
    throw new Error("DATA_ENCRYPTION_KEY must be 64 hex characters");
  }
  return Buffer.from(raw, "hex");
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [SCHEME, iv.toString("base64"), tag.toString("base64"), enc.toString("base64")].join(":");
}

export function decryptSecret(payload: string): string {
  const [scheme, ivB64, tagB64, dataB64] = payload.split(":");
  if (scheme !== SCHEME || !ivB64 || !tagB64 || dataB64 === undefined) {
    throw new Error("Unknown secret format");
  }
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(dataB64, "base64")), decipher.final()]).toString("utf8");
}
