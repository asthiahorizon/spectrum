import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  Timer as TimerIcon,
  ShieldAlert,
  MessageCircleHeart,
  Activity,
  ChevronRight,
  Wind,
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { KEYS, loadJSON } from '../../src/storage';
import { Routine, RoutineHistoryEntry } from '../../src/seed';

type CheckIn = {
  social: number;
  sensory: number;
  cognitive: number;
  overload: number;
  date: string;
} | null;

const greet = () => {
  const h = new Date().getHours();
  if (h < 6) return 'Bonne nuit';
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bel après-midi';
  return 'Bonsoir';
};

export default function HomeScreen() {
  const router = useRouter();
  const [checkin, setCheckin] = useState<CheckIn>(null);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [history, setHistory] = useState<RoutineHistoryEntry[]>([]);

  const load = useCallback(async () => {
    const ci = await loadJSON<CheckIn>(KEYS.CURRENT_CHECKIN, null);
    const rs = await loadJSON<Routine[]>(KEYS.ROUTINES, []);
    const hist = await loadJSON<RoutineHistoryEntry[]>(KEYS.ROUTINE_HISTORY, []);
    setCheckin(ci);
    setRoutines(rs);
    setHistory(hist);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    load();
  }, [load]);

  const stateLabel = (() => {
    if (!checkin) return 'Comment vous sentez-vous ?';
    const avg = (checkin.social + checkin.sensory + checkin.cognitive) / 3;
    if (checkin.overload > 70) return 'En surcharge';
    if (avg < 30) return 'Énergie basse';
    if (avg < 60) return 'État modéré';
    return 'État stable';
  })();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting} testID="home-greeting">{greet()}</Text>
          <Text style={styles.subgreeting}>
            Prenez votre temps. Tout est à votre rythme.
          </Text>
        </View>

        {/* Current state card */}
        <Pressable
          style={styles.stateCard}
          onPress={() => router.push('/checkin')}
          testID="home-checkin-card"
        >
          <View style={styles.stateRow}>
            <Activity color={colors.primary} size={20} strokeWidth={1.5} />
            <Text style={styles.stateTitle}>État actuel</Text>
          </View>
          <Text style={styles.stateValue} testID="home-state-label">{stateLabel}</Text>

          {checkin ? (
            <View style={styles.batteries}>
              <Battery label="Sociale" value={checkin.social} color={colors.batterySocial} />
              <Battery label="Sensorielle" value={checkin.sensory} color={colors.batterySensory} />
              <Battery label="Cognitive" value={checkin.cognitive} color={colors.batteryCognitive} />
            </View>
          ) : (
            <Text style={styles.statePrompt}>
              Toucher pour faire un check-in rapide
            </Text>
          )}

          <View style={styles.stateLink}>
            <Text style={styles.stateLinkText}>
              {checkin ? 'Mettre à jour' : 'Commencer'}
            </Text>
            <ChevronRight color={colors.textMuted} size={16} strokeWidth={1.5} />
          </View>
        </Pressable>

        {/* Quick actions */}
        <View style={styles.quickGrid}>
          <QuickAction
            icon={<TimerIcon color={colors.primary} size={26} strokeWidth={1.5} />}
            label="Timer"
            sub="Visuel & doux"
            onPress={() => router.push('/timer')}
            testID="home-action-timer"
          />
          <QuickAction
            icon={<Wind color={colors.batterySensory} size={26} strokeWidth={1.5} />}
            label="Régulation"
            sub="Sons calmes"
            onPress={() => router.push('/audio-list')}
            testID="home-action-audio"
          />
          <QuickAction
            icon={<ShieldAlert color={colors.shutdownAccent} size={26} strokeWidth={1.5} />}
            label="Protocole"
            sub="Anti-surcharge"
            onPress={() => router.push('/protocols')}
            testID="home-action-protocol"
          />
          <QuickAction
            icon={<MessageCircleHeart color={colors.batterySocial} size={26} strokeWidth={1.5} />}
            label="Mode silence"
            sub="Quand parler est dur"
            onPress={() => router.push('/shutdown')}
            testID="home-action-shutdown"
          />
        </View>

        {/* Routines du moment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Routines</Text>
          {routines.slice(0, 3).map((r) => (
            <TouchableOpacity
              key={r.id}
              style={styles.routineRow}
              onPress={() => router.push({ pathname: '/routine-play', params: { id: r.id } })}
              testID={`home-routine-${r.id}`}
            >
              <View style={styles.routineDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.routineName}>{r.name}</Text>
                <Text style={styles.routineMeta}>{r.steps.length} étapes · à votre rythme</Text>
              </View>
              <ChevronRight color={colors.textFaint} size={18} strokeWidth={1.5} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent history */}
        {history.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Récemment</Text>
            {history.slice(-3).reverse().map((h) => (
              <View key={h.id} style={styles.historyRow}>
                <Text style={styles.historyName}>{h.routineName}</Text>
                <Text style={styles.historyMeta}>
                  {new Date(h.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · {'★'.repeat(h.satisfaction)}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Battery({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.battery}>
      <View style={styles.batteryTrack}>
        <View
          style={[styles.batteryFill, { width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }]}
        />
      </View>
      <Text style={styles.batteryLabel}>{label}</Text>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  sub,
  onPress,
  testID,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable style={styles.quickAction} onPress={onPress} testID={testID}>
      <View style={styles.quickIcon}>{icon}</View>
      <Text style={styles.quickLabel}>{label}</Text>
      <Text style={styles.quickSub}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.xl, paddingHorizontal: spacing.xs },
  greeting: { ...typography.h1, color: colors.text },
  subgreeting: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  stateCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  stateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stateTitle: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  stateValue: {
    ...typography.h2,
    color: colors.text,
    marginTop: spacing.sm,
  },
  statePrompt: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  batteries: { marginTop: spacing.lg, gap: spacing.md },
  battery: { gap: 6 },
  batteryTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceElev,
    overflow: 'hidden',
  },
  batteryFill: { height: '100%', borderRadius: 5 },
  batteryLabel: { ...typography.caption, color: colors.textSecondary },
  stateLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: spacing.md,
  },
  stateLinkText: { ...typography.bodySmall, color: colors.textMuted },

  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  quickAction: {
    width: '47%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickLabel: { ...typography.h3, color: colors.text, marginTop: spacing.md },
  quickSub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },

  section: {
    marginTop: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  routineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  routineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  routineName: { ...typography.body, color: colors.text },
  routineMeta: { ...typography.caption, color: colors.textMuted, marginTop: 2 },

  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  historyName: { ...typography.body, color: colors.textSecondary },
  historyMeta: { ...typography.caption, color: colors.textMuted },
});
