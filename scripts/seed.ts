/**
 * Run: npm run seed
 * Loads .env then .env.local (same idea as Next.js). Override with MONGODB_URI=... npm run seed.
 * Creates default district, school, indexes, and bootstrap district admin if missing.
 */
import { resolve } from "path";
import { config as loadEnv } from "dotenv";
import { MongoClient, ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { COL } from "../lib/db/collections";
import { ensureIndexes } from "../lib/db/ensure-indexes";

loadEnv({ path: resolve(process.cwd(), ".env") });
loadEnv({ path: resolve(process.cwd(), ".env.local"), override: true });

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/gpsai";

const DEFAULT_ADMIN_EMAIL = "samuel.otten@greenwichschools.org";
const DEFAULT_ADMIN_PASSWORD = "samsam";
const DEFAULT_ADMIN_NAME = "Samuel Otten";

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();

  await ensureIndexes(db);

  let district = await db
    .collection(COL.districts)
    .findOne({ name: "Greenwich Public Schools" });
  if (!district) {
    const r = await db.collection(COL.districts).insertOne({
      name: "Greenwich Public Schools",
      createdAt: new Date(),
    });
    district = {
      _id: r.insertedId,
      name: "Greenwich Public Schools",
      createdAt: new Date(),
    };
  }
  const districtId = district._id as ObjectId;

  let school = await db
    .collection(COL.schools)
    .findOne({ districtId, name: "Central Middle School (Demo)" });
  if (!school) {
    const r = await db.collection(COL.schools).insertOne({
      name: "Central Middle School (Demo)",
      districtId,
      address: "Greenwich, CT",
      grades: ["6", "7", "8"],
      settings: {},
      createdAt: new Date(),
    });
    school = { _id: r.insertedId };
  }
  const schoolId = school._id as ObjectId;

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 12);
  const existingAdmin = await db.collection(COL.users).findOne({
    email: DEFAULT_ADMIN_EMAIL,
  });

  if (!existingAdmin) {
    await db.collection(COL.users).insertOne({
      email: DEFAULT_ADMIN_EMAIL,
      passwordHash,
      name: DEFAULT_ADMIN_NAME,
      role: "district_admin",
      schoolId,
      districtId,
      createdAt: new Date(),
      lastActive: new Date(),
      isActive: true,
      coppaConsent: { obtained: false },
      mustChangePassword: false,
    });
    console.log("Created bootstrap district admin:", DEFAULT_ADMIN_EMAIL);
  } else if (!existingAdmin.passwordHash) {
    await db.collection(COL.users).updateOne(
      { _id: existingAdmin._id },
      { $set: { passwordHash, mustChangePassword: false } }
    );
    console.log("Set password for existing user:", DEFAULT_ADMIN_EMAIL);
  } else {
    console.log("Bootstrap admin already present:", DEFAULT_ADMIN_EMAIL);
  }

  console.log(
    "Seed OK. districtId:",
    districtId.toHexString(),
    "schoolId:",
    schoolId.toHexString()
  );
  await client.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
