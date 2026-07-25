// Session utilisateur en mémoire (id, nom, rôle, token).
// Alimentée à la connexion / l'inscription ; vidée à la déconnexion.
import { setAuthToken } from '../api/client';

let currentUser = null;

export function setSession(user, token) {
  currentUser = user || null;
  if (token) setAuthToken(token);
}

// Met à jour partiellement l'utilisateur courant (ex : après édition du profil).
export function updateSessionUser(patch) {
  if (!currentUser) return;
  currentUser = { ...currentUser, ...patch };
}

export function getUser() {
  return currentUser;
}

// Identifiant de l'utilisateur connecté (null si aucune session).
export function getUserId() {
  return currentUser?.id ?? null;
}

export function clearSession() {
  currentUser = null;
  setAuthToken(null);
}

export default { setSession, updateSessionUser, getUser, getUserId, clearSession };
