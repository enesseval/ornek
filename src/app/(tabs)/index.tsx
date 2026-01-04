import { MOCK_PACKS, WordPack } from '@/constants/packs';
import { FilterType, useWordList } from '@/hooks/useWordList';
import { useOnboardingStore } from '@/store/onboarding-store';
import { useWordStore } from '@/store/word-store';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowDownAZ, ArrowUpAZ, Calendar, ChevronRight, Play, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View, useColorScheme, useWindowDimensions } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import RNPickerSelect from 'react-native-picker-select';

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
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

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

    const handleAddPack = (pack: WordPack) => {
        addWords(pack.words);
        Alert.alert(
            "Paket Eklendi",
            `"${pack.title}" paketindeki kelimeler cephaneliğine eklendi.`,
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
            <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

                {/* Welcome & Review Card */}
                <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-6 shadow-sm border border-gray-100 dark:border-white/5 mb-6">
                    <Text className="text-[28px] font-bold text-text-primary dark:text-white mb-2 font-display">
                        Merhaba, {name || 'Gezgin'}!
                    </Text>
                    <Text className="text-[15px] text-gray-500 dark:text-gray-400 leading-relaxed mb-6">
                        Bugün kelimelerini gözden geçirmek ve hikayeni devam ettirmek için harika bir gün.
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.push('/quiz/intro' as any)}
                        className="w-full h-14 bg-primary rounded-2xl flex-row items-center justify-center space-x-2 active:opacity-90 transition-opacity"
                    >
                        <Play size={20} color="white" fill="white" />
                        <Text className="text-white font-bold text-[16px]">Kelimeleri Gözden Geçir</Text>
                    </TouchableOpacity>
                </View>

                {/* Daily Drops (Packs) */}
                <View className="mb-8">
                    <View className="flex-row justify-between items-end mb-4 px-1">
                        <View>
                            <Text className="text-[20px] font-bold text-text-primary dark:text-white">Günün Seçkileri</Text>
                            <Text className="text-[13px] text-gray-500 dark:text-gray-400 font-medium">Senin için kürate edildi</Text>
                        </View>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 24, paddingLeft: 4 }}>
                        {MOCK_PACKS.map((pack) => (
                            <TouchableOpacity
                                key={pack.id}
                                onPress={() => handleAddPack(pack)}
                                activeOpacity={0.9}
                                className="w-[260px] h-[160px] mr-4 rounded-[28px] p-5 justify-between relative overflow-hidden bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-white/5 shadow-sm"
                            >
                                {/* Gradient Background Hint */}
                                <LinearGradient
                                    colors={
                                        pack.tags.includes('Professional') ? ['#4F46E520', '#4F46E500'] :
                                            pack.tags.includes('Traveler') ? ['#0EA5E920', '#0EA5E900'] :
                                                ['#F59E0B20', '#F59E0B00']
                                    }
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    className="absolute top-0 left-0 right-0 bottom-0 opacity-60"
                                />

                                <View>
                                    <View className="flex-row justify-between items-start mb-2">
                                        <View className={`px-2.5 py-1 rounded-lg bg-white/60 dark:bg-white/10 self-start backdrop-blur-md`}>
                                            <Text className="text-[11px] font-bold text-text-primary dark:text-white uppercase tracking-wide">{pack.level}</Text>
                                        </View>
                                        {/* Icon Placeholder or Add Button */}
                                        <View className="w-8 h-8 rounded-full bg-white/80 dark:bg-white/10 items-center justify-center">
                                            <Plus size={18} color={isDark ? 'white' : 'black'} />
                                        </View>
                                    </View>
                                    <View>
                                        <Text className="text-[19px] font-bold text-text-primary dark:text-white leading-tight mb-1">{pack.title}</Text>
                                        <Text className="text-[13px] text-text-secondary dark:text-gray-400 leading-tight line-clamp-2" numberOfLines={2}>
                                            {pack.description}
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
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
        </View >
    );
}
