import { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, G } from 'react-native-svg';
import { ChevronRight, X, Check, Star, Clock, Hand, Pause, Play } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../src/storage';
import { Routine, RoutineHistoryEntry } from '../src/seed';

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function RoutinePlay() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [satisfaction, setSatisfaction] = useState<number>(0);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      const all = await loadJSON<Routine[]>(KEYS.ROUTINES, []);
      const r = all.find((x) => x.id === id);
      if (r) {
        setRoutine(r);
        const first = r.steps[0];
        const dur = first?.durationSec ?? 0;
        setRemaining(dur);
        setRunning(dur > 0);
      }
    })();
  }, [id]);

  // Countdown effect
  useEffect(() => {
    if (running && remaining > 0) {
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
  }, [running, remaining]);

  if (!routine) return <SafeAreaView style={styles.safe} />;

  const step = routine.steps[index];
  const total = routine.steps.length;
  const stepDur = step?.durationSec ?? 0;
  const stepType = step?.type ?? 'action';

  const next = () => {
    if (index < total - 1) {
      const nextStep = routine.steps[index + 1];
      const dur = nextStep.durationSec ?? 0;
      setIndex(index + 1);
      setRemaining(dur);
      setRunning(dur > 0);
      Haptics.selectionAsync();
    } else {
      setDone(true);
      setRunning(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const finish = async () => {
    if (satisfaction > 0) {
      const entry: RoutineHistoryEntry = {
        id: uid(),
        routineId: routine.id,
        routineName: routine.name,
        date: new Date().toISOString(),
        satisfaction,
      };
      const hist = await loadJSON<RoutineHistoryEntry[]>(KEYS.ROUTINE_HISTORY, []);
      await saveJSON(KEYS.ROUTINE_HISTORY, [...hist, entry]);
    }
    router.back();
  };

  if (done) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} testID="routine-play-close">
            <X color={colors.textMuted} size={24} strokeWidth={1.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{routine.name}</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.doneWrap}>
          <Text style={styles.doneEmoji}>🤍</Text>
          <Text style={styles.doneTitle}>Terminé.</Text>
          <Text style={styles.doneSub}>Comment s&apos;est passée cette routine ?</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                onPress={() => setSatisfaction(n)}
                style={styles.starBtn}
                testID={`routine-star-${n}`}
              >
                <Star
                  color={satisfaction >= n ? colors.primary : colors.textFaint}
                  fill={satisfaction >= n ? colors.primary : 'transparent'}
                  size={36}
                  strokeWidth={1.5}
                />
              </Pressable>
            ))}
          </View>
          <TouchableOpacity style={styles.finishBtn} onPress={finish} testID="routine-finish">
            <Text style={styles.finishText}>{satisfaction > 0 ? 'Enregistrer' : 'Passer'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const progress = stepDur > 0 ? remaining / stepDur : 0;
  const size = 200;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * progress;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="routine-play-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{routine.name}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.progress}>
        {routine.steps.map((s, i) => (
          <View
            key={s.id}
            style={[
              styles.dot,
              i === index && styles.dotActive,
              i < index && styles.dotDone,
            ]}
          />
        ))}
      </View>

      <View style={styles.stepWrap}>
        <View style={styles.stepTypeBadge}>
          {stepType === 'transition' ? (
            <Clock color={colors.batterySensory} size={14} strokeWidth={1.5} />
          ) : (
            <Hand color={colors.batterySocial} size={14} strokeWidth={1.5} />
          )}
          <Text style={[styles.stepTypeText, { color: stepType === 'transition' ? colors.batterySensory : colors.batterySocial }]}>
            {stepType === 'transition' ? 'Transition' : 'Action'}
          </Text>
        </View>
        <Text style={styles.stepCount}>Étape {index + 1} sur {total}</Text>
        <Text style={styles.stepText} testID="routine-step-text">{step.text}</Text>

        {stepDur > 0 && (
          <View style={styles.timerWrap}>
            <Svg width={size} height={size}>
              <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
                <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceElev} strokeWidth={stroke} fill="none" />
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  stroke={colors.primary}
                  strokeWidth={stroke}
                  fill="none"
                  strokeDasharray={`${dash}, ${c}`}
                  strokeLinecap="round"
                />
              </G>
            </Svg>
            <View style={styles.timerCenter}>
              <Text style={styles.timerText}>{fmt(remaining)}</Text>
              <Pressable onPress={() => setRunning((x) => !x)} style={styles.timerBtn} testID="routine-step-toggle">
                {running ? (
                  <Pause color={colors.textMuted} size={20} strokeWidth={1.5} />
                ) : (
                  <Play color={colors.textMuted} size={20} strokeWidth={1.5} />
                )}
              </Pressable>
            </View>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, stepDur > 0 && remaining > 0 && styles.nextBtnSubtle]}
          onPress={next}
          testID="routine-next"
        >
          {stepDur > 0 && remaining > 0 ? (
            <>
              <Text style={[styles.nextText, styles.nextTextSubtle]}>Passer</Text>
              <ChevronRight color={colors.text} size={20} strokeWidth={1.5} />
            </>
          ) : index < total - 1 ? (
            <>
              <Text style={styles.nextText}>Suivante</Text>
              <ChevronRight color={'#1E1B4B'} size={22} strokeWidth={1.5} />
            </>
          ) : (
            <>
              <Text style={styles.nextText}>Terminer</Text>
              <Check color={'#1E1B4B'} size={22} strokeWidth={1.5} />
            </>
          )}
        </TouchableOpacity>
        <Text style={styles.foot}>Aucune pression. À votre rythme.</Text>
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
  headerTitle: { ...typography.h3, color: colors.text },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: spacing.md },
  dot: { width: 28, height: 4, borderRadius: 2, backgroundColor: colors.surfaceElev },
  dotActive: { backgroundColor: colors.primary, width: 36 },
  dotDone: { backgroundColor: colors.primaryMuted },

  stepWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.lg, gap: spacing.md },
  stepTypeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  stepTypeText: { ...typography.caption, fontWeight: '500' },
  stepCount: {
    ...typography.caption, color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 2,
  },
  stepText: {
    fontSize: 32, fontWeight: '300', color: colors.text,
    textAlign: 'center', lineHeight: 44, letterSpacing: -0.5,
    marginVertical: spacing.md,
  },
  timerWrap: { justifyContent: 'center', alignItems: 'center' },
  timerCenter: { position: 'absolute', alignItems: 'center', gap: 8 },
  timerText: { fontSize: 36, fontWeight: '300', color: colors.text, fontVariant: ['tabular-nums'] },
  timerBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
    justifyContent: 'center', alignItems: 'center',
  },

  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  nextBtn: {
    flexDirection: 'row', backgroundColor: colors.primary,
    paddingVertical: 18, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  nextBtnSubtle: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  nextText: { color: '#1E1B4B', fontSize: 17, fontWeight: '500' },
  nextTextSubtle: { color: colors.text },
  foot: { ...typography.caption, color: colors.textFaint, textAlign: 'center' },

  doneWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl, gap: spacing.md },
  doneEmoji: { fontSize: 64 },
  doneTitle: { ...typography.h1, color: colors.text },
  doneSub: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.lg },
  starsRow: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.lg },
  starBtn: { padding: 6 },
  finishBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.xxl, paddingVertical: 16, borderRadius: radius.md, marginTop: spacing.md },
  finishText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
