import { SYSTEM_PROMPT } from '../constants/ai-prompts';

export interface AIAnalysisResult {
    valid: boolean;
    is_correction: boolean;
    original_input: string;
    data?: {
        header: {
            word: string;
            meaning: string;
            phonetic: string;
        };
        tags: {
            type: string;
            level: string;
        };
        context: {
            target: string;
            native: string;
        }[];
    };
}

const API_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
const SITE_URL = 'https://vocabulary-app.com'; // Optional: Your app's URL
const SITE_NAME = 'VocabAI'; // Optional: Your app's name

export async function analyzeWordWithOpenRouter(
    userInput: string,
    nativeLang: string,
    targetLang: string,
    userLevel: string | null,
    userInterests: string[],
    userAge: string | null,
    userGender: string | null
): Promise<AIAnalysisResult> {
    const MODELS = [
        'z-ai/glm-4.5-air:free',
        'google/gemma-3-27b-it:free',
        'openai/gpt-oss-120b:free',
        'google/gemini-2.0-flash-exp:free',
        'deepseek/deepseek-r1-0528:free',
    ];

    const url = 'https://openrouter.ai/api/v1/chat/completions';

    if (!API_KEY) {
        console.error('OpenRouter API Key is missing. Check .env file.');
        throw new Error('API Configuration Error');
    }

    const interestsStr = userInterests.length > 0 ? userInterests.join(', ') : 'General';
    const levelStr = userLevel || 'B1';

    // Prepare context variables for prompt
    const finalSystemPrompt = SYSTEM_PROMPT
        .replace('{native_lang}', nativeLang)
        .replace('{target_lang}', targetLang)
        .replace('{user_level}', levelStr)
        .replace('{user_age}', userAge || '25')
        .replace('{user_gender}', userGender || 'Not Specified')
        .replace('{user_interests}', interestsStr);

    let lastError: Error | null = null;

    for (const model of MODELS) {
        console.log(`[OpenRouter] Trying model: ${model}`);

        const body = {
            model: model,
            messages: [
                {
                    role: 'system',
                    content: finalSystemPrompt
                },
                {
                    role: 'user',
                    content: userInput
                }
            ],
            response_format: { type: 'json_object' }
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${API_KEY}`,
                    'HTTP-Referer': SITE_URL,
                    'X-Title': SITE_NAME,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                const errorText = await response.text();
                const errorMessage = `OpenRouter API Error (${model}): ${response.status} ${response.statusText}`;
                console.warn(errorMessage, errorText);
                lastError = new Error(errorMessage);
                continue; // Try next model
            }

            const result = await response.json();

            // Check if we got a valid response content
            const content = result.choices?.[0]?.message?.content;
            if (!content) {
                console.warn(`[OpenRouter] Model ${model} returned no content.`);
                lastError = new Error(`No content from ${model}`);
                continue;
            }

            console.log(`[OpenRouter] Success with model: ${model}`);

            const cleanText = content.replace(/```json/g, '').replace(/```/g, '').trim();
            const analysis = JSON.parse(cleanText);

            return analysis;

        } catch (error) {
            console.warn(`[OpenRouter] Error with model ${model}:`, error);
            lastError = error instanceof Error ? error : new Error(String(error));
            // Continue to next model
        }
    }

    // If we get here, all models failed
    console.error('[OpenRouter] All models failed.');
    throw lastError || new Error('All AI models failed to respond.');
}
