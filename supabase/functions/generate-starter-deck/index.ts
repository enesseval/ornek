// Deno native fetch implementation - No external dependencies!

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
        const { interests, userLevel, nativeLang, targetLang } = await req.json();

        // 4. Prepare Prompt
        const prompt = `You are a strict JSON Generator. 
        Generate 10 Vocabulary Words for a ${userLevel || 'A1'} learner.
        Topics: ${interests?.join(', ') || 'General Daily Life'}.
        Native: ${nativeLang || 'Turkish'}. Target: ${targetLang || 'English'}.
        
        Output STRICT JSON Array. Schema:
        [
          {
            "text": "Apple",
            "translation": "Elma",
            "type": "Noun",
            "definition": "A round fruit with red or green skin.",
            "exampleSentences": [
               { "original": "I eat an apple.", "translated": "Ben bir elma yerim." }
            ]
          }
        ]
        IMPORTANT: Do not use Markdown blocks. Just raw JSON.`;

        // 5. Call Google Gemini API (Using Raw Fetch for Speed)
        // Note: Using gemini-1.5-flash as it is the current stable workhorse.
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        responseMimeType: "application/json" // Force JSON mode
                    }
                }),
            }
        );

        // 6. Handle API Errors (Read the body for details!)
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
        const words = JSON.parse(cleanJson);

        // 8. Return Success
        return new Response(JSON.stringify(words), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error) {
        // 9. Return Error nicely (Status 200 with error flag to prevent client crash, or 500)
        // We stick to 500 here so your client's "catch" block triggers the Fallback Deck.
        console.error("Function Error:", error.message);

        return new Response(JSON.stringify({
            error: true,
            message: error.message
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500, // Client side catch will handle this
        });
    }
});