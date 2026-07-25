// Profil utilisateur : lecture, mise à jour des informations + photo de profil.
import { apiPost, apiGet, getAuthToken } from './client';
import { API_BASE_URL, API_TIMEOUT, ENDPOINTS } from './config';

// Récupère le profil complet (utilisateur + véhicule + note moyenne).
export function getProfile(userId) {
  return apiGet(`${ENDPOINTS.getProfile}?user_id=${encodeURIComponent(userId)}`);
}

// Met à jour le profil (nom, e-mail, téléphone, véhicule…).
// payload : { user_id, full_name, email, phone, car?, plate? }
export function updateProfile(payload) {
  return apiPost(ENDPOINTS.updateProfile, payload);
}

// Téléverse une photo de profil (multipart/form-data), comme les documents.
// `asset` = { uri, fileName?, mimeType? } fourni par expo-image-picker.
export async function uploadProfilePhoto({ user_id, asset }) {
  const form = new FormData();
  form.append('user_id', String(user_id));
  const name = asset.fileName || 'photo.jpg';
  const mime = asset.mimeType || 'image/jpeg';
  form.append('photo', { uri: asset.uri, name, type: mime });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT * 2);
  const token = getAuthToken();

  try {
    const res = await fetch(`${API_BASE_URL}${ENDPOINTS.uploadProfilePhoto}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        // Pas de Content-Type : fetch gère la boundary multipart.
      },
      body: form,
      signal: controller.signal,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { throw new Error('Réponse serveur invalide.'); }
    if (!res.ok || (data && data.success === false)) {
      throw new Error((data && (data.message || data.error)) || `Erreur serveur (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Délai dépassé pendant l\'envoi de la photo.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export default { getProfile, updateProfile, uploadProfilePhoto };
