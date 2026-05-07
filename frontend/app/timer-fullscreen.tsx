import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { Pause, Play, X } from 'lucide-react-native';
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
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - 24) / 2;
  const safe = Math.max(0.0001, Math.min(0.9999, progress));
  const angle = safe * 360;
  const angleRad = (angle - 90) * (Math.PI / 180);
  const ex = cx + r * Math.cos(angleRad);
  const ey = cy + r * Math.sin(angleRad);
  const largeArc = angle > 180 ? 1 : 0;
  const path =
    progress >= 1
      ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.001} ${cy - r} Z`
      : `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${ex} ${ey} Z`;

  return (
    <Pressable style={styles.container} onPress={() => setRunning((x) => !x)} testID="timer-full-toggle">
      <TouchableOpacity style={styles.close} onPress={() => router.back()} testID="timer-full-close">
        <X color={colors.textMuted} size={28} strokeWidth={1.5} />
      </TouchableOpacity>

      <View style={styles.center}>
        <Svg width={size} height={size}>
          <Circle cx={cx} cy={cy} r={r} fill={colors.surface} stroke={colors.borderStrong} strokeWidth={2} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 - 90) * (Math.PI / 180);
            const x1 = cx + (r - 10) * Math.cos(a);
            const y1 = cy + (r - 10) * Math.sin(a);
            const x2 = cx + r * Math.cos(a);
            const y2 = cy + r * Math.sin(a);
            return (
              <G key={i}>
                <Path
                  d={`M ${x1} ${y1} L ${x2} ${y2}`}
                  stroke={colors.textFaint}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </G>
            );
          })}
          {progress > 0 && <Path d={path} fill="#DC2626" fillOpacity={0.85} />}
          <Circle cx={cx} cy={cy} r={6} fill={colors.text} />
        </Svg>
        <Text style={styles.time}>{fmt(remaining)}</Text>
        <View style={{ marginTop: 12 }}>
          {running ? (
            <Pause color={colors.textMuted} size={28} strokeWidth={1.5} />
          ) : (
            <Play color={colors.textMuted} size={28} strokeWidth={1.5} />
          )}
        </View>
      </View>

      <Text style={styles.hint}>Touchez pour pause / reprise</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDeep, justifyContent: 'center', alignItems: 'center' },
  close: { position: 'absolute', top: 60, right: 24, padding: 12 },
  center: { justifyContent: 'center', alignItems: 'center' },
  time: { fontSize: 48, fontWeight: '300', color: colors.text, letterSpacing: -1, marginTop: 32 },
  hint: { position: 'absolute', bottom: 80, ...typography.caption, color: colors.textFaint },
});
