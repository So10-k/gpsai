import { MongoClient, Db } from "mongodb";

function getUri(): string {
  return process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/gpsai";
}

let clientPromise: Promise<MongoClient> | undefined;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function createClient(): Promise<MongoClient> {
  const client = new MongoClient(getUri(), { maxPoolSize: 10 });
  return client.connect();
}

export function getClientPromise(): Promise<MongoClient> {
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = createClient();
    }
    return global._mongoClientPromise;
  }
  if (!clientPromise) {
    clientPromise = createClient();
  }
  return clientPromise;
}

export async function getDb(): Promise<Db> {
  const c = await getClientPromise();
  return c.db();
}
