export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export const COMPANIES = [
  'Google',
  'Amazon',
  'Microsoft',
  'Uber',
  'Atlassian',
  'Flipkart',
  'PhonePe',
  'Razorpay',
  'CRED',
  'BrowserStack',
  'Meesho',
  'Dream11',
  'Stripe',
] as const;
export type Company = (typeof COMPANIES)[number];

export interface CodeExample {
  title: string;
  language: string;
  code: string;
  explanation?: string;
}

export interface InterviewQuestion {
  question: string;
  answer: string;
  followUps?: string[];
  crossQuestions?: string[];
  companyTags?: Company[];
  difficulty?: QuestionDifficulty;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface ExternalResource {
  title: string;
  url: string;
  source: string;
  description?: string;
}

export interface Topic {
  slug: string;
  title: string;
  category: string;
  subcategory?: string;
  difficulty: Difficulty;
  estimatedReadMinutes: number;
  tags: string[];
  companies?: Company[];
  frequentlyAsked?: boolean;

  overview: string;
  theory: string;
  diagram?: string;
  examples?: CodeExample[];
  productionExample?: string;
  commonMistakes?: string[];
  bestPractices?: string[];
  tradeoffs?: string[];
  debugging?: string;
  optimization?: string;
  security?: string;
  scalability?: string;

  interviewQuestions: InterviewQuestion[];
  cheatSheet?: string;
  flashcards?: Flashcard[];
  quiz?: QuizQuestion[];
  revisionSummary?: string;

  relatedTopics?: string[];
  externalResources?: ExternalResource[];
}

export interface DeepDiveSection {
  title: string;
  content: string;
  diagram?: string;
}

export interface ProjectDeepDive {
  slug: string;
  title: string;
  role: string;
  company: string;
  period: string;
  tagline: string;
  summary: string;
  techStack: string[];
  keyResults: string[];
  architectureDiagram: string;
  deepDiveSections: DeepDiveSection[];
  tradeoffs?: string[];
  possibleImprovements?: string[];
  interviewQuestions: InterviewQuestion[];
  externalResources?: ExternalResource[];
}

export interface NavSection {
  slug: string;
  label: string;
  icon?: string;
  topics: NavTopicRef[];
}

export interface NavTopicRef {
  slug: string;
  title: string;
}
