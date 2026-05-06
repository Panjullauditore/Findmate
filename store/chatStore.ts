import { create } from "zustand";

interface ChatState {
  unreadCount: number;
  increment: () => void;
  setCount: (count: number) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  unreadCount: 0,
  increment: () => set((state) => ({ unreadCount: state.unreadCount + 1 })),
  setCount: (count) => set({ unreadCount: count }),
  reset: () => set({ unreadCount: 0 }),
}));
