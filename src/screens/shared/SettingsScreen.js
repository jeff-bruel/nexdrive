import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gutter, contentWidthStyle } from '../../theme/responsive';
import { colors, cardShadow } from '../../theme/colors';
import { isVoiceEnabled, setVoiceEnabled, speak } from '../../utils/voice';
import { alerts } from '../../components/alerts/alertBus';
import { clearSession } from '../../utils/session';

// Écran Paramètres partagé (conducteur & passager). Le réglage principal est
// l'activation des annonces vocales, appliqué globalement via utils/voice.
export default function SettingsScreen({ navigation }) {
  const [voiceOn, setVoiceOn] = useState(isVoiceEnabled());

  const toggleVoice = (value) => {
    setVoiceOn(value);
    setVoiceEnabled(value);
    if (value) speak('Annonces vocales activées');
  };

  const testVoice = () => {
    if (!voiceOn) {
      setVoiceOn(true);
      setVoiceEnabled(true);
    }
    speak('Bonjour, ceci est un test des annonces vocales NEXDRIVE.');
  };

  // Déconnexion accessible depuis les deux interfaces (conducteur et passager).
  const handleLogout = async () => {
    const confirmed = await alerts.confirm(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      { confirmText: 'Se déconnecter', cancelText: 'Annuler' }
    );
    if (!confirmed) return;
    clearSession();
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Paramètres</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Sons & voix</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Annonces vocales</Text>
              <Text style={styles.rowSubtitle}>
                Une voix annonce les actions (réservation confirmée, message reçu…)
                et récapitule vos recherches. Plus instructif qu'un simple bip.
              </Text>
            </View>
            <Switch
              value={voiceOn}
              onValueChange={toggleVoice}
              trackColor={{ false: colors.inputBorder, true: colors.primary }}
              thumbColor={colors.surface}
            />
          </View>

          <TouchableOpacity style={styles.testButton} onPress={testVoice}>
            <Text style={styles.testButtonText}>🔊 Tester la voix</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>
          Le réglage s'applique immédiatement dans toute l'application.
        </Text>

        <Text style={[styles.sectionTitle, styles.sectionSpaced]}>Compte</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>⏻ Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: gutter },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 20, marginBottom: 16 },
  backButton: { color: colors.primary, fontSize: 18, fontWeight: '600', marginRight: 20 },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: 'bold' },
  content: { paddingBottom: 30, ...contentWidthStyle },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10,
  },
  card: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowText: { flex: 1, marginRight: 12 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  rowSubtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 4, lineHeight: 18 },
  testButton: {
    marginTop: 16, backgroundColor: colors.surfaceAlt, borderRadius: 10,
    paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  testButtonText: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  hint: { fontSize: 13, color: colors.textSecondary, marginTop: 14, lineHeight: 18 },
  sectionSpaced: { marginTop: 28 },
  logoutButton: {
    backgroundColor: colors.primaryTint, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center',
    borderWidth: 1, borderColor: colors.primary,
  },
  logoutText: { color: colors.primary, fontSize: 16, fontWeight: 'bold' },
});
