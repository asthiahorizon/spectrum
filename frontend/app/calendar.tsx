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
import Svg, { Circle, G } from 'react-native-svg';
import { X, Plus, Trash2, ChevronLeft, ChevronRight, AlertCircle, Edit3 } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../src/storage';
import { EnergyEvent } from '../src/seed';
import { usePlan, FREE_LIMITS } from '../src/plan';

const KIND_META = {
  event: { label: 'Événement', color: colors.primary },
  recovery: { label: 'Récupération', color: colors.regulation },
} as const;

const AXIS_META = {
  social: { label: 'Social', color: colors.batterySocial },
  sensory: { label: 'Sensoriel', color: colors.batterySensory },
  cognitive: { label: 'Cognitif', color: colors.batteryCognitive },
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

// Compute daily fill for each axis (0-100)
function dayFill(events: EnergyEvent[], dKey: string) {
  const ev = events.filter((e) => e.date === dKey);
  const calc = (axis: 'social' | 'sensory' | 'cognitive') => {
    const used = ev
      .filter((e) => e.kind === 'event')
      .reduce((s, e) => s + (e.costs[axis] || 0), 0);
    const restored = ev
      .filter((e) => e.kind === 'recovery')
      .reduce((s, e) => s + (e.costs[axis] || 0), 0);
    return Math.max(0, Math.min(100, used - restored));
  };
  return {
    social: calc('social'),
    sensory: calc('sensory'),
    cognitive: calc('cognitive'),
  };
}

export default function CalendarScreen() {
  const router = useRouter();
  const { isPlus } = usePlan();
  const [events, setEvents] = useState<EnergyEvent[]>([]);
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [selectedDay, setSelectedDay] = useState(() => dateKey(new Date()));
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // form
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [kind, setKind] = useState<'event' | 'recovery'>('event');
  const [social, setSocial] = useState(20);
  const [sensory, setSensory] = useState(20);
  const [cognitive, setCognitive] = useState(20);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const e = await loadJSON<EnergyEvent[]>(KEYS.EVENTS, []);
    // migrate legacy 'pause' kind to 'recovery'
    const migrated = e.map((x: EnergyEvent & { kind: string }) =>
      x.kind === 'pause' ? { ...x, kind: 'recovery' as const } : x
    ) as EnergyEvent[];
    setEvents(migrated);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const week = useMemo(() => Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i)), [weekStart]);

  const fill = useMemo(() => dayFill(events, selectedDay), [events, selectedDay]);

  const dayEvents = useMemo(() => {
    return events
      .filter((e) => e.date === selectedDay)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [events, selectedDay]);

  const heaviestAxis = Math.max(fill.social, fill.sensory, fill.cognitive);
  const isHeavyDay = heaviestAxis >= 80;
  const hasNoRecovery = dayEvents.length > 0 && !dayEvents.some((e) => e.kind === 'recovery');

  const openCreate = (k?: 'event' | 'recovery') => {
    if (!isPlus) {
      const dayEventsCount = events.filter((e) => e.date === selectedDay && e.kind === 'event').length;
      if ((k === 'event' || !k) && dayEventsCount >= FREE_LIMITS.eventsPerDay) {
        router.push('/paywall');
        return;
      }
    }
    setEditingId(null);
    setTitle('');
    setTime('09:00');
    setKind(k ?? 'event');
    setSocial(20); setSensory(20); setCognitive(20);
    setNote('');
    setShowCreate(true);
  };

  const openEdit = (e: EnergyEvent) => {
    setEditingId(e.id);
    setTitle(e.title);
    setTime(e.time);
    setKind(e.kind);
    setSocial(e.costs.social);
    setSensory(e.costs.sensory);
    setCognitive(e.costs.cognitive);
    setNote(e.note || '');
    setShowCreate(true);
  };

  const save = async () => {
    if (!title.trim()) return;
    let updated: EnergyEvent[];
    if (editingId) {
      updated = events.map((e) => e.id === editingId ? {
        ...e,
        date: selectedDay,
        time, title: title.trim(), kind,
        costs: { social: Math.round(social), sensory: Math.round(sensory), cognitive: Math.round(cognitive) },
        note: note.trim() || undefined,
      } : e);
    } else {
      const ev: EnergyEvent = {
        id: uid(),
        date: selectedDay,
        time,
        title: title.trim(),
        kind,
        costs: { social: Math.round(social), sensory: Math.round(sensory), cognitive: Math.round(cognitive) },
        note: note.trim() || undefined,
      };
      updated = [...events, ev];
    }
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
          Chaque axe = 100% d&apos;énergie disponible. Les événements consomment, les récupérations restituent.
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
            const f = dayFill(events, k);
            const max = Math.max(f.social, f.sensory, f.cognitive);
            const sel = k === selectedDay;
            const heavy = max >= 80;
            const moderate = max >= 50;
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
                  !moderate && max > 0 && { backgroundColor: colors.regulation },
                ]} />
              </Pressable>
            );
          })}
        </View>

        {/* Day summary - 3 donuts */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>
            {new Date(selectedDay + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
          <View style={styles.donutRow}>
            <Donut value={fill.social} color={AXIS_META.social.color} label={AXIS_META.social.label} />
            <Donut value={fill.sensory} color={AXIS_META.sensory.color} label={AXIS_META.sensory.label} />
            <Donut value={fill.cognitive} color={AXIS_META.cognitive.color} label={AXIS_META.cognitive.label} />
          </View>

          {(isHeavyDay || hasNoRecovery) && (
            <View style={styles.warn}>
              <AlertCircle color={colors.surcharge} size={14} strokeWidth={1.5} />
              <Text style={styles.warnText}>
                {isHeavyDay ? 'Journée chargée — pensez à de la récupération.' : 'Pas de récupération prévue.'}
              </Text>
            </View>
          )}

          <Pressable style={styles.quickRecovery} onPress={() => openCreate('recovery')} testID="cal-add-recovery">
            <Plus color={colors.regulation} size={16} strokeWidth={1.5} />
            <Text style={styles.quickRecoveryText}>Ajouter une récupération</Text>
          </Pressable>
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
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity onPress={() => openEdit(e)} testID={`cal-event-edit-${e.id}`} style={{ padding: 4 }}>
                        <Edit3 color={colors.textFaint} size={14} strokeWidth={1.5} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => del(e.id)} testID={`cal-event-del-${e.id}`} style={{ padding: 4 }}>
                        <Trash2 color={colors.textFaint} size={14} strokeWidth={1.5} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Text style={styles.eventTitle}>{e.title}</Text>
                  <View style={styles.eventCosts}>
                    <Tag c={AXIS_META.social.color} v={e.costs.social} l="S" sign={e.kind === 'recovery' ? '−' : ''} />
                    <Tag c={AXIS_META.sensory.color} v={e.costs.sensory} l="Sn" sign={e.kind === 'recovery' ? '−' : ''} />
                    <Tag c={AXIS_META.cognitive.color} v={e.costs.cognitive} l="C" sign={e.kind === 'recovery' ? '−' : ''} />
                  </View>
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
                <Text style={styles.modalTitle}>{editingId ? 'Modifier' : 'Nouveau'}</Text>
                <TouchableOpacity onPress={() => setShowCreate(false)}>
                  <X color={colors.textMuted} size={22} strokeWidth={1.5} />
                </TouchableOpacity>
              </View>

              <View style={styles.kindRow}>
                {(['event', 'recovery'] as const).map((k) => {
                  const m = KIND_META[k];
                  const active = kind === k;
                  return (
                    <Pressable
                      key={k}
                      onPress={() => setKind(k)}
                      style={[styles.kindBtn, active && { borderColor: m.color, backgroundColor: m.color + '15' }]}
                      testID={`cal-kind-${k}`}
                    >
                      <Text style={[styles.kindBtnText, active && { color: m.color }]}>{m.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.label}>Titre</Text>
              <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder={kind === 'event' ? 'ex : rendez-vous médecin' : 'ex : sieste'} placeholderTextColor={colors.textFaint} testID="cal-title" />

              <Text style={styles.label}>Heure</Text>
              <TextInput style={styles.input} value={time} onChangeText={setTime} placeholder="HH:MM" placeholderTextColor={colors.textFaint} testID="cal-time" />

              <Text style={styles.label}>
                {kind === 'event' ? 'Coût (% par axe)' : 'Restitution (% par axe)'}
              </Text>
              <CostSlider label={AXIS_META.social.label} v={social} setV={setSocial} color={AXIS_META.social.color} testID="cal-cost-social" />
              <CostSlider label={AXIS_META.sensory.label} v={sensory} setV={setSensory} color={AXIS_META.sensory.color} testID="cal-cost-sensory" />
              <CostSlider label={AXIS_META.cognitive.label} v={cognitive} setV={setCognitive} color={AXIS_META.cognitive.color} testID="cal-cost-cognitive" />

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

function Donut({ value, color, label }: { value: number; color: string; label: string }) {
  const size = 86;
  const stroke = 9;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  const dash = (c * v) / 100;
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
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
      <View style={styles.donutCenter}>
        <Text style={[styles.donutVal, { color }]}>{Math.round(v)}%</Text>
      </View>
      <Text style={styles.donutLabel}>{label}</Text>
    </View>
  );
}

function CostSlider({ label, v, setV, color, testID }: { label: string; v: number; setV: (n: number) => void; color: string; testID: string }) {
  return (
    <View style={{ marginVertical: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={[styles.sliderVal, { color }]}>{Math.round(v)}%</Text>
      </View>
      <Slider
        minimumValue={0}
        maximumValue={100}
        step={1}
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

function Tag({ c, v, l, sign }: { c: string; v: number; l: string; sign: string }) {
  if (v === 0) return null;
  return (
    <View style={[styles.miniTag, { borderColor: c + '60' }]}>
      <Text style={[styles.miniTagText, { color: c }]}>{l} {sign}{v}%</Text>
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
  donutRow: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: spacing.sm },
  donutCenter: { position: 'absolute', top: 28 },
  donutVal: { fontSize: 18, fontWeight: '500', fontVariant: ['tabular-nums'] },
  donutLabel: { ...typography.caption, color: colors.textMuted, marginTop: 6 },

  warn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.surcharge + '15',
    borderRadius: radius.md, padding: 10,
    borderWidth: 1, borderColor: colors.surcharge + '40',
  },
  warnText: { ...typography.caption, color: colors.surcharge },
  quickRecovery: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 12, borderRadius: radius.md,
    backgroundColor: colors.regulation + '20',
  },
  quickRecoveryText: { color: colors.regulation, fontSize: 14, fontWeight: '500' },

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
  eventCosts: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  miniTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.sm, borderWidth: 1 },
  miniTagText: { fontSize: 11, fontWeight: '500' },
  eventNote: { ...typography.caption, color: colors.textMuted, marginTop: 4 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)' },
  modalCard: { backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  modalTitle: { ...typography.h2, color: colors.text },
  kindRow: { flexDirection: 'row', gap: 8 },
  kindBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center',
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
