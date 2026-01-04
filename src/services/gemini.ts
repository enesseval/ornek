import { v4 as uuidv4 } from 'uuid';

const MOCK_DECK = [
    { text: "Hello", translation: "Merhaba", type: "phrase", exampleSentences: [{ original: "Hello, how are you?", translated: "Merhaba, nasılsın?" }] },
    { text: "Book", translation: "Kitap", type: "noun", exampleSentences: [{ original: "I am reading a book.", translated: "Bir kitap okuyorum." }] },
    { text: "Run", translation: "Koşmak", type: "verb", exampleSentences: [{ original: "I run every morning.", translated: "Her sabah koşarım." }] },
    { text: "Beautiful", translation: "Güzel", type: "adjective", exampleSentences: [{ original: "The view is beautiful.", translated: "Manzara çok güzel." }] },
    { text: "Thank you", translation: "Teşekkürler", type: "phrase", exampleSentences: [{ original: "Thank you very much.", translated: "Çok teşekkür ederim." }] },
];

// Storyteller Mode
export async function generateStoryFromWords(words: any[]): Promise<string> {
    console.log('[GeminiService] Generating Story for words:', words.map(w => w.text));

    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    return `
    Bir zamanlar, uzak bir diyarda bir **${words[0]?.text || 'kelime'}** yaşardı.
    Her gün **${words[1]?.text || 'koşmak'}** isterdi ama **${words[2]?.text || 'güzel'}** havalarda bile evde otururdu.
    `;
}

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
