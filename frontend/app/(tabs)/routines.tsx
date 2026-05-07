import { useState, useCallback } from 'react';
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
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../../src/storage';
import { Routine, RoutineHistoryEntry, defaultRoutines } from '../../src/seed';

export default function RoutinesScreen() {
  const router = useRouter();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [history, setHistory] = useState<RoutineHistoryEntry[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [stepsText, setStepsText] = useState('');

  const load = useCallback(async () => {
    const r = await loadJSON<Routine[]>(KEYS.ROUTINES, defaultRoutines);
    const h = await loadJSON<RoutineHistoryEntry[]>(KEYS.ROUTINE_HISTORY, []);
    setRoutines(r);
    setHistory(h);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setStepsText('');
    setShowCreate(true);
  };

  const openEdit = (r: Routine) => {
    setEditingId(r.id);
    setName(r.name);
    setStepsText(r.steps.map((s) => s.text).join('\n'));
    setShowCreate(true);
  };

  const saveRoutine = async () => {
    const stepLines = stepsText.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!name.trim() || stepLines.length === 0) return;
    let updated: Routine[];
    if (editingId) {
      updated = routines.map((r) =>
        r.id === editingId
          ? { ...r, name: name.trim(), steps: stepLines.map((t) => ({ id: uid(), text: t })) }
          : r
      );
    } else {
      updated = [
        {
          id: uid(),
          name: name.trim(),
          icon: 'star',
          steps: stepLines.map((t) => ({ id: uid(), text: t })),
        },
        ...routines,
      ];
    }
    setRoutines(updated);
    await saveJSON(KEYS.ROUTINES, updated);
    setShowCreate(false);
  };

  const deleteRoutine = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer cette routine ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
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

        {routines.map((r) => {
          const last = [...history].reverse().find((h) => h.routineId === r.id);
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
                    {last ? ` · dernière fois ${'★'.repeat(last.satisfaction)}` : ''}
                  </Text>
                </View>
                <ChevronRight color={colors.textMuted} size={20} strokeWidth={1.5} />
              </Pressable>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.cardAction}
                  onPress={() => openEdit(r)}
                  testID={`routine-edit-${r.id}`}
                >
                  <Edit3 color={colors.textMuted} size={16} strokeWidth={1.5} />
                  <Text style={styles.cardActionText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cardAction}
                  onPress={() => deleteRoutine(r.id)}
                  testID={`routine-delete-${r.id}`}
                >
                  <Trash2 color={colors.textMuted} size={16} strokeWidth={1.5} />
                  <Text style={styles.cardActionText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {history.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.sectionLabel}>Historique récent</Text>
            {history.slice(-6).reverse().map((h) => (
              <View key={h.id} style={styles.histItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.histName}>{h.routineName}</Text>
                  <Text style={styles.histDate}>
                    {new Date(h.date).toLocaleString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
                <Text style={styles.histStars}>{'★'.repeat(h.satisfaction)}{'☆'.repeat(5 - h.satisfaction)}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalOverlay}>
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
            <Text style={styles.label}>Étapes (une par ligne)</Text>
            <TextInput
              style={[styles.input, { minHeight: 160, textAlignVertical: 'top' }]}
              value={stepsText}
              onChangeText={setStepsText}
              multiline
              placeholder={'Boire un verre d\'eau\nRespirer\nS\'étirer'}
              placeholderTextColor={colors.textFaint}
              testID="routine-input-steps"
            />
            <TouchableOpacity style={styles.saveBtn} onPress={saveRoutine} testID="routine-save">
              <Text style={styles.saveBtnText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  cardMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  cardTitle: { ...typography.h3, color: colors.text },
  cardMeta: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  cardAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  cardActionText: { ...typography.bodySmall, color: colors.textMuted },
  historySection: {
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: spacing.md,
  },
  histItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  histName: { ...typography.body, color: colors.textSecondary },
  histDate: { ...typography.caption, color: colors.textFaint, marginTop: 2 },
  histStars: { color: colors.primary, fontSize: 14 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: { ...typography.h2, color: colors.text },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
