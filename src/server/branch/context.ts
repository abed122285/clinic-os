import type { BranchItem, Role, SessionPayload } from "@/lib/types";
import { branchesRepository, branchMembershipsRepository } from "@/server/data/repository";

export interface UserBranchContext {
  organizationId: string;
  userId: string;
  role: Role;
  isOrgWide: boolean;
  accessibleBranches: BranchItem[];
  currentBranch: BranchItem | null;
}

export class UnauthorizedBranchAccessError extends Error {
  constructor(message = "Unauthorized branch access") {
    super(message);
    this.name = "UnauthorizedBranchAccessError";
  }
}

export async function getUserBranchContext(
  session: SessionPayload,
  requestedBranchId?: string | null
): Promise<UserBranchContext> {
  const orgId = session.org;
  const userId = session.sub;
  const role = session.role;

  // 1. Fetch all active branches for organization
  const allActiveBranches = await branchesRepository.list(orgId, { isActive: true });

  let isOrgWide = false;
  let accessibleBranches: BranchItem[] = [];

  if (role === "owner" || role === "admin" || role === "analyst") {
    // Owners, Admins, and Analysts have organization-wide visibility
    isOrgWide = true;
    accessibleBranches = allActiveBranches;
  } else {
    // Staff role: restricted to assigned branches
    const memberships = await branchMembershipsRepository.listByUser(orgId, userId);
    if (memberships.length > 0) {
      const assignedBranchIds = new Set(memberships.map((m) => m.branchId));
      accessibleBranches = allActiveBranches.filter((b) => assignedBranchIds.has(b.id));
      isOrgWide = false;
    } else {
      // If organization has no branches or staff has no assignments yet (legacy mode), grant org-wide fallback
      if (allActiveBranches.length === 0) {
        isOrgWide = true;
        accessibleBranches = [];
      } else {
        // Staff has no assigned branches in a multi-branch org: restricted access
        isOrgWide = false;
        accessibleBranches = [];
      }
    }
  }

  // 2. Resolve requested branch
  let currentBranch: BranchItem | null = null;

  if (requestedBranchId && requestedBranchId !== "all") {
    const found = accessibleBranches.find((b) => b.id === requestedBranchId);
    if (!found) {
      // Check if it exists in the org at all (to distinguish IDOR from not-found)
      const branchInOrg = await branchesRepository.get(orgId, requestedBranchId);
      if (branchInOrg) {
        throw new UnauthorizedBranchAccessError(`User ${userId} does not have access to branch ${requestedBranchId}`);
      } else {
        throw new UnauthorizedBranchAccessError(`Branch ${requestedBranchId} not found in organization ${orgId}`);
      }
    }
    currentBranch = found;
  } else {
    // No specific branch requested or "all" requested
    if (isOrgWide) {
      currentBranch = null; // Represents "All Branches"
    } else {
      // Restricted staff cannot view "all branches" aggregate; default to their first accessible branch
      currentBranch = accessibleBranches[0] ?? null;
    }
  }

  return {
    organizationId: orgId,
    userId,
    role,
    isOrgWide,
    accessibleBranches,
    currentBranch,
  };
}

export function canAccessBranch(
  context: UserBranchContext,
  branchId: string | null | undefined
): boolean {
  if (!branchId) return context.isOrgWide;
  if (context.isOrgWide) {
    return context.accessibleBranches.some((b) => b.id === branchId);
  }
  return context.accessibleBranches.some((b) => b.id === branchId);
}
