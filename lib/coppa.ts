/** Approximate: under 13 requires COPPA consent before full platform use. */
export function needsCoppaConsent(grade: number | undefined): boolean {
  if (grade === undefined || grade === null) return false;
  return grade <= 5;
}

export function isCoppaBlocked(user: {
  grade?: number;
  coppaConsent?: { obtained: boolean };
  role: string;
}): boolean {
  if (user.role !== "student") return false;
  if (!needsCoppaConsent(user.grade)) return false;
  return !user.coppaConsent?.obtained;
}
