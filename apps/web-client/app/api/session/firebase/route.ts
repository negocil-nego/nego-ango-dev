import { firebaseSessionHandler } from "@nego-ango/web-core/server";
import { session } from "@/lib/session";

export const POST = firebaseSessionHandler(session);
