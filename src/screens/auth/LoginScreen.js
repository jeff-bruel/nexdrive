import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs } from '../../theme/responsive';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { alerts } from '../../components/alerts/alertBus';
import PasswordInput from '../../components/PasswordInput';
import * as auth from '../../api/auth';
import { setSession } from '../../utils/session';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('passenger');
  const [loading, setLoading] = useState(false);

  const goToSpace = (userRole) => {
    navigation.reset({
      index: 0,
      routes: [{ name: userRole === 'driver' ? 'DriverTabs' : 'PassengerTabs' }],
    });
  };

  const handleLogin = async () => {
    if (!phone || !password) {
      alerts.error('Champs requis', 'Veuillez renseigner votre numéro et votre mot de passe.');
      return;
    }

    try {
      setLoading(true);

      // Passe par la couche API (HTTPS via API_BASE_URL, endpoint /api/auth/login.php).
      const data = await auth.login({ phone, password });

      setSession(data.user, data.token);
      await alerts.success('Connexion réussie', `Bienvenue ${data.user?.full_name || ''} !`);
      goToSpace(data.user?.role || role);
    } catch (e) {
      alerts.error('Échec de la connexion', e.message || 'Impossible de joindre le serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Connexion" onBack={() => navigation.goBack()} />

      <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Je me connecte en tant que</Text>
            <View style={styles.roleSelector}>
              <TouchableOpacity
                style={[styles.roleOption, role === 'passenger' && styles.roleOptionActive]}
                onPress={() => setRole('passenger')}
              >
                <Text style={[styles.roleText, role === 'passenger' && styles.roleTextActive]}>
                  Passager
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.roleOption, role === 'driver' && styles.roleOptionActive]}
                onPress={() => setRole('driver')}
              >
                <Text style={[styles.roleText, role === 'driver' && styles.roleTextActive]}>
                  Conducteur
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Numéro de téléphone</Text>
            <TextInput
              style={styles.input}
              placeholder="+225 07 87 19 80 45"
              placeholderTextColor={colors.textSecondary}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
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

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.loginButtonText}>Se connecter</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('ProfileChoice')}>
            <Text style={styles.secondaryText}>Pas encore de compte ? Créer un compte</Text>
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
    ...cardShadow,
  },
  inputGroup: {
    marginBottom: vs(18),
  },
  label: {
    color: colors.textPrimary,
    fontSize: font(15),
    fontWeight: '600',
    marginBottom: vs(8),
  },
  input: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: ms(10),
    padding: ms(14),
    fontSize: font(15),
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
  },
  roleSelector: {
    flexDirection: 'row',
    gap: ms(10),
  },
  roleOption: {
    flex: 1,
    paddingVertical: ms(12),
    paddingHorizontal: ms(6),
    borderRadius: ms(10),
    borderWidth: 1,
    borderColor: colors.inputBorder,
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  roleOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleText: {
    fontSize: font(15),
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  roleTextActive: {
    color: colors.textOnPrimary,
  },
  loginButton: {
    backgroundColor: colors.primary,
    padding: ms(18),
    borderRadius: ms(15),
    alignItems: 'center',
    marginTop: vs(10),
  },
  loginButtonText: {
    color: colors.textOnPrimary,
    fontSize: font(17),
    fontWeight: 'bold',
  },
  secondaryText: {
    color: colors.primary,
    textAlign: 'center',
    marginTop: vs(20),
    fontSize: font(15),
    fontWeight: '600',
  },
});
