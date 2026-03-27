import type { ObjectId } from "mongodb";
import type { UserRole } from "@/lib/types";

const ROLE_ORDER: Record<UserRole, number> = {
  student: 0,
  parent: 1,
  teacher: 2,
  school_admin: 3,
  district_admin: 4,
};

export function hasRole(userRole: UserRole, min: UserRole): boolean {
  return ROLE_ORDER[userRole] >= ROLE_ORDER[min];
}

export function canAccessSchool(
  user: { role: UserRole; schoolId: ObjectId },
  schoolId: ObjectId
): boolean {
  if (user.role === "district_admin") return true;
  return user.schoolId.equals(schoolId);
}

export function canAccessDistrict(user: { role: UserRole }): boolean {
  return user.role === "district_admin";
}

export function isTeacherLike(role: UserRole): boolean {
  return (
    role === "teacher" ||
    role === "school_admin" ||
    role === "district_admin"
  );
}

export function isAdminLike(role: UserRole): boolean {
  return role === "school_admin" || role === "district_admin";
}
