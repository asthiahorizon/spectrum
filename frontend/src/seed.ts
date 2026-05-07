// Default seed data for first launch
import { KEYS, loadJSON, saveJSON, uid } from './storage';

export type TimerPreset = {
  id: string;
  name: string;
  durationSec: number;
  color: string;
  icon: string;
};

export type RoutineStep = {
  id: string;
  text: string;
};

export type Routine = {
  id: string;
  name: string;
  steps: RoutineStep[];
  icon: string;
};

export type RoutineHistoryEntry = {
  id: string;
  routineId: string;
  routineName: string;
  date: string; // ISO
  satisfaction: number; // 1-5
};

export type JournalEntry = {
  id: string;
  date: string;
  emotion: string; // emoji
  sensations: string;
  event: string;
  note: string;
  tags: string[];
};

export type Protocol = {
  id: string;
  name: string;
  actions: { id: string; text: string }[];
};

export type AudioTrack = {
  id: string;
  name: string;
  category: string; // régulation, orientation, respiration, sommeil, récupération
  duration: string;
  type: string; // brown noise, pluie, voix, respiration
};

export type ShutdownMessage = {
  id: string;
  text: string;
  emoji: string;
};

export type SensoryProfile = {
  date: string;
  values: Record<string, number>;
};

export const defaultTimerPresets: TimerPreset[] = [
  { id: uid(), name: 'Dîner', durationSec: 45 * 60, color: '#FDBA74', icon: 'utensils' },
  { id: uid(), name: 'Pause sociale', durationSec: 20 * 60, color: '#A78BFA', icon: 'users' },
  { id: uid(), name: 'Concentration', durationSec: 30 * 60, color: '#6EE7B7', icon: 'focus' },
  { id: uid(), name: 'Repos', durationSec: 15 * 60, color: '#7DD3FC', icon: 'moon' },
];

export const defaultRoutines: Routine[] = [
  {
    id: uid(),
    name: 'Matin',
    icon: 'sunrise',
    steps: [
      { id: uid(), text: 'Boire un verre d\'eau' },
      { id: uid(), text: 'Respirer 1 minute' },
      { id: uid(), text: 'S\'étirer doucement' },
      { id: uid(), text: 'Petit-déjeuner calme' },
      { id: uid(), text: 'Vérifier l\'agenda' },
    ],
  },
  {
    id: uid(),
    name: 'Récupération après surcharge',
    icon: 'heart',
    steps: [
      { id: uid(), text: 'Trouver un endroit calme' },
      { id: uid(), text: 'Réduire les lumières' },
      { id: uid(), text: 'Mettre le casque antibruit' },
      { id: uid(), text: 'Boire de l\'eau lentement' },
      { id: uid(), text: 'Respirer 5 minutes' },
      { id: uid(), text: 'Rester immobile sans rien faire' },
    ],
  },
  {
    id: uid(),
    name: 'Préparation au sommeil',
    icon: 'moon',
    steps: [
      { id: uid(), text: 'Tamiser les lumières' },
      { id: uid(), text: 'Couper les écrans' },
      { id: uid(), text: 'Tisane ou eau tiède' },
      { id: uid(), text: 'Brossage des dents' },
      { id: uid(), text: 'Lecture douce ou silence' },
    ],
  },
];

export const defaultProtocols: Protocol[] = [
  {
    id: uid(),
    name: 'Surcharge intense',
    actions: [
      { id: uid(), text: 'Casque antibruit' },
      { id: uid(), text: 'Obscurité' },
      { id: uid(), text: 'Couverture lestée' },
      { id: uid(), text: 'Respirer lentement' },
      { id: uid(), text: 'Boire de l\'eau' },
      { id: uid(), text: 'Rester immobile' },
    ],
  },
  {
    id: uid(),
    name: 'Shutdown',
    actions: [
      { id: uid(), text: 'Isolement calme' },
      { id: uid(), text: 'Couper les stimulations' },
      { id: uid(), text: 'S\'allonger' },
      { id: uid(), text: 'Couverture lourde' },
      { id: uid(), text: 'Ne rien décider' },
      { id: uid(), text: 'Attendre simplement' },
    ],
  },
  {
    id: uid(),
    name: 'Avant un imprévu',
    actions: [
      { id: uid(), text: 'Marcher lentement' },
      { id: uid(), text: 'Boire de l\'eau' },
      { id: uid(), text: 'Respirer 4-7-8' },
      { id: uid(), text: 'Visualiser le déroulé' },
    ],
  },
];

export const defaultAudios: AudioTrack[] = [
  { id: uid(), name: 'Brown noise', category: 'régulation', duration: '∞', type: 'bruit' },
  { id: uid(), name: 'Pluie douce', category: 'régulation', duration: '∞', type: 'pluie' },
  { id: uid(), name: 'Respiration 4-7-8', category: 'respiration', duration: '5 min', type: 'guidance' },
  { id: uid(), name: 'Respiration carrée', category: 'respiration', duration: '5 min', type: 'guidance' },
  { id: uid(), name: 'Grounding 5 sens', category: 'orientation', duration: '7 min', type: 'voix' },
  { id: uid(), name: 'Retour au calme', category: 'récupération', duration: '10 min', type: 'voix' },
  { id: uid(), name: 'Avant le sommeil', category: 'sommeil', duration: '15 min', type: 'voix' },
  { id: uid(), name: 'Vagues lentes', category: 'sommeil', duration: '∞', type: 'pluie' },
];

export const defaultShutdownMessages: ShutdownMessage[] = [
  { id: uid(), text: 'Je suis en surcharge.', emoji: '🌊' },
  { id: uid(), text: 'Je n\'arrive plus à parler.', emoji: '🤐' },
  { id: uid(), text: 'J\'ai besoin de calme.', emoji: '🤍' },
  { id: uid(), text: 'J\'ai besoin d\'être seul·e.', emoji: '🌙' },
  { id: uid(), text: 'J\'ai besoin de temps.', emoji: '⏳' },
  { id: uid(), text: 'Trop de bruit.', emoji: '🔇' },
];

export async function ensureSeeded() {
  const seeded = await loadJSON<boolean>(KEYS.SEEDED, false);
  if (seeded) return;
  await saveJSON(KEYS.TIMER_PRESETS, defaultTimerPresets);
  await saveJSON(KEYS.ROUTINES, defaultRoutines);
  await saveJSON(KEYS.PROTOCOLS, defaultProtocols);
  await saveJSON(KEYS.SHUTDOWN_MESSAGES, defaultShutdownMessages);
  await saveJSON(KEYS.AUDIO_FAVORITES, []);
  await saveJSON(KEYS.JOURNAL, []);
  await saveJSON(KEYS.ROUTINE_HISTORY, []);
  await saveJSON(KEYS.SEEDED, true);
}
