export type LearningState = 'NEW' | 'PRACTICING' | 'CONFIDENT' | 'MASTERED';

export type QuestionType = 'MULTIPLE_CHOICE' | 'FILL_BLANK' | 'TRUE_FALSE' | 'MATCHING' | 'REVERSE_MULTIPLE_CHOICE' | 'SCRAMBLED' | 'LISTENING';

export interface QuizSession {
    sessionId: string;
    status: 'active' | 'completed' | 'aborted';
    mode: 'mini' | 'full' | 'retry';
    startedAt: number; // UTC timestamp
    totalQuestions: number;
    currentQuestionIndex: number;
}

export interface Question {
    id: string;
    type: QuestionType;
    wordId: string;
    questionText: string;
    correctAnswer: string;
    options: string[];
    meta?: Record<string, any>;
}

export interface QuizResult {
    sessionId: string;
    xpEarned: number;
    correctCount: number;
    totalQuestions: number;
    improvedWordIds: string[];
    needsReviewWordIds: string[];
}
