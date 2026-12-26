import type { SessionOptions } from "@nego-ango/web-core/server";

export const session: SessionOptions = {
  cookieName: "nego_admin_session",
  requiredRole: "ADMIN",
  allowedPrefixes: ["admin", "client", "me"],
};
