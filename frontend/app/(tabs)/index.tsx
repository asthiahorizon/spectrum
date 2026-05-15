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
  Sparkles,
  Calendar as CalendarIcon,
  Compass,
  ListChecks,
  BookHeart,
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { KEYS, loadJSON } from '../../src/storage';
import { Routine, RoutineHistoryEntry } from '../../src/seed';
import { useT } from '../../src/i18n';

type CheckIn = {
  social: number;
  sensory: number;
  cognitive: number;
  overload: number;
  date: string;
} | null;

const greetKey = (t: (k: 'greet_night'|'greet_morning'|'greet_afternoon'|'greet_evening') => string) => {
  const h = new Date().getHours();
  if (h < 6) return t('greet_night');
  if (h < 12) return t('greet_morning');
  if (h < 18) return t('greet_afternoon');
  return t('greet_evening');
};

export default function HomeScreen() {
  const router = useRouter();
  const t = useT();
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
    if (!checkin) return t('home_state_q');
    const avg = (checkin.social + checkin.sensory + checkin.cognitive) / 3;
    if (checkin.overload > 70) return t('home_state_overload');
    if (avg < 30) return t('home_state_low');
    if (avg < 60) return t('home_state_mid');
    return t('home_state_stable');
  })();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting} testID="home-greeting">{greetKey(t)}</Text>
          <Text style={styles.subgreeting}>
            {t('home_subtitle')}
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
            <Text style={styles.stateTitle}>{t('home_state')}</Text>
          </View>
          <Text style={styles.stateValue} testID="home-state-label">{stateLabel}</Text>

          {checkin ? (
            <View style={styles.batteries}>
              <Battery label={t('battery_social')} value={checkin.social} color={colors.batterySocial} />
              <Battery label={t('battery_sensory')} value={checkin.sensory} color={colors.batterySensory} />
              <Battery label={t('battery_cognitive')} value={checkin.cognitive} color={colors.batteryCognitive} />
              <Battery label={t('battery_overload')} value={checkin.overload} color={colors.overload} />
            </View>
          ) : (
            <Text style={styles.statePrompt}>
              {t('home_checkin_prompt')}
            </Text>
          )}

          <View style={styles.stateLink}>
            <Text style={styles.stateLinkText}>
              {checkin ? t('home_update') : t('home_start')}
            </Text>
            <ChevronRight color={colors.textMuted} size={16} strokeWidth={1.5} />
          </View>
        </Pressable>

        {/* Quick actions */}
        <View style={styles.quickGrid}>
          <QuickAction
            icon={<TimerIcon color={colors.primary} size={26} strokeWidth={1.5} />}
            label={t('qa_timer')}
            sub={t('qa_timer_sub')}
            onPress={() => router.push('/timer')}
            testID="home-action-timer"
          />
          <QuickAction
            icon={<ListChecks color={colors.batterySocial} size={26} strokeWidth={1.5} />}
            label={t('tab_routines')}
            sub={t('routines_subtitle')}
            onPress={() => router.push('/routines')}
            testID="home-action-routines"
          />
          <QuickAction
            icon={<BookHeart color={colors.batterySensory} size={26} strokeWidth={1.5} />}
            label={t('tab_journal')}
            sub={t('journal_subtitle')}
            onPress={() => router.push('/journal')}
            testID="home-action-journal"
          />
          <QuickAction
            icon={<ShieldAlert color={colors.shutdownAccent} size={26} strokeWidth={1.5} />}
            label={t('qa_protocol')}
            sub={t('qa_protocol_sub')}
            onPress={() => router.push('/protocols')}
            testID="home-action-protocol"
          />
          <QuickAction
            icon={<MessageCircleHeart color={colors.batterySocial} size={26} strokeWidth={1.5} />}
            label={t('qa_silence')}
            sub={t('qa_silence_sub')}
            onPress={() => router.push('/shutdown')}
            testID="home-action-shutdown"
          />
          <QuickAction
            icon={<CalendarIcon color={colors.recuperation} size={26} strokeWidth={1.5} />}
            label={t('tools_calendar')}
            sub={t('tools_calendar_sub')}
            onPress={() => router.push('/calendar')}
            testID="home-action-calendar"
          />
          <QuickAction
            icon={<Sparkles color={colors.regulation} size={26} strokeWidth={1.5} />}
            label={t('tools_exp')}
            sub={t('tools_exp_sub')}
            onPress={() => router.push('/experiences')}
            testID="home-action-experiences"
          />
          <QuickAction
            icon={<Compass color={colors.batteryCognitive} size={26} strokeWidth={1.5} />}
            label={t('tools_profile')}
            sub={t('tools_profile_sub')}
            onPress={() => router.push('/profile')}
            testID="home-action-profile"
          />
        </View>

        {/* Routines du moment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('routines_title')}</Text>
          {routines.slice(0, 3).map((r) => {
            const last = [...history].reverse().find((h) => h.routineId === r.id);
            return (
              <TouchableOpacity
                key={r.id}
                style={styles.routineRow}
                onPress={() => router.push({ pathname: '/routine-play', params: { id: r.id } })}
                testID={`home-routine-${r.id}`}
              >
                <View style={styles.routineDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.routineName}>{r.name}</Text>
                  <Text style={styles.routineMeta}>
                    {r.steps.length} {t('n_steps')}
                    {last ? ` · ${t('last_time')} ${'★'.repeat(last.satisfaction)}` : ''}
                  </Text>
                </View>
                <ChevronRight color={colors.textFaint} size={18} strokeWidth={1.5} />
              </TouchableOpacity>
            );
          })}
        </View>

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
