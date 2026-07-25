// Réservations (passager réserve une place sur un trajet).
import { apiPost, apiGet } from './client';
import { ENDPOINTS } from './config';

export function createBooking(payload) {
  // { ride_id, passenger_id, seats, payment_method? ('moov'|'orange'|'wave') }
  return apiPost(ENDPOINTS.createBooking, payload);
}

// Réservations d'un passager (trajet + conducteur joints).
export function passengerBookings(passengerId) {
  return apiGet(`${ENDPOINTS.passengerBookings}?passenger_id=${encodeURIComponent(passengerId)}`);
}

// Réservations reçues par un conducteur sur ses trajets publiés.
export function driverBookings(driverId) {
  return apiGet(`${ENDPOINTS.driverBookings}?driver_id=${encodeURIComponent(driverId)}`);
}

// Change le statut d'une réservation. status = 'confirmed' | 'cancelled'.
export function updateBooking({ booking_id, status, user_id }) {
  return apiPost(ENDPOINTS.updateBooking, { booking_id, status, user_id });
}

export default { createBooking, passengerBookings, driverBookings, updateBooking };
