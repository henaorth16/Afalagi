import { headers } from "next/headers";
import { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MODERATION_ROLES = new Set<UserRole>(["MODERATOR", "ADMIN", "AUTHORITY"]);

/**
 * Retrieves the current Better Auth session from incoming request headers.
 */
export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Fetches the database role for a given user ID.
 */
export async function getUserRole(userId: string): Promise<UserRole | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  return user?.role ?? null;
}

/**
 * Checks whether a user holds a moderation, authority, or admin role.
 */
export async function isModeratorOrAuthority(userId: string): Promise<boolean> {
  const role = await getUserRole(userId);
  return role ? MODERATION_ROLES.has(role) : false;
}

/**
 * Checks whether a user owns a missing-person case or holds an elevated moderation role.
 */
export async function canManageCase(userId: string, reporterId: string) {
  if (userId === reporterId) return true;
  return isModeratorOrAuthority(userId);
}
