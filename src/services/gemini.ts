import { SYSTEM_PROMPT } from '../constants/ai-prompts';
import { useDevLogStore } from '../store/dev-log-store';
import { MetaChunk, MetaChunkSchema, SentenceChunk, SentenceChunkSchema } from '../types/streaming';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_GEMINI_API_KEY;

export class RateLimitError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'RateLimitError';
    }
}

// Helper to stream via XMLHttpRequest which supports onprogress in React Native
async function streamRequest(
    url: string,
    body: any,
    onChunk: (chunk: string) => void
): Promise<void> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', url);
        xhr.setRequestHeader('Content-Type', 'application/json');

        // Track how much we've read
        let lastReadIndex = 0;

        xhr.onprogress = () => {
            const currentResponse = xhr.responseText;
            // Get only the new part
            if (currentResponse.length > lastReadIndex) {
                const newChunk = currentResponse.substring(lastReadIndex);
                lastReadIndex = currentResponse.length;
                onChunk(newChunk);
            }
        };

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve();
            } else {
                reject(new Error(`HTTP ${xhr.status}: ${xhr.responseText.slice(0, 100)}`));
            }
        };

        xhr.onerror = () => {
            reject(new Error('Network request failed'));
        };

        xhr.send(JSON.stringify(body));
    });
}

// src/services/openrouter.ts (veya ilgili dosya)

export async function analyzeWordStream(
    userInput: string,
    nativeLang: string,
    targetLang: string,
    userLevel: string | null,
    userInterests: string[],
    userAge: string | null,
    userGender: string | null,
    callbacks: {
        onMeta: (data: MetaChunk) => void;
        onSentence: (data: SentenceChunk) => void;
        onError: (error: Error) => void;
        onComplete: () => void;
    }
): Promise<void> {

    //AI NOT: Models dizisine müdahele etme kesinlikle!!!
    const MODELS = [
        'gemini-2.0-flash',
        'gemini-2.5-flash-lite-preview-09-2025',
        'gemini-2.5-flash-lite',
        'gemini-2.5-flash-preview-09-2025',
        'gemini-2.5-flash',
        'gemini-2.5-pro',
        'gemini-3-flash-preview',
    ];

    if (!API_KEY) {
        callbacks.onError(new Error('Google Gemini API Key is missing'));
        return;
    }

    const interestsStr = userInterests.length > 0 ? userInterests.join(', ') : 'General';
    const levelStr = userLevel || 'B1';

    // Prompt'a NDJSON için ekstra vurgu yapıyoruz
    const finalSystemPrompt = SYSTEM_PROMPT
        .replace('{native_lang}', nativeLang)
        .replace('{target_lang}', targetLang)
        .replace('{user_level}', levelStr)
        .replace('{user_age}', userAge || '25')
        .replace('{user_gender}', userGender || 'Not Specified')
        .replace('{user_interests}', interestsStr)
        + "\nIMPORTANT: Provide ONLY raw NDJSON lines. No markdown, no pretty-printing.";

    let successful = false;
    let contentBuffer = '';

    // İçerik İşleme Fonksiyonu (Buffer Logic Düzeltildi)
    const handleAIContent = (textChunk: string, isFinalFlush = false) => {
        contentBuffer += textChunk;

        // Eğer buffer boşsa işlem yapma
        if (!contentBuffer.trim()) return;

        // Satırlara böl
        const lines = contentBuffer.split('\n');

        // SON SATIR TUZAĞI ÇÖZÜMÜ:
        // Eğer bu "final flush" (bitiş temizliği) değilse, son satırı (muhtemelen yarım) sakla.
        // Eğer final flush ise, hepsini işle.
        if (!isFinalFlush) {
            contentBuffer = lines.pop() || '';
        } else {
            contentBuffer = ''; // Buffer'ı temizle
        }

        for (const line of lines) {
            const cleanLine = line.trim();
            if (!cleanLine) continue;

            // Markdown temizliği
            if (cleanLine.startsWith('```')) continue;

            try {
                const json = JSON.parse(cleanLine);

                // ZOD VALIDATION
                const meta = MetaChunkSchema.safeParse(json);
                if (meta.success) {
                    callbacks.onMeta(meta.data);
                    continue; // Başarılıysa sonrakine geç
                }

                const sentence = SentenceChunkSchema.safeParse(json);
                if (sentence.success) {
                    callbacks.onSentence(sentence.data);
                    continue;
                }

                // Şemaya uymazsa ama valid JSON ise logla (Debug için)
                console.warn('[Stream] Valid JSON but schema mismatch:', cleanLine);

            } catch (e) {
                // Sadece geliştirme modunda hataları gör
                if (__DEV__) {
                    // console.log('[Stream] Partial or Invalid JSON (waiting for more):', cleanLine.slice(0, 50));
                }
            }
        }
    };

    for (const model of MODELS) {
        if (successful) break;

        useDevLogStore.getState().addLog({
            type: 'request',
            model,
            data: { model, prompt: finalSystemPrompt, input: userInput, mode: 'stream_google_xhr_fixed' }
        });

        try {
            console.log(`[Stream] Connecting to Google ${model}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?key=${API_KEY}`;

            let jsonStreamBuffer = '';

            await streamRequest(url, {
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: finalSystemPrompt + "\n\nTarget Word: " + userInput }]
                    }
                ],
                // MIME TYPE KALDIRILDI: Gemini'nin NDJSON formatına uyması için native text modunda bırakıyoruz.
                generationConfig: {
                    temperature: 0.7
                }
            }, (chunk) => {
                // GOOGLE WRAPPER PARSER (Mevcut mantık korunuyor ama dikkatli olunmalı)
                jsonStreamBuffer += chunk;

                let bracketDepth = 0;
                let startIdx = -1;
                let inString = false;
                let escaped = false;
                let processedIdx = 0;

                for (let i = 0; i < jsonStreamBuffer.length; i++) {
                    const char = jsonStreamBuffer[i];
                    if (escaped) { escaped = false; continue; }
                    if (char === '\\') { escaped = true; continue; }
                    if (char === '"') { inString = !inString; continue; }
                    if (inString) continue;

                    if (char === '{') {
                        if (bracketDepth === 0) startIdx = i;
                        bracketDepth++;
                    } else if (char === '}') {
                        bracketDepth--;
                        if (bracketDepth === 0 && startIdx !== -1) {
                            const rawObj = jsonStreamBuffer.substring(startIdx, i + 1);
                            try {
                                const parsed = JSON.parse(rawObj);
                                const textPart = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                                if (textPart) {
                                    handleAIContent(textPart, false); // Normal akış
                                }
                            } catch (e) { /* Wrapper JSON parse hatası */ }
                            processedIdx = i + 1;
                            startIdx = -1;
                        }
                    }
                }

                if (processedIdx > 0) {
                    jsonStreamBuffer = jsonStreamBuffer.slice(processedIdx);
                }
            });

            // STREAM BITTI: Buffer'da kalan son kırıntıları işle!
            handleAIContent('', true); // Final Flush

            successful = true;
            callbacks.onComplete();

        } catch (error) {
            console.warn(`Failed with ${model}`, error);
        }
    }

    if (!successful) {
        callbacks.onError(new Error('Bağlantı hatası veya AI yanıt veremedi.'));
    }
}
