
import { Tabs, useRouter } from 'expo-router';
import { BarChart2, Home, Plus } from 'lucide-react-native';
import { Platform, TouchableOpacity, View } from 'react-native';

export default function TabLayout() {
    const router = useRouter();
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 66,
                    backgroundColor: Platform.select({ ios: 'transparent', default: 'rgba(255, 255, 255, 0.9)' }),
                    borderTopWidth: 0,
                    elevation: 0,
                },
                tabBarBackground: () => (
                    <View className="absolute inset-0 bg-white/90 dark:bg-[#1C1C1E]/90 border-t border-gray-100 dark:border-gray-600" />
                ),
                tabBarShowLabel: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, focused }) => (
                        <View className="items-center justify-center gap-1 mt-6 border border-transparent">
                            <View className="relative">
                                <Home size={28} color={focused ? '#4F46E5' : '#9CA3AF'} strokeWidth={focused ? 2.5 : 2} />
                                {focused && <View className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />}
                            </View>
                            <View className={focused ? 'opacity-100' : 'opacity-0'}>
                                {/* Label is visible only when focused or we can keep it always if design says so. Design says "Home" with text. */}
                            </View>
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="add"
                options={{
                    title: 'Add',
                    tabBarButton: (props) => (
                        <TouchableOpacity
                            onPress={() => router.push('/add-modal')}
                            className="absolute left-1/2 -ml-8 -top-6 w-16 h-16 rounded-full bg-primary shadow-lg shadow-primary/40 items-center justify-center border-[4px] border-[#FAFAFA] dark:border-black pointer-events-auto"
                        >
                            <Plus size={32} color="white" strokeWidth={2.5} />
                        </TouchableOpacity>
                    ),
                }}
            />
            <Tabs.Screen
                name="stats"
                options={{
                    title: 'Stats',
                    tabBarIcon: ({ color, focused }) => (
                        <View className="items-center justify-center gap-1 mt-6 border border-transparent">
                            <View className="relative">
                                <BarChart2 size={28} color={focused ? '#4F46E5' : '#9CA3AF'} strokeWidth={focused ? 2.5 : 2} />
                                {focused && <View className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />}
                            </View>
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    href: null,
                }}
            />
        </Tabs>
    );
}
