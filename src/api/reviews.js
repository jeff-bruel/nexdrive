// Notation & avis (bidirectionnel conducteur ↔ passager).
import { apiPost, apiGet } from './client';
import { ENDPOINTS } from './config';

// Dépose un avis. { reviewer_id, reviewee_id, ride_id?, rating (1-5), comment? }
export function createReview(payload) {
  return apiPost(ENDPOINTS.createReview, payload);
}

// Avis reçus par un utilisateur + note moyenne et nombre d'avis.
export function listReviews({ user_id }) {
  return apiGet(ENDPOINTS.listReviews + `?user_id=${user_id}`);
}

export default { createReview, listReviews };
