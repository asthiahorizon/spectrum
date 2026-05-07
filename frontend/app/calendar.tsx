import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import Slider from '@react-native-community/slider';
import { X, Plus, Trash2, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../src/storage';
import { EnergyEvent } from '../src/seed';

const KIND_META = {
  event: { label: 'Événement', color: colors.primary },
  pause: { label: 'Pause', color: colors.batterySensory },
  recovery: { label: 'Récupération', color: colors.regulation },
} as const;

function dateKey(d: Date) {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

const DAY_LABEL = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function CalendarScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<EnergyEvent[]>([]);
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [selectedDay, setSelectedDay] = useState(() => dateKey(new Date()));
  const [showCreate, setShowCreate] = useState(false);

  // form
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [kind, setKind] = useState<'event' | 'pause' | 'recovery'>('event');
  const [social, setSocial] = useState(30);
  const [sensory, setSensory] = useState(30);
  const [cognitive, setCognitive] = useState(30);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const e = await loadJSON<EnergyEvent[]>(KEYS.EVENTS, []);
    setEvents(e);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const week = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));
  }, [weekStart]);

  // Compute total cost per day for visualization
  const dayCosts = useMemo(() => {
    const map: Record<string, number> = {};
    events.forEach((e) => {
      const w = e.kind === 'event' ? 1 : -0.5; // recoveries reduce
      const total = (e.costs.social + e.costs.sensory + e.costs.cognitive) * w;
      map[e.date] = (map[e.date] || 0) + total;
    });
    return map;
  }, [events]);

  const dayEvents = useMemo(() => {
    return events
      .filter((e) => e.date === selectedDay)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [events, selectedDay]);

  const dayTotal = useMemo(() => {
    const evs = events.filter((e) => e.date === selectedDay && e.kind === 'event');
    return {
      social: evs.reduce((s, e) => s + e.costs.social, 0),
      sensory: evs.reduce((s, e) => s + e.costs.sensory, 0),
      cognitive: evs.reduce((s, e) => s + e.costs.cognitive, 0),
    };
  }, [events, selectedDay]);

  const isHeavyDay = dayTotal.social + dayTotal.sensory + dayTotal.cognitive > 180;
  const hasNoRecovery = dayEvents.filter((e) => e.kind !== 'event').length === 0 && dayEvents.length > 0;

  const openCreate = (k?: 'event' | 'pause' | 'recovery') => {
    setTitle('');
    setTime('09:00');
    setKind(k ?? 'event');
    setSocial(k === 'event' ? 30 : 0);
    setSensory(k === 'event' ? 30 : 0);
    setCognitive(k === 'event' ? 30 : 0);
    setNote('');
    setShowCreate(true);
  };

  const save = async () => {
    if (!title.trim()) return;
    const ev: EnergyEvent = {
      id: uid(),
      date: selectedDay,
      time,
      title: title.trim(),
      kind,
      costs: { social, sensory, cognitive },
      note: note.trim() || undefined,
    };
    const updated = [...events, ev];
    setEvents(updated);
    await saveJSON(KEYS.EVENTS, updated);
    setShowCreate(false);
  };

  const del = (id: string) => {
    Alert.alert('Supprimer ?', '', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui', style: 'destructive', onPress: async () => {
          const updated = events.filter((e) => e.id !== id);
          setEvents(updated);
          await saveJSON(KEYS.EVENTS, updated);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="cal-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Calendrier</Text>
        <TouchableOpacity onPress={() => openCreate()} testID="cal-add">
          <Plus color={colors.primary} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>
          Un agenda basé sur l&apos;énergie. Anticipez et planifiez du repos.
        </Text>

        <View style={styles.weekHeader}>
          <TouchableOpacity onPress={() => setWeekStart(addDays(weekStart, -7))} testID="cal-week-prev">
            <ChevronLeft color={colors.textMuted} size={22} strokeWidth={1.5} />
          </TouchableOpacity>
          <Text style={styles.weekLabel}>
            {weekStart.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} →{' '}
            {addDays(weekStart, 6).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </Text>
          <TouchableOpacity onPress={() => setWeekStart(addDays(weekStart, 7))} testID="cal-week-next">
            <ChevronRight color={colors.textMuted} size={22} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        <View style={styles.weekRow}>
          {week.map((d) => {
            const k = dateKey(d);
            const cost = dayCosts[k] || 0;
            const heavy = cost > 180;
            const moderate = cost > 90;
            const sel = k === selectedDay;
            return (
              <Pressable
                key={k}
                onPress={() => setSelectedDay(k)}
                style={[styles.dayCell, sel && styles.dayCellActive]}
                testID={`cal-day-${k}`}
              >
                <Text style={[styles.dayName, sel && { color: colors.primary }]}>{DAY_LABEL[d.getDay()]}</Text>
                <Text style={[styles.dayNum, sel && { color: colors.text }]}>{d.getDate()}</Text>
                <View style={[
                  styles.dayDot,
                  heavy && { backgroundColor: colors.meltdown },
                  moderate && !heavy && { backgroundColor: colors.surcharge },
                  !moderate && cost > 0 && { backgroundColor: colors.regulation },
                ]} />
              </Pressable>
            );
          })}
        </View>

        {/* Day summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>
            {new Date(selectedDay + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
          {(dayTotal.social + dayTotal.sensory + dayTotal.cognitive) > 0 ? (
            <View style={styles.costsRow}>
              <CostBar label="Social" v={dayTotal.social} color={colors.batterySocial} />
              <CostBar label="Sensoriel" v={dayTotal.sensory} color={colors.batterySensory} />
              <CostBar label="Cognitif" v={dayTotal.cognitive} color={colors.batteryCognitive} />
            </View>
          ) : (
            <Text style={styles.summaryEmpty}>Aucun coût prévu — journée légère.</Text>
          )}
          {(isHeavyDay || hasNoRecovery) && (
            <View style={styles.warn}>
              <AlertCircle color={colors.surcharge} size={14} strokeWidth={1.5} />
              <Text style={styles.warnText}>
                {isHeavyDay ? 'Journée chargée — pensez à du repos.' : 'Pas de pause prévue.'}
              </Text>
            </View>
          )}
          <View style={styles.quickAdd}>
            <Pressable style={styles.quickPause} onPress={() => openCreate('pause')} testID="cal-add-pause">
              <Text style={styles.quickPauseText}>+ Pause</Text>
            </Pressable>
            <Pressable style={styles.quickRecovery} onPress={() => openCreate('recovery')} testID="cal-add-recovery">
              <Text style={styles.quickRecoveryText}>+ Récupération</Text>
            </Pressable>
          </View>
        </View>

        {/* Day events */}
        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          {dayEvents.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Rien de prévu ce jour.</Text>
            </View>
          )}
          {dayEvents.map((e) => {
            const meta = KIND_META[e.kind];
            return (
              <View key={e.id} style={[styles.eventCard, { borderLeftColor: meta.color }]} testID={`cal-event-${e.id}`}>
                <View style={styles.eventTime}>
                  <Text style={styles.eventTimeText}>{e.time}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.eventHead}>
                    <Text style={[styles.eventKind, { color: meta.color }]}>{meta.label}</Text>
                    <TouchableOpacity onPress={() => del(e.id)} testID={`cal-event-del-${e.id}`}>
                      <Trash2 color={colors.textFaint} size={14} strokeWidth={1.5} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.eventTitle}>{e.title}</Text>
                  {e.kind === 'event' && (
                    <View style={styles.eventCosts}>
                      <Tag c={colors.batterySocial} v={e.costs.social} l="S" />
                      <Tag c={colors.batterySensory} v={e.costs.sensory} l="Sn" />
                      <Tag c={colors.batteryCognitive} v={e.costs.cognitive} l="C" />
                    </View>
                  )}
                  {e.note && <Text style={styles.eventNote}>{e.note}</Text>}
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Nouveau</Text>
                <TouchableOpacity onPress={() => setShowCreate(false)}>
                  <X color={colors.textMuted} size={22} strokeWidth={1.5} />
                </TouchableOpacity>
              </View>

              <View style={styles.kindRow}>
                {(['event', 'pause', 'recovery'] as const).map((k) => {
                  const m = KIND_META[k];
                  const active = kind === k;
                  return (
                    <Pressable key={k} onPress={() => setKind(k)} style={[styles.kindBtn, active && { borderColor: m.color, backgroundColor: m.color + '15' }]} testID={`cal-kind-${k}`}>
                      <Text style={[styles.kindBtnText, active && { color: m.color }]}>{m.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.label}>Titre</Text>
              <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="ex : rendez-vous médecin" placeholderTextColor={colors.textFaint} testID="cal-title" />

              <Text style={styles.label}>Heure</Text>
              <TextInput style={styles.input} value={time} onChangeText={setTime} placeholder="HH:MM" placeholderTextColor={colors.textFaint} testID="cal-time" />

              {kind === 'event' && (
                <>
                  <Text style={styles.label}>Coût énergétique</Text>
                  <CostSlider label="Social" v={social} setV={setSocial} color={colors.batterySocial} testID="cal-cost-social" />
                  <CostSlider label="Sensoriel" v={sensory} setV={setSensory} color={colors.batterySensory} testID="cal-cost-sensory" />
                  <CostSlider label="Cognitif" v={cognitive} setV={setCognitive} color={colors.batteryCognitive} testID="cal-cost-cognitive" />
                </>
              )}

              <Text style={styles.label}>Note (optionnel)</Text>
              <TextInput style={[styles.input, { minHeight: 60, textAlignVertical: 'top' }]} value={note} onChangeText={setNote} multiline placeholder="ex : prévoir casque" placeholderTextColor={colors.textFaint} testID="cal-note" />

              <TouchableOpacity style={styles.saveBtn} onPress={save} testID="cal-save">
                <Text style={styles.saveBtnText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function CostBar({ label, v, color }: { label: string; v: number; color: string }) {
  return (
    <View style={styles.cost}>
      <View style={styles.costTrack}>
        <View style={[styles.costFill, { width: `${Math.min(100, v / 2)}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.costLabel}>{label} · {v}</Text>
    </View>
  );
}

function CostSlider({ label, v, setV, color, testID }: { label: string; v: number; setV: (n: number) => void; color: string; testID: string }) {
  return (
    <View style={{ marginVertical: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={[styles.sliderVal, { color }]}>{Math.round(v)}</Text>
      </View>
      <Slider
        minimumValue={0}
        maximumValue={100}
        value={v}
        onValueChange={setV}
        minimumTrackTintColor={color}
        maximumTrackTintColor={colors.surfaceElev}
        thumbTintColor={color}
        testID={testID}
      />
    </View>
  );
}

function Tag({ c, v, l }: { c: string; v: number; l: string }) {
  if (v === 0) return null;
  return (
    <View style={[styles.miniTag, { borderColor: c + '60' }]}>
      <Text style={[styles.miniTagText, { color: c }]}>{l} {v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  headerTitle: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },

  weekHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  weekLabel: { ...typography.bodySmall, color: colors.textSecondary, textTransform: 'capitalize' },
  weekRow: { flexDirection: 'row', gap: 4, marginBottom: spacing.lg },
  dayCell: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
  },
  dayCellActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  dayName: { ...typography.caption, color: colors.textMuted, marginBottom: 2 },
  dayNum: { ...typography.body, color: colors.textSecondary, fontWeight: '500' },
  dayDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6, backgroundColor: 'transparent' },

  summaryCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, gap: spacing.md,
  },
  summaryLabel: { ...typography.bodySmall, color: colors.textMuted, textTransform: 'capitalize' },
  summaryEmpty: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },
  costsRow: { gap: 8 },
  cost: { gap: 4 },
  costTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceElev, overflow: 'hidden' },
  costFill: { height: '100%', borderRadius: 3 },
  costLabel: { ...typography.caption, color: colors.textMuted },
  warn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.surcharge + '15',
    borderRadius: radius.md, padding: 10,
    borderWidth: 1, borderColor: colors.surcharge + '40',
  },
  warnText: { ...typography.caption, color: colors.surcharge },
  quickAdd: { flexDirection: 'row', gap: spacing.sm },
  quickPause: { flex: 1, paddingVertical: 10, borderRadius: radius.md, backgroundColor: colors.batterySensory + '20', alignItems: 'center' },
  quickPauseText: { color: colors.batterySensory, fontSize: 13, fontWeight: '500' },
  quickRecovery: { flex: 1, paddingVertical: 10, borderRadius: radius.md, backgroundColor: colors.regulation + '20', alignItems: 'center' },
  quickRecoveryText: { color: colors.regulation, fontSize: 13, fontWeight: '500' },

  empty: { paddingVertical: spacing.xl, alignItems: 'center' },
  emptyText: { ...typography.body, color: colors.textMuted },

  eventCard: {
    flexDirection: 'row', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    borderLeftWidth: 4,
    padding: spacing.md,
  },
  eventTime: { width: 56, alignItems: 'center', justifyContent: 'center' },
  eventTimeText: { ...typography.body, color: colors.text, fontVariant: ['tabular-nums'] },
  eventHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eventKind: { ...typography.caption, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 1 },
  eventTitle: { ...typography.body, color: colors.text, marginTop: 2 },
  eventCosts: { flexDirection: 'row', gap: 4, marginTop: 6 },
  miniTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.sm, borderWidth: 1 },
  miniTagText: { fontSize: 11, fontWeight: '500' },
  eventNote: { ...typography.caption, color: colors.textMuted, marginTop: 4 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)' },
  modalCard: { backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  modalTitle: { ...typography.h2, color: colors.text },
  kindRow: { flexDirection: 'row', gap: 8 },
  kindBtn: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderRadius: radius.md, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  kindBtnText: { ...typography.bodySmall, color: colors.textMuted },
  label: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.md, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.text, borderWidth: 1, borderColor: colors.border, fontSize: 16,
  },
  sliderLabel: { ...typography.bodySmall, color: colors.text },
  sliderVal: { ...typography.bodySmall, fontVariant: ['tabular-nums'] },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.lg },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
