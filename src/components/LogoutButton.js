import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { alerts } from './alerts/alertBus';
import { clearSession } from '../utils/session';

// Bouton de déconnexion réutilisable (conducteur et passager). Vide la session
// puis renvoie à l'écran d'accueil en réinitialisant la pile de navigation, afin
// qu'un retour arrière ne ramène pas dans l'application connectée.
export default function LogoutButton({ style }) {
  const navigation = useNavigation();

  const handleLogout = async () => {
    const confirmed = await alerts.confirm(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      { confirmText: 'Se déconnecter', cancelText: 'Annuler' }
    );
    if (!confirmed) return;
    clearSession();
    // Depuis un onglet, la réinitialisation vise la pile racine (qui contient « Welcome »).
    const root = navigation.getParent() || navigation;
    root.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  return (
    <TouchableOpacity style={[styles.button, style]} onPress={handleLogout} activeOpacity={0.7}>
      <Text style={styles.text}>⏻ Déconnexion</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  text: { color: colors.primary, fontSize: 13, fontWeight: '700' },
});
