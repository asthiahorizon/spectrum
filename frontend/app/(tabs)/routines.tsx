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
  Footprints,
  Hand,
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../../src/storage';
import { Routine, RoutineHistoryEntry, RoutineStep, defaultRoutines } from '../../src/seed';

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
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [history, setHistory] = useState<RoutineHistoryEntry[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [steps, setSteps] = useState<RoutineStep[]>([]);
  const [stepText, setStepText] = useState('');
  const [stepDur, setStepDur] = useState('0');
  const [stepType, setStepType] = useState<'action' | 'transition'>('action');

  const load = useCallback(async () => {
    const r = await loadJSON<Routine[]>(KEYS.ROUTINES, defaultRoutines);
    const h = await loadJSON<RoutineHistoryEntry[]>(KEYS.ROUTINE_HISTORY, []);
    setRoutines(r);
    setHistory(h);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => {
    if (filter === 'all') return routines;
    return routines.filter((r) => r.steps.some((s) => (s.type ?? 'action') === filter));
  }, [routines, filter]);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setSteps([]);
    setStepText('');
    setStepDur('0');
    setStepType('action');
    setShowCreate(true);
  };

  const openEdit = (r: Routine) => {
    setEditingId(r.id);
    setName(r.name);
    setSteps(r.steps.map((s) => ({ ...s, type: s.type ?? 'action', durationSec: s.durationSec ?? 0 })));
    setStepText('');
    setStepDur('0');
    setStepType('action');
    setShowCreate(true);
  };

  const addStep = () => {
    if (!stepText.trim()) return;
    const n = parseInt(stepDur, 10);
    setSteps((prev) => [...prev, { id: uid(), text: stepText.trim(), durationSec: isNaN(n) ? 0 : n, type: stepType }]);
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
      updated = routines.map((r) => r.id === editingId ? { ...r, name: name.trim(), steps } : r);
    } else {
      updated = [{ id: uid(), name: name.trim(), icon: 'star', steps }, ...routines];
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

        {/* Filter chips */}
        <View style={styles.filterRow}>
          <FilterChip label="Toutes" active={filter === 'all'} onPress={() => setFilter('all')} testID="routines-filter-all" />
          <FilterChip label="Actions" active={filter === 'action'} onPress={() => setFilter('action')} testID="routines-filter-action" />
          <FilterChip label="Transitions" active={filter === 'transition'} onPress={() => setFilter('transition')} testID="routines-filter-transition" />
        </View>

        {filtered.map((r) => {
          const last = [...history].reverse().find((h) => h.routineId === r.id);
          const totalDur = r.steps.reduce((acc, s) => acc + (s.durationSec ?? 0), 0);
          return (
            <View key={r.id} style={styles.card} testID={`routine-card-${r.id}`}>
              <Pressable
                style={styles.cardMain}
                onPress={() => router.push({ pathname: '/routine-play', params: { id: r.id } })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{r.name}</Text>
                  <Text style={styles.cardMeta}>
                    {r.steps.length} étapes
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
                  <View style={styles.stepBadge}>
                    {s.type === 'transition' ? (
                      <Clock color={colors.batterySensory} size={14} strokeWidth={1.5} />
                    ) : (
                      <Hand color={colors.batterySocial} size={14} strokeWidth={1.5} />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stepItemText}>{i + 1}. {s.text}</Text>
                    <Text style={styles.stepItemMeta}>
                      {s.type === 'transition' ? 'transition' : 'action'}
                      {fmtDur(s.durationSec) ? ` · ${fmtDur(s.durationSec)}` : ''}
                    </Text>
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
                  <View style={styles.typeToggle}>
                    <Pressable
                      onPress={() => setStepType('action')}
                      style={[styles.typeBtn, stepType === 'action' && styles.typeBtnActive]}
                      testID="routine-step-type-action"
                    >
                      <Hand color={stepType === 'action' ? colors.batterySocial : colors.textMuted} size={14} strokeWidth={1.5} />
                      <Text style={[styles.typeBtnText, stepType === 'action' && { color: colors.batterySocial }]}>Action</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setStepType('transition')}
                      style={[styles.typeBtn, stepType === 'transition' && styles.typeBtnActive]}
                      testID="routine-step-type-transition"
                    >
                      <Clock color={stepType === 'transition' ? colors.batterySensory : colors.textMuted} size={14} strokeWidth={1.5} />
                      <Text style={[styles.typeBtnText, stepType === 'transition' && { color: colors.batterySensory }]}>Transition</Text>
                    </Pressable>
                  </View>
                  <View style={styles.durBox}>
                    <Text style={styles.durLabel}>Durée (s)</Text>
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

function FilterChip({ label, active, onPress, testID }: { label: string; active: boolean; onPress: () => void; testID: string }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
      testID={testID}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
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
  chipActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { ...typography.bodySmall, color: colors.textMuted },
  chipTextActive: { color: colors.primary },

  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    marginBottom: spacing.md, overflow: 'hidden',
  },
  cardMain: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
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
  label: {
    ...typography.caption, color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 1,
    marginTop: spacing.md, marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.text, borderWidth: 1, borderColor: colors.border, fontSize: 16,
  },

  stepItem: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10,
    marginTop: 8, borderWidth: 1, borderColor: colors.border,
  },
  stepBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.bg,
    justifyContent: 'center', alignItems: 'center',
  },
  stepItemText: { ...typography.bodySmall, color: colors.text },
  stepItemMeta: { ...typography.caption, color: colors.textFaint, marginTop: 2 },

  addStepBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md, padding: spacing.md,
    marginTop: spacing.md, gap: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  stepRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' },
  typeToggle: { flexDirection: 'row', gap: 6, flex: 1 },
  typeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 8,
    borderRadius: radius.pill, backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.border,
  },
  typeBtnActive: { borderColor: colors.primary },
  typeBtnText: { ...typography.caption, color: colors.textMuted },
  durBox: { width: 90 },
  durLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 4 },
  durInput: {
    backgroundColor: colors.bg, borderRadius: radius.sm,
    paddingHorizontal: 10, paddingVertical: 10,
    color: colors.text, borderWidth: 1, borderColor: colors.border,
    fontSize: 14, textAlign: 'center',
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
