// Moyens de paiement mobile money (Moov Money, Orange Money, Wave).
import { apiPost, apiGet } from './client';
import { ENDPOINTS } from './config';

// Opérateurs mobile money supportés (partagé avec les écrans de paiement).
// `logo` : image du vrai logo de l'opérateur (remplace les fichiers dans
// assets/payments/ par les logos officiels pour la production).
export const PAYMENT_PROVIDERS = [
  { key: 'orange', label: 'Orange Money', logo: require('../../assets/payments/orange-money.png'), color: '#FF6600' },
  { key: 'wave', label: 'Wave', logo: require('../../assets/payments/wave.png'), color: '#1DC6FF' },
  { key: 'mtn', label: 'MTN MoMo', logo: require('../../assets/payments/mtn.png'), color: '#FFCC00' },
  { key: 'moov', label: 'Moov Money', logo: require('../../assets/payments/moov-money.png'), color: '#0066B3' },
];

// Liste les moyens de paiement enregistrés d'un utilisateur.
export function listPaymentMethods({ user_id }) {
  return apiGet(`${ENDPOINTS.listPaymentMethods}?user_id=${encodeURIComponent(user_id)}`);
}

// Enregistre (ou met à jour) un moyen de paiement.
// payload : { user_id, provider: 'moov'|'orange'|'wave', account_phone, is_default? }
export function savePaymentMethod(payload) {
  return apiPost(ENDPOINTS.savePaymentMethod, payload);
}

// Supprime un moyen de paiement par son id.
export function deletePaymentMethod({ id, user_id }) {
  return apiPost(ENDPOINTS.deletePaymentMethod, { id, user_id });
}

export default { PAYMENT_PROVIDERS, listPaymentMethods, savePaymentMethod, deletePaymentMethod };
