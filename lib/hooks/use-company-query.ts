"use client";

import { useQuery } from "@tanstack/react-query";
import { AllQueryKey } from "../utils/query-key";
import { wfxLibraryApi } from "../api/wfx-library";

export function useCompanyQuery(enabled = true, mine?: boolean) {
  const { data, isLoading, error } = useQuery({
    queryKey: mine === undefined ? AllQueryKey.GET_COMPANY : [...AllQueryKey.GET_COMPANY, { mine }],
    queryFn: async () => {
      const response = await wfxLibraryApi.getCompany(mine);

      return response?.data
    },
    enabled,
  });

  return { options: data || [], isLoading, error };
}