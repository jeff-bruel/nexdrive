// Formatage partagé : prix (FCFA), dates et heures renvoyés par l'API.

// 1500 / "1500.00" -> "1 500 FCFA"
export function formatPrice(value) {
  const n = Math.round(Number(value) || 0);
  const s = n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${s} FCFA`;
}

// "2026-07-25" -> "25 juil. 2026"
export function formatDate(value) {
  if (!value) return '';
  const d = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

// "07:30:00" -> "07h30"
export function formatTime(value) {
  if (!value) return '';
  const m = String(value).match(/^(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, '0')}h${m[2]}` : String(value);
}

// Date -> "2026-07-25" (format attendu par MySQL / l'API).
export function toApiDate(date) {
  if (!date) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

// Date -> "07:30" (format attendu par MySQL / l'API).
export function toApiTime(date) {
  if (!date) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(date.getHours())}:${p(date.getMinutes())}`;
}

// Date -> "samedi 25 juillet 2026" (pour l'affichage et les annonces vocales).
export function formatDateLong(date) {
  if (!date) return '';
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

// Date -> "07h30" (pour l'affichage et les annonces vocales).
export function formatTimeShort(date) {
  if (!date) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(date.getHours())}h${p(date.getMinutes())}`;
}

// Numéro de téléphone lisible : "0701020304" -> "07 01 02 03 04".
export function formatPhone(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const plus = raw.startsWith('+') ? '+' : '';
  const digits = raw.replace(/\D/g, '');
  return plus + digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
}

// Libellés lisibles des statuts de trajet.
export const RIDE_STATUS_LABEL = {
  active: 'Actif',
  full: 'Complet',
  completed: 'Terminé',
  cancelled: 'Annulé',
};

// Libellés lisibles des statuts de réservation.
export const BOOKING_STATUS_LABEL = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  cancelled: 'Annulée',
};

export default {
  formatPrice, formatDate, formatTime, formatPhone,
  toApiDate, toApiTime, formatDateLong, formatTimeShort,
  RIDE_STATUS_LABEL, BOOKING_STATUS_LABEL,
};
