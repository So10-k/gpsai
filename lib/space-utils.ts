import { customAlphabet } from "nanoid";
import QRCode from "qrcode";
import { env } from "@/lib/env";

const codeAlphabet = customAlphabet(
  "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
  6
);

export function generateJoinCode(): string {
  return codeAlphabet();
}

export async function makeQrDataUrl(joinUrl: string): Promise<string> {
  return QRCode.toDataURL(joinUrl, { margin: 1, width: 256 });
}

export function joinUrlForSpace(spaceId: string, code: string): string {
  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  return `${base}/student/spaces/join?code=${encodeURIComponent(code)}&space=${spaceId}`;
}
