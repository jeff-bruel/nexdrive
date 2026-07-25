import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs, isShortDevice } from '../../theme/responsive';
import { getUser } from '../../utils/session';
import LogoutButton from '../../components/LogoutButton';
import Screen from '../../components/Screen';

// Le logo se réduit sur les écrans courts pour laisser la place au bouton.
const LOGO = isShortDevice ? ms(88) : ms(116);

export default function DriverDashboard({ navigation }) {
  const firstName = (getUser()?.full_name || '').trim().split(/\s+/)[0];
  return (
    <Screen scroll keyboard={false} contentContainerStyle={styles.scroll}>
      <View style={styles.topBar}>
        <LogoutButton />
      </View>

      <View style={styles.header}>
        <Image source={require('../../../assets/logo.png')} style={styles.logo} />
        <Text style={styles.title}>Bienvenue {firstName || 'Conducteur'}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>Publiez votre trajet et gagnez de l'argent !</Text>

        <TouchableOpacity
          style={styles.publishButton}
          onPress={() => navigation.navigate('PublierTrajet')}
        >
          <Text style={styles.publishButtonText}>Publier un trajet</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingTop: vs(20),
    paddingBottom: vs(30)
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end'
  },
  header: {
    alignItems: 'center',
    marginBottom: vs(30)
  },
  logo: {
    width: LOGO,
    height: LOGO,
    marginBottom: vs(16),
    resizeMode: 'contain'
  },
  title: {
    color: colors.textPrimary,
    fontSize: font(26),
    fontWeight: 'bold',
    textAlign: 'center'
  },
  content: {
    // flexGrow (et non flex) : le contenu défile au lieu d'être comprimé.
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: vs(20)
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: font(19),
    marginBottom: vs(32),
    textAlign: 'center'
  },
  publishButton: {
    backgroundColor: colors.primary,
    paddingVertical: ms(18),
    paddingHorizontal: ms(44),
    borderRadius: ms(30),
    maxWidth: '100%',
    ...cardShadow
  },
  publishButtonText: {
    color: colors.textOnPrimary,
    fontSize: font(19),
    fontWeight: 'bold',
    textAlign: 'center'
  }
});
