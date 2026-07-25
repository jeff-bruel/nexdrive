import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gutter, contentWidthStyle } from '../../theme/responsive';
import { colors, cardShadow } from '../../theme/colors';

export default function PrivacyPolicyScreen({ navigation, route }) {
  const [accepted, setAccepted] = useState(false);
  const { profile } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Politique de confidentialité</Text>
      </View>

      <ScrollView style={styles.policyContainer}>
        <Text style={styles.policyText}>
          <Text style={styles.policyHeading}>1. Collecte des données</Text>{'\n\n'}
          Nous collectons les données personnelles nécessaires à l'utilisation de l'application : nom, prénom, adresse e-mail, numéro de téléphone et informations de localisation.{'\n\n'}

          <Text style={styles.policyHeading}>2. Utilisation des données</Text>{'\n\n'}
          Vos données sont utilisées uniquement pour le fonctionnement de l'application : mise en relation des conducteurs et passagers, gestion des trajets et communication.{'\n\n'}

          <Text style={styles.policyHeading}>3. Protection des données</Text>{'\n\n'}
          Nous mettons en œuvre des mesures de sécurité appropriées pour protéger vos données personnelles contre tout accès non autorisé.{'\n\n'}

          <Text style={styles.policyHeading}>4. Partage des données</Text>{'\n\n'}
          Vos données ne sont pas partagées avec des tiers sans votre consentement explicite, sauf si requis par la loi.{'\n\n'}

          <Text style={styles.policyHeading}>5. Vos droits</Text>{'\n\n'}
          Vous avez le droit d'accéder, de rectifier ou de supprimer vos données personnelles. Pour exercer ces droits, contactez-nous à privacy@nexdrive.fr.
        </Text>
      </ScrollView>

      <View style={styles.acceptContainer}>
        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => setAccepted(!accepted)}
        >
          <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
            {accepted && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.acceptText}>
            J'accepte la politique de confidentialité
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.continueButton,
            !accepted && styles.disabledButton
          ]}
          onPress={() => {
            if (profile === 'driver') {
              navigation.navigate('DriverSignup');
            } else {
              navigation.navigate('PassengerSignup');
            }
          }}
          disabled={!accepted}
        >
          <Text style={styles.continueButtonText}>Continuer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: gutter,
    ...contentWidthStyle
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    marginBottom: 20
  },
  backButton: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '600',
    marginRight: 20
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: 'bold'
  },
  policyContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow
  },
  policyHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary
  },
  policyText: {
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 24
  },
  acceptContainer: {
    marginBottom: 40
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 5,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkboxChecked: {
    backgroundColor: colors.primary
  },
  checkmark: {
    color: colors.textOnPrimary,
    fontSize: 18,
    fontWeight: 'bold'
  },
  acceptText: {
    color: colors.textPrimary,
    fontSize: 16
  },
  continueButton: {
    backgroundColor: colors.primary,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center'
  },
  disabledButton: {
    backgroundColor: '#CFCFCF'
  },
  continueButtonText: {
    color: colors.textOnPrimary,
    fontSize: 20,
    fontWeight: 'bold'
  }
});
