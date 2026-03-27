import { NextResponse } from "next/server";
import { getClientPromise } from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await getClientPromise();
    await client.db().command({ ping: 1 });
    return NextResponse.json({ ok: true, db: "connected" });
  } catch {
    return NextResponse.json(
      { ok: true, db: "unavailable", note: "Set MONGODB_URI for full check" },
      { status: 200 }
    );
  }
}
