// Client HTTP minimal (fetch) avec timeout et gestion d'erreurs uniforme.
import { API_BASE_URL, API_TIMEOUT } from './config';

let authToken = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

async function request(path, { method = 'GET', body, headers } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let data = null;
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      throw new Error('Réponse serveur invalide.');
    }

    if (!res.ok || (data && data.success === false)) {
      const message = (data && (data.message || data.error)) || `Erreur serveur (${res.status})`;
      throw new Error(message);
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Délai dépassé. Vérifiez votre connexion.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export const apiGet = (path) => request(path, { method: 'GET' });
export const apiPost = (path, body) => request(path, { method: 'POST', body });

export default { apiGet, apiPost, setAuthToken, getAuthToken };
