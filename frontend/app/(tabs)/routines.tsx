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
import {
  Plus,
  ChevronRight,
  Trash2,
  X,
  Edit3,
  Clock,
  Hand,
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../../src/storage';
import { Routine, RoutineHistoryEntry, RoutineStep, defaultRoutines } from '../../src/seed';
import { usePlan, FREE_LIMITS } from '../../src/plan';

type Filter = 'all' | 'action' | 'transition';

function fmtDur(sec?: number) {
  if (!sec || sec === 0) return null;
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}m ${s}s` : `${m} min`;
}

export default function RoutinesScreen() {
  const router = useRouter();
  const { isPlus } = usePlan();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [history, setHistory] = useState<RoutineHistoryEntry[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [routineType, setRoutineType] = useState<'action' | 'transition'>('action');
  const [steps, setSteps] = useState<RoutineStep[]>([]);
  const [stepText, setStepText] = useState('');
  const [stepDur, setStepDur] = useState('0');

  const load = useCallback(async () => {
    const r = await loadJSON<Routine[]>(KEYS.ROUTINES, defaultRoutines);
    const h = await loadJSON<RoutineHistoryEntry[]>(KEYS.ROUTINE_HISTORY, []);
    setRoutines(r);
    setHistory(h);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => {
    if (filter === 'all') return routines;
    return routines.filter((r) => (r.type ?? 'action') === filter);
  }, [routines, filter]);

  const openCreate = () => {
    if (!isPlus && routines.length >= FREE_LIMITS.routines) {
      router.push('/paywall');
      return;
    }
    setEditingId(null);
    setName('');
    setRoutineType('action');
    setSteps([]);
    setStepText('');
    setStepDur('0');
    setShowCreate(true);
  };

  const openEdit = (r: Routine) => {
    setEditingId(r.id);
    setName(r.name);
    setRoutineType(r.type ?? 'action');
    setSteps(r.steps.map((s) => ({ id: s.id, text: s.text, durationSec: s.durationSec ?? 0 })));
    setStepText('');
    setStepDur('0');
    setShowCreate(true);
  };

  const addStep = () => {
    if (!stepText.trim()) return;
    const n = parseInt(stepDur, 10);
    setSteps((prev) => [...prev, { id: uid(), text: stepText.trim(), durationSec: isNaN(n) ? 0 : n }]);
    setStepText('');
    setStepDur('0');
  };

  const removeStep = (id: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const saveRoutine = async () => {
    if (!name.trim() || steps.length === 0) return;
    let updated: Routine[];
    if (editingId) {
      updated = routines.map((r) => r.id === editingId ? { ...r, name: name.trim(), type: routineType, steps } : r);
    } else {
      updated = [{ id: uid(), name: name.trim(), type: routineType, icon: 'star', steps }, ...routines];
    }
    setRoutines(updated);
    await saveJSON(KEYS.ROUTINES, updated);
    setShowCreate(false);
  };

  const deleteRoutine = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer cette routine ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive', onPress: async () => {
          const updated = routines.filter((r) => r.id !== id);
          setRoutines(updated);
          await saveJSON(KEYS.ROUTINES, updated);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Routines</Text>
            <Text style={styles.subtitle}>Étape par étape, à votre rythme.</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={openCreate} testID="routines-add">
            <Plus color={colors.primary} size={20} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          <FilterChip label="Toutes" active={filter === 'all'} onPress={() => setFilter('all')} testID="routines-filter-all" />
          <FilterChip label="Actions" active={filter === 'action'} onPress={() => setFilter('action')} testID="routines-filter-action" color={colors.batterySocial} />
          <FilterChip label="Transitions" active={filter === 'transition'} onPress={() => setFilter('transition')} testID="routines-filter-transition" color={colors.batterySensory} />
        </View>

        {filtered.map((r) => {
          const last = [...history].reverse().find((h) => h.routineId === r.id);
          const totalDur = r.steps.reduce((acc, s) => acc + (s.durationSec ?? 0), 0);
          const t = r.type ?? 'action';
          const tColor = t === 'transition' ? colors.batterySensory : colors.batterySocial;
          return (
            <View key={r.id} style={styles.card} testID={`routine-card-${r.id}`}>
              <Pressable
                style={styles.cardMain}
                onPress={() => router.push({ pathname: '/routine-play', params: { id: r.id } })}
              >
                <View style={[styles.cardBadge, { backgroundColor: tColor + '15' }]}>
                  {t === 'transition' ? (
                    <Clock color={tColor} size={16} strokeWidth={1.5} />
                  ) : (
                    <Hand color={tColor} size={16} strokeWidth={1.5} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{r.name}</Text>
                  <Text style={styles.cardMeta}>
                    <Text style={{ color: tColor }}>{t === 'transition' ? 'transition' : 'action'}</Text>
                    {' · '}{r.steps.length} étapes
                    {totalDur > 0 ? ` · ~${Math.round(totalDur / 60)} min` : ''}
                    {last ? ` · dernière fois ${'★'.repeat(last.satisfaction)}` : ''}
                  </Text>
                </View>
                <ChevronRight color={colors.textMuted} size={20} strokeWidth={1.5} />
              </Pressable>
              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.cardAction} onPress={() => openEdit(r)} testID={`routine-edit-${r.id}`}>
                  <Edit3 color={colors.textMuted} size={16} strokeWidth={1.5} />
                  <Text style={styles.cardActionText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cardAction} onPress={() => deleteRoutine(r.id)} testID={`routine-delete-${r.id}`}>
                  <Trash2 color={colors.textMuted} size={16} strokeWidth={1.5} />
                  <Text style={styles.cardActionText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingId ? 'Modifier la routine' : 'Nouvelle routine'}</Text>
                <TouchableOpacity onPress={() => setShowCreate(false)}>
                  <X color={colors.textMuted} size={22} strokeWidth={1.5} />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Type de routine</Text>
              <View style={styles.typeRow}>
                <Pressable
                  onPress={() => setRoutineType('action')}
                  style={[styles.typeBig, routineType === 'action' && { borderColor: colors.batterySocial, backgroundColor: colors.batterySocial + '15' }]}
                  testID="routine-type-action"
                >
                  <Hand color={routineType === 'action' ? colors.batterySocial : colors.textMuted} size={18} strokeWidth={1.5} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.typeBigText, routineType === 'action' && { color: colors.batterySocial }]}>Action</Text>
                    <Text style={styles.typeBigSub}>ex : aller à la piscine</Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => setRoutineType('transition')}
                  style={[styles.typeBig, routineType === 'transition' && { borderColor: colors.batterySensory, backgroundColor: colors.batterySensory + '15' }]}
                  testID="routine-type-transition"
                >
                  <Clock color={routineType === 'transition' ? colors.batterySensory : colors.textMuted} size={18} strokeWidth={1.5} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.typeBigText, routineType === 'transition' && { color: colors.batterySensory }]}>Transition</Text>
                    <Text style={styles.typeBigSub}>ex : terminer un dîner</Text>
                  </View>
                </Pressable>
              </View>

              <Text style={styles.label}>Nom</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="ex : Routine du matin"
                placeholderTextColor={colors.textFaint}
                testID="routine-input-name"
              />

              <Text style={styles.label}>Étapes</Text>
              {steps.map((s, i) => (
                <View key={s.id} style={styles.stepItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stepItemText}>{i + 1}. {s.text}</Text>
                    {fmtDur(s.durationSec) && (
                      <Text style={styles.stepItemMeta}>⏱ {fmtDur(s.durationSec)}</Text>
                    )}
                  </View>
                  <TouchableOpacity onPress={() => removeStep(s.id)} testID={`routine-step-remove-${s.id}`}>
                    <Trash2 color={colors.textFaint} size={14} strokeWidth={1.5} />
                  </TouchableOpacity>
                </View>
              ))}

              <View style={styles.addStepBox}>
                <TextInput
                  style={[styles.input, { marginTop: 0 }]}
                  value={stepText}
                  onChangeText={setStepText}
                  placeholder="Étape (ex : respirer 1 min)"
                  placeholderTextColor={colors.textFaint}
                  testID="routine-step-text"
                />
                <View style={styles.stepRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.durLabel}>Durée optionnelle (secondes)</Text>
                    <TextInput
                      style={styles.durInput}
                      value={stepDur}
                      onChangeText={setStepDur}
                      keyboardType="number-pad"
                      testID="routine-step-dur"
                    />
                  </View>
                </View>
                <TouchableOpacity style={styles.addStepBtn} onPress={addStep} testID="routine-step-add">
                  <Plus color={colors.primary} size={16} strokeWidth={1.5} />
                  <Text style={styles.addStepText}>Ajouter l’étape</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={saveRoutine} testID="routine-save">
                <Text style={styles.saveBtnText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function FilterChip({ label, active, onPress, testID, color }: { label: string; active: boolean; onPress: () => void; testID: string; color?: string }) {
  const c = color || colors.primary;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && { borderColor: c, backgroundColor: c + '15' }]}
      testID={testID}
    >
      <Text style={[styles.chipText, active && { color: c }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  addBtn: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center', alignItems: 'center',
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.lg },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  chipText: { ...typography.bodySmall, color: colors.textMuted },

  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    marginBottom: spacing.md, overflow: 'hidden',
  },
  cardMain: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.md },
  cardBadge: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { ...typography.h3, color: colors.text },
  cardMeta: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border },
  cardAction: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6 },
  cardActionText: { ...typography.bodySmall, color: colors.textMuted },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)' },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    padding: spacing.lg, borderWidth: 1, borderColor: colors.border,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  modalTitle: { ...typography.h2, color: colors.text },
  label: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.md, marginBottom: spacing.xs },

  typeRow: { gap: spacing.sm },
  typeBig: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingVertical: 14, paddingHorizontal: spacing.md, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  typeBigText: { ...typography.body, color: colors.textSecondary, fontWeight: '500' },
  typeBigSub: { ...typography.caption, color: colors.textFaint, marginTop: 2 },

  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.text, borderWidth: 1, borderColor: colors.border, fontSize: 16,
  },

  stepItem: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 12,
    marginTop: 8, borderWidth: 1, borderColor: colors.border,
  },
  stepItemText: { ...typography.body, color: colors.text },
  stepItemMeta: { ...typography.caption, color: colors.textFaint, marginTop: 2 },

  addStepBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md, padding: spacing.md,
    marginTop: spacing.md, gap: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  stepRow: { flexDirection: 'row', gap: spacing.sm },
  durLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 4 },
  durInput: {
    backgroundColor: colors.bg, borderRadius: radius.sm,
    paddingHorizontal: 10, paddingVertical: 10,
    color: colors.text, borderWidth: 1, borderColor: colors.border,
    fontSize: 14,
  },
  addStepBtn: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    gap: 6, paddingVertical: 10, borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  addStepText: { ...typography.bodySmall, color: colors.primary },

  saveBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.lg },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
