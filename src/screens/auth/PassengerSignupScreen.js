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

export default function PassengerSignupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const goToApp = () => {
    navigation.reset({ index: 0, routes: [{ name: 'PassengerTabs' }] });
  };

  const handleSignup = async () => {
    if (!name || !phone || !password) {
      alerts.error('Champs requis', 'Nom, numéro de téléphone et mot de passe sont obligatoires.');
      return;
    }

    try {
      setLoading(true);
      const data = await auth.register({ full_name: name, email, phone, password, role: 'passenger' });
      setSession(data.user, data.token);
      await alerts.success('Inscription réussie', 'Bienvenue passager !');
      goToApp();
    } catch (e) {
      alerts.error('Échec de l\'inscription', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Inscription Passager" onBack={() => navigation.goBack()} />

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nom complet</Text>
            <TextInput
              style={styles.input}
              placeholder="AGAH BRUEL"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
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
            <Text style={styles.label}>Mot de passe</Text>
            <PasswordInput
              style={styles.input}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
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
  inputGroup: {
    marginBottom: vs(18)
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
    marginTop: vs(10)
  },
  signupButtonText: {
    color: colors.textOnPrimary,
    fontSize: font(19),
    fontWeight: 'bold'
  }
});
