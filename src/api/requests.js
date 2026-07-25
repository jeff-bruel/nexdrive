// Demandes de trajet (passager crée une demande, conducteur accepte).
import { apiPost, apiGet } from './client';
import { ENDPOINTS } from './config';

export function createRequest(payload) {
  // { passenger_id, departure, destination, date, time, passengers, notes }
  return apiPost(ENDPOINTS.createRequest, payload);
}

export function listRequests() {
  return apiGet(ENDPOINTS.listRequests);
}

export function acceptRequest({ request_id, driver_id }) {
  return apiPost(ENDPOINTS.acceptRequest, { request_id, driver_id });
}

export default { createRequest, listRequests, acceptRequest };
