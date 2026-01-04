export const getLanguageCode = (input: string | undefined | null): string => {
    if (!input) return 'en-US';

    // Normalized map for common languages
    const map: Record<string, string> = {
        'English': 'en-US',
        'Turkish': 'tr-TR',
        'German': 'de-DE',
        'Spanish': 'es-ES',
        'French': 'fr-FR',
        'Italian': 'it-IT',
        'Portuguese': 'pt-PT',
        'Russian': 'ru-RU',
        'Japanese': 'ja-JP',
        'Korean': 'ko-KR',
        'Chinese': 'zh-CN',
        'Arabic': 'ar-SA',
    };

    // Case-insensitive lookup
    const normalizedInput = input.trim();
    const match = Object.keys(map).find(key => key.toLowerCase() === normalizedInput.toLowerCase());

    if (match) {
        return map[match];
    }

    // If it already looks like a code (e.g. 'en-US', 'tr-TR'), return it
    if (normalizedInput.includes('-') && normalizedInput.length >= 5) {
        return normalizedInput;
    }

    // Default fallback
    return 'en-US';
};
