import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated, Easing } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs, isShortDevice } from '../../theme/responsive';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { speak, stopSpeaking } from '../../utils/voice';

// Le radar occupe une hauteur proportionnelle : il ne doit jamais repousser la
// carte d'information et le bouton hors de l'écran.
const RADAR = isShortDevice ? vs(220) : vs(280);
const CENTER_DOT = ms(64);

// Écran de recherche : après avoir publié (conducteur) ou demandé (passager) un
// trajet, on affiche une "carte" animée qui simule la recherche, avec un retour
// vocal expliquant ce que l'application cherche.
//
// Paramètres attendus (route.params) :
//   role        : 'driver' | 'passenger'
//   departure   : ville de départ
//   destination : ville d'arrivée
//   date, time  : facultatifs (affichage)
export default function SearchingScreen({ navigation, route }) {
  const params = route?.params || {};
  const role = params.role === 'driver' ? 'driver' : 'passenger';
  const departure = (params.departure || '').trim();
  const destination = (params.destination || '').trim();
  const date = (params.date || '').trim();
  const time = (params.time || '').trim();

  const isDriver = role === 'driver';
  const [found, setFound] = useState(false);

  // Message vocal selon le rôle (voix de recherche demandée).
  const voiceMessage = isDriver
    ? `Nous sommes à la recherche d'un passager pour l'itinéraire ${departure || 'non précisé'} vers ${destination || 'non précisée'}.`
    : `Recherche d'un chauffeur pour ${destination || 'votre destination'}.`;

  // Animations : onde radar (pulsation) + rotation du balayage.
  const pulse = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Annonce vocale de la recherche.
    speak(voiceMessage);

    const pulseLoop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    );
    const sweepLoop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    pulseLoop.start();
    sweepLoop.start();

    // Après quelques secondes, on bascule sur l'état "recherche aboutie".
    const timer = setTimeout(() => setFound(true), 4500);

    return () => {
      pulseLoop.stop();
      sweepLoop.stop();
      clearTimeout(timer);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 2.2] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });
  const sweepRotate = sweep.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const handleContinue = () => {
    if (isDriver) {
      // Le conducteur suit ses trajets publiés.
      navigation.navigate('DriverPublishedRides');
    } else {
      // Le passager va voir les chauffeurs disponibles (recherche).
      navigation.navigate('PassengerTabs', { screen: 'RechercherTrajet' });
    }
  };

  const routeLabel = isDriver
    ? `${departure || '—'} → ${destination || '—'}`
    : `Destination : ${destination || '—'}`;

  return (
    <Screen scroll keyboard={false}>
      <ScreenHeader
        title={isDriver ? 'Recherche d\'un passager' : 'Recherche d\'un chauffeur'}
        onBack={() => navigation.goBack()}
      />

      {/* Carte animée (radar de recherche) */}
      <View style={styles.mapPanel}>
        {/* grille de fond façon carte */}
        <View style={styles.mapGridH} />
        <View style={styles.mapGridV} />

        {/* onde radar */}
        <Animated.View
          style={[
            styles.pulseRing,
            { transform: [{ scale: pulseScale }], opacity: pulseOpacity },
          ]}
        />
        {/* balayage rotatif */}
        {!found && (
          <Animated.View style={[styles.sweep, { transform: [{ rotate: sweepRotate }] }]} />
        )}

        {/* point central */}
        <View style={styles.centerDot}>
          <Text style={styles.centerEmoji}>{isDriver ? '🧍' : '🚗'}</Text>
        </View>

        <Text style={styles.mapStatus}>
          {found ? '● Trajet enregistré' : '○ Recherche en cours…'}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoRoute}>{routeLabel}</Text>
        {(date || time) ? (
          <Text style={styles.infoWhen}>
            {date}{date && time ? ' à ' : ''}{time}
          </Text>
        ) : null}
        <Text style={styles.infoVoice}>🔊 {voiceMessage}</Text>
      </View>

      <TouchableOpacity style={styles.speakAgain} onPress={() => speak(voiceMessage)}>
        <Text style={styles.speakAgainText}>🔊 Réécouter l'annonce</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.continueButton, !found && styles.continueDisabled]}
        onPress={handleContinue}
        disabled={!found}
      >
        <Text style={styles.continueText}>
          {found
            ? (isDriver ? 'Voir mes trajets publiés' : 'Voir les chauffeurs disponibles')
            : 'Recherche en cours…'}
        </Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapPanel: {
    height: RADAR,
    borderRadius: ms(20),
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 20,
  },
  mapGridH: {
    position: 'absolute',
    left: 0, right: 0, top: '50%',
    height: 1,
    backgroundColor: colors.border,
  },
  mapGridV: {
    position: 'absolute',
    top: 0, bottom: 0, left: '50%',
    width: 1,
    backgroundColor: colors.border,
  },
  pulseRing: {
    position: 'absolute',
    width: RADAR * 0.42,
    height: RADAR * 0.42,
    borderRadius: RADAR * 0.21,
    backgroundColor: colors.primary,
  },
  sweep: {
    position: 'absolute',
    width: RADAR * 0.62,
    height: RADAR * 0.62,
    borderRadius: RADAR * 0.31,
    borderWidth: 2,
    borderColor: 'transparent',
    borderTopColor: colors.primary,
    borderRightColor: colors.primaryTint,
  },
  centerDot: {
    width: CENTER_DOT,
    height: CENTER_DOT,
    borderRadius: CENTER_DOT / 2,
    backgroundColor: colors.background,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  centerEmoji: { fontSize: font(28) },
  mapStatus: {
    position: 'absolute',
    bottom: vs(14),
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: font(13),
    letterSpacing: 0.5,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: ms(15),
    padding: ms(20),
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: vs(16),
    ...cardShadow,
  },
  infoRoute: { fontSize: font(18), fontWeight: 'bold', color: colors.textPrimary },
  infoWhen: { fontSize: font(14), color: colors.textSecondary, marginTop: vs(4) },
  infoVoice: { fontSize: font(14), color: colors.textSecondary, marginTop: vs(12), lineHeight: font(20) },
  speakAgain: {
    alignSelf: 'center',
    paddingVertical: ms(10),
    paddingHorizontal: ms(16),
    marginBottom: vs(12),
  },
  speakAgainText: { color: colors.primary, fontWeight: '600', fontSize: font(15) },
  continueButton: {
    backgroundColor: colors.primary,
    padding: ms(18),
    borderRadius: ms(15),
    alignItems: 'center',
    marginTop: 'auto',
  },
  continueDisabled: { opacity: 0.5 },
  continueText: { color: colors.textOnPrimary, fontSize: font(17), fontWeight: 'bold', textAlign: 'center' },
});
