import { GridFSBucket, ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";

export async function getGridFS(): Promise<GridFSBucket> {
  const db = await getDb();
  return new GridFSBucket(db, { bucketName: "gpsai" });
}

export async function uploadBuffer(
  filename: string,
  data: Buffer,
  contentType: string
): Promise<ObjectId> {
  const bucket = await getGridFS();
  const id = new ObjectId();
  const stream = bucket.openUploadStreamWithId(id, filename, {
    metadata: { contentType },
  });
  await new Promise<void>((resolve, reject) => {
    stream.on("finish", () => resolve());
    stream.on("error", reject);
    stream.end(data);
  });
  return id;
}
