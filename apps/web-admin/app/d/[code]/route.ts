import { fileHandler } from "@nego-ango/web-core/server";
import { session } from "@/lib/session";

export const GET = fileHandler(session);
