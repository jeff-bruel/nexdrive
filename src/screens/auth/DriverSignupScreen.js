import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { font, ms, vs } from '../../theme/responsive';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import PasswordInput from '../../components/PasswordInput';
import * as auth from '../../api/auth';
import { setSession } from '../../utils/session';

export default function DriverSignupScreen({ navigation }) {
  // User fields
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Driver profile fields (KYC & Permis)
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseDate, setLicenseDate] = useState(''); // Format: AAAA-MM-JJ

  // Vehicle fields
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [color, setColor] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');

  // Insurance fields
  const [insuranceCompany, setInsuranceCompany] = useState('');
  const [insurancePolicy, setInsurancePolicy] = useState('');
  const [insuranceExpiry, setInsuranceExpiry] = useState(''); // Format: AAAA-MM-JJ

  const [loading, setLoading] = useState(false);

  const goToApp = () => {
    navigation.reset({ index: 0, routes: [{ name: 'DriverTabs' }] });
  };

  const handleSignup = async () => {
    if (!lastName || !firstName || !phone || !password || !licenseNumber || !plateNumber) {
      alerts.error('Champs requis', 'Veuillez remplir tous les champs obligatoires (Nom, Prénom, Téléphone, Mot de passe, Permis, Immatriculation).');
      return;
    }

    try {
      setLoading(true);

      // On passe par la couche API (HTTPS + noms de champs attendus par register.php).
      const data = await auth.register({
        full_name: `${firstName} ${lastName}`.trim(),
        email,
        phone,
        password,
        role: 'driver',
        license_number: licenseNumber,
        brand,
        model,
        plate_number: plateNumber,
        color: color || 'Blanc',
        seats: seatsAvailable || '4',
      });

      setSession(data.user, data.token);

      // Propose d'envoyer les documents pour la vérification KYC.
      const upload = await alerts.confirm(
        'Inscription réussie',
        'Bienvenue conducteur ! Souhaitez-vous envoyer vos documents (permis, carte grise, assurance) pour faire vérifier votre profil ?',
        { confirmText: 'Envoyer mes documents', cancelText: 'Plus tard' }
      );
      goToApp();
      if (upload) navigation.navigate('Documents');
    } catch (e) {
      alerts.error("Échec de l'inscription", e.message || 'Impossible de joindre le serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Inscription Conducteur" onBack={() => navigation.goBack()} />

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>1. Informations personnelles</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nom</Text>
            <TextInput
              style={styles.input}
              placeholder="Doe"
              placeholderTextColor={colors.textSecondary}
              value={lastName}
              onChangeText={setLastName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Prénom</Text>
            <TextInput
              style={styles.input}
              placeholder="John"
              placeholderTextColor={colors.textSecondary}
              value={firstName}
              onChangeText={setFirstName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="john@example.com"
              placeholderTextColor={colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Téléphone</Text>
            <TextInput
              style={styles.input}
              placeholder="+225 0787198045"
              placeholderTextColor={colors.textSecondary}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mot de passe</Text>
            <PasswordInput
              style={styles.input}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <Text style={styles.sectionTitle}>2. Informations conducteur & Permis</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Numéro de permis</Text>
            <TextInput
              style={styles.input}
              placeholder="CI-0123-4567"
              placeholderTextColor={colors.textSecondary}
              value={licenseNumber}
              onChangeText={setLicenseNumber}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date d'obtention du permis (AAAA-MM-JJ)</Text>
            <TextInput
              style={styles.input}
              placeholder="2018-05-12"
              placeholderTextColor={colors.textSecondary}
              value={licenseDate}
              onChangeText={setLicenseDate}
            />
          </View>

          <Text style={styles.sectionTitle}>3. Informations Véhicule</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Marque</Text>
            <TextInput
              style={styles.input}
              placeholder="Toyota"
              placeholderTextColor={colors.textSecondary}
              value={brand}
              onChangeText={setBrand}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Modèle</Text>
            <TextInput
              style={styles.input}
              placeholder="Corolla"
              placeholderTextColor={colors.textSecondary}
              value={model}
              onChangeText={setModel}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Année du véhicule</Text>
            <TextInput
              style={styles.input}
              placeholder="2021"
              placeholderTextColor={colors.textSecondary}
              value={vehicleYear}
              onChangeText={setVehicleYear}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Plaque d'immatriculation</Text>
            <TextInput
              style={styles.input}
              placeholder="1234 AB 01"
              placeholderTextColor={colors.textSecondary}
              value={plateNumber}
              onChangeText={setPlateNumber}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Couleur</Text>
            <TextInput
              style={styles.input}
              placeholder="Noir"
              placeholderTextColor={colors.textSecondary}
              value={color}
              onChangeText={setColor}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nombre de places disponibles</Text>
            <TextInput
              style={styles.input}
              placeholder="4"
              placeholderTextColor={colors.textSecondary}
              value={seatsAvailable}
              onChangeText={setSeatsAvailable}
              keyboardType="numeric"
            />
          </View>

          <Text style={styles.sectionTitle}>4. Assurance du Véhicule</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Compagnie d'assurance</Text>
            <TextInput
              style={styles.input}
              placeholder="NSIA / Saham / Allianz"
              placeholderTextColor={colors.textSecondary}
              value={insuranceCompany}
              onChangeText={setInsuranceCompany}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Numéro de police d'assurance</Text>
            <TextInput
              style={styles.input}
              placeholder="POL-98765432"
              placeholderTextColor={colors.textSecondary}
              value={insurancePolicy}
              onChangeText={setInsurancePolicy}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date d'expiration de l'assurance (AAAA-MM-JJ)</Text>
            <TextInput
              style={styles.input}
              placeholder="2027-12-31"
              placeholderTextColor={colors.textSecondary}
              value={insuranceExpiry}
              onChangeText={setInsuranceExpiry}
            />
          </View>

          <TouchableOpacity style={styles.signupButton} onPress={handleSignup} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.signupButtonText}>S'inscrire</Text>
            )}
          </TouchableOpacity>
        </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    backgroundColor: colors.surface,
    borderRadius: ms(20),
    padding: ms(22),
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow
  },
  sectionTitle: {
    fontSize: font(17),
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: vs(15),
    marginTop: vs(15)
  },
  inputGroup: {
    marginBottom: vs(15)
  },
  label: {
    color: colors.textPrimary,
    fontSize: font(15),
    fontWeight: '600',
    marginBottom: vs(8)
  },
  input: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: ms(10),
    padding: ms(14),
    fontSize: font(15),
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt
  },
  signupButton: {
    backgroundColor: colors.primary,
    padding: ms(18),
    borderRadius: ms(15),
    alignItems: 'center',
    marginTop: vs(20)
  },
  signupButtonText: {
    color: colors.textOnPrimary,
    fontSize: font(17),
    fontWeight: 'bold'
  }
});
