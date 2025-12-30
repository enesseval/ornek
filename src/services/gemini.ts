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

const API_KEY = 'AIzaSyCZLOUsNDSCOv0nhwEpXs5eBD6ETDE1-L8'; // In a real app, use ENV variables

export const GeminiService = {
    async analyzeWordFull(
        userInput: string,
        nativeLang: string,
        targetLang: string,
        userLevel: string | null,
        userInterests: string[]
    ): Promise<AIAnalysisResult> {
        const model = 'gemini-3-flash-preview'; // Updated model as requested
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;

        const interestsStr = userInterests.length > 0 ? userInterests.join(', ') : 'General';
        const levelStr = userLevel || 'B1';

        // Inject variables into the constant prompt
        const finalPrompt = SYSTEM_PROMPT
            .replace('{native_lang}', nativeLang)
            .replace('{target_lang}', targetLang)
            .replace('{user_level}', levelStr)
            .replace('{user_interests}', interestsStr)
            + `\n\nUSER INPUT: "${userInput}"`;

        const body = {
            contents: [{
                parts: [{ text: finalPrompt }]
            }]
        };

        console.log('[Gemini Full Analysis] Request:', JSON.stringify(body, null, 2));

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const result = await response.json();

            if (result.error) {
                console.error('[Gemini Error]', result.error);
                throw new Error(result.error.message || 'Gemini API Error');
            }

            const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) throw new Error('No content in response');

            const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const analysis = JSON.parse(cleanText);

            return analysis;

        } catch (error) {
            console.error('[Gemini Full Analysis Error]', error);
            throw error;
        }
    }
};
