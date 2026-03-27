import type { UserRole } from "@/lib/types";

export function homeForRole(role: UserRole): string {
  switch (role) {
    case "student":
      return "/chat";
    case "parent":
      return "/parent";
    case "teacher":
    case "school_admin":
      return "/teacher/dashboard";
    case "district_admin":
      return "/district/overview";
    default:
      return "/";
  }
}
