import { backendHandler } from "@nego-ango/web-core/server";
import { session } from "@/lib/session";

const handler = backendHandler(session);

export { handler as DELETE, handler as GET, handler as POST, handler as PUT };
