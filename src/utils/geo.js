// Géolocalisation « métier » : transformer une destination écrite en toutes
// lettres (« Bingerville ») en coordonnées, puis calculer l'itinéraire routier
// et l'heure d'arrivée estimée.
//
// Aucun service payant ni clé d'API : géocodeur du téléphone (expo-location),
// Nominatim (OpenStreetMap) en secours, et OSRM pour le calcul d'itinéraire.
import * as Location from 'expo-location';

// Contexte ajouté aux recherches d'adresses pour rester sur le pays de service.
const COUNTRY_HINT = 'Côte d\'Ivoire';
const OSRM = 'https://router.project-osrm.org/route/v1/driving';
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

// Abandonne une requête réseau trop lente au lieu de bloquer l'écran.
async function fetchWithTimeout(url, ms = 8000, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// Distance à vol d'oiseau en mètres (formule de haversine).
export function haversine(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// « Bingerville » -> { latitude, longitude } (null si introuvable).
export async function geocodePlace(place) {
  const query = String(place || '').trim();
  if (!query) return null;

  // 1) Géocodeur natif du téléphone : rapide et hors quota.
  try {
    const results = await Location.geocodeAsync(`${query}, ${COUNTRY_HINT}`);
    if (results?.length) {
      return { latitude: results[0].latitude, longitude: results[0].longitude };
    }
  } catch (e) {
    // Certains appareils Android n'exposent pas de géocodeur : on passe au secours.
  }

  // 2) Secours : Nominatim (OpenStreetMap).
  try {
    const url = `${NOMINATIM}?format=json&limit=1&q=${encodeURIComponent(`${query}, ${COUNTRY_HINT}`)}`;
    const res = await fetchWithTimeout(url, 8000, {
      headers: { 'User-Agent': 'NexDrive/1.0 (covoiturage)', Accept: 'application/json' },
    });
    const data = await res.json();
    if (Array.isArray(data) && data.length) {
      return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) };
    }
  } catch (e) {
    // Pas de réseau : on renverra null, l'écran affichera la carte sans itinéraire.
  }

  return null;
}

// Itinéraire routier entre deux points.
// -> { coords: [[lat, lng], …], durationSec, distanceM, estimated }
// `estimated: true` signale un tracé approximatif (ligne droite) faute de réseau.
export async function fetchRoute(from, to) {
  const straight = () => {
    const distanceM = haversine(from, to);
    return {
      coords: [
        [from.latitude, from.longitude],
        [to.latitude, to.longitude],
      ],
      distanceM,
      // Vitesse moyenne prudente en ville (25 km/h) pour rester réaliste.
      durationSec: Math.round((distanceM / 1000 / 25) * 3600),
      estimated: true,
    };
  };

  try {
    const url = `${OSRM}/${from.longitude},${from.latitude};${to.longitude},${to.latitude}`
      + '?overview=full&geometries=geojson&alternatives=false&steps=false';
    const res = await fetchWithTimeout(url, 10000);
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route?.geometry?.coordinates?.length) return straight();

    return {
      // OSRM renvoie [longitude, latitude] : on inverse pour la carte.
      coords: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distanceM: route.distance,
      durationSec: route.duration,
      estimated: false,
    };
  } catch (e) {
    return straight();
  }
}

// 754 -> « 13 min » ; 4520 -> « 1 h 15 »
export function formatDuration(seconds) {
  const total = Math.max(1, Math.round((seconds || 0) / 60));
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`;
}

// Heure d'arrivée estimée : maintenant + durée -> « 13h52 ».
export function arrivalTime(seconds, from = new Date()) {
  const eta = new Date(from.getTime() + (seconds || 0) * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(eta.getHours())}h${p(eta.getMinutes())}`;
}

// 1240 -> « 1,2 km » ; 640 -> « 640 m »
export function formatDistance(meters) {
  const m = Math.round(meters || 0);
  if (m < 1000) return `${m} m`;
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

export default { geocodePlace, fetchRoute, haversine, formatDuration, arrivalTime, formatDistance };
