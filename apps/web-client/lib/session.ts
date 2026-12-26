import type { SessionOptions } from "@nego-ango/web-core/server";

export const session: SessionOptions = {
  cookieName: "nego_client_session",
  allowedPrefixes: ["client", "me"],
};
