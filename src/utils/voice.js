// Retour vocal des actions NEXDRIVE (synthèse vocale — expo-speech, SDK 54).
//
// On préfère une VOIX parlée aux simples bips : plus instructif pour l'utilisateur
// ("Réservation confirmée", "Demande acceptée"…). Fonctionne dans Expo Go.
// Doc Expo 54 : https://docs.expo.dev/versions/v54.0.0/sdk/speech/
import * as Speech from 'expo-speech';

// Activé par défaut. Réglable depuis l'écran Paramètres (en mémoire, comme la
// session ; pourra être persisté plus tard avec expo-secure-store).
let voiceEnabled = true;

const SPEAK_OPTIONS = {
  language: 'fr-FR',
  pitch: 1.0,
  rate: 0.95, // légèrement ralenti = plus intelligible
};

export function initVoice() {
  // Rien à précharger : la synthèse est disponible immédiatement.
  // On coupe une éventuelle lecture résiduelle au démarrage.
  try { Speech.stop(); } catch (e) { /* no-op */ }
}

export function isVoiceEnabled() {
  return voiceEnabled;
}

export function setVoiceEnabled(value) {
  voiceEnabled = !!value;
  if (!voiceEnabled) {
    try { Speech.stop(); } catch (e) { /* no-op */ }
  }
}

// Énonce un texte. Coupe l'annonce précédente pour éviter les chevauchements.
// Ne lève jamais d'erreur (le retour vocal ne doit jamais bloquer une action).
export function speak(text) {
  if (!voiceEnabled) return;
  const message = String(text || '').trim();
  if (!message) return;
  try {
    Speech.stop();
    Speech.speak(message, SPEAK_OPTIONS);
  } catch (e) {
    // ignore : la voix est un confort, pas une dépendance critique.
  }
}

// Énonce plusieurs phrases à la suite, sans que l'une coupe la précédente
// (ex: répéter la recherche puis annoncer les résultats). Ne lève jamais d'erreur.
export function speakSequence(texts) {
  if (!voiceEnabled) return;
  const list = (texts || []).map((t) => String(t || '').trim()).filter(Boolean);
  if (list.length === 0) return;
  try {
    Speech.stop();
    const speakAt = (i) => {
      if (i >= list.length) return;
      Speech.speak(list[i], { ...SPEAK_OPTIONS, onDone: () => speakAt(i + 1) });
    };
    speakAt(0);
  } catch (e) {
    // ignore
  }
}

// Énonce une alerte (titre puis message). Utilisé par <SweetAlertHost/>.
export function speakAlert(title, message) {
  const parts = [title, message].map((p) => String(p || '').trim()).filter(Boolean);
  if (parts.length === 0) return;
  speak(parts.join('. '));
}

// Coupe immédiatement la lecture en cours.
export function stopSpeaking() {
  try { Speech.stop(); } catch (e) { /* no-op */ }
}

export default { initVoice, isVoiceEnabled, setVoiceEnabled, speak, speakAlert, stopSpeaking };
