
import { requireUser } from "./auth";

export async function requireAdminPage() {
  return await requireUser(true);
}
