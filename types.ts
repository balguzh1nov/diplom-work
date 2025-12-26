export enum Page {
  LANDING = 'landing',
  DASHBOARD = 'dashboard',
  TUTOR = 'tutor',
  ROADMAP = 'roadmap',
  STATS = 'stats',
  PLAYGROUND = 'playground'
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  image: string;
}
