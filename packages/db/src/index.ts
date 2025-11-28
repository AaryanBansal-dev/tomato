import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

// To work in edge environments (Cloudflare Workers, Vercel Edge, etc.), enable querying over fetch
// neonConfig.poolQueryViaFetch = true

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
	throw new Error(
		"Missing DATABASE_URL environment variable. Set DATABASE_URL to your Neon/Postgres connection string."
	);
}

const sql = neon(databaseUrl);
export const db = drizzle(sql);

export * from "./schema/auth";
export * from "./schema/restaurant";
