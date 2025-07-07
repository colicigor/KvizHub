export interface Quiz {
  id: number;
  title: string;
  description: string;
  categoryName: string;
  difficulty: string;
  timeLimitSeconds: number;
  questionCount: number;
  createdAt: string;
}

export interface QuizDetail {
  id: number;
  title: string;
  description: string;
  categoryName: string;
  difficulty: string;
  timeLimitSeconds: number;
  questions: Question[];
}

export interface Question {
  id: number;
  type: string;
  text: string;
  options: Option[];
}

export interface Option {
  id: number;
  text: string;
}

export interface StartAttempt {
  attemptId: number;
  deadline: string;
  timeLimitSeconds: number;
}

export interface Answer {
  questionId: number;
  selectedOptionIds: number[];
  textAnswer: string;
}

export interface SubmitAnswers {
  answers: Answer[];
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

export interface Result {
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  questionResults: QuestionResult[];
}