export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  resume?: File;
  interviewStatus: 'not_started' | 'in_progress' | 'completed';
  currentQuestionIndex: number;
  answers: Answer[];
  finalScore?: number;
  summary?: string;
  startTime?: Date;
  endTime?: Date;
}

export interface Answer {
  questionId: string;
  question: string;
  answer: string;
  score: number;
  timeSpent: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Question {
  id: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // in seconds
}

export interface InterviewState {
  currentCandidate: Candidate | null;
  isInterviewActive: boolean;
  currentQuestion: Question | null;
  timeRemaining: number;
  isPaused: boolean;
  showWelcomeBackModal: boolean;
}

export interface CandidatesState {
  candidates: Candidate[];
  selectedCandidate: Candidate | null;
  searchTerm: string;
  sortBy: 'score' | 'name' | 'date';
  sortOrder: 'asc' | 'desc';
}