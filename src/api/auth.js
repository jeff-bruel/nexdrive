// Authentification par NUMÉRO DE TÉLÉPHONE.
import { apiPost, setAuthToken } from './client';
import { ENDPOINTS } from './config';

// Inscription. `role` = 'passenger' | 'driver'.
// Pour un conducteur, on transmet aussi les infos permis + véhicule.
export async function register(payload) {
  const data = await apiPost(ENDPOINTS.register, payload);
  if (data?.token) setAuthToken(data.token);
  return data; // { success, token, user }
}

// Connexion : phone + password.
export async function login({ phone, password }) {
  const data = await apiPost(ENDPOINTS.login, { phone, password });
  if (data?.token) setAuthToken(data.token);
  return data; // { success, token, user: { id, full_name, role, ... } }
}

export function logout() {
  setAuthToken(null);
}

export default { register, login, logout };
