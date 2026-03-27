import type { SpaceSettings } from "@/lib/types";

export const defaultSpaceSettings: SpaceSettings = {
  allowFileUploads: false,
  sessionTimeLimit: 0,
  language: "en",
  readingLevel: "auto",
  tone: "encouraging",
  maxResponseLength: 1024,
};
