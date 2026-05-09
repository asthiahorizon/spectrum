// Lightweight i18n - supports FR / EN / DE with AsyncStorage persistence
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Lang = 'fr' | 'en' | 'de';

const STORAGE_KEY = 'app_lang';

const fr = {
  // Tabs
  tab_home: 'Accueil', tab_timer: 'Timer', tab_routines: 'Routines', tab_journal: 'Journal', tab_tools: 'Outils',

  // Generic
  cancel: 'Annuler', save: 'Enregistrer', delete: 'Supprimer', edit: 'Modifier', confirm: 'Confirmer',
  yes: 'Oui', no: 'Non', close: 'Fermer', new: 'Nouveau', add: 'Ajouter', back: 'Retour',
  delete_q: 'Supprimer ?', delete_routine_q: 'Supprimer cette routine ?', delete_entry_q: 'Supprimer cette entrée ?',
  loading: '…', search: 'Rechercher', settings: 'Réglages', language: 'Langue',
  ago_recent: 'récemment', last_time: 'dernière fois',

  // Home
  greet_night: 'Bonne nuit', greet_morning: 'Bonjour', greet_afternoon: 'Bel après-midi', greet_evening: 'Bonsoir',
  home_subtitle: 'Prenez votre temps. Tout est à votre rythme.',
  home_state: 'État actuel', home_state_overload: 'En surcharge', home_state_low: 'Énergie basse',
  home_state_mid: 'État modéré', home_state_stable: 'État stable', home_state_q: 'Comment vous sentez-vous ?',
  home_checkin_prompt: 'Toucher pour faire un check-in rapide',
  home_update: 'Mettre à jour', home_start: 'Commencer',
  battery_social: 'Sociale', battery_sensory: 'Sensorielle', battery_cognitive: 'Cognitive', battery_overload: 'Surcharge',
  qa_timer: 'Timer', qa_timer_sub: 'Visuel & doux',
  qa_audio: 'Régulation', qa_audio_sub: 'Sons calmes',
  qa_protocol: 'Protocole', qa_protocol_sub: 'Anti-surcharge',
  qa_silence: 'Mode silence', qa_silence_sub: 'Quand parler est dur',
  routines_title: 'Routines', n_steps: 'étapes', at_your_pace: 'à votre rythme',

  // Timer
  timer_title: 'Timer visuel', timer_sub: 'Une cache douce qui diminue avec le temps.',
  timer_countdown: 'Compte à rebours', timer_stopwatch: 'Chronomètre',
  timer_haptics: 'Vibrations douces', timer_sound: 'Son léger',
  timer_my_presets: 'Mes presets', timer_new_preset: 'Nouveau preset',
  field_name: 'Nom', field_minutes: 'Durée (minutes)', field_color: 'Couleur',
  preset_dinner: 'Dîner', preset_social: 'Pause sociale', preset_focus: 'Concentration', preset_rest: 'Repos',

  // Routines
  routines_subtitle: 'Étape par étape, à votre rythme.',
  filter_all: 'Toutes', filter_actions: 'Actions', filter_transitions: 'Transitions',
  routine_new: 'Nouvelle routine', routine_edit: 'Modifier la routine',
  routine_type_label: 'Type de routine',
  routine_type_action: 'Action', routine_type_action_ex: 'ex : aller à la piscine',
  routine_type_transition: 'Transition', routine_type_transition_ex: 'ex : terminer un dîner',
  routine_steps: 'Étapes', routine_step_ph: 'Étape (ex : respirer 1 min)',
  routine_step_dur: 'Durée optionnelle (secondes)', routine_step_add: 'Ajouter l\'étape',
  step_n_of: 'Étape {n} sur {total}', step_next: 'Suivante', step_skip: 'Passer', step_finish: 'Terminer',
  routine_done: 'Terminé.', routine_done_q: 'Comment s\'est passée cette routine ?', routine_skip_rate: 'Passer',
  routine_pace: 'Aucune pression. À votre rythme.',
  default_routine_morning: 'Matin', default_routine_recovery: 'Récupération après surcharge', default_routine_sleep: 'Préparation au sommeil',

  // Journal
  journal_title: 'Journal', journal_subtitle: 'Noter ce que vous ressentez, sans jugement.',
  journal_empty: 'Aucune entrée pour l\'instant.', journal_empty_sub: 'Touchez « + » pour commencer doucement.',
  journal_new: 'Nouvelle entrée', journal_emotion: 'Émotion',
  journal_sensations: 'Sensations corporelles', journal_sensations_ph: 'ex : tension dans la poitrine',
  journal_event: 'Événement', journal_event_ph: 'ex : trop de monde au magasin',
  journal_note: 'Note libre', journal_note_ph: 'Quelques mots, ce que vous voulez.',
  journal_tags: 'Tags',
  tag_meltdown: 'meltdown', tag_shutdown: 'shutdown', tag_surcharge: 'surcharge',
  tag_fatigue: 'fatigue', tag_regulation: 'régulation', tag_recuperation: 'récupération',

  // Tools
  tools_subtitle: 'Tout ce qui peut aider à se réguler.',
  tools_checkin: 'Check-in', tools_checkin_sub: 'Identifier votre état actuel en moins de 30 secondes',
  tools_audio: 'Régulation', tools_audio_sub: 'Sons doux pour apaiser le système nerveux',
  tools_protocol: 'Protocole', tools_protocol_sub: 'Actions aidantes en cas de surcharge',
  tools_silence: 'Mode silence', tools_silence_sub: 'Communiquer quand parler est trop',
  tools_exp: 'Expériences', tools_exp_sub: 'Noter ce qui régule ou dérègle',
  tools_calendar: 'Calendrier neurocompatible', tools_calendar_sub: 'Agenda basé sur l\'énergie',
  tools_profile: 'Profil sensoriel', tools_profile_sub: 'Découvrir vos sensibilités et patterns',
  tools_settings: 'Réglages', tools_settings_sub: 'Langue, préférences',
  tools_privacy: '🤍 Atypic Spectrum. Toutes vos données restent sur votre appareil.',

  // Check-in
  checkin_title: 'Comment ça va, là ?',
  checkin_intro: 'Glissez sans réfléchir. Ce qui compte, c\'est ce que vous ressentez maintenant.',
  battery_social_desc: 'Capacité aux interactions',
  battery_sensory_desc: 'Tolérance aux stimulations',
  battery_cognitive_desc: 'Énergie mentale',
  battery_overload_label: 'Niveau de surcharge', battery_overload_desc: '0 = aucune · 100 = très intense',
  checkin_no_history: 'Pas d\'historique. Juste ici, maintenant.',

  // Audio
  audio_title: 'Régulation', audio_subtitle: 'Sons doux pour apaiser le système nerveux.',
  audio_cat_all: 'tous', audio_cat_regulation: 'régulation', audio_cat_orientation: 'orientation',
  audio_cat_breath: 'respiration', audio_cat_recovery: 'récupération', audio_cat_sleep: 'sommeil',
  audio_favorites: 'Favoris', audio_all: 'Tous les sons',
  audio_player_note: '🤍 Lecture visuelle de respiration.',
  audio_close_to_return: 'Toucher pour revenir',

  // Protocols
  protocols_title: 'Protocoles', protocols_intro: 'Listes d\'actions aidantes en cas de surcharge. Touchez pour démarrer.',
  protocol_new: 'Nouveau protocole', protocol_actions: 'Actions (une par ligne)',
  protocol_play_foot: 'Faites au choix. Aucune obligation d\'ordre.',
  n_actions: 'actions',

  // Shutdown
  shutdown_title: 'Mode silence',
  shutdown_intro: 'Toucher un message pour l\'afficher en grand.',
  shutdown_custom: 'Message personnalisé', shutdown_custom_ph: 'Écrire ce que vous voulez montrer…',
  shutdown_show_big: 'Afficher en grand', shutdown_saved_msg: 'Messages enregistrés',
  shutdown_msg_new: 'Nouveau message', shutdown_symbol: 'Symbole', shutdown_message: 'Message',
  shutdown_close_hint: 'Toucher pour fermer',

  // Profile
  profile_title: 'Profil sensoriel',
  profile_intro: 'Notez l\'intensité de chaque sensibilité. Un test plus poussé est disponible ci-dessous.',
  profile_test: 'Test sensoriel',
  profile_test_sub_new: '{n} questions · 5 minutes — pour identifier les sens touchés',
  profile_test_sub_done: 'Dernier passage : {date}',
  profile_test_result: 'Résultat du dernier test',
  profile_main_sens: 'Vos sensibilités principales',
  profile_saved: 'Dernier enregistrement : {date}',
  profile_test_progress: '{n} / {total} questions',
  profile_test_intro: 'Voici les sens les plus touchés selon vos réponses.',
  profile_test_remaining: 'Encore {n} question(s)', profile_test_see: 'Voir le résultat', profile_test_done_btn: 'Terminé',
  level_high: 'Très touché', level_mid: 'Modérément touché', level_low: 'Légèrement touché', level_min: 'Peu touché',
  likert_rare: 'Rarement', likert_some: 'Parfois', likert_often: 'Souvent', likert_always: 'Toujours',
  sense_audition: 'Audition', sense_vision: 'Vue', sense_touch: 'Toucher', sense_smell: 'Odorat',
  sense_taste: 'Goût', sense_proprio: 'Proprioception', sense_intero: 'Intéroception',
  trigger_crowd: 'Foule', trigger_noise: 'Bruit', trigger_light: 'Lumière',
  trigger_social: 'Interactions sociales', trigger_unexpected: 'Imprévus', trigger_textures: 'Textures',
  trigger_smells: 'Odeurs', trigger_changes: 'Changements', trigger_fatigue: 'Fatigue', trigger_multitask: 'Multitâche',

  // Experiences
  exp_title: 'Expériences',
  exp_intro: 'Notez ce qui régule et ce qui dérègle. Avec le temps, des patterns émergent.',
  exp_filter_reg: 'Régulantes', exp_filter_dereg: 'Dérégulantes',
  exp_pattern_label: 'Patterns détectés',
  exp_pattern_reg: 'vous régule souvent.', exp_pattern_dereg: 'tend à dérégler.',
  exp_pattern_emo: 'Émotion fréquente en surcharge :',
  exp_empty: 'Aucune expérience pour l\'instant.',
  exp_new: 'Nouvelle expérience', exp_edit: 'Modifier l\'expérience',
  exp_type_reg: 'Régulante', exp_type_dereg: 'Dérégulante',
  exp_field_title: 'Titre', exp_field_title_ph: 'ex : marché bondé samedi',
  exp_field_place: 'Lieu', exp_field_place_ph: 'ex : supermarché',
  exp_field_context: 'Contexte', exp_field_context_ph: 'ex : courses du week-end',
  exp_field_feeling: 'Ressenti', exp_field_feeling_ph: 'ce que vous avez ressenti…',
  exp_emotions: 'Émotions', exp_adaptations: 'Adaptations utilisées', exp_gauges: 'Jauges',

  // Calendar
  cal_title: 'Calendrier',
  cal_intro: 'Chaque axe = 100% d\'énergie disponible. Les événements consomment, les récupérations restituent.',
  cal_day_summary_empty: 'Rien de prévu ce jour.',
  cal_warn_heavy: 'Journée chargée — pensez à de la récupération.',
  cal_warn_no_recovery: 'Pas de récupération prévue.',
  cal_add_recovery: 'Ajouter une récupération',
  cal_kind_event: 'Événement', cal_kind_recovery: 'Récupération',
  cal_field_time: 'Heure',
  cal_cost_event: 'Coût (% par axe)', cal_cost_recovery: 'Restitution (% par axe)',
  cal_field_note: 'Note (optionnel)', cal_field_note_ph: 'ex : prévoir casque',
  cal_title_event_ph: 'ex : rendez-vous médecin', cal_title_recovery_ph: 'ex : sieste',
  axis_social: 'Social', axis_sensory: 'Sensoriel', axis_cognitive: 'Cognitif',

  // Settings
  settings_title: 'Réglages', settings_lang: 'Langue de l\'application',
  settings_lang_fr: 'Français', settings_lang_en: 'English', settings_lang_de: 'Deutsch',
  settings_about: 'Atypic Spectrum — application 100% locale, vos données restent sur votre appareil.',
  // Subscription
  sub_title: 'Abonnement',
  sub_free: 'Plan Free',
  sub_plus: 'Atypic Spectrum Plus',
  sub_free_desc: 'Sans limites de temps. Quelques quotas pour découvrir.',
  sub_plus_desc: 'Tout débloqué. Sans pression, à votre rythme.',
  sub_manage: 'Gérer l\'abonnement',
  sub_discover: 'Découvrir Plus',
  sub_active_until: 'Actif jusqu\'au {date}',
};

const en: typeof fr = {
  tab_home: 'Home', tab_timer: 'Timer', tab_routines: 'Routines', tab_journal: 'Journal', tab_tools: 'Tools',

  cancel: 'Cancel', save: 'Save', delete: 'Delete', edit: 'Edit', confirm: 'Confirm',
  yes: 'Yes', no: 'No', close: 'Close', new: 'New', add: 'Add', back: 'Back',
  delete_q: 'Delete?', delete_routine_q: 'Delete this routine?', delete_entry_q: 'Delete this entry?',
  loading: '…', search: 'Search', settings: 'Settings', language: 'Language',
  ago_recent: 'recently', last_time: 'last time',

  greet_night: 'Good night', greet_morning: 'Good morning', greet_afternoon: 'Good afternoon', greet_evening: 'Good evening',
  home_subtitle: 'Take your time. Everything at your own pace.',
  home_state: 'Current state', home_state_overload: 'Overloaded', home_state_low: 'Low energy',
  home_state_mid: 'Moderate', home_state_stable: 'Stable', home_state_q: 'How are you feeling?',
  home_checkin_prompt: 'Tap for a quick check-in',
  home_update: 'Update', home_start: 'Start',
  battery_social: 'Social', battery_sensory: 'Sensory', battery_cognitive: 'Cognitive', battery_overload: 'Overload',
  qa_timer: 'Timer', qa_timer_sub: 'Visual & gentle',
  qa_audio: 'Regulation', qa_audio_sub: 'Calm sounds',
  qa_protocol: 'Protocol', qa_protocol_sub: 'Anti-overload',
  qa_silence: 'Silent mode', qa_silence_sub: 'When speaking is too much',
  routines_title: 'Routines', n_steps: 'steps', at_your_pace: 'at your pace',

  timer_title: 'Visual timer', timer_sub: 'A soft red mask that shrinks over time.',
  timer_countdown: 'Countdown', timer_stopwatch: 'Stopwatch',
  timer_haptics: 'Soft vibrations', timer_sound: 'Light sound',
  timer_my_presets: 'My presets', timer_new_preset: 'New preset',
  field_name: 'Name', field_minutes: 'Duration (minutes)', field_color: 'Color',
  preset_dinner: 'Dinner', preset_social: 'Social break', preset_focus: 'Focus', preset_rest: 'Rest',

  routines_subtitle: 'Step by step, at your own pace.',
  filter_all: 'All', filter_actions: 'Actions', filter_transitions: 'Transitions',
  routine_new: 'New routine', routine_edit: 'Edit routine',
  routine_type_label: 'Routine type',
  routine_type_action: 'Action', routine_type_action_ex: 'e.g. go to the pool',
  routine_type_transition: 'Transition', routine_type_transition_ex: 'e.g. finish dinner',
  routine_steps: 'Steps', routine_step_ph: 'Step (e.g. breathe 1 min)',
  routine_step_dur: 'Optional duration (seconds)', routine_step_add: 'Add step',
  step_n_of: 'Step {n} of {total}', step_next: 'Next', step_skip: 'Skip', step_finish: 'Finish',
  routine_done: 'Done.', routine_done_q: 'How did this routine go?', routine_skip_rate: 'Skip',
  routine_pace: 'No pressure. At your pace.',
  default_routine_morning: 'Morning', default_routine_recovery: 'Recovery after overload', default_routine_sleep: 'Sleep prep',

  journal_title: 'Journal', journal_subtitle: 'Note what you feel, without judgment.',
  journal_empty: 'No entries yet.', journal_empty_sub: 'Tap "+" to start gently.',
  journal_new: 'New entry', journal_emotion: 'Emotion',
  journal_sensations: 'Body sensations', journal_sensations_ph: 'e.g. tightness in the chest',
  journal_event: 'Event', journal_event_ph: 'e.g. crowded shop',
  journal_note: 'Free note', journal_note_ph: 'A few words, anything you like.',
  journal_tags: 'Tags',
  tag_meltdown: 'meltdown', tag_shutdown: 'shutdown', tag_surcharge: 'overload',
  tag_fatigue: 'fatigue', tag_regulation: 'regulation', tag_recuperation: 'recovery',

  tools_subtitle: 'Everything that can help you regulate.',
  tools_checkin: 'Check-in', tools_checkin_sub: 'Identify your current state in under 30 seconds',
  tools_audio: 'Regulation', tools_audio_sub: 'Soft sounds to soothe the nervous system',
  tools_protocol: 'Protocol', tools_protocol_sub: 'Helpful actions when overloaded',
  tools_silence: 'Silent mode', tools_silence_sub: 'Communicate when speaking is too much',
  tools_exp: 'Experiences', tools_exp_sub: 'Note what regulates or dysregulates',
  tools_calendar: 'Neuro-friendly calendar', tools_calendar_sub: 'Energy-based agenda',
  tools_profile: 'Sensory profile', tools_profile_sub: 'Discover your sensitivities and patterns',
  tools_settings: 'Settings', tools_settings_sub: 'Language, preferences',
  tools_privacy: '🤍 Atypic Spectrum. All your data stays on your device.',

  checkin_title: 'How are you, right now?',
  checkin_intro: 'Slide without thinking. What matters is how you feel now.',
  battery_social_desc: 'Capacity for interactions',
  battery_sensory_desc: 'Tolerance to stimulation',
  battery_cognitive_desc: 'Mental energy',
  battery_overload_label: 'Overload level', battery_overload_desc: '0 = none · 100 = very intense',
  checkin_no_history: 'No history. Just here, now.',

  audio_title: 'Regulation', audio_subtitle: 'Soft sounds to soothe the nervous system.',
  audio_cat_all: 'all', audio_cat_regulation: 'regulation', audio_cat_orientation: 'orientation',
  audio_cat_breath: 'breathing', audio_cat_recovery: 'recovery', audio_cat_sleep: 'sleep',
  audio_favorites: 'Favorites', audio_all: 'All sounds',
  audio_player_note: '🤍 Visual breathing player.',
  audio_close_to_return: 'Tap to return',

  protocols_title: 'Protocols', protocols_intro: 'Lists of helpful actions when overloaded. Tap to start.',
  protocol_new: 'New protocol', protocol_actions: 'Actions (one per line)',
  protocol_play_foot: 'Pick what helps. No required order.',
  n_actions: 'actions',

  shutdown_title: 'Silent mode',
  shutdown_intro: 'Tap a message to display it large.',
  shutdown_custom: 'Custom message', shutdown_custom_ph: 'Write what you want to show…',
  shutdown_show_big: 'Display large', shutdown_saved_msg: 'Saved messages',
  shutdown_msg_new: 'New message', shutdown_symbol: 'Symbol', shutdown_message: 'Message',
  shutdown_close_hint: 'Tap to close',

  profile_title: 'Sensory profile',
  profile_intro: 'Rate the intensity of each sensitivity. A deeper test is available below.',
  profile_test: 'Sensory test',
  profile_test_sub_new: '{n} questions · 5 minutes — to identify affected senses',
  profile_test_sub_done: 'Last taken: {date}',
  profile_test_result: 'Last test result',
  profile_main_sens: 'Your main sensitivities',
  profile_saved: 'Last saved: {date}',
  profile_test_progress: '{n} / {total} questions',
  profile_test_intro: 'Here are the most affected senses based on your answers.',
  profile_test_remaining: '{n} question(s) left', profile_test_see: 'See result', profile_test_done_btn: 'Done',
  level_high: 'Strongly affected', level_mid: 'Moderately affected', level_low: 'Slightly affected', level_min: 'Barely affected',
  likert_rare: 'Rarely', likert_some: 'Sometimes', likert_often: 'Often', likert_always: 'Always',
  sense_audition: 'Hearing', sense_vision: 'Vision', sense_touch: 'Touch', sense_smell: 'Smell',
  sense_taste: 'Taste', sense_proprio: 'Proprioception', sense_intero: 'Interoception',
  trigger_crowd: 'Crowd', trigger_noise: 'Noise', trigger_light: 'Light',
  trigger_social: 'Social interactions', trigger_unexpected: 'Unexpected', trigger_textures: 'Textures',
  trigger_smells: 'Smells', trigger_changes: 'Changes', trigger_fatigue: 'Fatigue', trigger_multitask: 'Multitasking',

  exp_title: 'Experiences',
  exp_intro: 'Note what regulates and what dysregulates. Patterns emerge over time.',
  exp_filter_reg: 'Regulating', exp_filter_dereg: 'Dysregulating',
  exp_pattern_label: 'Patterns detected',
  exp_pattern_reg: 'often regulates you.', exp_pattern_dereg: 'tends to dysregulate.',
  exp_pattern_emo: 'Emotion frequent under overload:',
  exp_empty: 'No experiences yet.',
  exp_new: 'New experience', exp_edit: 'Edit experience',
  exp_type_reg: 'Regulating', exp_type_dereg: 'Dysregulating',
  exp_field_title: 'Title', exp_field_title_ph: 'e.g. crowded market on Saturday',
  exp_field_place: 'Place', exp_field_place_ph: 'e.g. supermarket',
  exp_field_context: 'Context', exp_field_context_ph: 'e.g. weekend grocery run',
  exp_field_feeling: 'Feeling', exp_field_feeling_ph: 'how you felt…',
  exp_emotions: 'Emotions', exp_adaptations: 'Adaptations used', exp_gauges: 'Gauges',

  cal_title: 'Calendar',
  cal_intro: 'Each axis = 100% available energy. Events consume, recoveries restore.',
  cal_day_summary_empty: 'Nothing planned today.',
  cal_warn_heavy: 'Heavy day — plan some recovery.',
  cal_warn_no_recovery: 'No recovery planned.',
  cal_add_recovery: 'Add a recovery',
  cal_kind_event: 'Event', cal_kind_recovery: 'Recovery',
  cal_field_time: 'Time',
  cal_cost_event: 'Cost (% per axis)', cal_cost_recovery: 'Restoration (% per axis)',
  cal_field_note: 'Note (optional)', cal_field_note_ph: 'e.g. bring headphones',
  cal_title_event_ph: 'e.g. doctor appointment', cal_title_recovery_ph: 'e.g. nap',
  axis_social: 'Social', axis_sensory: 'Sensory', axis_cognitive: 'Cognitive',

  settings_title: 'Settings', settings_lang: 'App language',
  settings_lang_fr: 'Français', settings_lang_en: 'English', settings_lang_de: 'Deutsch',
  settings_about: 'Spectrum — fully local app, your data stays on your device.',
  sub_title: 'Subscription',
  sub_free: 'Free plan',
  sub_plus: 'Atypic Spectrum Plus',
  sub_free_desc: 'No time limit. A few quotas to get started.',
  sub_plus_desc: 'Everything unlocked. No pressure, at your pace.',
  sub_manage: 'Manage subscription',
  sub_discover: 'Discover Plus',
  sub_active_until: 'Active until {date}',
};

const de: typeof fr = {
  tab_home: 'Start', tab_timer: 'Timer', tab_routines: 'Routinen', tab_journal: 'Tagebuch', tab_tools: 'Werkzeuge',

  cancel: 'Abbrechen', save: 'Speichern', delete: 'Löschen', edit: 'Ändern', confirm: 'Bestätigen',
  yes: 'Ja', no: 'Nein', close: 'Schließen', new: 'Neu', add: 'Hinzufügen', back: 'Zurück',
  delete_q: 'Löschen?', delete_routine_q: 'Diese Routine löschen?', delete_entry_q: 'Diesen Eintrag löschen?',
  loading: '…', search: 'Suchen', settings: 'Einstellungen', language: 'Sprache',
  ago_recent: 'kürzlich', last_time: 'letztes Mal',

  greet_night: 'Gute Nacht', greet_morning: 'Guten Morgen', greet_afternoon: 'Guten Nachmittag', greet_evening: 'Guten Abend',
  home_subtitle: 'Lass dir Zeit. Alles in deinem Tempo.',
  home_state: 'Aktueller Zustand', home_state_overload: 'Überlastet', home_state_low: 'Wenig Energie',
  home_state_mid: 'Mäßig', home_state_stable: 'Stabil', home_state_q: 'Wie fühlst du dich?',
  home_checkin_prompt: 'Tippen für ein schnelles Check-in',
  home_update: 'Aktualisieren', home_start: 'Starten',
  battery_social: 'Sozial', battery_sensory: 'Sensorisch', battery_cognitive: 'Kognitiv', battery_overload: 'Überlastung',
  qa_timer: 'Timer', qa_timer_sub: 'Visuell & sanft',
  qa_audio: 'Regulation', qa_audio_sub: 'Ruhige Klänge',
  qa_protocol: 'Protokoll', qa_protocol_sub: 'Gegen Überlastung',
  qa_silence: 'Stille-Modus', qa_silence_sub: 'Wenn Sprechen zu viel ist',
  routines_title: 'Routinen', n_steps: 'Schritte', at_your_pace: 'in deinem Tempo',

  timer_title: 'Visueller Timer', timer_sub: 'Eine sanfte rote Maske, die mit der Zeit kleiner wird.',
  timer_countdown: 'Countdown', timer_stopwatch: 'Stoppuhr',
  timer_haptics: 'Sanfte Vibrationen', timer_sound: 'Leiser Ton',
  timer_my_presets: 'Meine Voreinstellungen', timer_new_preset: 'Neue Voreinstellung',
  field_name: 'Name', field_minutes: 'Dauer (Minuten)', field_color: 'Farbe',
  preset_dinner: 'Abendessen', preset_social: 'Soziale Pause', preset_focus: 'Fokus', preset_rest: 'Ruhe',

  routines_subtitle: 'Schritt für Schritt, in deinem Tempo.',
  filter_all: 'Alle', filter_actions: 'Aktionen', filter_transitions: 'Übergänge',
  routine_new: 'Neue Routine', routine_edit: 'Routine ändern',
  routine_type_label: 'Routine-Typ',
  routine_type_action: 'Aktion', routine_type_action_ex: 'z. B. ins Schwimmbad gehen',
  routine_type_transition: 'Übergang', routine_type_transition_ex: 'z. B. Abendessen beenden',
  routine_steps: 'Schritte', routine_step_ph: 'Schritt (z. B. 1 Min. atmen)',
  routine_step_dur: 'Optionale Dauer (Sekunden)', routine_step_add: 'Schritt hinzufügen',
  step_n_of: 'Schritt {n} von {total}', step_next: 'Weiter', step_skip: 'Überspringen', step_finish: 'Beenden',
  routine_done: 'Fertig.', routine_done_q: 'Wie war diese Routine?', routine_skip_rate: 'Überspringen',
  routine_pace: 'Kein Druck. In deinem Tempo.',
  default_routine_morning: 'Morgen', default_routine_recovery: 'Erholung nach Überlastung', default_routine_sleep: 'Schlafvorbereitung',

  journal_title: 'Tagebuch', journal_subtitle: 'Schreibe ohne Wertung, was du fühlst.',
  journal_empty: 'Noch keine Einträge.', journal_empty_sub: 'Tippe „+" um sanft zu beginnen.',
  journal_new: 'Neuer Eintrag', journal_emotion: 'Emotion',
  journal_sensations: 'Körperempfindungen', journal_sensations_ph: 'z. B. Enge in der Brust',
  journal_event: 'Ereignis', journal_event_ph: 'z. B. zu viele Leute im Laden',
  journal_note: 'Freie Notiz', journal_note_ph: 'Ein paar Worte, was du willst.',
  journal_tags: 'Tags',
  tag_meltdown: 'Meltdown', tag_shutdown: 'Shutdown', tag_surcharge: 'Überlastung',
  tag_fatigue: 'Erschöpfung', tag_regulation: 'Regulation', tag_recuperation: 'Erholung',

  tools_subtitle: 'Alles, was beim Regulieren hilft.',
  tools_checkin: 'Check-in', tools_checkin_sub: 'Erkenne deinen Zustand in unter 30 Sekunden',
  tools_audio: 'Regulation', tools_audio_sub: 'Sanfte Klänge zur Beruhigung',
  tools_protocol: 'Protokoll', tools_protocol_sub: 'Hilfreiche Aktionen bei Überlastung',
  tools_silence: 'Stille-Modus', tools_silence_sub: 'Wenn Sprechen zu viel ist',
  tools_exp: 'Erfahrungen', tools_exp_sub: 'Notiere, was reguliert oder dysreguliert',
  tools_calendar: 'Neurokompatibler Kalender', tools_calendar_sub: 'Energie-basierter Tagesplan',
  tools_profile: 'Sensorisches Profil', tools_profile_sub: 'Sensitivitäten und Muster entdecken',
  tools_settings: 'Einstellungen', tools_settings_sub: 'Sprache, Präferenzen',
  tools_privacy: '🤍 Atypic Spectrum. Alle Daten bleiben auf deinem Gerät.',

  checkin_title: 'Wie geht es dir gerade?',
  checkin_intro: 'Schiebe ohne Nachdenken. Wichtig ist nur, was du jetzt fühlst.',
  battery_social_desc: 'Kapazität für Interaktionen',
  battery_sensory_desc: 'Toleranz für Stimulation',
  battery_cognitive_desc: 'Mentale Energie',
  battery_overload_label: 'Überlastung', battery_overload_desc: '0 = keine · 100 = sehr intensiv',
  checkin_no_history: 'Kein Verlauf. Nur hier, jetzt.',

  audio_title: 'Regulation', audio_subtitle: 'Sanfte Klänge zur Beruhigung des Nervensystems.',
  audio_cat_all: 'alle', audio_cat_regulation: 'Regulation', audio_cat_orientation: 'Orientierung',
  audio_cat_breath: 'Atmung', audio_cat_recovery: 'Erholung', audio_cat_sleep: 'Schlaf',
  audio_favorites: 'Favoriten', audio_all: 'Alle Klänge',
  audio_player_note: '🤍 Visueller Atemspieler.',
  audio_close_to_return: 'Tippen zum Zurückkehren',

  protocols_title: 'Protokolle', protocols_intro: 'Listen hilfreicher Aktionen bei Überlastung. Zum Starten tippen.',
  protocol_new: 'Neues Protokoll', protocol_actions: 'Aktionen (eine pro Zeile)',
  protocol_play_foot: 'Wähle, was hilft. Keine vorgegebene Reihenfolge.',
  n_actions: 'Aktionen',

  shutdown_title: 'Stille-Modus',
  shutdown_intro: 'Tippe eine Nachricht für die Großanzeige.',
  shutdown_custom: 'Eigene Nachricht', shutdown_custom_ph: 'Schreibe, was du zeigen möchtest…',
  shutdown_show_big: 'Groß anzeigen', shutdown_saved_msg: 'Gespeicherte Nachrichten',
  shutdown_msg_new: 'Neue Nachricht', shutdown_symbol: 'Symbol', shutdown_message: 'Nachricht',
  shutdown_close_hint: 'Tippen zum Schließen',

  profile_title: 'Sensorisches Profil',
  profile_intro: 'Bewerte die Intensität jeder Empfindlichkeit. Ein Test ist unten verfügbar.',
  profile_test: 'Sensorischer Test',
  profile_test_sub_new: '{n} Fragen · 5 Minuten — um betroffene Sinne zu erkennen',
  profile_test_sub_done: 'Letzter Test: {date}',
  profile_test_result: 'Letztes Testergebnis',
  profile_main_sens: 'Deine Hauptempfindlichkeiten',
  profile_saved: 'Zuletzt gespeichert: {date}',
  profile_test_progress: '{n} / {total} Fragen',
  profile_test_intro: 'Hier sind die am stärksten betroffenen Sinne.',
  profile_test_remaining: 'Noch {n} Frage(n)', profile_test_see: 'Ergebnis sehen', profile_test_done_btn: 'Fertig',
  level_high: 'Stark betroffen', level_mid: 'Mäßig betroffen', level_low: 'Leicht betroffen', level_min: 'Kaum betroffen',
  likert_rare: 'Selten', likert_some: 'Manchmal', likert_often: 'Oft', likert_always: 'Immer',
  sense_audition: 'Hören', sense_vision: 'Sehen', sense_touch: 'Tasten', sense_smell: 'Riechen',
  sense_taste: 'Schmecken', sense_proprio: 'Propriozeption', sense_intero: 'Interozeption',
  trigger_crowd: 'Menschenmenge', trigger_noise: 'Lärm', trigger_light: 'Licht',
  trigger_social: 'Soziale Interaktionen', trigger_unexpected: 'Unerwartetes', trigger_textures: 'Texturen',
  trigger_smells: 'Gerüche', trigger_changes: 'Änderungen', trigger_fatigue: 'Erschöpfung', trigger_multitask: 'Multitasking',

  exp_title: 'Erfahrungen',
  exp_intro: 'Notiere, was reguliert und was dysreguliert. Mit der Zeit zeigen sich Muster.',
  exp_filter_reg: 'Regulierend', exp_filter_dereg: 'Dysregulierend',
  exp_pattern_label: 'Erkannte Muster',
  exp_pattern_reg: 'reguliert dich oft.', exp_pattern_dereg: 'neigt zur Dysregulation.',
  exp_pattern_emo: 'Häufige Emotion bei Überlastung:',
  exp_empty: 'Noch keine Erfahrungen.',
  exp_new: 'Neue Erfahrung', exp_edit: 'Erfahrung ändern',
  exp_type_reg: 'Regulierend', exp_type_dereg: 'Dysregulierend',
  exp_field_title: 'Titel', exp_field_title_ph: 'z. B. überfüllter Markt am Samstag',
  exp_field_place: 'Ort', exp_field_place_ph: 'z. B. Supermarkt',
  exp_field_context: 'Kontext', exp_field_context_ph: 'z. B. Wochenend-Einkauf',
  exp_field_feeling: 'Empfinden', exp_field_feeling_ph: 'wie du dich gefühlt hast…',
  exp_emotions: 'Emotionen', exp_adaptations: 'Genutzte Anpassungen', exp_gauges: 'Anzeigen',

  cal_title: 'Kalender',
  cal_intro: 'Jede Achse = 100% verfügbare Energie. Ereignisse verbrauchen, Erholung stellt wieder her.',
  cal_day_summary_empty: 'Heute nichts geplant.',
  cal_warn_heavy: 'Schwerer Tag — plane Erholung ein.',
  cal_warn_no_recovery: 'Keine Erholung geplant.',
  cal_add_recovery: 'Erholung hinzufügen',
  cal_kind_event: 'Ereignis', cal_kind_recovery: 'Erholung',
  cal_field_time: 'Zeit',
  cal_cost_event: 'Kosten (% pro Achse)', cal_cost_recovery: 'Wiederherstellung (% pro Achse)',
  cal_field_note: 'Notiz (optional)', cal_field_note_ph: 'z. B. Kopfhörer mitnehmen',
  cal_title_event_ph: 'z. B. Arzttermin', cal_title_recovery_ph: 'z. B. Nickerchen',
  axis_social: 'Sozial', axis_sensory: 'Sensorisch', axis_cognitive: 'Kognitiv',

  settings_title: 'Einstellungen', settings_lang: 'App-Sprache',
  settings_lang_fr: 'Français', settings_lang_en: 'English', settings_lang_de: 'Deutsch',
  settings_about: 'Atypic Spectrum — vollständig lokal, deine Daten bleiben auf deinem Gerät.',
  sub_title: 'Abonnement',
  sub_free: 'Free-Plan',
  sub_plus: 'Atypic Spectrum Plus',
  sub_free_desc: 'Keine Zeitbegrenzung. Ein paar Quoten zum Einstieg.',
  sub_plus_desc: 'Alles freigeschaltet. Ohne Druck, in deinem Tempo.',
  sub_manage: 'Abonnement verwalten',
  sub_discover: 'Plus entdecken',
  sub_active_until: 'Aktiv bis {date}',
};

const STRINGS: Record<Lang, typeof fr> = { fr, en, de };

let currentLang: Lang = 'fr';
const listeners = new Set<() => void>();

export async function loadLang(): Promise<Lang> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (stored === 'en' || stored === 'de' || stored === 'fr') {
    currentLang = stored;
  }
  return currentLang;
}

export async function setLang(l: Lang) {
  currentLang = l;
  await AsyncStorage.setItem(STORAGE_KEY, l);
  listeners.forEach((cb) => cb());
}

export function getLang(): Lang { return currentLang; }

export function t(key: keyof typeof fr, vars?: Record<string, string | number>): string {
  let s: string = (STRINGS[currentLang] as Record<string, string>)[key] ?? (fr as Record<string, string>)[key] ?? key;
  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }
  return s;
}

export function useT() {
  const [, setN] = useState(0);
  useEffect(() => {
    const cb = () => setN((n) => n + 1);
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  }, []);
  return t;
}
