import { useAuthStore } from '@/stores/authStore';
import type { Role } from '@gymflow/shared';

export function useAuth() {
  const { user, isAuthenticated, login, logout, updateUser } = useAuthStore();

  const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ORG_ADMIN';
  const isBranchOwner = user?.role === 'BRANCH_OWNER';
  const isTrainer = user?.role === 'TRAINER';
  const isMember = user?.role === 'MEMBER';

  const isAuthorized = (roles: Role[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const hasManagementAccess = isAdmin || isBranchOwner;
  const hasTrainerAccess = hasManagementAccess || isTrainer;

  return {
    user,
    isAuthenticated,
    isAdmin,
    isBranchOwner,
    isTrainer,
    isMember,
    hasManagementAccess,
    hasTrainerAccess,
    isAuthorized,
    login,
    logout,
    updateUser,
  };
}
