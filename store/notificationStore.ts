import { create } from "zustand";

interface NotificationState {
  unreadCount: number;
  increment: () => void;
  setCount: (count: number) => void;
  reset: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  unreadCount: 0,
  increment: () => set((state) => ({ unreadCount: state.unreadCount + 1 })),
  setCount: (count) => set({ unreadCount: count }),
  reset: () => set({ unreadCount: 0 }),
}));
