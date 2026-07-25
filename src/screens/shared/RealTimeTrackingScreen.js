import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Share,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs, gutter, sheetMaxHeight, maxContentWidth } from '../../theme/responsive';
import { alerts } from '../../components/alerts/alertBus';
import * as emergencyApi from '../../api/emergency';
import { getUserId } from '../../utils/session';
import RouteMapView from '../../components/RouteMapView';
import DriverContactCard from '../../components/DriverContactCard';
import { geocodePlace, fetchRoute, haversine, formatDistance } from '../../utils/geo';

// Convertit une vitesse en m/s (fournie par le GPS) en km/h.
function toKmh(speedMs) {
  if (speedMs == null || speedMs < 0) return 0;
  return Math.round(speedMs * 3.6);
}

function formatElapsed(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Distance minimale (en mètres) parcourue avant de recalculer l'itinéraire.
const RECALC_DISTANCE = 250;

// Éléments flottants au-dessus de la carte, à l'échelle de l'écran.
const BUBBLE = ms(62);
const BACK_CIRCLE = ms(48);

export default function RealTimeTrackingScreen({ navigation, route }) {
  const ride = route?.params?.ride;

  const [status, setStatus] = useState('loading'); // loading | granted | denied | error
  const [position, setPosition] = useState(null);
  const [elapsed, setElapsed] = useState(0);

  // Itinéraire vers la destination du trajet + heure d'arrivée estimée.
  const [destination, setDestination] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null); // { coords, durationSec, distanceM, estimated }
  const [eta, setEta] = useState(null);             // Date d'arrivée estimée

  const subscriptionRef = useRef(null);
  const timerRef = useRef(null);
  const recalcRef = useRef(null);
  const seatbeltShownRef = useRef(false);
  const positionRef = useRef(null);       // dernière position connue (hors rendu)
  const destinationRef = useRef(null);    // destination géocodée (hors rendu)
  const lastRoutedFromRef = useRef(null); // position utilisée pour le dernier calcul
  const routingRef = useRef(false);       // évite deux calculs simultanés

  // Rappel de sécurité : une fois le passager à bord, lui demander de boucler
  // sa ceinture — même à l'arrière du véhicule. Affiché une seule fois.
  const showSeatbeltReminder = () => {
    if (seatbeltShownRef.current) return;
    seatbeltShownRef.current = true;
    alerts.info(
      'Attachez votre ceinture 🔒',
      'Pour votre sécurité, bouclez votre ceinture — même si vous êtes assis à l\'arrière du véhicule. Bon trajet !'
    );
  };

  // Calcule (ou recalcule) l'itinéraire entre la position actuelle et l'arrivée.
  const computeRoute = useCallback(async (from, to) => {
    if (!from || !to || routingRef.current) return;
    routingRef.current = true;
    try {
      const result = await fetchRoute(from, to);
      lastRoutedFromRef.current = from;
      setRouteInfo(result);
      setEta(new Date(Date.now() + result.durationSec * 1000));
    } finally {
      routingRef.current = false;
    }
  }, []);

  // Localisation de la destination du trajet (« Bingerville » -> coordonnées).
  useEffect(() => {
    let isMounted = true;
    const target = ride?.destination;
    if (!target) return undefined;

    (async () => {
      const coords = await geocodePlace(target);
      if (isMounted && coords) {
        destinationRef.current = coords;
        setDestination(coords);
      }
    })();

    return () => { isMounted = false; };
  }, [ride?.destination]);

  // Premier calcul dès que position et destination sont connues.
  useEffect(() => {
    if (position && destination && !routeInfo) {
      computeRoute(
        { latitude: position.latitude, longitude: position.longitude },
        destination
      );
    }
  }, [position, destination, routeInfo, computeRoute]);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const { status: perm } = await Location.requestForegroundPermissionsAsync();
        if (!isMounted) return;

        if (perm !== 'granted') {
          setStatus('denied');
          return;
        }

        setStatus('granted');

        // Position initiale
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        if (!isMounted) return;
        setPosition(current.coords);
        positionRef.current = current.coords;

        // Le passager est à bord et localisé → rappel ceinture.
        showSeatbeltReminder();

        // Suivi en continu
        subscriptionRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 3000,
            distanceInterval: 5,
          },
          (loc) => {
            if (!isMounted) return;
            setPosition(loc.coords);
            positionRef.current = loc.coords;
          }
        );

        // Chronomètre du trajet (rafraîchit aussi le compte à rebours d'arrivée).
        timerRef.current = setInterval(() => {
          if (isMounted) setElapsed((s) => s + 1);
        }, 1000);
      } catch (e) {
        if (isMounted) setStatus('error');
      }
    })();

    return () => {
      isMounted = false;
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  // Recalcul périodique : l'itinéraire et l'heure d'arrivée suivent la
  // progression réelle du véhicule, mais seulement s'il a vraiment avancé
  // (inutile de solliciter le service de routage à l'arrêt).
  useEffect(() => {
    recalcRef.current = setInterval(() => {
      const from = positionRef.current;
      const to = destinationRef.current;
      const last = lastRoutedFromRef.current;
      if (!from || !to) return;
      if (last && haversine(last, from) < RECALC_DISTANCE) return;
      computeRoute({ latitude: from.latitude, longitude: from.longitude }, to);
    }, 60000);

    return () => {
      if (recalcRef.current) {
        clearInterval(recalcRef.current);
        recalcRef.current = null;
      }
    };
  }, [computeRoute]);

  const handleShareLocation = async () => {
    if (!position) {
      alerts.info('Position indisponible', 'Votre position n\'est pas encore disponible.');
      return;
    }
    const mapsUrl = `https://maps.google.com/?q=${position.latitude},${position.longitude}`;
    try {
      await Share.share({
        message: `Voici ma position en direct pendant mon trajet NEXDRIVE : ${mapsUrl}`,
      });
    } catch (e) {
      alerts.error('Erreur', 'Impossible de partager la position.');
    }
  };

  const loadEmergencyContacts = async () => {
    try {
      const res = await emergencyApi.listEmergencyContacts({ user_id: getUserId() });
      return res.contacts || [];
    } catch (e) {
      return [];
    }
  };

  const handleSOS = async () => {
    const contacts = await loadEmergencyContacts();

    if (contacts.length === 0) {
      const go = await alerts.confirm(
        '🚨 Aucun contact d\'urgence',
        'Vous n\'avez pas encore enregistré de contact. En ajouter un maintenant ?',
        { confirmText: 'Ajouter', cancelText: 'Partager quand même' }
      );
      if (go) {
        navigation.navigate('EmergencyContacts');
      } else {
        handleShareLocation();
      }
      return;
    }

    const names = contacts.map((c) => c.name).join(', ');
    const confirmed = await alerts.confirm(
      '🚨 Urgence',
      `Envoyer votre position en direct à : ${names} ?`,
      { confirmText: 'Envoyer', cancelText: 'Annuler' }
    );
    if (!confirmed) return;

    const mapsUrl = position
      ? `https://maps.google.com/?q=${position.latitude},${position.longitude}`
      : '';
    const body = `URGENCE NEXDRIVE — j'ai besoin d'aide. Ma position en direct : ${mapsUrl}`;
    const numbers = contacts.map((c) => c.phone).join(',');
    const smsUrl = `sms:${numbers}?body=${encodeURIComponent(body)}`;

    try {
      const supported = await Linking.canOpenURL(smsUrl);
      if (supported) {
        await Linking.openURL(smsUrl);
      } else {
        await handleShareLocation();
      }
    } catch (e) {
      await handleShareLocation();
    }
  };

  const handleEndTrip = () => {
    const driverId = ride?.driverId ?? ride?.driver_id;
    if (!driverId) {
      alerts.info('Trajet terminé', 'Merci d\'avoir voyagé avec NEXDRIVE !');
      return;
    }
    navigation.navigate('LeaveReview', {
      revieweeId: driverId,
      revieweeName: ride.driverName || 'le conducteur',
      rideId: ride.id,
      role: 'conducteur',
    });
  };

  const handleMessageDriver = () => {
    const driverId = ride?.driverId ?? ride?.driver_id;
    if (!driverId) {
      alerts.info('Indisponible', 'Conducteur introuvable pour cette conversation.');
      return;
    }
    navigation.navigate('Chat', {
      otherId: driverId,
      otherName: ride?.driverName,
      rideId: ride?.id,
    });
  };

  // Minutes restantes avant l'arrivée (recalculées à chaque seconde).
  const minutesLeft = eta ? Math.max(0, Math.round((eta.getTime() - Date.now()) / 60000)) : null;
  const etaLabel = eta
    ? `${String(eta.getHours()).padStart(2, '0')}h${String(eta.getMinutes()).padStart(2, '0')}`
    : null;

  // Mémorisé sur les seules coordonnées : la carte n'est mise à jour que lorsque
  // le véhicule bouge, pas à chaque battement du chronomètre.
  const vehicle = useMemo(
    () => (position ? { latitude: position.latitude, longitude: position.longitude } : null),
    [position?.latitude, position?.longitude]
  );

  return (
    <View style={styles.container}>
      {/* Carte plein écran : véhicule, itinéraire et destination */}
      <RouteMapView
        style={StyleSheet.absoluteFill}
        vehicle={vehicle}
        destination={destination}
        routeCoords={routeInfo?.coords}
      />

      {/* Informations flottantes au-dessus de la carte */}
      <SafeAreaView style={styles.hud} pointerEvents="box-none" edges={['top']}>
        <View style={styles.hudTop} pointerEvents="box-none">
          {minutesLeft != null ? (
            <View style={styles.minutesBubble}>
              <Text style={styles.minutesValue}>{minutesLeft}</Text>
              <Text style={styles.minutesUnit}>min</Text>
            </View>
          ) : (
            <View />
          )}

          <View style={styles.etaPill}>
            {etaLabel ? (
              <>
                <Text style={styles.etaLabel}>arrivée à</Text>
                <Text style={styles.etaValue}>{etaLabel}</Text>
              </>
            ) : (
              <Text style={styles.etaLabel}>
                {status === 'denied' ? 'localisation refusée' : 'calcul de l\'itinéraire…'}
              </Text>
            )}
          </View>
        </View>
      </SafeAreaView>

      {/* Bouton retour rond, en bas à gauche */}
      <TouchableOpacity style={styles.backCircle} onPress={() => navigation.goBack()}>
        <Text style={styles.backCircleText}>←</Text>
      </TouchableOpacity>

      {/* Panneau d'informations et d'actions */}
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
          {ride ? (
            <>
              <Text style={styles.route}>
                {ride.departure} → {ride.destination}
              </Text>
              <Text style={styles.rideMeta}>
                {ride.driverName ? `Conducteur : ${ride.driverName}` : 'Trajet en cours'}
                {ride.time ? ` · départ ${ride.date} à ${ride.time}` : ''}
              </Text>
            </>
          ) : (
            <Text style={styles.route}>Suivi en temps réel</Text>
          )}

          {status === 'denied' ? (
            <Text style={styles.warning}>
              Autorisation de localisation refusée : activez-la dans les réglages du téléphone
              pour voir le véhicule sur la carte.
            </Text>
          ) : null}

          {routeInfo?.estimated ? (
            <Text style={styles.warning}>
              Itinéraire approximatif (réseau indisponible) : l'heure d'arrivée est une estimation.
            </Text>
          ) : null}

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{position ? toKmh(position.speed) : 0}</Text>
              <Text style={styles.statLabel}>km/h</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {routeInfo ? formatDistance(routeInfo.distanceM) : '—'}
              </Text>
              <Text style={styles.statLabel}>restant</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{formatElapsed(elapsed)}</Text>
              <Text style={styles.statLabel}>durée</Text>
            </View>
          </View>

          {ride?.driverName ? (
            <DriverContactCard
              style={styles.contact}
              name={ride.driverName}
              phone={ride.driverPhone || ride.driver_phone}
              onMessage={handleMessageDriver}
            />
          ) : null}

          <TouchableOpacity style={styles.shareButton} onPress={handleShareLocation}>
            <Text style={styles.shareButtonText}>Partager ma position avec un proche</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.sosButton} onPress={handleSOS}>
            <Text style={styles.sosButtonText}>🚨 SOS Urgence</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.endTripButton} onPress={handleEndTrip}>
            <Text style={styles.endTripButtonText}>Terminer le trajet & noter</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  hud: { ...StyleSheet.absoluteFillObject },
  hudTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: gutter,
    paddingTop: vs(12),
  },
  minutesBubble: {
    backgroundColor: colors.primary,
    width: BUBBLE,
    height: BUBBLE,
    borderRadius: BUBBLE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    ...cardShadow,
  },
  minutesValue: { color: colors.textOnPrimary, fontSize: font(20), fontWeight: 'bold', lineHeight: font(22) },
  minutesUnit: { color: colors.textOnPrimary, fontSize: font(11), fontWeight: '700' },
  etaPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: ms(12),
    paddingHorizontal: ms(14),
    paddingVertical: ms(10),
    alignItems: 'center',
    maxWidth: '55%',
    ...cardShadow,
  },
  etaLabel: { color: colors.textSecondary, fontSize: font(12), fontWeight: '600', textAlign: 'center' },
  etaValue: { color: colors.textPrimary, fontSize: font(18), fontWeight: 'bold', marginTop: 2 },

  backCircle: {
    position: 'absolute',
    left: gutter,
    // Juste au-dessus du panneau, quelle que soit la hauteur de celui-ci.
    bottom: sheetMaxHeight,
    marginBottom: vs(14),
    width: BACK_CIRCLE,
    height: BACK_CIRCLE,
    borderRadius: BACK_CIRCLE / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  backCircleText: { fontSize: font(22), color: colors.textPrimary, fontWeight: 'bold' },

  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    // Plus bas sur tablette (la carte reste dominante), plus haut sur écran court.
    maxHeight: sheetMaxHeight,
    width: '100%',
    maxWidth: maxContentWidth || undefined,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    ...cardShadow,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.inputBorder,
    marginBottom: 8,
  },
  sheetContent: { paddingHorizontal: gutter, paddingBottom: vs(28) },
  route: { fontSize: font(19), fontWeight: 'bold', color: colors.textPrimary },
  rideMeta: { fontSize: font(13), color: colors.textSecondary, marginTop: 4 },
  warning: {
    fontSize: font(13),
    color: colors.primary,
    marginTop: vs(10),
    lineHeight: font(18),
  },
  statsRow: { flexDirection: 'row', gap: ms(10), marginTop: vs(14) },
  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: ms(14),
    paddingVertical: ms(14),
    paddingHorizontal: ms(4),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { fontSize: font(17), fontWeight: 'bold', color: colors.primary, textAlign: 'center' },
  statLabel: { fontSize: font(12), color: colors.textSecondary, marginTop: 4 },
  contact: { marginTop: vs(14) },
  shareButton: {
    backgroundColor: colors.surface,
    padding: ms(16),
    borderRadius: ms(14),
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    marginTop: vs(14),
  },
  shareButtonText: { color: colors.primary, fontSize: font(15), fontWeight: 'bold', textAlign: 'center' },
  sosButton: {
    backgroundColor: colors.primary,
    padding: ms(16),
    borderRadius: ms(14),
    alignItems: 'center',
    marginTop: vs(12),
  },
  sosButtonText: { color: colors.textOnPrimary, fontSize: font(17), fontWeight: 'bold' },
  endTripButton: {
    marginTop: vs(12),
    padding: ms(16),
    borderRadius: ms(14),
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  endTripButtonText: { color: colors.textPrimary, fontSize: font(15), fontWeight: 'bold', textAlign: 'center' },
});
