import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  geminiApiKey: string;
  reveApiKey: string;
  setGeminiApiKey: (key: string) => void;
  setReveApiKey: (key: string) => void;
  freeImagesGenerated: number;
  maxFreeImages: number;
  incrementFreeImages: () => void;
  resetFreeImages: () => void;
  user: any | null;
  setUser: (user: any | null) => void;
}

export const useStore = create<UserState>()(
  persist(
    (set) => ({
      isDarkMode: true,
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      geminiApiKey: '',
      reveApiKey: '',
      setGeminiApiKey: (key) => set({ geminiApiKey: key }),
      setReveApiKey: (key) => set({ reveApiKey: key }),
      freeImagesGenerated: 0,
      maxFreeImages: 2, // 2 free initially, watch ads for 3 more -> 5
      incrementFreeImages: () => set((state) => ({ freeImagesGenerated: state.freeImagesGenerated + 1 })),
      resetFreeImages: () => set({ freeImagesGenerated: 0 }),
      user: null,
      setUser: (user) => set({ user }),
    }),
    {
      name: 'sunokartel-storage',
    }
  )
);
