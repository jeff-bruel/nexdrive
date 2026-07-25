// Adaptation à toutes les tailles d'écran (petits Android 320 dp, téléphones
// standards, grands écrans, tablettes, mode multi-fenêtre).
//
// Principe : les maquettes sont pensées pour un écran de référence de 375 × 812
// (iPhone X / Pixel). On applique un facteur d'échelle **borné** : sans borne,
// une tablette afficherait un texte de 60 px et un petit écran serait illisible.
//
// - `s()`    : tailles horizontales (largeurs, rayons, marges latérales)
// - `vs()`   : tailles verticales (hauteurs, marges hautes/basses)
// - `ms()`   : échelle modérée — le compromis à utiliser par défaut
// - `font()` : tailles de police (courbe plus douce que les dimensions)
//
// Les valeurs exportées sont calculées une fois : l'application est verrouillée
// en portrait (`app.json`). Pour les cas où la fenêtre change réellement de
// taille (tablette en multi-fenêtre, écran pliable), utiliser `useResponsive()`.
import { Dimensions, PixelRatio, useWindowDimensions } from 'react-native';

const GUIDELINE_WIDTH = 375;
const GUIDELINE_HEIGHT = 812;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const round = (value) => PixelRatio.roundToNearestPixel(value);

// Calcule toutes les métriques utiles pour une taille de fenêtre donnée.
export function buildMetrics(width, height) {
  const shortest = Math.min(width, height);
  const longest = Math.max(width, height);

  // Seuils usuels : 600 dp = tablette (Android/iPad), < 360 dp = petit écran.
  const isTablet = shortest >= 600;
  const isSmallDevice = shortest < 360;
  const isShortDevice = longest < 700; // écrans « courts » type iPhone SE

  const widthRatio = shortest / GUIDELINE_WIDTH;
  const heightRatio = longest / GUIDELINE_HEIGHT;

  // Bornes : on grandit sur tablette sans caricaturer, on rétrécit sans casser
  // la lisibilité ni les zones tactiles (44 dp minimum recommandé).
  const sizeFactor = clamp(widthRatio, 0.85, isTablet ? 1.3 : 1.15);
  const fontFactor = clamp(widthRatio, 0.9, isTablet ? 1.2 : 1.1);
  const vertFactor = clamp(heightRatio, 0.8, 1.2);

  const s = (size) => round(size * sizeFactor);
  const vs = (size) => round(size * vertFactor);
  const ms = (size, factor = 0.5) => round(size + (size * sizeFactor - size) * factor);
  const font = (size) => round(size * fontFactor);

  return {
    width,
    height,
    isTablet,
    isSmallDevice,
    isShortDevice,
    s,
    vs,
    ms,
    font,

    // Marge latérale des écrans : resserrée sur petit écran, aérée sur tablette.
    gutter: isSmallDevice ? 16 : isTablet ? 40 : 20,

    // Sur tablette, on ne laisse pas un formulaire s'étirer sur 1 000 px :
    // le contenu est centré dans une colonne de largeur confortable.
    maxContentWidth: isTablet ? 620 : null,

    // Hauteur du panneau d'informations sur la carte de suivi.
    sheetMaxHeight: isTablet ? '38%' : isShortDevice ? '50%' : '44%',
  };
}

const initial = Dimensions.get('window');
const metrics = buildMetrics(initial.width, initial.height);

export const {
  isTablet,
  isSmallDevice,
  isShortDevice,
  s,
  vs,
  ms,
  font,
  gutter,
  maxContentWidth,
  sheetMaxHeight,
} = metrics;

export const SCREEN_WIDTH = initial.width;
export const SCREEN_HEIGHT = initial.height;

// Style prêt à l'emploi : contenu centré et limité en largeur sur tablette.
export const contentWidthStyle = maxContentWidth
  ? { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center' }
  : null;

// Version réactive : recalcule les métriques quand la fenêtre change réellement
// de taille (multi-fenêtre Android, écran pliable, iPad en Split View).
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  return buildMetrics(width, height);
}

export default metrics;
