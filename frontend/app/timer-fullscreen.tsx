import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, G } from 'react-native-svg';
import { Play, Pause, X } from 'lucide-react-native';
import { colors, typography } from '../src/theme';

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function TimerFullscreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ dur?: string; color?: string }>();
  const duration = parseInt(params.dur || '600', 10);
  const color = (params.color as string) || colors.primary;

  const [remaining, setRemaining] = useState(duration);
  const [running, setRunning] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) {
            setRunning(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const progress = duration > 0 ? remaining / duration : 0;
  const size = 320;
  const stroke = 28;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * progress;

  return (
    <Pressable style={styles.container} onPress={() => setRunning((x) => !x)} testID="timer-full-toggle">
      <TouchableOpacity style={styles.close} onPress={() => router.back()} testID="timer-full-close">
        <X color={colors.textMuted} size={26} strokeWidth={1.5} />
      </TouchableOpacity>

      <View style={styles.center}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
            <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceElev} strokeWidth={stroke} fill="none" />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={color}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${dash}, ${c}`}
              strokeLinecap="round"
            />
          </G>
        </Svg>
        <View style={styles.textWrap}>
          <Text style={styles.time}>{fmt(remaining)}</Text>
          {running ? (
            <Pause color={colors.textMuted} size={28} strokeWidth={1.5} style={{ marginTop: 12 }} />
          ) : (
            <Play color={colors.textMuted} size={28} strokeWidth={1.5} style={{ marginTop: 12 }} />
          )}
        </View>
      </View>
      <Text style={styles.hint}>Touchez n&apos;importe où pour pause / reprise</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDeep, justifyContent: 'center', alignItems: 'center' },
  close: { position: 'absolute', top: 60, right: 24, padding: 12 },
  center: { justifyContent: 'center', alignItems: 'center' },
  textWrap: { position: 'absolute', alignItems: 'center' },
  time: { fontSize: 72, fontWeight: '200', color: colors.text, letterSpacing: -2 },
  hint: { position: 'absolute', bottom: 80, ...typography.caption, color: colors.textFaint },
});
