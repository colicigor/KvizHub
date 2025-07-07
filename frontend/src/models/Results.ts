export interface MyResults {
  attemptId: number;
  quizId: number;
  quizTitle: string;
  categoryName: string;
  startedAt: string;
  submittedAt?: string;
  durationSeconds?: number;
  scorePercent?: number;
  correctCount?: number;
  totalCount?: number;
}

export interface ResultDetail extends MyResults {
  questionResults: QuestionResult[];
}

export interface LeaderboardEntry {
  position: number;
  username: string;
  avatarUrl?: string;
  scorePercent: number;
  durationSeconds: number;
  submittedAt: string;
  isCurrentUser?: boolean; // tolerantno, u slučaju da backend doda ovo
}

export interface QuestionResult {
  questionId: number;
  questionText: string;
  questionType: string;
  correctOptionIds: number[] | null;
  selectedOptionIds: number[] | null;
  correctTextAnswer: string | null;
  selectedTextAnswer: string | null;
  isCorrect: boolean;
}
