import { useOnboardingStore } from '@/store/onboarding-store';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, Check, ChevronDown, ChevronLeft, GraduationCap, MessageCircle, X } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Modal, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const LANGUAGES = [
    { code: 'tr-TR', label: 'Türkçe', flag: '🇹🇷' },
    { code: 'en-US', label: 'İngilizce', flag: '🇬🇧' },
    { code: 'es-ES', label: 'İspanyolca', flag: '🇪🇸' },
    { code: 'fr-FR', label: 'Fransızca', flag: '🇫🇷' },
    { code: 'de-DE', label: 'Almanca', flag: '🇩🇪' },
    { code: 'it-IT', label: 'İtalyanca', flag: '🇮🇹' },
];

export default function LanguageSelectionScreen() {
    const router = useRouter();
    const { setNativeLanguage, setTargetLanguage } = useOnboardingStore();

    // UI States
    const [selectedNative, setSelectedNative] = useState<typeof LANGUAGES[0] | null>(null);
    const [selectedTarget, setSelectedTarget] = useState<typeof LANGUAGES[0] | null>(null);

    // Modal States
    const [modalVisible, setModalVisible] = useState(false);
    const [selectingType, setSelectingType] = useState<'native' | 'target'>('target');

    const openLanguageModal = (type: 'native' | 'target') => {
        setSelectingType(type);
        setModalVisible(true);
    };

    const handleSelectLanguage = (lang: typeof LANGUAGES[0]) => {
        if (selectingType === 'native') {
            setSelectedNative(lang);
            // If native matches target, clear target
            if (lang.code === selectedTarget?.code) {
                setSelectedTarget(null);
            }
        } else {
            setSelectedTarget(lang);
        }
        setModalVisible(false);
    };

    const handleContinue = () => {
        if (!selectedTarget || !selectedNative) return;
        setNativeLanguage(selectedNative.code);
        setTargetLanguage(selectedTarget.code);
        router.push('/onboarding/level');
    };

    // Filter languages for Target selection (prevent selecting same as native)
    const availableLanguages = LANGUAGES.map(lang => ({
        ...lang,
        disabled: selectingType === 'target' && !!selectedNative && lang.code === selectedNative.code
    }));

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header */}
            <View className="px-6 pt-12 pb-2 z-10">
                <View className="flex-row items-center justify-between mb-5">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-surface-dark border border-gray-200 dark:border-white/10 shadow-sm pr-[2px]"
                    >
                        <ChevronLeft size={24} color="white" />
                    </TouchableOpacity>
                </View>

                {/* Progress Bar */}
                <View className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <View className="h-full bg-primary rounded-full w-[25%]" />
                </View>
            </View>

            {/* Main Content */}
            <Animated.View entering={FadeInDown.duration(600).springify()} className="flex-1 px-6 pt-6">

                {/* Title Section */}
                <View className="mb-10">
                    <View className="w-14 h-14 items-center justify-center rounded-2xl bg-white dark:bg-surface-dark shadow-sm mb-6 rotate-[-3deg]">
                        <Text style={{ fontSize: 24 }}>🗣️</Text>
                    </View>
                    <Text className="text-text-light dark:text-white text-[32px] font-bold leading-[1.1] mb-3 font-display">
                        Yolculuğunuzu{"\n"}kişiselleştirelim
                    </Text>
                    <Text className="text-text-muted-light dark:text-text-muted-dark text-[17px] font-normal leading-relaxed">
                        Dil geçmişinize dayalı olarak mükemmel kelime yolculuğunu hazırlayacağız.
                    </Text>
                </View>

                {/* Form Section */}
                <View className="space-y-8">

                    {/* Native Language Select */}
                    <View className="space-y-3">
                        <Text className="text-xs py-4 font-bold uppercase tracking-wide text-text-muted-light dark:text-text-muted-dark ml-1 font-display">
                            Konuştuğum dil
                        </Text>
                        <TouchableOpacity
                            onPress={() => openLanguageModal('native')}
                            className={`w-full h-[72px] bg-white dark:bg-surface-dark rounded-3xl flex-row items-center pl-4 pr-5 shadow-sm border active:scale-[0.99] transition-transform ${!selectedNative ? 'border-primary/30 shadow-primary/10' : 'border-transparent'
                                }`}
                        >
                            <View className="w-10 h-10 rounded-full bg-primary dark:bg-primary items-center justify-center mr-4">
                                <MessageCircle size={20} color="white" />
                            </View>
                            <Text className={`text-[17px] font-medium flex-1 ${selectedNative ? 'text-text-light dark:text-white' : 'text-gray-400'}`}>
                                {selectedNative ? selectedNative.label : 'Dil seçin...'}
                            </Text>
                            <View className="flex-row items-center gap-3">
                                {selectedNative && <Text className="text-[24px]">{selectedNative.flag}</Text>}
                                <ChevronDown size={20} color="#9CA3AF" />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Target Language Select */}
                    <View className="space-y-3">
                        <Text className="text-xs py-4 font-bold uppercase tracking-wide text-text-muted-light dark:text-text-muted-dark ml-1 font-display">
                            Öğrenmek istediğim
                        </Text>
                        <TouchableOpacity
                            onPress={() => openLanguageModal('target')}
                            className={`w-full h-[72px] bg-white dark:bg-surface-dark rounded-3xl flex-row items-center pl-4 pr-5 shadow-sm border active:scale-[0.99] transition-transform ${!selectedTarget ? 'border-primary/30 shadow-primary/10' : 'border-transparent'
                                }`}
                        >
                            <View className="w-10 h-10 rounded-full bg-primary items-center justify-center mr-4 shadow-lg shadow-primary/30">
                                <GraduationCap size={20} color="white" />
                            </View>
                            <Text className={`text-[17px] font-medium flex-1 ${selectedTarget ? 'text-text-light dark:text-white' : 'text-gray-400'}`}>
                                {selectedTarget ? selectedTarget.label : 'Bir dil seçin...'}
                            </Text>
                            <View className="flex-row items-center gap-3">
                                {selectedTarget && <Text className="text-[24px]">{selectedTarget.flag}</Text>}
                                <ChevronDown size={20} color="#9CA3AF" />
                            </View>
                        </TouchableOpacity>
                    </View>

                </View>

            </Animated.View>

            {/* Footer Button */}
            <View className="px-6 pb-12 pt-4">
                <TouchableOpacity
                    onPress={handleContinue}
                    disabled={!selectedTarget || !selectedNative}
                    className={`w-full h-[60px] rounded-[24px] flex-row items-center justify-center shadow-lg transition-all ${selectedTarget && selectedNative
                        ? 'bg-primary active:scale-[0.98] shadow-primary/30'
                        : 'bg-gray-200 dark:bg-gray-800 opacity-70'
                        }`}
                >
                    <Text className={`text-[17px] font-bold mr-2 font-display ${selectedTarget && selectedNative ? 'text-white' : 'text-gray-400'}`}>
                        Devam et
                    </Text>
                    {selectedTarget && selectedNative && <ArrowRight size={20} color="white" strokeWidth={2.5} />}
                </TouchableOpacity>
            </View>

            {/* Language Selection Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View className="flex-1 bg-black/50 justify-end">
                        <TouchableWithoutFeedback onPress={() => { }}>
                            <View className="bg-background-light dark:bg-[#1C1C1E] rounded-t-[32px] overflow-hidden max-h-[80%]">
                                <View className="px-6 py-4 border-b border-gray-200 dark:border-white/10 flex-row items-center justify-between">
                                    <Text className="text-[17px] font-bold text-center flex-1 ml-6 text-text-light dark:text-white">
                                        {selectingType === 'native' ? 'Konuştuğum dil' : 'Öğrenmek istediğim'}
                                    </Text>
                                    <TouchableOpacity onPress={() => setModalVisible(false)} className="p-2 bg-gray-100 dark:bg-white/10 rounded-full">
                                        <X size={20} color="#6B7280" className="dark:text-gray-400" />
                                    </TouchableOpacity>
                                </View>
                                <FlatList
                                    data={availableLanguages}
                                    keyExtractor={(item) => item.code}
                                    contentContainerStyle={{ padding: 24, paddingBottom: 48 }}
                                    renderItem={({ item }) => {
                                        const isSelected = selectingType === 'native'
                                            ? selectedNative?.code === item.code
                                            : selectedTarget?.code === item.code;

                                        return (
                                            <TouchableOpacity
                                                onPress={() => !item.disabled && handleSelectLanguage(item)}
                                                disabled={item.disabled}
                                                className={`flex-row items-center p-4 mb-3 rounded-2xl ${isSelected
                                                    ? 'bg-primary/10 border border-primary/20'
                                                    : 'bg-white dark:bg-white/5 border border-transparent'
                                                    } ${item.disabled ? 'opacity-40' : 'active:scale-[0.99]'}`}
                                            >
                                                <Text className="text-[32px] mr-4">{item.flag}</Text>
                                                <Text className={`text-[17px] font-semibold flex-1 ${isSelected ? 'text-primary' : 'text-text-light dark:text-white'}`}>
                                                    {item.label}
                                                </Text>
                                                {isSelected && (
                                                    <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                                                        <Check size={14} color="white" strokeWidth={3} />
                                                    </View>
                                                )}
                                            </TouchableOpacity>
                                        );
                                    }}
                                />
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

        </View>
    );
}
