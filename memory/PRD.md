# App Mobile Neurocompatible — Calme

## Vue d'ensemble
Application mobile React Native Expo dédiée aux personnes autistes et neurodivergentes.
Objectif : réduire la charge cognitive, accompagner la régulation, structurer le quotidien.

## Stockage
- **Local uniquement** via AsyncStorage. Aucune donnée envoyée en ligne.

## Architecture
- Expo Router avec navigation par onglets (5 onglets : Accueil / Timer / Routines / Journal / Outils)
- Écrans modaux/fullscreen : Check-in, Shutdown, Timer plein écran, Routine play, Protocoles, Audio, Profil sensoriel

## Fonctionnalités implémentées
1. **Accueil** : salutation contextuelle, état actuel (3 batteries), 4 raccourcis (timer/audio/protocole/silence), routines du jour, historique récent
2. **Quarter Timer** : cercle SVG avec cache qui diminue, mode compte à rebours / chronomètre, presets personnalisables (couleur, durée, nom), mode plein écran, vibrations douces toggle
3. **Routines** : CRUD complet, lecture étape par étape (focus 1 étape), bilan post-routine avec note 1-5, historique daté
4. **Journal des ressentis** : emoji, sensations, événement, note, 6 tags couleur (meltdown/shutdown/surcharge/fatigue/régulation/récupération)
5. **Check-in énergétique** : 4 sliders (sociale/sensorielle/cognitive/surcharge), pas d'historique, <30s
6. **Protocoles anti-meltdown** : CRUD, lecture en gros boutons cochables, mode faible stimulation
7. **Régulation audio** : bibliothèque 8 sons par catégorie, favoris, lecteur visuel avec animation respiration, mode écran noir
8. **Profil sensoriel** : 10 sliders (foule/bruit/lumière...), radar SVG, insights automatiques sur déclencheurs principaux
9. **Mode silence (langage faible)** : messages pré-enregistrés ultra simples, affichage en grand pour montrer

## Design
- Mode sombre par défaut : bleu nuit (#0F172A) + lavande (#A78BFA)
- Couleurs douces désaturées, batteries colorées (pêche/indigo/sauge)
- Touch targets ≥56px, espacements généreux, zéro animation rapide
- Typographie 300/400, lucide-react-native pour les icônes

## Données d'amorçage
Au 1er lancement : 4 presets timer, 3 routines, 3 protocoles, 6 messages silence pré-créés.

## Notes
- Audio : lecteur visuel de respiration uniquement (pas de fichiers audio bundlés). Animation breath ring pour guidance.
- Aucune intégration externe : aucune clé API requise.
