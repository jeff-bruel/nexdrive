// Documents KYC (téléversement + liste). Le téléversement utilise multipart/form-data.
import { API_BASE_URL, API_TIMEOUT, ENDPOINTS } from './config';
import { getAuthToken } from './client';

// Téléverse un document. `asset` = { uri, fileName?, mimeType? } (expo-image-picker).
// type ∈ id_card | license | registration | insurance
export async function uploadDocument({ user_id, type, asset }) {
  const form = new FormData();
  form.append('user_id', String(user_id));
  form.append('type', type);

  const name = asset.fileName || `${type}.jpg`;
  const mime = asset.mimeType || 'image/jpeg';
  // React Native FormData attend { uri, name, type } pour un fichier.
  form.append('file', { uri: asset.uri, name, type: mime });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT * 2); // upload plus long
  const token = getAuthToken();

  try {
    const res = await fetch(`${API_BASE_URL}${ENDPOINTS.uploadDocument}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        // NE PAS fixer Content-Type : fetch ajoute la boundary multipart lui-même.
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
    if (err.name === 'AbortError') throw new Error('Délai dépassé pendant l\'envoi.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export function listDocuments({ user_id }) {
  // GET simple via le client fetch standard.
  return fetch(`${API_BASE_URL}${ENDPOINTS.listDocuments}?user_id=${user_id}`, {
    headers: { Accept: 'application/json' },
  }).then(async (res) => {
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok || (data && data.success === false)) {
      throw new Error((data && data.message) || `Erreur serveur (${res.status})`);
    }
    return data;
  });
}

export default { uploadDocument, listDocuments };
