import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs } from '../../theme/responsive';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';

const profiles = [
  { id: 'driver', title: 'Conducteur', description: 'Proposez vos trajets et gagnez de l\'argent', icon: '🚗' },
  { id: 'passenger', title: 'Passager', description: 'Trouvez des trajets et économisez', icon: '👤' }
];

export default function ProfileChoiceScreen({ navigation }) {
  const [selectedProfile, setSelectedProfile] = useState(null);

  const handleContinue = () => {
    if (selectedProfile) {
      navigation.navigate('PrivacyPolicy', { profile: selectedProfile });
    }
  };

  return (
    <Screen scroll keyboard={false} contentContainerStyle={styles.scroll}>
      <ScreenHeader title="Choisissez votre profil" onBack={() => navigation.goBack()} />

      <View style={styles.profilesContainer}>
        {profiles.map((profile) => (
          <TouchableOpacity
            key={profile.id}
            style={[
              styles.profileCard,
              selectedProfile === profile.id && styles.selectedCard
            ]}
            onPress={() => setSelectedProfile(profile.id)}
          >
            <Text style={styles.profileIcon}>{profile.icon}</Text>
            <Text style={styles.profileTitle}>{profile.title}</Text>
            <Text style={styles.profileDescription}>{profile.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[
          styles.continueButton,
          !selectedProfile && styles.disabledButton
        ]}
        onPress={handleContinue}
        disabled={!selectedProfile}
      >
        <Text style={styles.continueButtonText}>Continuer</Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: vs(30)
  },
  profilesContainer: {
    // flexGrow (et non flex) : le bloc occupe la place libre mais ne se
    // comprime pas quand le contenu dépasse — il défile.
    flexGrow: 1,
    justifyContent: 'center',
    gap: vs(20),
    paddingVertical: vs(10)
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: ms(20),
    padding: ms(26),
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    ...cardShadow
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint
  },
  profileIcon: {
    fontSize: font(54),
    marginBottom: vs(12)
  },
  profileTitle: {
    color: colors.primary,
    fontSize: font(23),
    fontWeight: 'bold',
    marginBottom: vs(8)
  },
  profileDescription: {
    color: colors.textSecondary,
    fontSize: font(15),
    textAlign: 'center'
  },
  continueButton: {
    backgroundColor: colors.primary,
    paddingVertical: ms(18),
    borderRadius: ms(15),
    alignItems: 'center',
    marginTop: vs(20)
  },
  disabledButton: {
    backgroundColor: '#CFCFCF'
  },
  continueButtonText: {
    color: colors.textOnPrimary,
    fontSize: font(19),
    fontWeight: 'bold'
  }
});
