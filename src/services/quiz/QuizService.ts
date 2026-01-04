export class QuizService {
    static async startSession() {
        console.log('[QuizService] Start Session (Mock)');
        return {
            sessionId: 'mock-session-id',
            mode: 'full',
            status: 'active'
        };
    }

    static getAccessState() {
        // Always unlock for shell testing
        return { status: 'UNLOCKED', type: 'full' };
    }

    static async generateQuiz(wordCount: number) {
        console.log('[QuizService] Generate Quiz (Mock)');
        // Return 5 mock questions
        return Array(5).fill(null).map((_, i) => ({
            id: `q-${i}`,
            type: 'multiple-choice',
            wordId: `w-${i}`,
            correctAnswer: 'Option A',
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            questionText: `Mock Question ${i + 1}?`,
            content: {
                word: "Test Word",
                context: "Context sentence"
            }
        }));
    }

    static async submitAnswer(questionId: string, answer: string, timeTaken: number) {
        console.log(`[QuizService] Submit Answer: ${questionId} -> ${answer} (${timeTaken}ms)`);
        return true;
    }

    static async completeSession(timeUsed: number, totalTime: number) {
        console.log('[QuizService] Complete Session');
        return {
            xpEarned: 100,
            correctCount: 5,
            totalQuestions: 5
        };
    }
}
