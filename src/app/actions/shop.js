"use server";

import { readDb } from "@/lib/store";

/** Public catalogue for the parts shop and service kit pages. */
export async function getCatalog() {
  const db = await readDb();
  return { parts: db.cms.parts, packages: db.cms.packages };
}
