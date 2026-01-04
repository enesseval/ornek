import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { BarChart2, Home, Plus } from 'lucide-react-native';

import { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');
const FLOATING_MARGIN = width * 0.075;
const BAR_HEIGHT = 70;

export default function TabLayout() {
    const router = useRouter();
    const pathname = usePathname();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarStyle: {
                    position: 'absolute',
                    bottom: 20,
                    height: BAR_HEIGHT,
                    marginHorizontal: FLOATING_MARGIN,
                    backgroundColor: 'transparent',
                    borderRadius: BAR_HEIGHT / 2,
                    borderTopWidth: 0,
                    elevation: 0,
                },

                tabBarBackground: () => (
                    <View style={styles.barWrapper}>
                        {/* BORDER + HIGHLIGHT */}
                        <LinearGradient
                            colors={[
                                'rgba(255,255,255,0.35)', // sol üst glow
                                'rgba(255,255,255,0.12)',
                                'rgba(255,255,255,0.12)',
                                'rgba(255,255,255,0.30)', // sağ alt glow
                            ]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.border}
                        >
                            {/* INNER GLASS */}
                            <View style={styles.inner}>
                                <BlurView
                                    intensity={70}
                                    tint="systemMaterialDark"
                                    style={StyleSheet.absoluteFill}
                                />
                            </View>
                        </LinearGradient>
                    </View>
                ),

                tabBarShowLabel: false,

                tabBarItemStyle: {
                    height: BAR_HEIGHT,
                    justifyContent: 'center',
                    alignItems: 'center',
                },
            }}
        >
            {/* HOME */}
            <Tabs.Screen
                name="index"
                options={{
                    tabBarButton: ({ onPress }) => (
                        <TabButton
                            active={pathname === '/'}
                            onPress={onPress}
                            icon={<Home size={22} color="#fff" />}
                        />
                    ),
                }}
            />

            {/* ADD */}
            <Tabs.Screen
                name="add"
                options={{
                    tabBarButton: () => (
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                router.push('/add-modal');
                            }}
                            activeOpacity={0.9}
                            style={styles.addWrapper}
                        >
                            <View style={styles.addButton}>
                                <Plus size={30} color="#000" strokeWidth={3} />
                            </View>
                        </TouchableOpacity>
                    ),
                }}
            />

            {/* STATS */}
            <Tabs.Screen
                name="stats"
                options={{
                    tabBarButton: ({ onPress }) => (
                        <TabButton
                            active={pathname === '/stats'}
                            onPress={onPress}
                            icon={<BarChart2 size={22} color="#fff" />}
                        />
                    ),
                }}
            />

            <Tabs.Screen name="profile" options={{ href: null }} />
        </Tabs>
    );
}

/* ---------------------------------- */
/* TAB BUTTON */
/* ---------------------------------- */

function TabButton({
    active,
    onPress,
    icon,
}: {
    active: boolean;
    onPress?: (e: any) => void;
    icon: React.ReactNode;
}) {
    const scale = useRef(new Animated.Value(1)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scale, {
                toValue: active ? 1.1 : 1,
                friction: 6,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: active ? 1 : 0,
                duration: 180,
                useNativeDriver: true,
            }),
        ]).start();
    }, [active]);

    const handlePress = (e: any) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        onPress?.(e);
    };

    return (
        <TouchableOpacity
            onPress={handlePress}
            activeOpacity={0.85}
            style={styles.sideWrapper}
        >
            <Animated.View
                style={[
                    styles.activeIcon,
                    { opacity, transform: [{ scale }] },
                ]}
            />
            <Animated.View
                style={{ position: 'absolute', transform: [{ scale }] }}
            >
                {icon}
            </Animated.View>
        </TouchableOpacity>
    );
}

/* ---------------------------------- */
/* STYLES */
/* ---------------------------------- */

const styles = StyleSheet.create({
    barWrapper: {
        flex: 1,
        justifyContent: 'center',
    },

    border: {
        height: BAR_HEIGHT,
        borderRadius: BAR_HEIGHT / 2,
        padding: 1.5, // full border görünür
    },

    inner: {
        flex: 1,
        borderRadius: BAR_HEIGHT / 2,
        overflow: 'hidden',
        backgroundColor: 'rgba(16,16,16,0.45)', // yekpare cam
    },

    sideWrapper: {
        height: BAR_HEIGHT,
        width: BAR_HEIGHT,
        justifyContent: 'center',
        alignItems: 'center',
    },

    activeIcon: {
        position: 'absolute',
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.14)',
    },

    addWrapper: {
        height: BAR_HEIGHT,
        justifyContent: 'center',
        alignItems: 'center',
    },

    addButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
    },
});
