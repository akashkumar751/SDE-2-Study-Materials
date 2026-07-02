export interface Note {
  topicSlug: string;
  text: string;
  updatedAt: number;
}

export interface ProgressState {
  completedTopics: Record<string, boolean>;
  bookmarks: Record<string, boolean>;
  favorites: Record<string, boolean>;
  notes: Record<string, Note>;
  recentlyVisited: string[];
  streak: {
    current: number;
    longest: number;
    lastVisitDate: string | null;
  };
  quizScores: Record<string, { correct: number; total: number; lastAttempt: number }>;
}
