import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ResumeState {
  rawText: string;
  fileName: string | null;
  acceptedFixIds: Record<string, boolean>;
  setResumeText: (text: string, fileName?: string) => void;
  clearResume: () => void;
  toggleFix: (id: string) => void;
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set) => ({
      rawText: '',
      fileName: null,
      acceptedFixIds: {},

      setResumeText: (text, fileName) =>
        set({ rawText: text, fileName: fileName ?? null, acceptedFixIds: {} }),

      clearResume: () => set({ rawText: '', fileName: null, acceptedFixIds: {} }),

      toggleFix: (id) =>
        set((s) => ({ acceptedFixIds: { ...s.acceptedFixIds, [id]: !s.acceptedFixIds[id] } })),
    }),
    { name: 'sde2-prep-resume' },
  ),
);
