import type { DefaultSession } from "next-auth";
import type { UserRole } from "@/lib/types";

declare module "next-auth" {
  interface User {
    role?: UserRole;
    schoolId?: string;
    districtId?: string;
    grade?: number;
    mustChangePassword?: boolean;
  }
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: UserRole;
      schoolId: string;
      districtId: string;
      grade?: number;
      mustChangePassword?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: UserRole;
    schoolId?: string;
    districtId?: string;
    grade?: number;
    mustChangePassword?: boolean;
  }
}
