import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Check, Sparkles } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { useT } from '../src/i18n';
import { purchasePlus, restorePurchases, usePlan, PRICE_LABEL, FREE_LIMITS, cancelLocally } from '../src/plan';

export default function Paywall() {
  const router = useRouter();
  const t = useT();
  const { isPlus } = usePlan();
  const [busy, setBusy] = useState(false);

  const features = [
    `Routines illimitées (Free : ${FREE_LIMITS.routines})`,
    `Journal illimité (Free : ${FREE_LIMITS.journalEntries} entrées)`,
    `Agenda complet (Free : ${FREE_LIMITS.eventsPerDay} événements / jour)`,
    `Expériences illimitées (Free : ${FREE_LIMITS.experiences})`,
    'Profil sensoriel complet + détection de patterns',
    'Bibliothèque audio complète',
    'Toutes les langues (FR / EN / DE…)',
    'Support prioritaire',
  ];

  const onSubscribe = async () => {
    setBusy(true);
    const r = await purchasePlus();
    setBusy(false);
    if (r.ok) {
      Alert.alert('Bienvenue 🤍', 'Atypic Spectrum Plus est activé.', [
        { text: 'Merci', onPress: () => router.back() },
      ]);
    } else if (r.reason !== 'cancelled') {
      Alert.alert('Oups', 'Achat impossible pour le moment.');
    }
  };

  const onRestore = async () => {
    setBusy(true);
    const r = await restorePurchases();
    setBusy(false);
    if (r.ok) {
      Alert.alert('Restauré 🤍', 'Votre abonnement a bien été retrouvé.');
    } else {
      Alert.alert('Aucun abonnement', 'Pas d\'abonnement actif sur ce compte Apple.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="paywall-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.heroIcon}>
          <Sparkles color={colors.primary} size={32} strokeWidth={1.5} />
        </View>
        <Text style={styles.title}>Atypic Spectrum{'\n'}Plus</Text>
        <Text style={styles.subtitle}>
          Sans limites, sans pression. Pour vous accompagner dans la durée.
        </Text>

        <View style={styles.priceCard}>
          <Text style={styles.price}>{PRICE_LABEL}</Text>
          <Text style={styles.priceFoot}>Sans engagement · Annulable depuis Réglages iOS</Text>
        </View>

        <View style={styles.features}>
          {features.map((f) => (
            <View key={f} style={styles.featureRow}>
              <View style={styles.checkWrap}>
                <Check color={colors.regulation} size={14} strokeWidth={2.5} />
              </View>
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>

        {!isPlus ? (
          <>
            <TouchableOpacity
              style={[styles.cta, busy && { opacity: 0.6 }]}
              disabled={busy}
              onPress={onSubscribe}
              testID="paywall-subscribe"
            >
              {busy ? (
                <ActivityIndicator color="#1E1B4B" />
              ) : (
                <Text style={styles.ctaText}>S&apos;abonner — {PRICE_LABEL}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.restore} onPress={onRestore} disabled={busy} testID="paywall-restore">
              <Text style={styles.restoreText}>Restaurer un abonnement</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.activeBadge}>
              <Check color={colors.regulation} size={18} strokeWidth={2} />
              <Text style={styles.activeText}>Abonnement actif</Text>
            </View>
            <TouchableOpacity style={styles.restore} onPress={cancelLocally} testID="paywall-cancel-dev">
              <Text style={styles.restoreText}>(Dev) Désactiver localement</Text>
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.tos}>
          L&apos;abonnement se renouvelle automatiquement chaque mois. Vous pouvez annuler à tout moment dans Réglages iOS &gt; Apple ID &gt; Abonnements. Les achats sont gérés par Apple.
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  container: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, alignItems: 'center' },
  heroIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.primarySoft,
    borderWidth: 1, borderColor: colors.primary + '40',
    justifyContent: 'center', alignItems: 'center',
    marginTop: spacing.md, marginBottom: spacing.lg,
  },
  title: { ...typography.h1, color: colors.text, textAlign: 'center', fontSize: 32, lineHeight: 38 },
  subtitle: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22, paddingHorizontal: spacing.md },
  priceCard: {
    width: '100%', backgroundColor: colors.surface,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.primary + '40',
    padding: spacing.lg, alignItems: 'center', marginTop: spacing.xl,
  },
  price: { ...typography.h1, color: colors.primary, fontSize: 36 },
  priceFoot: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  features: { width: '100%', marginTop: spacing.xl, gap: spacing.md },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkWrap: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.regulation + '20',
    justifyContent: 'center', alignItems: 'center',
  },
  featureText: { ...typography.body, color: colors.text, flex: 1 },
  cta: {
    width: '100%', backgroundColor: colors.primary,
    paddingVertical: 18, borderRadius: radius.md,
    alignItems: 'center', marginTop: spacing.xl,
  },
  ctaText: { color: '#1E1B4B', fontSize: 17, fontWeight: '600' },
  restore: { marginTop: spacing.md, paddingVertical: 12 },
  restoreText: { ...typography.bodySmall, color: colors.textMuted, textAlign: 'center', textDecorationLine: 'underline' },
  activeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.regulation + '20',
    paddingHorizontal: spacing.lg, paddingVertical: 14,
    borderRadius: radius.md, marginTop: spacing.xl,
    borderWidth: 1, borderColor: colors.regulation + '60',
  },
  activeText: { ...typography.body, color: colors.regulation, fontWeight: '500' },
  tos: {
    ...typography.caption, color: colors.textFaint,
    textAlign: 'center', lineHeight: 18,
    marginTop: spacing.xl, paddingHorizontal: spacing.sm,
  },
});
