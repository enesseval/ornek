import { MOCK_PACKS, WordPack } from '@/constants/packs';
import { FilterType, useWordList } from '@/hooks/useWordList';
import '@/i18n'; // Init i18n
import { useOnboardingStore } from '@/store/onboarding-store';
import { usePackStore } from '@/store/pack-store';
import { useWordStore } from '@/store/word-store';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowDownAZ, ArrowUpAZ, Calendar, ChevronRight, Play, Plus, Search, Shuffle, SlidersHorizontal, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View, useColorScheme, useWindowDimensions } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import RNPickerSelect from 'react-native-picker-select';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { name, interests, userPersona } = useOnboardingStore(); // Added interests/persona for filtering
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    // Pack Store
    const { dailyPacks, initDailyPacks, fetchNewPack, clearPacks, isLoading } = usePackStore();

    // Init Packs on Mount
    useEffect(() => {
        initDailyPacks(interests || ['General'], 'A1');
    }, []);

    const handleRefreshPacks = () => {
        Alert.alert(
            "Yenile",
            "Mevcut paketler silinip yenileri oluşturulsun mu?",
            [
                { text: "İptal", style: 'cancel' },
                {
                    text: "Yenile",
                    onPress: async () => {
                        clearPacks(); // Clear existing
                        await initDailyPacks(interests || ['General'], 'A1'); // Fetch fresh batch
                    }
                }
            ]
        );
    };

    // Custom Hook logic
    const {
        words,
        filteredWords,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        filterType,
        setFilterType,
        showFilters,
        setShowFilters,
        getSortLabel,
        handleDeleteWord
    } = useWordList();

    // Direct store access for adding words (Pack logic)
    const { addWords } = useWordStore();

    // Smart Filtering Logic
    const activePacks = dailyPacks.length > 0 ? dailyPacks : MOCK_PACKS;
    const [shuffleSeed, setShuffleSeed] = useState(0);

    const recommendedPacks = useMemo(() => {
        // Filter based on user persona or interests tags
        // normalize tags to lowercase for comparison
        const userTags = (interests || []).map(i => i.toLowerCase());
        if (userPersona) userTags.push(userPersona.toLowerCase());

        let relevant = MOCK_PACKS.filter(p =>
            p.tags.some(tag => userTags.includes(tag.toLowerCase()))
        );

        // If no matches (or "General" persona), show everything/random mix
        if (relevant.length === 0) relevant = [...MOCK_PACKS];

        // "Shuffle" effect - just random slice for now if we had many packs
        // For now, since we have few packs, just re-ordering or showing all is fine.
        // We'll modify the order based on seed
        return relevant.sort(() => 0.5 - Math.random());
    }, [interests, userPersona, shuffleSeed]);

    const handleAddPack = (pack: WordPack) => {
        addWords(pack.words);
        Alert.alert(
            t('daily_drops.added_title'),
            t('daily_drops.added_msg'),
            [{ text: "Tamam" }]
        );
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
            <SafeAreaView edges={['top']} className="flex-1">
                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 20 }}
                    showsVerticalScrollIndicator={false}
                    ref={scrollViewRef}
                >

                    {/* Header: Greeting & Profile */}
                    <View className="flex-row justify-between items-center mb-6 pt-4">
                        <View>
                            <Text className="text-[14px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide mb-1">
                                {t('greeting')}
                            </Text>
                            <Text className="text-[28px] font-bold text-text-primary dark:text-white font-display">
                                {name || 'Gezgin'}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={() => router.push('/profile')} className="shadow-lg shadow-black/10">
                            <View className="w-12 h-12 rounded-full bg-gray-200 dark:bg-white/10 items-center justify-center border-2 border-white dark:border-white/20 overflow-hidden">
                                <Text className="text-xl">👤</Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Daily Drops (Packs) */}
                    <View className="mb-8">
                        <View className="flex-row justify-between items-end mb-4 px-1">
                            <View>
                                <Text className="text-[20px] font-bold text-text-primary dark:text-white">{t('daily_drops.title')}</Text>
                                <Text className="text-[13px] text-gray-500 dark:text-gray-400 font-medium">{t('daily_drops.subtitle')}</Text>
                            </View>

                            <View className="flex-row gap-2">
                                <TouchableOpacity
                                    onPress={handleRefreshPacks}
                                    disabled={isLoading}
                                    className={`flex-row items-center bg-gray-100 dark:bg-white/10 px-3 py-1.5 rounded-full ${isLoading ? 'opacity-50' : ''}`}
                                >
                                    {isLoading ? (
                                        <Text className="text-[12px] font-semibold text-gray-600 dark:text-gray-300">...</Text>
                                    ) : (
                                        <Shuffle size={14} color={isDark ? '#D1D5DB' : '#6B7280'} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>

                        {isLoading && dailyPacks.length === 0 ? (
                            <View className="h-[170px] items-center justify-center bg-gray-50 dark:bg-white/5 rounded-[32px]">
                                <Text className="text-gray-400">Paketler hazırlanıyor...</Text>
                            </View>
                        ) : (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
                                {activePacks.map((pack) => (
                                    <TouchableOpacity
                                        key={pack.id}
                                        onPress={() => handleAddPack(pack)}
                                        activeOpacity={0.9}
                                        className="w-[280px] h-[170px] mr-5 rounded-[32px] p-6 justify-between relative overflow-hidden bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-white/5 shadow-lg shadow-indigo-500/10"
                                    >
                                        {/* Gradient Background Hint */}
                                        <LinearGradient
                                            colors={
                                                (pack.tags || []).includes('professional') ? ['#4F46E515', '#4F46E500'] :
                                                    (pack.tags || []).includes('traveler') ? ['#0EA5E915', '#0EA5E900'] :
                                                        ['#F59E0B15', '#F59E0B00']
                                            }
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                            className="absolute top-0 left-0 right-0 bottom-0"
                                        />

                                        <View className="flex-row justify-between items-start">
                                            <View className={`px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/10 self-start backdrop-blur-md border border-white/20`}>
                                                <Text className="text-[11px] font-bold text-text-primary dark:text-white uppercase tracking-wide">{pack.level || 'A1'}</Text>
                                            </View>
                                            <View className="w-10 h-10 rounded-full bg-primary items-center justify-center shadow-md shadow-primary/30">
                                                <Plus size={20} color="white" />
                                            </View>
                                        </View>

                                        <View>
                                            <Text className="text-[20px] font-bold text-text-primary dark:text-white leading-tight mb-2 font-display">{pack.title}</Text>
                                            <Text className="text-[13px] text-text-secondary dark:text-gray-400 leading-snug line-clamp-2" numberOfLines={2}>
                                                {pack.description}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        )}
                    </View>

                    {/* Review Card (Smaller) */}
                    <TouchableOpacity
                        onPress={() => router.push('/quiz/intro' as any)}
                        className="mb-8 w-full h-16 bg-white dark:bg-[#1C1C1E] rounded-2xl flex-row items-center px-6 shadow-sm border border-gray-100 dark:border-white/5 active:scale-[0.99] transition-transform"
                    >
                        <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center mr-4">
                            <Play size={16} color="#4F46E5" fill="#4F46E5" />
                        </View>
                        <Text className="text-text-primary dark:text-white font-bold text-[16px] flex-1">{t('actions.review')}</Text>
                        <ChevronRight size={20} color={isDark ? '#6B7280' : '#D1D5DB'} />
                    </TouchableOpacity>


                    {/* My Vocabulary Header */}
                    <View
                        className="mb-5 bg-background-light dark:bg-black pt-2"
                        onLayout={(event) => {
                            const layout = event.nativeEvent.layout;
                            setSectionY(layout.y);
                        }}
                    >
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-[19px] font-bold text-text-primary dark:text-white">{t('my_arsenal.title')}</Text>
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
                                placeholder={t('my_arsenal.search_placeholder')}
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
                                    <Text className="text-[12px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-wider">{t('my_arsenal.sort')}</Text>
                                    <View className="bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10 overflow-hidden">
                                        <RNPickerSelect
                                            onValueChange={(value) => value && setSortBy(value)}
                                            items={[
                                                { label: t('sort_options.newest'), value: 'date_desc' },
                                                { label: t('sort_options.oldest'), value: 'date_asc' },
                                                { label: t('sort_options.az'), value: 'alpha_asc' },
                                                { label: t('sort_options.za'), value: 'alpha_desc' },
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
                                    <Text className="text-[12px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-wider">{t('my_arsenal.filter')} ({words.length})</Text>
                                    <View className="flex-row flex-wrap gap-2">
                                        {/* All Toggle */}
                                        <TouchableOpacity
                                            onPress={() => setFilterType('all')}
                                            className={`px-3 py-2 rounded-xl border ${filterType === 'all' ? 'bg-primary border-primary' : 'bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-white/10'}`}
                                        >
                                            <Text className={`text-[13px] font-medium ${filterType === 'all' ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}>{t('filters.all')}</Text>
                                        </TouchableOpacity>

                                        {/* Dynamic Categories */}
                                        {[
                                            { id: 'Noun', label: t('types.noun') },
                                            { id: 'Verb', label: t('types.verb') },
                                            { id: 'Adjective', label: t('types.adjective') },
                                            { id: 'Adverb', label: t('types.adverb') },
                                            { id: 'Phrase', label: t('types.phrase') },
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
                                <Text className="text-gray-400 text-center">{t('my_arsenal.empty')}</Text>
                            </View>
                        ) : filteredWords.length === 0 ? (
                            <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-8 items-center justify-center shadow-sm border border-gray-100 dark:border-white/5">
                                <Text className="text-gray-400 text-center">{t('my_arsenal.empty_search')}</Text>
                                <TouchableOpacity onPress={() => { setSearchQuery(''); setFilterType('all'); }} className="mt-4 px-4 py-2 bg-gray-100 dark:bg-white/10 rounded-lg">
                                    <Text className="text-sm font-semibold text-gray-600 dark:text-gray-300">{t('my_arsenal.clear_filters')}</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            filteredWords.map((item, index) => (
                                <View key={item.id} className="mb-3 rounded-[20px] overflow-hidden shadow-sm bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-white/5">
                                    <Swipeable
                                        renderRightActions={(progress, dragX) => (
                                            <View className="bg-red-500 justify-center items-end pr-6 w-24 h-full">
                                                <TouchableOpacity
                                                    onPress={() => handleDeleteWord(item.id, item.text)}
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
                                                        <Text className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase">{t(`types.${item.type.toLowerCase()}`, item.type)}</Text>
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
            </SafeAreaView>
        </View >
    );
}
