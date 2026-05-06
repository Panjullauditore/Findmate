import { create } from "zustand";

interface FilterState {
  gameId: string | null;
  rankId: string | null;
  roleIds: string[];
  playTime: [number, number]; // [start hour, end hour] like [18, 24] for 6PM-12AM
  minRating: number;
  
  setGameId: (id: string | null) => void;
  setRankId: (id: string | null) => void;
  toggleRole: (id: string) => void;
  setPlayTime: (time: [number, number]) => void;
  setMinRating: (rating: number) => void;
  reset: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  gameId: null,
  rankId: null,
  roleIds: [],
  playTime: [0, 24],
  minRating: 0,

  setGameId: (id) => set({ gameId: id, rankId: null, roleIds: [] }),
  setRankId: (id) => set({ rankId: id }),
  toggleRole: (id) =>
    set((state) => ({
      roleIds: state.roleIds.includes(id)
        ? state.roleIds.filter((roleId) => roleId !== id)
        : [...state.roleIds, id],
    })),
  setPlayTime: (time) => set({ playTime: time }),
  setMinRating: (rating) => set({ minRating: rating }),
  reset: () =>
    set({
      gameId: null,
      rankId: null,
      roleIds: [],
      playTime: [0, 24],
      minRating: 0,
    }),
}));
