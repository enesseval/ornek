import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { Word } from '../store/word-store';

export interface WordPack {
    id: string;
    title: string;
    subtitle: string;
    level: string;
    description: string;
    tags: string[];
    words: Word[];
}

const createWord = (text: string, translation: string, type: string, nativeLang = 'tr-TR', targetLang = 'en-US'): Word => ({
    id: uuidv4(),
    text,
    translation,
    type,
    meanings: [{ type, translation }],
    exampleSentences: [],
    createdAt: new Date().toISOString(),
    nativeLanguage: nativeLang,
    targetLanguage: targetLang,
    learningState: 'NEW',
    confidenceScore: 0,
    lastReviewDate: null,
    consecutiveCorrect: 0,
    stats: { correct: 0, wrong: 0 }
});

export const MOCK_PACKS: WordPack[] = [
    {
        id: 'pack_professional_1',
        title: 'Ofis Draması',
        subtitle: 'İş dünyasında hayatta kalma rehberi',
        level: 'B1',
        description: 'Toplantılarda, sunumlarda ve kahve molalarında ihtiyacın olacak 5 kritik kelime.',
        tags: ['Professional', 'Business'],
        words: [
            createWord('Deadline', 'Son Teslim Tarihi', 'noun'),
            createWord('Synergy', 'Sinerji', 'noun'),
            createWord('Audit', 'Denetim', 'noun'),
            createWord('Resign', 'İstifa Etmek', 'verb'),
            createWord('Negotiate', 'Müzakere Etmek', 'verb'),
        ]
    },
    {
        id: 'pack_traveler_1',
        title: 'Havalimanı Hayatta Kalma',
        subtitle: 'Kaybolmadan uçağa yetiş',
        level: 'A2',
        description: 'Pasaport kontrolünden uçağa biniş kapısına kadar seni kurtaracak kelimeler.',
        tags: ['Traveler', 'Tourism'],
        words: [
            createWord('Gate', 'Kapı', 'noun'),
            createWord('Customs', 'Gümrük', 'noun'),
            createWord('Agony', 'Izdırap', 'noun'), // Delay yerine biraz duygu katalım :)
            createWord('Boarding', 'Uçağa Biniş', 'noun'),
            createWord('Luggage', 'Bagaj', 'noun'),
        ]
    },
    {
        id: 'pack_general_1',
        title: 'Kahve Dükkanı',
        subtitle: 'Siparişini havalı ver',
        level: 'A1',
        description: 'Barista ile konuşurken "Sıcak Çikolata" demekten fazlasını yap.',
        tags: ['General', 'Lifestyle'],
        words: [
            createWord('Barista', 'Barista', 'noun'),
            createWord('Brew', 'Demlemek', 'verb'),
            createWord('Roast', 'Kavurmak', 'verb'),
            createWord('Decaf', 'Kafeinsiz', 'adjective'),
            createWord('Order', 'Sipariş', 'noun'),
        ]
    }
];
