import type { SpaceDoc } from "@/lib/types";

/**
 * First assistant turn in a new Space session — frames goals and invites the student in.
 */
export function buildSpaceOpeningMessage(space: SpaceDoc): string {
  const subject = space.subjectArea?.trim() || "this topic";
  const grade = space.gradeLevel?.trim() || "your level";
  const desc = space.description?.trim();
  const descLine =
    desc && desc.length > 0
      ? `\n\nAbout this space: ${desc.length > 400 ? `${desc.slice(0, 400)}…` : desc}`
      : "";

  return `Hi! Welcome to "${space.title}". We're here to work on ${subject} (about ${grade}).${descLine}

To get started, you can:
• Ask a question about something confusing
• Share a problem or prompt you're working on
• Say what you want to practice or understand better

What would you like to focus on first?`;
}
