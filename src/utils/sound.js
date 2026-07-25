// Lecture de sons courts pour les actions importantes (publication de trajet,
// acceptation, réservation, etc.). Basé sur expo-audio (SDK 54).
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const sources = {
  success: require('../../assets/sounds/success.wav'),
  notify: require('../../assets/sounds/notify.wav'),
  error: require('../../assets/sounds/error.wav'),
};

let players = null;
let initPromise = null;

function ensureInit() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        await setAudioModeAsync({ playsInSilentMode: true });
      } catch (e) {
        // mode audio non critique
      }
      const created = {};
      for (const key of Object.keys(sources)) {
        try {
          created[key] = createAudioPlayer(sources[key]);
          created[key].volume = 1.0;
        } catch (e) {
          // ignore : le son ne doit jamais casser l'action
        }
      }
      players = created;
    })();
  }
  return initPromise;
}

// À appeler une fois au démarrage de l'app pour précharger les sons.
export function initSounds() {
  ensureInit();
}

// Joue un son ('success' | 'notify' | 'error'). Ne lève jamais d'erreur.
export function playSound(type = 'notify') {
  ensureInit()
    .then(() => {
      const player = (players && (players[type] || players.notify)) || null;
      if (!player) return;
      try {
        player.seekTo(0);
        player.play();
      } catch (e) {
        // ignore
      }
    })
    .catch(() => {});
}

export default { initSounds, playSound };
