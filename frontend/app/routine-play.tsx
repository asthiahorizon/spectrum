import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ChevronRight, X, Check, Star } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../src/storage';
import { Routine, RoutineHistoryEntry } from '../src/seed';

export default function RoutinePlay() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [satisfaction, setSatisfaction] = useState<number>(0);

  useEffect(() => {
    (async () => {
      const all = await loadJSON<Routine[]>(KEYS.ROUTINES, []);
      const r = all.find((x) => x.id === id);
      if (r) setRoutine(r);
    })();
  }, [id]);

  if (!routine) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const step = routine.steps[index];
  const total = routine.steps.length;

  const next = () => {
    if (index < total - 1) {
      setIndex(index + 1);
      Haptics.selectionAsync();
    } else {
      setDone(true);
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
        <Text style={styles.stepCount}>Étape {index + 1} sur {total}</Text>
        <Text style={styles.stepText} testID="routine-step-text">{step.text}</Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.nextBtn} onPress={next} testID="routine-next">
          {index < total - 1 ? (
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
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: colors.textMuted },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: { ...typography.h3, color: colors.text },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: spacing.md,
  },
  dot: { width: 28, height: 4, borderRadius: 2, backgroundColor: colors.surfaceElev },
  dotActive: { backgroundColor: colors.primary, width: 36 },
  dotDone: { backgroundColor: colors.primaryMuted },

  stepWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.lg },
  stepCount: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: spacing.xl,
  },
  stepText: {
    fontSize: 36,
    fontWeight: '300',
    color: colors.text,
    textAlign: 'center',
    lineHeight: 48,
    letterSpacing: -0.5,
  },

  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  nextBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 18,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  nextText: { color: '#1E1B4B', fontSize: 17, fontWeight: '500' },
  foot: { ...typography.caption, color: colors.textFaint, textAlign: 'center' },

  doneWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl, gap: spacing.md },
  doneEmoji: { fontSize: 64 },
  doneTitle: { ...typography.h1, color: colors.text },
  doneSub: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.lg },
  starsRow: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.lg },
  starBtn: { padding: 6 },
  finishBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xxl,
    paddingVertical: 16,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  finishText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
