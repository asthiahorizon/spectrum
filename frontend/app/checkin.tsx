import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON } from '../src/storage';

const BATTERIES = [
  { key: 'social', label: 'Batterie sociale', desc: 'Capacité aux interactions', color: colors.batterySocial },
  { key: 'sensory', label: 'Batterie sensorielle', desc: 'Tolérance aux stimulations', color: colors.batterySensory },
  { key: 'cognitive', label: 'Batterie cognitive', desc: 'Énergie mentale', color: colors.batteryCognitive },
  { key: 'overload', label: 'Niveau de surcharge', desc: '0 = aucune · 100 = très intense', color: colors.overload },
];

export default function CheckIn() {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, number>>({
    social: 50,
    sensory: 50,
    cognitive: 50,
    overload: 30,
  });

  useEffect(() => {
    (async () => {
      const existing = await loadJSON<Record<string, number> | null>(KEYS.CURRENT_CHECKIN, null);
      if (existing) {
        setValues({
          social: existing.social ?? 50,
          sensory: existing.sensory ?? 50,
          cognitive: existing.cognitive ?? 50,
          overload: existing.overload ?? 30,
        });
      }
    })();
  }, []);

  const save = async () => {
    await saveJSON(KEYS.CURRENT_CHECKIN, { ...values, date: new Date().toISOString() });
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="checkin-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.title}>Comment ça va, là ?</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>
          Glissez sans réfléchir. Ce qui compte, c&apos;est ce que vous ressentez maintenant.
        </Text>

        {BATTERIES.map((b) => (
          <View key={b.key} style={styles.batteryCard}>
            <View style={styles.batteryHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.batteryLabel}>{b.label}</Text>
                <Text style={styles.batteryDesc}>{b.desc}</Text>
              </View>
              <Text style={[styles.batteryValue, { color: b.color }]}>
                {Math.round(values[b.key])}
              </Text>
            </View>
            <Slider
              minimumValue={0}
              maximumValue={100}
              value={values[b.key]}
              onValueChange={(v) => setValues((prev) => ({ ...prev, [b.key]: v }))}
              minimumTrackTintColor={b.color}
              maximumTrackTintColor={colors.surfaceElev}
              thumbTintColor={b.color}
              testID={`checkin-slider-${b.key}`}
            />
          </View>
        ))}

        <TouchableOpacity style={styles.saveBtn} onPress={save} testID="checkin-save">
          <Text style={styles.saveBtnText}>Enregistrer</Text>
        </TouchableOpacity>
        <Text style={styles.hint}>Pas d&apos;historique. Juste ici, maintenant.</Text>

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.xl },
  batteryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  batteryHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  batteryLabel: { ...typography.h3, color: colors.text },
  batteryDesc: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  batteryValue: { fontSize: 28, fontWeight: '300', letterSpacing: -0.5 },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 18,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
  hint: { ...typography.caption, color: colors.textFaint, textAlign: 'center', marginTop: spacing.md },
});
