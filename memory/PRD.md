# App Mobile Neurocompatible — Spectrum

## Vue d'ensemble
Application mobile React Native Expo dédiée aux personnes autistes et neurodivergentes.
Nom : **Spectrum**. Stockage 100% local AsyncStorage.

## Fonctionnalités
1. **Accueil** : salutation contextuelle, 4 batteries (sociale/sensorielle/cognitive/**surcharge**), 4 raccourcis, routines avec « dernière fois ★ »
2. **Quarter Timer** : style Time Timer (cercle horloge + secteur rouge qui diminue), tick marks, presets, plein écran, vibrations, chronomètre
3. **Routines** : steps avec **type** (action/transition) + **durée**, lecture étape par étape avec **countdown** quand durée>0, filtre Toutes/Actions/Transitions, bilan 1-5★
4. **Journal** : emoji, sensations, événement, note, 6 tags
5. **Check-in énergétique** : 4 sliders, <30s
6. **Protocoles anti-meltdown** : CRUD, lecture gros boutons cochables
7. **Régulation** (anciennement audio) : bibliothèque, favoris, lecteur respiration, mode noir
8. **Profil sensoriel** : 10 sliders, radar SVG, insights
9. **Mode silence** : **zone message custom** + 6 messages enregistrés, affichage en grand
10. **NEW — Expériences régulantes/dérégulantes** : type, lieu, contexte, ressenti, émotions, adaptations, 4 jauges (surcharge/sécurité/fatigue/énergie), **détection de patterns** automatique
11. **NEW — Calendrier neurocompatible** : vue semaine, navigation, événements avec coûts énergétiques (social/sensoriel/cognitif), pauses & récupérations, alerte journée chargée

## Design
Mode sombre — bleu nuit (#0F172A) + lavande (#A78BFA). Touch ≥56px. Zéro animation rapide.

## Stockage
AsyncStorage local. Aucun backend, aucune intégration externe.
Données seedées au 1er lancement uniquement (flag `seeded_v1`).

