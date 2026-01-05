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

const createWord = (text: string, translation: string, type: string, sentence: string, sentenceTrans: string, nativeLang = 'tr-TR', targetLang = 'en-US'): Word => ({
    id: uuidv4(),
    text,
    translation,
    type,
    meanings: [{ type, translation }],
    exampleSentences: [{ original: sentence, translated: sentenceTrans }],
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
        subtitle: 'İş dünyasında hayatta kalma',
        level: 'B1',
        description: 'Toplantılarda, sunumlarda ve kahve molalarında ihtiyacın olacak 5 kritik kelime.',
        tags: ['business', 'professional'],
        words: [
            createWord('Deadline', 'Son Teslim Tarihi', 'noun', 'The deadline for the project is tomorrow.', 'Projenin son teslim tarihi yarın.'),
            createWord('Synergy', 'Sinerji', 'noun', 'We need to create synergy between the teams.', 'Takımlar arasında sinerji yaratmamız gerekiyor.'),
            createWord('Audit', 'Denetim', 'noun', 'The company is undergoing an annual audit.', 'Şirket yıllık denetimden geçiyor.'),
            createWord('Resign', 'İstifa Etmek', 'verb', 'He decided to resign from his position.', 'Pozisyonundan istifa etmeye karar verdi.'),
            createWord('Negotiate', 'Müzakere Etmek', 'verb', 'They are trying to negotiate a better deal.', 'Daha iyi bir anlaşma için müzakere etmeye çalışıyorlar.'),
        ]
    },
    {
        id: 'pack_traveler_1',
        title: 'Havalimanı Hayatta Kalma',
        subtitle: 'Kaybolmadan uçağa yetiş',
        level: 'A2',
        description: 'Pasaport kontrolünden uçağa biniş kapısına kadar seni kurtaracak kelimeler.',
        tags: ['traveler', 'tourism'],
        words: [
            createWord('Gate', 'Kapı', 'noun', 'Which gate is our flight departing from?', 'Uçağımız hangi kapıdan kalkıyor?'),
            createWord('Customs', 'Gümrük', 'noun', 'You need to declare items at customs.', 'Gümrükte eşyaları beyan etmeniz gerekir.'),
            createWord('Delay', 'Rötar', 'noun', 'The flight has a two-hour delay.', 'Uçuşun iki saat rötarı var.'),
            createWord('Boarding', 'Uçağa Biniş', 'noun', 'Boarding will start in 10 minutes.', 'Uçağa biniş 10 dakika içinde başlayacak.'),
            createWord('Luggage', 'Bagaj', 'noun', 'I lost my luggage at the airport.', 'Havalimanında bagajımı kaybettim.'),
        ]
    },
    {
        id: 'pack_general_1',
        title: 'Kahve Dükkanı',
        subtitle: 'Siparişini havalı ver',
        level: 'A1',
        description: 'Barista ile konuşurken "Sıcak Çikolata" demekten fazlasını yap.',
        tags: ['general', 'lifestyle'],
        words: [
            createWord('Barista', 'Barista', 'noun', 'The barista made a perfect latte.', 'Barista mükemmel bir latte yaptı.'),
            createWord('Brew', 'Demlemek', 'verb', 'I utilize a French press to brew my coffee.', 'Kahvemi demlemek için French press kullanıyorum.'),
            createWord('Roast', 'Kavurmak', 'verb', 'They roast their own coffee beans here.', 'Burada kendi kahve çekirdeklerini kavuruyorlar.'),
            createWord('Decaf', 'Kafeinsiz', 'adjective', 'Do you have decaf coffee?', 'Kafeinsiz kahveniz var mı?'),
            createWord('Order', 'Sipariş', 'noun', 'Can I place an order for a cappuccino?', 'Bir cappuccino siparişi verebilir miyim?'),
        ]
    },
    {
        id: 'pack_tech_1',
        title: 'Yazılım Dünyası',
        subtitle: 'Kodların arasında kaybolma',
        level: 'B2',
        description: 'Frontend, backend ve deploy süreçlerinde duyacağın terimler.',
        tags: ['professional', 'tech', 'developer'],
        words: [
            createWord('Deploy', 'Dağıtıma Çıkarmak', 'verb', 'We will deploy the new feature tonight.', 'Yeni özelliği bu gece yayına alacağız.'),
            createWord('Bug', 'Hata', 'noun', 'There is a critical bug in the login flow.', 'Giriş akışında kritik bir hata var.'),
            createWord('Framework', 'Çatı', 'noun', 'React is a popular JavaScript framework.', 'React popüler bir JavaScript çatısıdır.'),
            createWord('Backend', 'Arka Uç', 'noun', 'The backend server is down.', 'Arka uç sunucusu çöktü.'),
            createWord('API', 'API', 'noun', 'We need to fetch data from the API.', 'API\'den veri çekmemiz gerekiyor.'),
        ]
    },
    {
        id: 'pack_social_1',
        title: 'Parti Zamanı',
        subtitle: 'Sosyalleşirken lazım olur',
        level: 'A2',
        description: 'Yeni insanlarla tanışırken kullanabileceğin havalı kelimeler.',
        tags: ['social', 'general'],
        words: [
            createWord('Host', 'Ev Sahibi', 'noun', 'The host of the party was very welcoming.', 'Partinin ev sahibi çok misafirperverdi.'),
            createWord('Invitation', 'Davetiye', 'noun', 'Did you receive an invitation?', 'Davetiye aldın mı?'),
            createWord('Toast', 'Kadeh Kaldırmak', 'verb', 'Let\'s purpose a toast to the bride.', 'Geline kadeh kaldıralım.'),
            createWord('Venue', 'Mekan', 'noun', 'The venue is located in the city center.', 'Mekan şehir merkezinde bulunuyor.'),
            createWord('Atmosphere', 'Atmosfer', 'noun', 'The atmosphere was electric.', 'Atmosfer harikaydı.'),
        ]
    }
];
