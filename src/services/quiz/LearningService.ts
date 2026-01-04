import { Word } from '../../store/word-store';
import { LearningState } from '../../types/quiz';

// SRS Intervals in milliseconds
const INTERVALS = {
    PRACTICING: 8 * 60 * 60 * 1000,    // 8 Hours
    CONFIDENT: 48 * 60 * 60 * 1000,   // 48 Hours
    MASTERED: 7 * 24 * 60 * 60 * 1000 // 7 Days
};

export class LearningService {

    /**
     * Calculates the new confidence score based on performance.
     * Correct: Increases by 20% of remaining distance to 100.
     * Wrong: Penalized by 40% (x0.6).
     */
    static calculateNewConfidence(currentScore: number, isCorrect: boolean): number {
        if (isCorrect) {
            // Logarithmic-like growth: harder to reach 100%
            const growth = (100 - currentScore) * 0.2;
            return Math.min(100, currentScore + growth);
        } else {
            // Steep penalty
            return Math.max(0, currentScore * 0.6);
        }
    }

    /**
     * Determines the next Learning State based on Score and Streak.
     */
    static getNextState(currentState: LearningState, confidence: number, consecutiveCorrect: number, isCorrect: boolean): LearningState {
        // Special Case: Mastered word failed -> Demote immediately
        if (currentState === 'MASTERED' && !isCorrect) {
            return 'PRACTICING';
        }

        // Default: If wrong, state usually doesn't change unless it drops drastically, 
        // but for now we stick to confidence driving the promotion, 
        // and only Mastered has a strict demotion rule.
        // Actually, let's allow demotion if confidence drops too low?
        // Phase 1: Keep it simple.

        if (confidence >= 90 && consecutiveCorrect >= 5) return 'MASTERED';
        if (confidence >= 60 && consecutiveCorrect >= 3) return 'CONFIDENT';
        if (confidence >= 20) return 'PRACTICING';

        return 'NEW';
    }

    /**
     * Checks if a word is due for review based on SRS intervals.
     */
    static isDueForReview(word: Word): boolean {
        // NEW words are always available (unless we have a lot, then prioritize due ones)
        if (word.learningState === 'NEW') return true;

        if (!word.lastReviewDate) return true;

        const now = Date.now();
        const timeSinceReview = now - word.lastReviewDate;

        switch (word.learningState) {
            case 'PRACTICING':
                return timeSinceReview >= INTERVALS.PRACTICING;
            case 'CONFIDENT':
                return timeSinceReview >= INTERVALS.CONFIDENT;
            case 'MASTERED':
                return timeSinceReview >= INTERVALS.MASTERED;
            default:
                return true;
        }
    }

    /**
     * Calculates updates for a word after an answer.
     */
    static processAnswer(word: Word, isCorrect: boolean) {
        const newConfidence = this.calculateNewConfidence(word.confidenceScore, isCorrect);
        const newConsecutive = isCorrect ? word.consecutiveCorrect + 1 : 0;

        const newState = this.getNextState(
            word.learningState,
            newConfidence,
            newConsecutive,
            isCorrect
        );

        return {
            learningState: newState,
            confidenceScore: newConfidence,
            lastReviewDate: Date.now(),
            consecutiveCorrect: newConsecutive,
            stats: {
                correct: (word.stats?.correct || 0) + (isCorrect ? 1 : 0),
                wrong: (word.stats?.wrong || 0) + (isCorrect ? 0 : 1)
            }
        };
    }
}
