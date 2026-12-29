import "server-only";
import { cookies } from "next/headers";

export async function getOwner() {
  return (await cookies()).get("owner")?.value ?? null;
}

export async function ensureOwner() {
  const store = await cookies();
  let id = store.get("owner")?.value;
  if (!id) {
    id = crypto.randomUUID();
    store.set("owner", id, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365, path: "/" });
  }
  return id;
}
