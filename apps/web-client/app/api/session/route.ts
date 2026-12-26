import { sessionHandlers } from "@nego-ango/web-core/server";
import { session } from "@/lib/session";

export const { POST, PUT, DELETE } = sessionHandlers(session);
