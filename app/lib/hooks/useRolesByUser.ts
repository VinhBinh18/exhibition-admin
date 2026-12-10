import { useCallback } from "react";

export function useRolesByUser() {
  const hasPermission = useCallback(() => true, []);

  return {
    userRoles: [] as Array<{ DivisionJson?: unknown; permissions: never[] }>,
    isLoading: false,
    isSuccess: true,
    error: null,
    refetch: async () => undefined,
    getResourcePermissions: () => ({}),
    hasPermission,
    getAllPermissions: () => ({}),
    getUserRolesWithPermissions: () => [],
  };
}
