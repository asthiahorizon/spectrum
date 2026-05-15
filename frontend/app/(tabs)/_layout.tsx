import { Tabs } from 'expo-router';
import { Home, Timer, ListChecks, BookHeart, Settings as SettingsIcon } from 'lucide-react-native';
import { colors } from '../../src/theme';
import { Platform } from 'react-native';
import { useT } from '../../src/i18n';

export default function TabsLayout() {
  const t = useT();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: colors.bgDeep,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingTop: 10,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
        },
        tabBarLabelStyle: { fontSize: 11, letterSpacing: 0.4, marginTop: 2 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tab_home'), tabBarIcon: ({ color }) => <Home color={color} size={22} strokeWidth={1.5} /> }} />
      <Tabs.Screen name="timer" options={{ title: t('tab_timer'), tabBarIcon: ({ color }) => <Timer color={color} size={22} strokeWidth={1.5} /> }} />
      <Tabs.Screen name="routines" options={{ title: t('tab_routines'), tabBarIcon: ({ color }) => <ListChecks color={color} size={22} strokeWidth={1.5} /> }} />
      <Tabs.Screen name="journal" options={{ title: t('tab_journal'), tabBarIcon: ({ color }) => <BookHeart color={color} size={22} strokeWidth={1.5} /> }} />
      <Tabs.Screen name="reglages" options={{ title: t('settings_title'), tabBarIcon: ({ color }) => <SettingsIcon color={color} size={22} strokeWidth={1.5} /> }} />
    </Tabs>
  );
}
