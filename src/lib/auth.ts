import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/types/contracts";

/**
 * AuthAdapter abstraction.
 *
 * Phase 0 (Current Skeleton): returns a seeded demo user so the vertical slice
 * works immediately without login setup.
 *
 * Milestone 4 (Study Goal): replace `DemoAuthAdapter` with a lightweight
 * cookie/session adapter supporting REQUESTER vs OPERATOR login, while keeping
 * this interface stable for future enterprise SSO / Auth.js integration.
 */
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthAdapter {
  getCurrentUser(): Promise<SessionUser>;
}

class DemoAuthAdapter implements AuthAdapter {
  async getCurrentUser(): Promise<SessionUser> {
    const user = await prisma.user.upsert({
      where: { email: "requester@example.local" },
      update: {},
      create: {
        email: "requester@example.local",
        name: "Demo Requester",
        role: "REQUESTER",
      },
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: (user.role as UserRole) || "REQUESTER",
    };
  }
}

export const authAdapter: AuthAdapter = new DemoAuthAdapter();

export function isOperator(user: SessionUser): boolean {
  return user.role === "OPERATOR";
}
