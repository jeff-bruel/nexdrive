// Charte graphique NEXDRIVE
// Le blanc domine l'interface, le rouge est utilisé comme couleur d'accent (CTA, titres, états actifs).
export const colors = {
  primary: '#E60012',      // rouge NEXDRIVE (accent)
  primaryDark: '#CC0000',  // rouge pressé
  primaryTint: '#FFF5F5',  // fond rouge très clair (sélection)

  background: '#FFFFFF',   // fond principal des écrans
  surface: '#FFFFFF',      // cartes
  surfaceAlt: '#F7F7F7',   // champs / zones secondaires

  border: '#ECECEC',
  inputBorder: '#E0E0E0',

  textPrimary: '#1A1A1A',
  textSecondary: '#6B6B6B',
  textOnPrimary: '#FFFFFF',

  success: '#1DA05B',
  shadow: '#000000',
};

// Ombre douce réutilisable pour les cartes posées sur fond blanc
export const cardShadow = {
  shadowColor: colors.shadow,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 4,
};

export default colors;
