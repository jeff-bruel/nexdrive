import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs, isShortDevice } from '../../theme/responsive';
import Screen from '../../components/Screen';

// Le logo occupe une part de la hauteur disponible : imposant sur un grand
// écran, discret sur un petit, sans jamais pousser les boutons hors de l'écran.
const LOGO_BOX = isShortDevice ? ms(120) : ms(160);

export default function WelcomeScreen({ navigation }) {
  const handleSignup = () => {
    if (navigation?.navigate) {
      navigation.navigate('ProfileChoice');
    }
  };

  return (
    <Screen scroll keyboard={false} padded={false} contentContainerStyle={styles.scroll}>
      <View style={styles.content}>
        <View style={styles.headerArea}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.logo}
            />
          </View>
          <Text style={styles.brandName}>NEXDRIVE</Text>
          <Text style={styles.slogan}>
            Partagez vos trajets, <Text style={styles.highlight}>économisez,</Text> voyagez en toute sécurité !
          </Text>
        </View>

        <View style={styles.buttonArea}>
          <TouchableOpacity style={styles.signupButton} onPress={handleSignup}>
            <Text style={styles.signupButtonText}>S'inscrire</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginButtonText}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 0
  },
  content: {
    // flexGrow (et non flex) : le contenu défile au lieu d'être comprimé.
    flexGrow: 1,
    paddingTop: vs(40),
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: vs(40),
    paddingHorizontal: ms(20)
  },
  headerArea: {
    alignItems: 'center',
    paddingHorizontal: ms(20)
  },
  logoContainer: {
    width: LOGO_BOX,
    height: LOGO_BOX,
    borderRadius: LOGO_BOX / 2,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: vs(10),
    ...cardShadow
  },
  logo: {
    width: LOGO_BOX * 0.75,
    height: LOGO_BOX * 0.75,
    resizeMode: 'contain'
  },
  brandName: {
    color: colors.primary,
    fontSize: font(40),
    fontWeight: 'bold',
    letterSpacing: 3
  },
  slogan: {
    color: colors.textPrimary,
    fontSize: font(24),
    textAlign: 'center',
    fontWeight: '600',
    marginTop: vs(20)
  },
  highlight: {
    color: colors.primary
  },
  buttonArea: {
    width: '100%',
    maxWidth: 460,
    marginTop: vs(30)
  },
  signupButton: {
    backgroundColor: colors.primary,
    paddingVertical: ms(18),
    paddingHorizontal: ms(20),
    borderRadius: ms(15),
    alignItems: 'center',
    marginBottom: vs(15),
    ...cardShadow
  },
  signupButtonText: {
    color: colors.textOnPrimary,
    fontSize: font(21),
    fontWeight: 'bold'
  },
  loginButton: {
    backgroundColor: colors.background,
    paddingVertical: ms(18),
    paddingHorizontal: ms(20),
    borderRadius: ms(15),
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary
  },
  loginButtonText: {
    color: colors.primary,
    fontSize: font(21),
    fontWeight: 'bold'
  }
});
