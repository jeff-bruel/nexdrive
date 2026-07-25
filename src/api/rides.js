// Trajets (conducteur : publication ; passager : recherche).
import { apiPost, apiGet } from './client';
import { ENDPOINTS } from './config';

export function publishRide(payload) {
  // { driver_id, departure, destination, date, time, price, seats }
  return apiPost(ENDPOINTS.publishRide, payload);
}

export function searchRides({ departure, destination, date, maxPrice, minSeats, minRating, sort }) {
  const params = new URLSearchParams();
  if (departure) params.append('departure', departure);
  if (destination) params.append('destination', destination);
  if (date) params.append('date', date);
  if (maxPrice) params.append('max_price', maxPrice);
  if (minSeats) params.append('min_seats', minSeats);
  if (minRating) params.append('min_rating', minRating);
  if (sort) params.append('sort', sort);
  return apiGet(`${ENDPOINTS.searchRides}?${params.toString()}`);
}

export function driverRides(driverId) {
  return apiGet(`${ENDPOINTS.driverRides}?driver_id=${encodeURIComponent(driverId)}`);
}

export default { publishRide, searchRides, driverRides };
