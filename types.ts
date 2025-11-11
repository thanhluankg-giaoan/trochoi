export interface Student {
  id: number;
  name: string;
}

export interface AnswerOption {
  text: string;
  imageUrl?: string;
}

export interface Question {
  id: number;
  question: string;
  imageUrl?: string; // Optional: base64 encoded image
  options: AnswerOption[];
  correctAnswer: number; // index of the correct option
}

export interface Result {
  studentName: string;
  question: Question;
  isCorrect: boolean;
  timeTaken: number;
}

export enum GameStage {
  SETUP,
  GAME,
  RESULTS,
}

export enum GamePhase {
    READY_TO_SPIN,
    SPINNING,
    STUDENT_SELECTED,
    QUESTION_TIME,
    ANSWER_RESULT,
}