import { v4 as uuidv4 } from 'uuid';

const MOCK_DECK = [
    { text: "Hello", translation: "Merhaba", type: "phrase", exampleSentences: [{ original: "Hello, how are you?", translated: "Merhaba, nasılsın?" }] },
    { text: "Book", translation: "Kitap", type: "noun", exampleSentences: [{ original: "I am reading a book.", translated: "Bir kitap okuyorum." }] },
    { text: "Run", translation: "Koşmak", type: "verb", exampleSentences: [{ original: "I run every morning.", translated: "Her sabah koşarım." }] },
    { text: "Beautiful", translation: "Güzel", type: "adjective", exampleSentences: [{ original: "The view is beautiful.", translated: "Manzara çok güzel." }] },
    { text: "Thank you", translation: "Teşekkürler", type: "phrase", exampleSentences: [{ original: "Thank you very much.", translated: "Çok teşekkür ederim." }] },
];

export async function fetchStarterDeck(
    nativeLang: string,
    targetLang: string,
    userLevel: string | null,
    userInterests: string[]
): Promise<any[]> {
    console.log('[GeminiService] Fetching Mock Starter Deck (UI Shell Mode)');

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    return MOCK_DECK.map(w => ({
        id: uuidv4(),
        text: w.text,
        translation: w.translation,
        type: w.type,
        definition: "Mock definition",
        meanings: [{ type: w.type, translation: w.translation, example: w.exampleSentences[0].original }],
        exampleSentences: w.exampleSentences,
        nativeLanguage: nativeLang || 'tr',
        targetLanguage: targetLang || 'en',
        createdAt: new Date().toISOString(),
        learningState: 'NEW',
        confidenceScore: 0,
        lastReviewDate: null,
        consecutiveCorrect: 0,
        stats: { correct: 0, wrong: 0 }
    }));
}


// Mock Stream Interface
export async function analyzeWordStream(
    userInput: string,
    nativeLang: string,
    targetLang: string,
    userLevel: string | null,
    userInterests: string[],
    userAge: string | null,
    userGender: string | null,
    callbacks: {
        onMeta: (data: any) => void;
        onSentence: (data: any) => void;
        onError: (error: Error) => void;
        onComplete: () => void;
    }
): Promise<void> {
    console.log('[GeminiService] Mock Stream Request:', userInput);

    setTimeout(() => {
        callbacks.onMeta({
            word: userInput,
            translation: "Mock Translation",
            definition: "This is a mock definition for UI testing.",
            type: "noun"
        });
    }, 500);

    setTimeout(() => {
        callbacks.onSentence({
            original: `This is an example sentence for ${userInput}.`,
            translated: `Bu ${userInput} için bir örnek cümledir.`,
            explanation: "Simple explanation."
        });
    }, 1500);

    setTimeout(() => {
        callbacks.onComplete();
    }, 2500);
}
