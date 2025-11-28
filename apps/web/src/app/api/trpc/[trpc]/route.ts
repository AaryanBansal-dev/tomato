import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@tomato/api/routers/index";
import { createContext } from "@tomato/api/context";
import { NextRequest } from "next/server";

function handler(req: NextRequest) {
	return fetchRequestHandler({
		endpoint: "/api/trpc",
		req: req as any,
		router: appRouter,
		createContext: () => createContext(req as any),
	});
}
export { handler as GET, handler as POST };
