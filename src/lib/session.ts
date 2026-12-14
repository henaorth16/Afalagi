import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ELEVATED_ROLES = new Set(["MODERATOR", "ADMIN"]);

/**
 * Retrieves the current Better Auth session from incoming request headers.
 */
export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Checks whether a user owns a missing-person case or holds an elevated moderation role.
 */
export async function canManageCase(userId: string, reporterId: string) {
  if (userId === reporterId) return true;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  return user ? ELEVATED_ROLES.has(user.role) : false;
}
