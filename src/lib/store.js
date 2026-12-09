// Server-only data access. Deliberately not a "use server" file: nothing here is
// callable from the browser.
import "server-only";
import fs from "fs/promises";
import path from "path";

const dbPath = path.join(process.cwd(), "src/data/db.json");

export async function readDb() {
  return JSON.parse(await fs.readFile(dbPath, "utf-8"));
}
