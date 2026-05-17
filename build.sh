#!/usr/bin/env bash
# Atypic Spectrum — iOS native build helper
# Usage : ./build.sh   (run from /app on your Mac with Xcode + Node installed)
#
# Prérequis :
#  - macOS + Xcode (avec Command Line Tools)
#  - Node 20+ et yarn / npm
#  - CocoaPods : `sudo gem install cocoapods`
#  - Compte Apple Developer (Team ID requis)
#  - Bundle ID configuré : com.asthiahorizon.atypicspectrum
#  - Abonnement App Store Connect : com.asthiahorizon.atypicspectrum.monthly (déjà créé)

set -e

echo "→ Atypic Spectrum — build iOS natif"
echo ""

# 1. Aller dans le dossier frontend
cd "$(dirname "$0")/frontend"

# 2. Installer les CLIs globaux (EAS + Expo)
echo "→ Installation des CLI globaux (eas-cli, expo)..."
npm install -g eas-cli expo

# 3. Installer les dépendances JS du projet
echo "→ Installation des dépendances du projet..."
if command -v yarn >/dev/null 2>&1; then
  yarn install
else
  npm install
fi

# 4. (Optionnel) Configurer EAS pour ce projet — interactif la première fois
echo "→ Configuration EAS (interactive la première fois)..."
eas build:configure || true

# 5. Générer les dossiers natifs iOS / Android (prebuild)
echo "→ Génération du projet natif (expo prebuild)..."
npx expo prebuild --platform ios --clean

# 6. Installer les pods iOS
echo "→ Installation des pods iOS..."
cd ios
pod install

# 7. Ouvrir le workspace Xcode
echo "→ Ouverture du workspace Xcode..."
open ./*.xcworkspace

echo ""
echo "✅ Préparation terminée."
echo ""
echo "Dans Xcode :"
echo "  1. Sélectionner le scheme 'AtypicSpectrum' (ou 'frontend')"
echo "  2. Cible : 'Any iOS Device (arm64)'"
echo "  3. Product → Archive"
echo "  4. Window → Organizer → Distribute App → App Store Connect"
echo ""
echo "Ou via EAS (build cloud) :"
echo "  cd frontend"
echo "  eas build --platform ios --profile production"
echo "  eas submit --platform ios --profile production"
