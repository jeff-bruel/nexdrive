// Messagerie interne (chat conducteur ↔ passager).
import { apiPost, apiGet } from './client';
import { ENDPOINTS } from './config';

// Envoie un message. Le serveur bloque le partage de coordonnées (modération).
export function sendMessage({ sender_id, receiver_id, ride_id, content }) {
  return apiPost(ENDPOINTS.sendMessage, { sender_id, receiver_id, ride_id, content });
}

// Récupère le fil d'une conversation entre deux utilisateurs (marque comme lus).
export function listMessages({ user_id, other_id }) {
  const qs = `?user_id=${user_id}&other_id=${other_id}`;
  return apiGet(ENDPOINTS.listMessages + qs);
}

// Liste les conversations de l'utilisateur (dernier message + non lus).
export function listConversations({ user_id }) {
  return apiGet(ENDPOINTS.listConversations + `?user_id=${user_id}`);
}

export default { sendMessage, listMessages, listConversations };
