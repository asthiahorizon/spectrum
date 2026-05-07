import { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Play, Pause, Moon } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { defaultAudios, AudioTrack } from '../src/seed';

export default function AudioPlayer() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [audio, setAudio] = useState<AudioTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [black, setBlack] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animated breath circle
  const scale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const a = defaultAudios.find((x) => x.id === id);
    if (a) setAudio(a);
  }, [id]);

  useEffect(() => {
    if (playing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 0.7, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      scale.stopAnimation();
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, scale]);

  if (!audio) return <SafeAreaView style={styles.safe} />;

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const ss = s % 60;
    return `${m.toString().padStart(2, '0')}:${ss.toString().padStart(2, '0')}`;
  };

  if (black) {
    return (
      <Pressable style={styles.blackContainer} onPress={() => setBlack(false)} testID="audio-black-exit">
        <Animated.View style={[styles.breathDot, { transform: [{ scale }] }]} />
        <Text style={styles.blackHint}>Toucher pour revenir</Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="audio-player-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{audio.category}</Text>
        <TouchableOpacity onPress={() => setBlack(true)} testID="audio-black-mode">
          <Moon color={colors.textMuted} size={22} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <View style={styles.breathRing}>
          <Animated.View style={[styles.breathInner, { transform: [{ scale }] }]} />
        </View>
        <Text style={styles.title}>{audio.name}</Text>
        <Text style={styles.meta}>{audio.type}</Text>
        <Text style={styles.elapsed}>{fmt(elapsed)}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.playBtn}
          onPress={() => setPlaying((p) => !p)}
          testID="audio-play-pause"
        >
          {playing ? (
            <Pause color={'#1E1B4B'} size={32} strokeWidth={1.5} />
          ) : (
            <Play color={'#1E1B4B'} size={32} strokeWidth={1.5} style={{ marginLeft: 4 }} />
          )}
        </TouchableOpacity>
        <Text style={styles.note}>
          🤍 Lecture visuelle de respiration. Branchez votre appareil sur une source audio externe.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  headerTitle: { ...typography.bodySmall, color: colors.textMuted, textTransform: 'capitalize' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.lg },
  breathRing: {
    width: 240, height: 240, borderRadius: 120,
    borderWidth: 1, borderColor: colors.border,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    marginBottom: spacing.xl,
  },
  breathInner: {
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: colors.primarySoft,
    borderWidth: 1, borderColor: colors.primary + '40',
  },
  title: { ...typography.h1, color: colors.text, marginTop: spacing.md, textAlign: 'center' },
  meta: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs, textTransform: 'capitalize' },
  elapsed: { ...typography.body, color: colors.textFaint, marginTop: spacing.lg, fontVariant: ['tabular-nums'] },
  controls: { padding: spacing.lg, alignItems: 'center', gap: spacing.md },
  playBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  note: { ...typography.caption, color: colors.textFaint, textAlign: 'center', lineHeight: 18, paddingHorizontal: spacing.lg },

  blackContainer: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  breathDot: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.primary + '30',
    borderWidth: 1, borderColor: colors.primary + '60',
  },
  blackHint: { position: 'absolute', bottom: 60, color: '#334155', fontSize: 12 },
});
