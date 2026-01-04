import { useWordStore } from '@/store/word-store';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

type SortType = 'date_desc' | 'date_asc' | 'alpha_asc' | 'alpha_desc';
export type FilterType = 'all' | 'Noun' | 'Verb' | 'Adjective' | 'Adverb' | 'Phrase';

export const useWordList = () => {
    const { words, removeWord } = useWordStore();

    // State for Search, Sort, and Filter
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortType>('date_desc');
    const [filterType, setFilterType] = useState<FilterType>('all');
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

    const handleDeleteWord = (id: string, text: string) => {
        Alert.alert(
            "Kelimeyi Sil",
            `"${text}" kelimesini silmek istediğinize emin misiniz?`,
            [
                { text: "Vazgeç", style: "cancel" },
                { text: "Sil", style: "destructive", onPress: () => removeWord(id) }
            ]
        );
    };

    return {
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
        toggleSort,
        getSortLabel,
        handleDeleteWord
    };
};
