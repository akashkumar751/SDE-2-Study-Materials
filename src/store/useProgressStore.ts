import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProgressState } from '@/types/progress';

interface ProgressActions {
  toggleCompleted: (slug: string) => void;
  toggleBookmark: (slug: string) => void;
  toggleFavorite: (slug: string) => void;
  setNote: (slug: string, text: string) => void;
  visitTopic: (slug: string) => void;
  recordQuizScore: (slug: string, correct: number, total: number) => void;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / msPerDay);
}

const initialState: ProgressState = {
  completedTopics: {},
  bookmarks: {},
  favorites: {},
  notes: {},
  recentlyVisited: [],
  streak: { current: 0, longest: 0, lastVisitDate: null },
  quizScores: {},
};

export const useProgressStore = create<ProgressState & ProgressActions>()(
  persist(
    (set) => ({
      ...initialState,

      toggleCompleted: (slug) =>
        set((s) => ({
          completedTopics: { ...s.completedTopics, [slug]: !s.completedTopics[slug] },
        })),

      toggleBookmark: (slug) =>
        set((s) => ({ bookmarks: { ...s.bookmarks, [slug]: !s.bookmarks[slug] } })),

      toggleFavorite: (slug) =>
        set((s) => ({ favorites: { ...s.favorites, [slug]: !s.favorites[slug] } })),

      setNote: (slug, text) =>
        set((s) => ({
          notes: { ...s.notes, [slug]: { topicSlug: slug, text, updatedAt: Date.now() } },
        })),

      visitTopic: (slug) =>
        set((s) => {
          const recentlyVisited = [slug, ...s.recentlyVisited.filter((x) => x !== slug)].slice(
            0,
            10,
          );

          const today = todayStr();
          let { current, longest, lastVisitDate } = s.streak;
          if (lastVisitDate !== today) {
            if (lastVisitDate && daysBetween(lastVisitDate, today) === 1) {
              current += 1;
            } else if (!lastVisitDate || daysBetween(lastVisitDate, today) !== 0) {
              current = 1;
            }
            longest = Math.max(longest, current);
            lastVisitDate = today;
          }

          return { recentlyVisited, streak: { current, longest, lastVisitDate } };
        }),

      recordQuizScore: (slug, correct, total) =>
        set((s) => ({
          quizScores: {
            ...s.quizScores,
            [slug]: { correct, total, lastAttempt: Date.now() },
          },
        })),
    }),
    { name: 'sde2-prep-progress' },
  ),
);
