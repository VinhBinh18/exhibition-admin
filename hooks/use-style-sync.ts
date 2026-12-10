import type { IStyleCostingSaveResponse } from "@/lib/api/style";
import { create } from "zustand";

export interface StyleSyncState {
  savedStyleFromStyleInfo: IStyleCostingSaveResponse | null;
  setSavedStyleFromStyleInfo: (data: IStyleCostingSaveResponse) => void;
  resetSavedStyleFromStyleInfo: () => void;
}

export const useStyleSync = create<StyleSyncState>((set) => ({
  savedStyleFromStyleInfo: null,
  setSavedStyleFromStyleInfo: (data) => set({ savedStyleFromStyleInfo: data }),
  resetSavedStyleFromStyleInfo: () => set({ savedStyleFromStyleInfo: null })
}));
