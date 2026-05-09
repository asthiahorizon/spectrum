import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { ensureSeeded } from '../src/seed';
import { colors } from '../src/theme';
import { loadLang } from '../src/i18n';
import { loadPlan } from '../src/plan';

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([loadLang(), loadPlan(), ensureSeeded()]).finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="checkin" options={{ presentation: 'modal' }} />
        <Stack.Screen name="shutdown" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="timer-fullscreen" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="routine-play" />
        <Stack.Screen name="protocol-play" />
        <Stack.Screen name="audio-player" />
        <Stack.Screen name="experiences" />
        <Stack.Screen name="calendar" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
