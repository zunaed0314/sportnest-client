import dns from "node:dns";
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const createAuthInstance = (client: MongoClient) => {
  const db = client.db("sportnest");
  const baseURL = (
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");

  return betterAuth({
    baseURL,
    ...(process.env.BETTER_AUTH_SECRET
      ? { secret: process.env.BETTER_AUTH_SECRET }
      : {}),
    database: mongodbAdapter(db, {
      client,
    }),
    emailAndPassword: {
      enabled: true,
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      },
    },
    session: {
      cookieCache: {
        enabled: true,
        strategy: "jwt",
        maxAge: 7 * 24 * 60 * 60,
      },
    },
    plugins: [jwt()],
  });
};

type AuthInstance = ReturnType<typeof createAuthInstance>;

const globalForAuth = globalThis as typeof globalThis & {
  __sportnestMongoClient?: MongoClient;
  __sportnestMongoPromise?: Promise<MongoClient>;
  __sportnestAuth?: AuthInstance;
};

const resetAuthCache = () => {
  globalForAuth.__sportnestMongoClient = undefined;
  globalForAuth.__sportnestMongoPromise = undefined;
  globalForAuth.__sportnestAuth = undefined;
};

async function getConnectedClient(): Promise<MongoClient> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  if (!globalForAuth.__sportnestMongoPromise) {
    const client = new MongoClient(mongoUri, {
      maxPoolSize: 5,
      maxIdleTimeMS: 60_000,
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000,
    });

    client.on("topologyClosed", () => {
      if (globalForAuth.__sportnestMongoClient === client) {
        resetAuthCache();
      }
    });

    globalForAuth.__sportnestMongoClient = client;
    globalForAuth.__sportnestMongoPromise = client
      .connect()
      .then(() => client)
      .catch((err) => {
        resetAuthCache();
        void client.close().catch(() => {});
        throw err;
      });
  }

  return globalForAuth.__sportnestMongoPromise;
}

export async function getAuth(): Promise<AuthInstance> {
  const client = await getConnectedClient();

  if (!globalForAuth.__sportnestAuth) {
    globalForAuth.__sportnestAuth = createAuthInstance(client);
  }

  return globalForAuth.__sportnestAuth;
}