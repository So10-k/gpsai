import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/mongodb";
import { COL } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { UserDoc, UserRole } from "@/lib/types";
import { getJsonBody } from "@/lib/api-helpers";
import { hashPassword } from "@/lib/password";
import { isEmailDomainAllowed } from "@/lib/email-domains";
import { writeAuditLog } from "@/lib/audit";

const DISTRICT_ADMIN_CREATABLE: UserRole[] = [
  "student",
  "teacher",
  "school_admin",
  "parent",
];
const SCHOOL_ADMIN_CREATABLE: UserRole[] = ["student", "teacher", "parent"];

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = session.user.role;
  if (role !== "district_admin" && role !== "school_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await getDb();
  const districtId = new ObjectId(session.user.districtId);
  const filter =
    role === "district_admin"
      ? { districtId }
      : { districtId, schoolId: new ObjectId(session.user.schoolId) };
  const users = await db
    .collection<UserDoc>(COL.users)
    .find(filter)
    .project({ email: 1, name: 1, role: 1, schoolId: 1, isActive: 1 })
    .limit(1000)
    .toArray();
  return NextResponse.json({
    users: users.map((u) => ({
      id: u._id.toHexString(),
      email: u.email,
      name: u.name,
      role: u.role,
      schoolId: u.schoolId.toHexString(),
      isActive: u.isActive,
    })),
  });
}

type CreateBody = {
  email?: string;
  password?: string;
  name?: string;
  role?: UserRole;
  schoolId?: string;
  grade?: number;
};

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const actorRole = session.user.role;
  if (actorRole !== "district_admin" && actorRole !== "school_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await getJsonBody<CreateBody>(req)) ?? {};
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const name = body.name?.trim() ?? "";
  const role = body.role;
  const grade =
    typeof body.grade === "number" && !Number.isNaN(body.grade)
      ? body.grade
      : undefined;

  if (!email || !password || !name || !role) {
    return NextResponse.json(
      { error: "email, password, name, and role are required" },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "password must be at least 6 characters" },
      { status: 400 }
    );
  }
  if (!isEmailDomainAllowed(email)) {
    return NextResponse.json(
      { error: "email domain is not allowed for this deployment" },
      { status: 400 }
    );
  }

  const allowed =
    actorRole === "district_admin"
      ? DISTRICT_ADMIN_CREATABLE
      : SCHOOL_ADMIN_CREATABLE;
  if (!allowed.includes(role)) {
    return NextResponse.json(
      { error: "you cannot create users with this role" },
      { status: 403 }
    );
  }

  const db = await getDb();
  const sessionDistrictId = new ObjectId(session.user.districtId);
  let schoolId: ObjectId;

  if (actorRole === "district_admin") {
    const sid = body.schoolId?.trim();
    if (!sid) {
      return NextResponse.json(
        { error: "schoolId is required when creating users as district admin" },
        { status: 400 }
      );
    }
    try {
      schoolId = new ObjectId(sid);
    } catch {
      return NextResponse.json({ error: "invalid schoolId" }, { status: 400 });
    }
    const school = await db.collection(COL.schools).findOne({ _id: schoolId });
    const schDistrict = school && (school as { districtId?: ObjectId }).districtId;
    if (!school || !schDistrict?.equals(sessionDistrictId)) {
      return NextResponse.json({ error: "school not in your district" }, { status: 400 });
    }
  } else {
    schoolId = new ObjectId(session.user.schoolId);
  }

  const dup = await db.collection<UserDoc>(COL.users).findOne({ email });
  if (dup) {
    return NextResponse.json({ error: "a user with this email already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const doc: Omit<UserDoc, "_id"> = {
    email,
    passwordHash,
    name,
    role,
    schoolId,
    districtId: sessionDistrictId,
    grade: role === "student" ? grade : undefined,
    createdAt: new Date(),
    lastActive: new Date(),
    isActive: true,
    coppaConsent: { obtained: false },
    mustChangePassword: true,
  };

  const ins = await db.collection(COL.users).insertOne(doc);
  const performedBy = new ObjectId(session.user.id);
  await writeAuditLog({
    action: "CREATE user (admin)",
    performedBy,
    targetUserId: ins.insertedId,
    resourceType: "user",
    resourceId: ins.insertedId,
    ipAddress: req.headers.get("x-forwarded-for") || undefined,
    userAgent: req.headers.get("user-agent") || undefined,
    details: { email, role },
  });

  return NextResponse.json({
    user: {
      id: ins.insertedId.toHexString(),
      email,
      name,
      role,
      schoolId: schoolId.toHexString(),
    },
  });
}
