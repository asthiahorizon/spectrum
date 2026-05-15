import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { X, Plus, ChevronRight, Trash2, Edit3, ShieldAlert } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../src/storage';
import { Protocol, defaultProtocols } from '../src/seed';

export default function ProtocolsScreen() {
  const router = useRouter();
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [actionsText, setActionsText] = useState('');

  const load = useCallback(async () => {
    const p = await loadJSON<Protocol[]>(KEYS.PROTOCOLS, defaultProtocols);
    setProtocols(p);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setActionsText('');
    setShowCreate(true);
  };

  const openEdit = (p: Protocol) => {
    setEditingId(p.id);
    setName(p.name);
    setActionsText(p.actions.map((a) => a.text).join('\n'));
    setShowCreate(true);
  };

  const save = async () => {
    const lines = actionsText.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!name.trim() || lines.length === 0) return;
    let updated: Protocol[];
    if (editingId) {
      updated = protocols.map((p) =>
        p.id === editingId
          ? { ...p, name: name.trim(), actions: lines.map((t) => ({ id: uid(), text: t })) }
          : p
      );
    } else {
      const np: Protocol = {
        id: uid(),
        name: name.trim(),
        actions: lines.map((t) => ({ id: uid(), text: t })),
      };
      updated = [np, ...protocols];
    }
    setProtocols(updated);
    await saveJSON(KEYS.PROTOCOLS, updated);
    setShowCreate(false);
    setEditingId(null);
    setName('');
    setActionsText('');
  };

  const del = (id: string) => {
    Alert.alert('Supprimer ?', 'Supprimer ce protocole ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive', onPress: async () => {
          const updated = protocols.filter((p) => p.id !== id);
          setProtocols(updated);
          await saveJSON(KEYS.PROTOCOLS, updated);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="protocols-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Protocoles</Text>
        <TouchableOpacity onPress={openCreate} testID="protocols-add">
          <Plus color={colors.primary} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>
          Listes d&apos;actions aidantes en cas de surcharge. Touchez pour démarrer.
        </Text>

        {protocols.map((p) => (
          <View key={p.id} style={styles.card} testID={`protocol-card-${p.id}`}>
            <Pressable
              style={styles.cardMain}
              onPress={() => router.push({ pathname: '/protocol-play', params: { id: p.id } })}
              testID={`protocol-${p.id}`}
            >
              <View style={styles.cardIcon}>
                <ShieldAlert color={colors.shutdownAccent} size={22} strokeWidth={1.5} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{p.name}</Text>
                <Text style={styles.cardSub}>{p.actions.length} actions</Text>
              </View>
              <ChevronRight color={colors.textMuted} size={20} strokeWidth={1.5} />
            </Pressable>
            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.cardAction} onPress={() => openEdit(p)} testID={`protocol-edit-${p.id}`}>
                <Edit3 color={colors.textMuted} size={16} strokeWidth={1.5} />
                <Text style={styles.cardActionText}>Modifier</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cardAction} onPress={() => del(p.id)} testID={`protocol-delete-${p.id}`}>
                <Trash2 color={colors.textMuted} size={16} strokeWidth={1.5} />
                <Text style={styles.cardActionText}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingId ? 'Modifier le protocole' : 'Nouveau protocole'}</Text>
                <TouchableOpacity onPress={() => setShowCreate(false)}>
                  <X color={colors.textMuted} size={22} strokeWidth={1.5} />
                </TouchableOpacity>
              </View>
              <Text style={styles.label}>Nom</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="ex : En cas de meltdown"
                placeholderTextColor={colors.textFaint}
                testID="protocol-name"
              />
              <Text style={styles.label}>Actions (une par ligne)</Text>
              <TextInput
                style={[styles.input, { minHeight: 160, textAlignVertical: 'top' }]}
                value={actionsText}
                onChangeText={setActionsText}
                multiline
                placeholder={'Casque antibruit\nObscurité\nRespirer'}
                placeholderTextColor={colors.textFaint}
                testID="protocol-actions"
              />
              <TouchableOpacity style={styles.saveBtn} onPress={save} testID="protocol-save">
                <Text style={styles.saveBtnText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },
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
    gap: spacing.md,
    padding: spacing.lg,
    minHeight: 80,
  },
  cardIcon: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(244, 114, 182, 0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  cardTitle: { ...typography.h3, color: colors.text },
  cardSub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border },
  cardAction: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6 },
  cardActionText: { ...typography.bodySmall, color: colors.textMuted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)' },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  modalTitle: { ...typography.h2, color: colors.text },
  label: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.md, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.text, borderWidth: 1, borderColor: colors.border, fontSize: 16,
  },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.lg },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
