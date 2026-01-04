import { z } from 'zod';

export const MetaChunkSchema = z.object({
    type: z.literal('meta'),
    word: z.string(),
    meaning: z.string(),
    phonetic: z.string().optional(),
    tags: z.object({
        pos: z.string(), // Part of speech
        level: z.string(),
    }),
    original_query: z.string(),
    is_correction: z.boolean().optional().default(false),
});

export const SentenceChunkSchema = z.object({
    type: z.literal('sentence'),
    target: z.string(),
    native: z.string(),
});

export type MetaChunk = z.infer<typeof MetaChunkSchema>;
export type SentenceChunk = z.infer<typeof SentenceChunkSchema>;
