import mongoose from "mongoose";
import { withLimit } from "./with-limit";

const CONNECT_LIMIT_MS = 10_000;

// Kept on globalThis so dev reloads and warm serverless calls share one connection.
const store = globalThis as typeof globalThis & {
  saafproofDb?: Promise<typeof mongoose>;
};

export async function connectDb(): Promise<typeof mongoose> {
  if (!store.saafproofDb) {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DATABASE;
    if (!uri || !dbName) {
      throw new Error("MONGODB_URI or MONGODB_DATABASE is missing");
    }
    store.saafproofDb = mongoose
      .connect(uri, { dbName, serverSelectionTimeoutMS: 8000 })
      .catch((error) => {
        // Forget the failed attempt so the next request can try again.
        store.saafproofDb = undefined;
        throw error;
      });
  }
  // The driver's own timeout does not cover a stuck DNS lookup.
  return withLimit(store.saafproofDb, CONNECT_LIMIT_MS);
}
