import { Word } from '../../store/word-store';
import { Question, QuestionType } from '../../types/quiz';
import { LearningService } from './LearningService';

export class QuestionGenerator {

    /**
     * Generates a list of questions for a session.
     */
    static generateQuestions(allWords: Word[], count: number): Question[] {
        if (allWords.length < 4) {
            throw new Error('Not enough words to generate a quiz (minimum 4 needed for distractors).');
        }

        // 1. Select Candidates (Prioritize Due > Low Confidence > Random)
        const candidates = this.selectCandidates(allWords, count);

        // 2. Generate questions for candidates
        const questions: Question[] = [];
        let lastType: QuestionType | null = null;
        let lastWordId: string | null = null;

        for (const word of candidates) {
            // Anti-Clumping: Skip if same word appeared recently (simple check for back-to-back here)
            // In a small set, we might not be able to avoid it completely, but let's try.

            // Select Type ensuring no back-to-back same type
            const type = this.selectQuestionType(word, lastType);

            const question = this.createQuestion(word, type, allWords);
            questions.push(question);

            lastType = type;
            lastWordId = word.id;
        }

        return questions;
    }

    private static selectCandidates(allWords: Word[], targetCount: number): Word[] {
        // Filter Due words
        const dueWords = allWords.filter(w => LearningService.isDueForReview(w));

        // Sort due words by confidence (Lower is better to practice)
        dueWords.sort((a, b) => a.confidenceScore - b.confidenceScore);

        // If we have enough due words, take top N
        if (dueWords.length >= targetCount) {
            return dueWords.slice(0, targetCount);
        }

        // If not enough, fill with others (excluding already selected)
        const selectedIds = new Set(dueWords.map(w => w.id));
        const remaining = allWords.filter(w => !selectedIds.has(w.id));

        // Weighted random for remaining? Or just lowest confidence?
        // Let's stick to lowest confidence for educational value
        remaining.sort((a, b) => a.confidenceScore - b.confidenceScore);

        return [...dueWords, ...remaining.slice(0, targetCount - dueWords.length)];
    }

    private static selectQuestionType(word: Word, lastType: QuestionType | null): QuestionType {
        // Base types available for all words
        const types: QuestionType[] = ['MULTIPLE_CHOICE', 'REVERSE_MULTIPLE_CHOICE', 'SCRAMBLED', 'LISTENING'];

        // Conditional types
        if (word.exampleSentences && word.exampleSentences.length > 0) {
            types.push('FILL_BLANK');
        }

        // True/False is a bit boring, let's limit it or treat it as a fallback
        // We add it to the pool but maybe we can weight it lower?
        // For now, let's just add it.
        types.push('TRUE_FALSE');

        // Filter out last type to avoid repetition
        let availableTypes = types.filter(t => t !== lastType);
        if (availableTypes.length === 0) availableTypes = types;

        return availableTypes[Math.floor(Math.random() * availableTypes.length)];
    }

    private static createQuestion(word: Word, type: QuestionType, allWords: Word[]): Question {
        const questionBase = {
            id: Math.random().toString(36).substr(2, 9),
            type,
            wordId: word.id,
            meta: {}
        };

        switch (type) {
            case 'MULTIPLE_CHOICE':
                return {
                    ...questionBase,
                    questionText: word.text, // "Word" -> Select Meaning
                    correctAnswer: word.translation,
                    options: this.generateDistractors(word, allWords, 3, 'translation')
                };

            case 'REVERSE_MULTIPLE_CHOICE':
                return {
                    ...questionBase,
                    questionText: word.translation, // "Meaning" -> Select Word
                    correctAnswer: word.text,
                    options: this.generateDistractors(word, allWords, 3, 'text')
                };

            case 'SCRAMBLED':
                // Scramble the word letters
                const letters = word.text.split('').sort(() => Math.random() - 0.5);
                return {
                    ...questionBase,
                    questionText: word.translation, // Show meaning
                    correctAnswer: word.text, // Answer is the word
                    options: letters, // Options are letters! (We'll handle this in UI)
                    meta: {
                        scrambled: true
                    }
                };

            case 'LISTENING':
                return {
                    ...questionBase,
                    questionText: word.text, // Not visually shown usually, but used for TTS
                    correctAnswer: word.text, // User must select the word they hear
                    options: this.generateDistractors(word, allWords, 3, 'text')
                };

            case 'FILL_BLANK':
                // Randomly select one of the example sentences
                const sentenceIndex = Math.floor(Math.random() * word.exampleSentences.length);
                const sentence = word.exampleSentences[sentenceIndex];

                return {
                    ...questionBase,
                    questionText: sentence.original.replace(new RegExp(word.text, 'gi'), '_____'),
                    correctAnswer: word.text,
                    options: this.generateDistractors(word, allWords, 3, 'text'),
                    meta: {
                        translation: word.translation
                    }
                };

            case 'TRUE_FALSE':
                const isTrue = Math.random() > 0.5;
                const otherWord = isTrue ? word : this.getRandomDistractor(word, allWords);

                return {
                    ...questionBase,
                    questionText: word.text,
                    correctAnswer: isTrue ? 'True' : 'False',
                    options: ['True', 'False'],
                    meta: {
                        displayedTranslation: otherWord.translation
                    }
                };

            default:
                return {
                    ...questionBase,
                    type: 'MULTIPLE_CHOICE',
                    questionText: word.text,
                    correctAnswer: word.translation,
                    options: this.generateDistractors(word, allWords, 3, 'translation')
                };
        }
    }

    private static generateDistractors(target: Word, allWords: Word[], count: number, field: 'translation' | 'text' = 'translation'): string[] {
        let pool = allWords.filter(w => w.id !== target.id);

        // Try to verify type match if possible, but fallback to random is fine for variety
        // pool = pool.filter(w => w.type === target.type); 
        // if (pool.length < count) pool = allWords.filter(w => w.id !== target.id);

        pool.sort(() => Math.random() - 0.5);

        const distractors = pool.slice(0, count).map(w => w[field]);
        const options = [...distractors, target[field]];
        return options.sort(() => Math.random() - 0.5);
    }

    private static getRandomDistractor(target: Word, allWords: Word[]): Word {
        const pool = allWords.filter(w => w.id !== target.id);
        if (pool.length === 0) return target;
        return pool[Math.floor(Math.random() * pool.length)];
    }
}
