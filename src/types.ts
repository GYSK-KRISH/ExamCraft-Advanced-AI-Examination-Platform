export type ExamType = 'JEE' | 'NEET' | 'CUET' | 'NDA' | 'CBSE';

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOption: number;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  concept: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  type: ExamType;
  duration: number; // minutes
  questions?: Question[];
}

export interface Attempt {
  id: string;
  userId: string;
  examId: string;
  score: number;
  startTime: string;
  endTime?: string;
}

export interface AnalyticsData {
  conceptScore: number;
  speedScore: number;
  accuracyScore: number;
  staminaScore: number;
  precisionScore: number;
  predictedRank: number | null;
  weaknessData: Record<string, number>;
  revisionMetrics: {
    totalQuestions: number;
    completedTopics: string[];
    priorityTopics: string[];
  };
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  analytics?: AnalyticsData;
}
