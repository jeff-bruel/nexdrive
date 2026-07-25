// Configuration centrale de l'API NEXDRIVE.
//
// ⚠️ À RENSEIGNER : remplace VOTRE_DOMAINE par ton vrai domaine cPanel.
// Le dossier "nexdrive" est celui qui contient les fichiers PHP sur le cPanel.
// Exemple : https://mondomaine.com/nexdrive
//
// En développement local (WAMP), tu peux pointer vers ton PC. Sur un téléphone
// physique, "localhost" ne fonctionne PAS : utilise l'IP locale de ton PC
// (ex: http://192.168.1.10/nexdrive).
//
// L'application appelle TOUJOURS ce serveur : il n'y a pas de mode local de
// repli. Renseigne cette URL avant de lancer l'app en conditions réelles.

export const API_BASE_URL = 'https://electroeuronics.com/nexdrive/nexdrive-backend';

// Délai maximum d'une requête (ms)
export const API_TIMEOUT = 15000;

export const ENDPOINTS = {
  register: '/api/auth/register.php',
  login: '/api/auth/login.php',

  publishRide: '/api/rides/publish.php',
  searchRides: '/api/rides/search.php',
  driverRides: '/api/rides/list.php',

  createBooking: '/api/bookings/create.php',
  passengerBookings: '/api/bookings/list.php',
  driverBookings: '/api/bookings/received.php',
  updateBooking: '/api/bookings/update.php',

  createRequest: '/api/requests/create.php',
  listRequests: '/api/requests/list.php',
  acceptRequest: '/api/requests/accept.php',

  sendMessage: '/api/messages/send.php',
  listMessages: '/api/messages/list.php',
  listConversations: '/api/messages/conversations.php',

  createReview: '/api/reviews/create.php',
  listReviews: '/api/reviews/list.php',

  listEmergencyContacts: '/api/emergency/list.php',
  createEmergencyContact: '/api/emergency/create.php',
  deleteEmergencyContact: '/api/emergency/delete.php',

  uploadDocument: '/api/documents/upload.php',
  listDocuments: '/api/documents/list.php',

  getProfile: '/api/profile/get.php',
  updateProfile: '/api/profile/update.php',
  uploadProfilePhoto: '/api/profile/photo.php',

  listPaymentMethods: '/api/payments/methods.php',
  savePaymentMethod: '/api/payments/save.php',
  deletePaymentMethod: '/api/payments/delete.php',
};

export default { API_BASE_URL, API_TIMEOUT, ENDPOINTS };
