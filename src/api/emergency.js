// Contacts d'urgence (bouton SOS).
import { apiPost, apiGet } from './client';
import { ENDPOINTS } from './config';

export function listEmergencyContacts({ user_id }) {
  return apiGet(ENDPOINTS.listEmergencyContacts + `?user_id=${user_id}`);
}

export function createEmergencyContact({ user_id, name, phone }) {
  return apiPost(ENDPOINTS.createEmergencyContact, { user_id, name, phone });
}

export function deleteEmergencyContact({ user_id, contact_id }) {
  return apiPost(ENDPOINTS.deleteEmergencyContact, { user_id, contact_id });
}

export default { listEmergencyContacts, createEmergencyContact, deleteEmergencyContact };
