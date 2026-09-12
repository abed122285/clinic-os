import type { StoredUser } from "../data/seed";
import { getUserById } from "../data/seed";
import { can, type Permission } from "./permissions";
import { getSession } from "./session";

export type GateResult =
  | { ok: true; user: StoredUser }
  | { ok: false; status: 401 | 403 };

export async function requireUserWith(permission: Permission): Promise<GateResult> {
  const session = await getSession();
  if (!session) return { ok: false, status: 401 };
  const user = (await getUserById(session.sub));
  if (!user) return { ok: false, status: 401 };
  if (!can(user.role, permission)) return { ok: false, status: 403 };
  return { ok: true, user };
}
