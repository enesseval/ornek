import { useOnboardingStore } from '@/store/onboarding-store';
import { useWordStore } from '@/store/word-store';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowDownAZ, ArrowUpAZ, Calendar, ChevronRight, Flag, Flame, Play, Search, SlidersHorizontal, Trash2, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View, useColorScheme, useWindowDimensions } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import RNPickerSelect from 'react-native-picker-select';
import { SafeAreaView } from 'react-native-safe-area-context';

type SortType = 'date_desc' | 'date_asc' | 'alpha_asc' | 'alpha_desc';
type FilterType = 'all' | 'Noun' | 'Verb' | 'Adjective' | 'Adverb' | 'Phrase';

const TYPE_MAP: Record<string, string> = {
    'Noun': 'İsim',
    'Verb': 'Fiil',
    'Adjective': 'Sıfat',
    'Adverb': 'Zarf',
    'Phrase': 'Kalıp',
    'Preposition': 'Edat',
    'Conjunction': 'Bağlaç',
    'Pronoun': 'Zamir',
    'Interjection': 'Ünlem'
};

const localizeType = (type: string) => TYPE_MAP[type] || type;

export default function HomeScreen() {
    const router = useRouter();
    const { name, gender, profileImage } = useOnboardingStore();
    const { words, removeWord } = useWordStore();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    // State for Search, Sort, and Filter
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortType>('date_desc');
    const [filterType, setFilterType] = useState<FilterType>('all');

    // UI toggle states
    const [showFilters, setShowFilters] = useState(false);

    // Derived State: Filtered and Sorted Words
    const filteredWords = useMemo(() => {
        let result = [...words];

        // 1. Search (Target word OR Meaning)
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter(w =>
                w.text.toLowerCase().includes(query) ||
                w.translation.toLowerCase().includes(query)
            );
        }

        // 2. Filter by Type
        if (filterType !== 'all') {
            result = result.filter(w => w.type === filterType);
        }

        // 3. Sort
        result.sort((a, b) => {
            switch (sortBy) {
                case 'date_desc':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'date_asc':
                    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                case 'alpha_asc':
                    return a.text.localeCompare(b.text);
                case 'alpha_desc':
                    return b.text.localeCompare(a.text);
                default:
                    return 0;
            }
        });

        return result;
    }, [words, searchQuery, sortBy, filterType]);

    const toggleSort = () => {
        const nextSort: Record<SortType, SortType> = {
            'date_desc': 'date_asc',
            'date_asc': 'alpha_asc',
            'alpha_asc': 'alpha_desc',
            'alpha_desc': 'date_desc'
        };
        setSortBy(nextSort[sortBy]);
    };

    const getSortLabel = () => {
        switch (sortBy) {
            case 'date_desc': return 'En Yeni';
            case 'date_asc': return 'En Eski';
            case 'alpha_asc': return 'A-Z';
            case 'alpha_desc': return 'Z-A';
        }
    };

    const scrollViewRef = React.useRef<ScrollView>(null);
    const [sectionY, setSectionY] = useState(0);

    const handleSearchFocus = () => {
        if (scrollViewRef.current && sectionY > 0) {
            scrollViewRef.current.scrollTo({ y: sectionY - 10, animated: true });
        }
    };

    const { height } = useWindowDimensions();

    return (
        <View className="flex-1 bg-background-light dark:bg-black">
            <StatusBar style="auto" />

            {/* Header */}
            <SafeAreaView edges={['top']} className="px-6 pb-2 bg-background-light/95 dark:bg-black/95 z-30">
                <View className="flex-row justify-between items-center py-2">
                    {/* Streak Badge */}
                    <View className="flex-row items-center gap-2 bg-white dark:bg-[#1C1C1E] rounded-full pl-3 pr-4 py-1.5 shadow-sm border border-gray-100 dark:border-white/10">
                        <View className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-500/20 items-center justify-center">
                            <Flame size={16} color="#FF9F0A" fill="#FF9F0A" />
                        </View>
                        <Text className="text-[14px] font-bold text-text-primary dark:text-white">14</Text>
                    </View>

                    {/* Profile Image */}
                    <TouchableOpacity
                        onPress={() => router.push('/(tabs)/profile')}
                        className="h-11 w-11 rounded-full overflow-hidden border-2 border-white dark:border-[#1C1C1E] shadow-sm"
                    >
                        <Image
                            source={
                                profileImage
                                    ? { uri: profileImage }
                                    : gender === 'female'
                                        ? require('../../../assets/girl.png')
                                        : gender === 'male'
                                            ? require('../../../assets/boy.png')
                                            : require('../../../assets/boy.png')
                            }
                            className="w-full h-full"
                        />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            <ScrollView
                ref={scrollViewRef}
                className="flex-1 px-6"
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                stickyHeaderIndices={[3]} // Stick the My Vocabulary section

            >

                {/* Greeting */}
                <View className="mt-2 mb-6">
                    <Text className="text-[32px] leading-[1.15] font-bold text-text-primary dark:text-white font-display">
                        Öğrenmeye hazır mısın,{"\n"}
                        <Text className="text-gray-500 dark:text-gray-400">
                            {name ? `${name}?` : '?'}
                        </Text>
                    </Text>
                </View>

                {/* Daily Goal Card */}
                <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-6 shadow-sm border border-gray-100 dark:border-white/5 mb-6">
                    <View className="flex-row justify-between items-start mb-5">
                        <View>
                            <Text className="font-bold text-[17px] text-text-primary dark:text-white mb-1">Günlük Hedef</Text>
                            <Text className="text-[13px] text-gray-500 dark:text-gray-400 font-medium">25 kelimeden 17'si tekrar edildi</Text>
                        </View>
                        <View className="h-10 w-10 rounded-full bg-primary/10 dark:bg-primary/20 items-center justify-center">
                            <Flag size={20} color="#4F46E5" fill="#4F46E5" />
                        </View>
                    </View>

                    {/* Progress Bar */}
                    <View className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mb-4">
                        <LinearGradient
                            colors={['#4F46E5', '#818cf8']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            className="h-full rounded-full w-[68%]"
                        />
                    </View>

                    {/* Weekly Stats */}
                    <View className="flex-row justify-between items-center">
                        <View className="flex-row -space-x-2">
                            {['P', 'S', 'Ç'].map((day, i) => (
                                <View key={day} className={`w-8 h-8 rounded-full border-[3px] border-white dark:border-[#1C1C1E] items-center justify-center ${i === 1 ? 'bg-primary z-10' : 'bg-gray-100 dark:bg-gray-800'}`}>
                                    <Text className={`text-[10px] font-bold ${i === 1 ? 'text-white' : 'text-gray-400'}`}>{day}</Text>
                                </View>
                            ))}
                        </View>
                        <Text className="text-[13px] font-semibold text-primary">%68 Tamamlandı</Text>
                    </View>
                </View>

                {/* Start Quiz Button */}
                <View className="mb-8">
                    <TouchableOpacity
                        disabled={words.length < 5}
                        onPress={() => router.push('/quiz/intro' as any)}
                        className={`w-full h-20 rounded-[24px] border border-gray-300 dark:border-none relative overflow-hidden flex-row items-center px-6 shadow-lg transition-transform
                            ${words.length < 5
                                ? 'bg-gray-100 dark:bg-white/5 justify-center'
                                : 'bg-primary shadow-primary/30 active:scale-[0.98] justify-between'
                            }
                        `}
                    >
                        {words.length >= 5 ? (
                            <>
                                {/* Glow Fix */}
                                <View className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />

                                <View className="flex-row items-center gap-4">
                                    <View className="w-12 h-12 rounded-full bg-white/20 items-center justify-center border border-white/10">
                                        <Play size={24} color="white" fill="white" className="ml-1" />
                                    </View>
                                    <Text className="text-[19px] font-bold text-white tracking-tight">Mücadele'ye Başla</Text>
                                </View>
                                <ChevronRight size={24} color="white" className="opacity-70" />
                            </>
                        ) : (
                            <Text className="text-gray-400 dark:text-gray-500 text-[15px] font-medium text-center">
                                Mücadele için {5 - words.length} kelime daha eklemelisiniz
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* My Vocabulary Header */}
                <View
                    className="mb-5 bg-background-light dark:bg-black pt-2"
                    onLayout={(event) => {
                        const layout = event.nativeEvent.layout;
                        setSectionY(layout.y);
                    }}
                >
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-[19px] font-bold text-text-primary dark:text-white">Kelimelerim</Text>
                        {/* Filter Toggle Button */}
                        <TouchableOpacity
                            onPress={() => setShowFilters(!showFilters)}
                            className={`p-2 rounded-full ${showFilters || filterType !== 'all' ? 'bg-primary/10' : 'bg-gray-100 dark:bg-white/5'}`}
                        >
                            <SlidersHorizontal size={20} color={showFilters || filterType !== 'all' ? '#4F46E5' : (isDark ? '#9CA3AF' : '#6B7280')} />
                        </TouchableOpacity>
                    </View>

                    {/* Search Bar */}
                    <View className="relative mb-4">
                        <View className="absolute left-4 top-3.5 z-10">
                            <Search size={20} color="#9CA3AF" />
                        </View>
                        <TextInput
                            onFocus={handleSearchFocus}
                            placeholder="Kelime veya anlam ara..."
                            placeholderTextColor="#6B7280"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            className="w-full h-12 bg-gray-100/50 dark:bg-white/5 rounded-2xl pl-12 pr-10 text-[15px] text-text-primary dark:text-white border border-transparent focus:border-primary/50"
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity
                                onPress={() => setSearchQuery('')}
                                className="absolute right-3 top-3 p-1 rounded-full bg-gray-200 dark:bg-white/10"
                            >
                                <X size={14} color={isDark ? '#D1D5DB' : '#6B7280'} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Active Filters & Sort Panel */}
                    {(showFilters || filterType !== 'all') && (
                        <View className="mb-4 gap-4 bg-white dark:bg-[#1C1C1E] p-4 rounded-3xl border border-gray-100 dark:border-white/5">

                            {/* Sorting Section */}
                            <View>
                                <Text className="text-[12px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-wider">Sıralama</Text>
                                <View className="bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10 overflow-hidden">
                                    <RNPickerSelect
                                        onValueChange={(value) => value && setSortBy(value)}
                                        items={[
                                            { label: 'En Yeni', value: 'date_desc' },
                                            { label: 'En Eski', value: 'date_asc' },
                                            { label: 'A-Z', value: 'alpha_asc' },
                                            { label: 'Z-A', value: 'alpha_desc' },
                                        ]}
                                        value={sortBy}
                                        placeholder={{}}
                                        useNativeAndroidPickerStyle={false}
                                        darkTheme={isDark}
                                        style={{
                                            inputIOS: {
                                                paddingHorizontal: 16,
                                                paddingVertical: 12,
                                                fontSize: 14,
                                                color: isDark ? '#D1D5DB' : '#4B5563',
                                                fontWeight: '500',
                                            },
                                            inputAndroid: {
                                                paddingHorizontal: 16,
                                                paddingVertical: 12,
                                                fontSize: 14,
                                                color: isDark ? '#D1D5DB' : '#4B5563',
                                                fontWeight: '500',
                                            },
                                            iconContainer: {
                                                top: 12,
                                                right: 12,
                                            }
                                        }}
                                        Icon={() => <ChevronRight size={16} color="#9CA3AF" />}
                                    >
                                        <View className="flex-row items-center justify-between px-4 py-3 w-full">
                                            <View className="flex-row items-center gap-2">
                                                {sortBy.includes('date') ? <Calendar size={16} color="#6B7280" /> :
                                                    sortBy.includes('desc') ? <ArrowDownAZ size={16} color="#6B7280" /> : <ArrowUpAZ size={16} color="#6B7280" />}
                                                <Text className="text-[14px] text-gray-600 dark:text-gray-300 font-medium">{getSortLabel()}</Text>
                                            </View>
                                            <ChevronRight size={16} color="#9CA3AF" />
                                        </View>
                                    </RNPickerSelect>
                                </View>
                            </View>

                            <View className="h-[1px] bg-gray-100 dark:bg-white/5" />

                            {/* Filter Section */}
                            <View>
                                <Text className="text-[12px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-wider">Kategoriler ({words.length})</Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {/* All Toggle */}
                                    <TouchableOpacity
                                        onPress={() => setFilterType('all')}
                                        className={`px-3 py-2 rounded-xl border ${filterType === 'all' ? 'bg-primary border-primary' : 'bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-white/10'}`}
                                    >
                                        <Text className={`text-[13px] font-medium ${filterType === 'all' ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}>Tümü</Text>
                                    </TouchableOpacity>

                                    {/* Dynamic Categories */}
                                    {[
                                        { id: 'Noun', label: 'İsim' },
                                        { id: 'Verb', label: 'Fiil' },
                                        { id: 'Adjective', label: 'Sıfat' },
                                        { id: 'Adverb', label: 'Zarf' },
                                        { id: 'Phrase', label: 'Kalıp' },
                                    ].filter(cat => words.some(w => w.type === cat.id)).map((cat) => (
                                        <TouchableOpacity
                                            key={cat.id}
                                            onPress={() => setFilterType(cat.id as FilterType)}
                                            className={`px-3 py-2 rounded-xl border ${filterType === cat.id ? 'bg-primary border-primary' : 'bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-white/10'}`}
                                        >
                                            <Text className={`text-[13px] font-medium ${filterType === cat.id ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                                                {cat.label} <Text className="text-[10px] opacity-60">({words.filter(w => w.type === cat.id).length})</Text>
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        </View>
                    )}
                </View>

                {/* Word List */}
                <View className="pb-8" style={{ minHeight: height }}>
                    {words.length === 0 ? (
                        <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-8 items-center justify-center shadow-sm border border-gray-100 dark:border-white/5">
                            <Text className="text-gray-400 text-center">Henüz kelime eklemediniz.</Text>
                        </View>
                    ) : filteredWords.length === 0 ? (
                        <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-8 items-center justify-center shadow-sm border border-gray-100 dark:border-white/5">
                            <Text className="text-gray-400 text-center">Aradığınız kriterlere uygun kelime bulunamadı.</Text>
                            <TouchableOpacity onPress={() => { setSearchQuery(''); setFilterType('all'); }} className="mt-4 px-4 py-2 bg-gray-100 dark:bg-white/10 rounded-lg">
                                <Text className="text-sm font-semibold text-gray-600 dark:text-gray-300">Filtreleri Temizle</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        filteredWords.map((item, index) => (
                            <View key={item.id} className="mb-3 rounded-[20px] overflow-hidden shadow-sm bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-white/5">
                                <Swipeable
                                    renderRightActions={(progress, dragX) => (
                                        <View className="bg-red-500 justify-center items-end pr-6 w-24 h-full">
                                            <TouchableOpacity
                                                onPress={() => {
                                                    Alert.alert(
                                                        "Kelimeyi Sil",
                                                        `"${item.text}" kelimesini silmek istediğinize emin misiniz?`,
                                                        [
                                                            { text: "Vazgeç", style: "cancel" },
                                                            { text: "Sil", style: "destructive", onPress: () => removeWord(item.id) }
                                                        ]
                                                    );
                                                }}
                                                style={{ width: '100%', height: '100%', alignItems: 'flex-end', justifyContent: 'center' }}
                                            >
                                                <Trash2 size={24} color="white" />
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                >
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={() => router.push(`/word/${item.id}`)}
                                        className="p-5 flex-row justify-between items-center bg-white dark:bg-[#1C1C1E]"
                                    >
                                        <View className="flex-1 pr-4">
                                            <View className="flex-row items-center gap-2 mb-1.5">
                                                <Text className="text-[17px] font-bold text-text-primary dark:text-white">{item.text}</Text>
                                                <View className="bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                                                    <Text className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase">{localizeType(item.type)}</Text>
                                                </View>
                                            </View>
                                            <Text className="text-[14px] text-gray-500 dark:text-gray-400 line-clamp-1" numberOfLines={1}>{item.translation}</Text>
                                        </View>
                                        <View className="w-8 h-8 rounded-full bg-gray-50 dark:bg-white/5 items-center justify-center">
                                            <ChevronRight size={18} color="#D1D5DB" className="dark:text-gray-600" />
                                        </View>
                                    </TouchableOpacity>
                                </Swipeable>
                            </View>
                        ))
                    )}
                </View>

            </ScrollView>
        </View>
    );
}
