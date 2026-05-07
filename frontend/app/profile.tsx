import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import Svg, { Polygon, Line, Circle } from 'react-native-svg';
import { X, Save, ClipboardCheck, ChevronRight } from 'lucide-react-native';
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

// 7 senses with 3-4 questions each — Likert 0..3 (rarement / parfois / souvent / toujours)
type Sense = { key: string; label: string; color: string; questions: string[] };

const SENSES: Sense[] = [
  {
    key: 'audition',
    label: 'Audition',
    color: colors.batterySensory,
    questions: [
      'Les bruits de foule (café, supermarché) me déstabilisent.',
      'Les sons aigus ou stridents me sont douloureux.',
      'Plusieurs sons en même temps deviennent vite insupportables.',
      'Une sirène, un cri ou un applaudissement me met en surcharge.',
    ],
  },
  {
    key: 'vue',
    label: 'Vue',
    color: colors.batteryCognitive,
    questions: [
      'Les lumières vives ou les néons me fatiguent rapidement.',
      'Les motifs visuels chargés (rayures, miroirs) me dérangent.',
      'Les écrans après un certain temps me donnent mal à la tête.',
      'Les mouvements rapides autour de moi me submergent.',
    ],
  },
  {
    key: 'tactile',
    label: 'Toucher',
    color: colors.batterySocial,
    questions: [
      'Certaines textures de tissu me sont insupportables.',
      'Les étiquettes ou coutures me gênent toute la journée.',
      'Un contact physique inattendu me fait sursauter.',
      'Avoir les mains sales ou collantes m\'angoisse.',
    ],
  },
  {
    key: 'olfactif',
    label: 'Odorat',
    color: colors.regulation,
    questions: [
      'Je perçois des odeurs que les autres ne sentent pas.',
      'Les parfums forts me donnent mal à la tête.',
      'Certaines odeurs alimentaires me sont insupportables.',
    ],
  },
  {
    key: 'gustatif',
    label: 'Goût',
    color: colors.fatigue,
    questions: [
      'Je mange un nombre limité d\'aliments.',
      'Les textures dans la bouche m\'importent énormément.',
      'Mélanger plusieurs aliments me dérange.',
    ],
  },
  {
    key: 'proprioception',
    label: 'Proprioception',
    color: colors.shutdownAccent,
    questions: [
      'Je perds facilement l\'équilibre.',
      'J\'ai besoin de pression / poids pour me sentir bien.',
      'Je me cogne souvent dans les meubles.',
      'J\'ai besoin de bouger / me balancer pour me concentrer.',
    ],
  },
  {
    key: 'interoception',
    label: 'Intéroception',
    color: colors.recuperation,
    questions: [
      'Je remarque tard que j\'ai faim ou soif.',
      'Je n\'identifie pas toujours mes émotions à temps.',
      'Je remarque la fatigue trop tard, après surcharge.',
      'La douleur, je la ressens parfois étrangement.',
    ],
  },
];

const LIKERT = [
  { v: 0, label: 'Rarement' },
  { v: 1, label: 'Parfois' },
  { v: 2, label: 'Souvent' },
  { v: 3, label: 'Toujours' },
];

type SenseResult = { date: string; scores: Record<string, number> };

export default function ProfileScreen() {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, number>>(
    () => Object.fromEntries(TRIGGERS.map((t) => [t.key, 50]))
  );
  const [savedProfile, setSavedProfile] = useState<Profile | null>(null);

  // Test sensoriel
  const [showTest, setShowTest] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [senseResult, setSenseResult] = useState<SenseResult | null>(null);

  useEffect(() => {
    (async () => {
      const p = await loadJSON<Profile | null>(KEYS.SENSORY_PROFILE, null);
      if (p) {
        setSavedProfile(p);
        setValues({ ...Object.fromEntries(TRIGGERS.map((t) => [t.key, 50])), ...p.values });
      }
      const r = await loadJSON<SenseResult | null>('sense_test_result', null);
      if (r) setSenseResult(r);
    })();
  }, []);

  const save = async () => {
    const profile: Profile = { date: new Date().toISOString(), values };
    await saveJSON(KEYS.SENSORY_PROFILE, profile);
    setSavedProfile(profile);
  };

  const insights = (() => {
    const sorted = TRIGGERS.map((t) => ({ ...t, v: values[t.key] })).sort((a, b) => b.v - a.v);
    return sorted.slice(0, 3).filter((x) => x.v >= 60);
  })();

  // Test logic
  const totalQuestions = SENSES.reduce((s, x) => s + x.questions.length, 0);
  const answeredCount = Object.keys(answers).length;

  const senseScores = (): Record<string, number> => {
    const out: Record<string, number> = {};
    SENSES.forEach((s) => {
      let total = 0;
      let max = 0;
      s.questions.forEach((_, i) => {
        const k = `${s.key}_${i}`;
        total += answers[k] ?? 0;
        max += 3;
      });
      out[s.key] = max > 0 ? Math.round((total / max) * 100) : 0;
    });
    return out;
  };

  const finishTest = async () => {
    const scores = senseScores();
    const r: SenseResult = { date: new Date().toISOString(), scores };
    await saveJSON('sense_test_result', r);
    setSenseResult(r);
    setShowResult(true);
  };

  const startTest = () => {
    setAnswers({});
    setShowResult(false);
    setShowTest(true);
  };

  const closeTest = () => {
    setShowTest(false);
    setShowResult(false);
  };

  const senseLevel = (score: number) => {
    if (score >= 70) return { label: 'Très touché', color: colors.meltdown };
    if (score >= 45) return { label: 'Modérément touché', color: colors.surcharge };
    if (score >= 20) return { label: 'Légèrement touché', color: colors.fatigue };
    return { label: 'Peu touché', color: colors.regulation };
  };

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
          Notez l&apos;intensité de chaque sensibilité. Un test plus poussé est disponible ci-dessous.
        </Text>

        {/* Test card */}
        <Pressable style={styles.testCard} onPress={startTest} testID="profile-test-start">
          <View style={styles.testIcon}>
            <ClipboardCheck color={colors.primary} size={22} strokeWidth={1.5} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.testTitle}>Test sensoriel</Text>
            <Text style={styles.testSub}>
              {senseResult
                ? `Dernier passage : ${new Date(senseResult.date).toLocaleDateString('fr-FR')}`
                : `${totalQuestions} questions · 5 minutes — pour identifier les sens touchés`}
            </Text>
          </View>
          <ChevronRight color={colors.textMuted} size={20} strokeWidth={1.5} />
        </Pressable>

        {/* Last test result summary */}
        {senseResult && (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Résultat du dernier test</Text>
            {SENSES
              .map((s) => ({ ...s, score: senseResult.scores[s.key] ?? 0 }))
              .sort((a, b) => b.score - a.score)
              .map((s) => {
                const lvl = senseLevel(s.score);
                return (
                  <View key={s.key} style={styles.resultRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.resultName}>{s.label}</Text>
                      <View style={styles.resultBarBg}>
                        <View style={[styles.resultBarFill, { width: `${s.score}%`, backgroundColor: s.color }]} />
                      </View>
                    </View>
                    <View style={[styles.resultBadge, { backgroundColor: lvl.color + '15', borderColor: lvl.color + '60' }]}>
                      <Text style={[styles.resultBadgeText, { color: lvl.color }]}>{s.score}</Text>
                    </View>
                  </View>
                );
              })}
          </View>
        )}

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
                step={1}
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

      {/* Test sensoriel modal */}
      <Modal visible={showTest} animationType="slide" presentationStyle="fullScreen" onRequestClose={closeTest}>
        <SafeAreaView style={styles.testModal} edges={['top']}>
          <View style={styles.header}>
            <TouchableOpacity onPress={closeTest} testID="test-close">
              <X color={colors.textMuted} size={24} strokeWidth={1.5} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{showResult ? 'Résultat' : 'Test sensoriel'}</Text>
            <View style={{ width: 24 }} />
          </View>

          {!showResult ? (
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
              <View style={styles.testProgress}>
                <View style={[styles.testProgressFill, { width: `${(answeredCount / totalQuestions) * 100}%` }]} />
              </View>
              <Text style={styles.testCount}>{answeredCount} / {totalQuestions} questions</Text>

              {SENSES.map((s) => (
                <View key={s.key} style={styles.testSection}>
                  <View style={styles.testSectionHeader}>
                    <View style={[styles.senseDot, { backgroundColor: s.color }]} />
                    <Text style={styles.testSectionLabel}>{s.label}</Text>
                  </View>
                  {s.questions.map((q, i) => {
                    const k = `${s.key}_${i}`;
                    const cur = answers[k];
                    return (
                      <View key={k} style={styles.qCard}>
                        <Text style={styles.qText}>{q}</Text>
                        <View style={styles.qOptions}>
                          {LIKERT.map((opt) => (
                            <Pressable
                              key={opt.v}
                              onPress={() => setAnswers((p) => ({ ...p, [k]: opt.v }))}
                              style={[styles.qOpt, cur === opt.v && { borderColor: s.color, backgroundColor: s.color + '15' }]}
                              testID={`q-${k}-${opt.v}`}
                            >
                              <Text style={[styles.qOptText, cur === opt.v && { color: s.color, fontWeight: '500' }]}>
                                {opt.label}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      </View>
                    );
                  })}
                </View>
              ))}

              <TouchableOpacity
                style={[styles.saveBtn, answeredCount < totalQuestions && styles.saveBtnDisabled]}
                onPress={finishTest}
                disabled={answeredCount < totalQuestions}
                testID="test-finish"
              >
                <Text style={[styles.saveBtnText, answeredCount < totalQuestions && { color: colors.textFaint }]}>
                  {answeredCount < totalQuestions ? `Encore ${totalQuestions - answeredCount} question(s)` : 'Voir le résultat'}
                </Text>
              </TouchableOpacity>
              <View style={{ height: 60 }} />
            </ScrollView>
          ) : (
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
              <Text style={styles.intro}>Voici les sens les plus touchés selon vos réponses.</Text>
              {SENSES
                .map((s) => ({ ...s, score: (senseResult?.scores[s.key]) ?? 0 }))
                .sort((a, b) => b.score - a.score)
                .map((s) => {
                  const lvl = senseLevel(s.score);
                  return (
                    <View key={s.key} style={[styles.resultBig, { borderColor: s.color + '40' }]}>
                      <View style={styles.resultBigHead}>
                        <View style={[styles.senseDot, { backgroundColor: s.color }]} />
                        <Text style={styles.resultBigLabel}>{s.label}</Text>
                        <View style={[styles.resultBadge, { backgroundColor: lvl.color + '15', borderColor: lvl.color + '60' }]}>
                          <Text style={[styles.resultBadgeText, { color: lvl.color }]}>{lvl.label}</Text>
                        </View>
                      </View>
                      <View style={styles.resultBarBg}>
                        <View style={[styles.resultBarFill, { width: `${s.score}%`, backgroundColor: s.color }]} />
                      </View>
                      <Text style={styles.resultBigScore}>{s.score} / 100</Text>
                    </View>
                  );
                })}
              <TouchableOpacity style={styles.saveBtn} onPress={closeTest} testID="test-close-result">
                <Text style={styles.saveBtnText}>Terminé</Text>
              </TouchableOpacity>
              <View style={{ height: 60 }} />
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  headerTitle: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },

  testCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.primary + '40',
    padding: spacing.lg, marginBottom: spacing.lg,
  },
  testIcon: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.bg,
    justifyContent: 'center', alignItems: 'center',
  },
  testTitle: { ...typography.h3, color: colors.text },
  testSub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },

  resultCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, marginBottom: spacing.lg, gap: spacing.md,
  },
  resultLabel: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.2 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  resultName: { ...typography.body, color: colors.text, marginBottom: 6 },
  resultBarBg: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceElev, overflow: 'hidden' },
  resultBarFill: { height: '100%', borderRadius: 3 },
  resultBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1, minWidth: 36, alignItems: 'center' },
  resultBadgeText: { fontSize: 12, fontWeight: '500' },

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

  // Test modal
  testModal: { flex: 1, backgroundColor: colors.bg },
  testProgress: { height: 4, borderRadius: 2, backgroundColor: colors.surfaceElev, overflow: 'hidden', marginBottom: 6 },
  testProgressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 2 },
  testCount: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.lg },
  testSection: { marginBottom: spacing.xl },
  testSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  senseDot: { width: 12, height: 12, borderRadius: 6 },
  testSectionLabel: { ...typography.h3, color: colors.text },
  qCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, marginBottom: spacing.sm,
  },
  qText: { ...typography.body, color: colors.text, lineHeight: 22, marginBottom: spacing.sm },
  qOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  qOpt: {
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  qOptText: { ...typography.caption, color: colors.textMuted },

  saveBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.lg },
  saveBtnDisabled: { backgroundColor: colors.surfaceElev },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },

  resultBig: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg, borderWidth: 1,
    padding: spacing.lg, marginBottom: spacing.md, gap: spacing.sm,
  },
  resultBigHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultBigLabel: { ...typography.h3, color: colors.text, flex: 1 },
  resultBigScore: { ...typography.caption, color: colors.textMuted, textAlign: 'right' },
});
