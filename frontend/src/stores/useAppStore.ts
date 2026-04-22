import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  user: { nama: string; role: string; hp: string } | null;
  setUser: (user: { nama: string; role: string; hp: string } | null) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      sidebarOpen: true,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    {
      name: 'koperasi-storage',
    }
  )
);