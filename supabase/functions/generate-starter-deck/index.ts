
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
    // 1. Handle CORS Preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // 2. Validate Environment
        const apiKey = Deno.env.get('GEMINI_API_KEY');
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is missing in Supabase Secrets');
        }

        // 3. Parse Request
        const { interests, userLevel, nativeLang, targetLang, existingPackTitles } = await req.json();

        // 4. Prepare Prompt (GOD MODE)
        const prompt = `
        You are a strictly compliant Database Generator.
        
        CONTEXT:
        User Level: ${userLevel || 'B1'}
        Interests: ${interests?.join(', ') || 'General'}
        Target Language: ${targetLang || 'English'}
        FORBIDDEN TITLES (Do NOT use these): ${existingPackTitles?.join(', ') || 'None'}
        
        TASK:
        Generate 1 (ONE) unique vocabulary pack.
        1. Pick a specific micro-theme NOT in the forbidden list.
        2. Select 5 words.
        3. For EACH word, generate EXACTLY 5 Example Sentences (${userLevel} level).
        
        REQUIRED JSON SCHEMA:
        {
          "title": "Unique Title",
          "subtitle": "Subtitle",
          "level": "${userLevel || 'B1'}",
          "tags": ["tag1", "tag2"],
          "words": [
            {
              "text": "Word",
              "translation": "Meaning",
              "type": "noun",
              "ipa": "/.../",
              "definition": "...",
              "exampleSentences": [
                 { "original": "Sent 1", "translated": "Tr 1" },
                 { "original": "Sent 2", "translated": "Tr 2" },
                 { "original": "Sent 3", "translated": "Tr 3" },
                 { "original": "Sent 4", "translated": "Tr 4" },
                 { "original": "Sent 5", "translated": "Tr 5" }
              ]
            }
          ]
        }
        
        CRITICAL RULES:
        - JSON ONLY. No Markdown.
        - Ensure 5 sentences per word.
        - Ensure IPA is included.
        `;

        // 5. Call Google Gemini API
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        responseMimeType: "application/json"
                    }
                }),
            }
        );

        // 6. Handle API Errors
        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Gemini API Error (${response.status}): ${errorBody}`);
        }

        // 7. Parse Response
        const data = await response.json();
        const textData = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!textData) throw new Error('Gemini returned empty content');

        // Clean and Parse JSON
        const cleanJson = textData.replace(/```json/g, '').replace(/```/g, '').trim();
        const packData = JSON.parse(cleanJson);

        // 8. Return Success
        return new Response(JSON.stringify(packData), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error) {
        console.error("Function Error:", error.message);
        return new Response(JSON.stringify({
            error: true,
            message: error.message
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
        });
    }
});