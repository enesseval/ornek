export class XPService {

    // Config
    static readonly BASE_XP = 10;
    static readonly SPEED_BONUS = 5;
    static readonly STREAK_BONUS = 15;
    static readonly SPEED_THRESHOLD_MS = 2000; // Under 2s = Speed Bonus
    static readonly ABUSE_THRESHOLD_MS = 500; // Under 0.5s = 0 XP (Abuse prevention)

    /**
     * Calculates XP earned for a single question.
     */
    static calculateXP(isCorrect: boolean, timeTakenMs: number, currentStreak: number): number {
        if (!isCorrect) return 0;

        // Abuse Prevention
        if (timeTakenMs < this.ABUSE_THRESHOLD_MS) {
            console.warn(`[XPService] Answer rejected: too fast (${timeTakenMs}ms)`);
            return 0;
        }

        let total = this.BASE_XP;

        // Speed Bonus
        if (timeTakenMs < this.SPEED_THRESHOLD_MS) {
            total += this.SPEED_BONUS;
        }

        // Streak Bonus (every 5 consecutive correct answers)
        // If currentStreak is 5, it means this was the 5th correct answer.
        // We want to reward on 5, 10, 15...
        if (currentStreak > 0 && currentStreak % 5 === 0) {
            total += this.STREAK_BONUS;
        }

        return total;
    }
    /**
     * Calculates final session XP based on performance and time efficiency.
     */
    static calculateSessionXP(correctCount: number, totalQuestions: number, timeUsedMs: number, totalTimeMs: number): number {
        // Base XP: 10 per correct answer
        const accuracyXP = correctCount * 10;

        // Performance Multiplier (8/10 or better = 1.2x)
        const accuracyRate = correctCount / totalQuestions;
        const multiplier = accuracyRate >= 0.8 ? 1.2 : 1.0;

        let timeBonus = 0;
        // Time Bonus: If used less than half the time, give 50 XP bonus
        if (timeUsedMs <= totalTimeMs / 2 && accuracyRate >= 0.5) {
            timeBonus = 50;
        } else if (timeUsedMs <= totalTimeMs * 0.75 && accuracyRate >= 0.5) {
            // used less than 75% time
            timeBonus = 20;
        }

        return Math.round((accuracyXP * multiplier) + timeBonus);
    }
}
