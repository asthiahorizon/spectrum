import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import Svg, { Polygon, Line, Circle } from 'react-native-svg';
import { X, Save } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON } from '../src/storage';

const TRIGGERS = [
  { key: 'foule', label: 'Foule' },
  { key: 'bruit', label: 'Bruit' },
  { key: 'lumiere', label: 'Lumière' },
  { key: 'social', label: 'Interactions sociales' },
  { key: 'imprevu', label: 'Imprévus' },
  { key: 'textures', label: 'Textures' },
  { key: 'odeurs', label: 'Odeurs' },
  { key: 'changements', label: 'Changements' },
  { key: 'fatigue', label: 'Fatigue' },
  { key: 'multitache', label: 'Multitâche' },
];

type Profile = { date: string; values: Record<string, number> };

export default function ProfileScreen() {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, number>>(
    () => Object.fromEntries(TRIGGERS.map((t) => [t.key, 50]))
  );
  const [savedProfile, setSavedProfile] = useState<Profile | null>(null);

  useEffect(() => {
    (async () => {
      const p = await loadJSON<Profile | null>(KEYS.SENSORY_PROFILE, null);
      if (p) {
        setSavedProfile(p);
        setValues({ ...Object.fromEntries(TRIGGERS.map((t) => [t.key, 50])), ...p.values });
      }
    })();
  }, []);

  const save = async () => {
    const profile: Profile = { date: new Date().toISOString(), values };
    await saveJSON(KEYS.SENSORY_PROFILE, profile);
    setSavedProfile(profile);
  };

  const insights = (() => {
    const sorted = TRIGGERS
      .map((t) => ({ ...t, v: values[t.key] }))
      .sort((a, b) => b.v - a.v);
    const top = sorted.slice(0, 3).filter((x) => x.v >= 60);
    return top;
  })();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="profile-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil sensoriel</Text>
        <TouchableOpacity onPress={save} testID="profile-save">
          <Save color={colors.primary} size={22} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>
          Notez l&apos;intensité de chaque sensibilité. Cela aide à mieux comprendre vos déclencheurs.
        </Text>

        <View style={styles.radarCard}>
          <Radar values={values} />
        </View>

        {insights.length > 0 && (
          <View style={styles.insightCard}>
            <Text style={styles.insightLabel}>Vos sensibilités principales</Text>
            {insights.map((t) => (
              <Text key={t.key} style={styles.insightLine}>
                • <Text style={styles.insightStrong}>{t.label}</Text> ({Math.round(t.v)}/100) augmente votre charge.
              </Text>
            ))}
          </View>
        )}

        <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
          {TRIGGERS.map((t) => (
            <View key={t.key} style={styles.sliderCard}>
              <View style={styles.sliderHead}>
                <Text style={styles.sliderLabel}>{t.label}</Text>
                <Text style={styles.sliderValue}>{Math.round(values[t.key])}</Text>
              </View>
              <Slider
                minimumValue={0}
                maximumValue={100}
                value={values[t.key]}
                onValueChange={(v) => setValues((prev) => ({ ...prev, [t.key]: v }))}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.surfaceElev}
                thumbTintColor={colors.primary}
                testID={`profile-slider-${t.key}`}
              />
            </View>
          ))}
        </View>

        {savedProfile && (
          <Text style={styles.savedHint}>
            Dernier enregistrement : {new Date(savedProfile.date).toLocaleDateString('fr-FR')}
          </Text>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Radar({ values }: { values: Record<string, number> }) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = 110;
  const n = TRIGGERS.length;

  const point = (i: number, val: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const dist = (val / 100) * r;
    return { x: cx + Math.cos(angle) * dist, y: cy + Math.sin(angle) * dist };
  };

  const axisPoint = (i: number, frac: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return { x: cx + Math.cos(angle) * r * frac, y: cy + Math.sin(angle) * r * frac };
  };

  const points = TRIGGERS.map((t, i) => point(i, values[t.key])).map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={size} height={size}>
        {[0.25, 0.5, 0.75, 1].map((f, i) => {
          const pts = TRIGGERS.map((_, j) => axisPoint(j, f)).map((p) => `${p.x},${p.y}`).join(' ');
          return <Polygon key={i} points={pts} stroke={colors.surfaceElev} strokeWidth={1} fill="none" />;
        })}
        {TRIGGERS.map((_, i) => {
          const p = axisPoint(i, 1);
          return <Line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={colors.surfaceElev} strokeWidth={1} />;
        })}
        <Polygon points={points} fill={colors.primary + '40'} stroke={colors.primary} strokeWidth={2} />
        {TRIGGERS.map((t, i) => {
          const p = point(i, values[t.key]);
          return <Circle key={t.key} cx={p.x} cy={p.y} r={3} fill={colors.primary} />;
        })}
      </Svg>
      <View style={styles.legendWrap}>
        {TRIGGERS.map((t) => (
          <Text key={t.key} style={styles.legendItem}>{t.label}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  headerTitle: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },
  radarCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, alignItems: 'center',
  },
  legendWrap: {
    marginTop: spacing.md, flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'center', gap: 6,
  },
  legendItem: {
    ...typography.caption, color: colors.textMuted,
    paddingHorizontal: 8, paddingVertical: 4,
    backgroundColor: colors.surface, borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.border,
  },
  insightCard: {
    marginTop: spacing.lg, backgroundColor: colors.primarySoft,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.primary + '40',
    padding: spacing.lg,
  },
  insightLabel: { ...typography.caption, color: colors.primary, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: spacing.sm },
  insightLine: { ...typography.body, color: colors.text, lineHeight: 24 },
  insightStrong: { color: colors.primary, fontWeight: '500' },

  sliderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
  },
  sliderHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  sliderLabel: { ...typography.body, color: colors.text },
  sliderValue: { ...typography.body, color: colors.primary, fontVariant: ['tabular-nums'] },
  savedHint: { ...typography.caption, color: colors.textFaint, textAlign: 'center', marginTop: spacing.lg },
});
