import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Linking } from 'react-native';
import { colors } from '../theme/colors';
import { alerts } from './alerts/alertBus';
import { formatPhone } from '../utils/format';

// Bloc « contacter le conducteur » affiché au passager une fois sa place réservée :
// le numéro de téléphone du chauffeur + deux actions, Appeler et Message.
export default function DriverContactCard({ name, phone, onMessage, style }) {
  const pretty = formatPhone(phone);

  const handleCall = async () => {
    if (!phone) {
      alerts.info('Numéro indisponible', "Le conducteur n'a pas encore renseigné son numéro.");
      return;
    }
    const url = `tel:${String(phone).replace(/\s/g, '')}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) throw new Error('unsupported');
      await Linking.openURL(url);
    } catch (e) {
      alerts.error('Appel impossible', `Composez le ${pretty} depuis votre téléphone.`);
    }
  };

  return (
    <View style={[styles.card, style]}>
      <Text style={styles.caption}>Votre conducteur</Text>
      <Text style={styles.name}>{name || 'Conducteur'}</Text>
      <Text style={styles.phone}>{pretty || 'Numéro non renseigné'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.callButton} onPress={handleCall}>
          <Text style={styles.callText}>📞 Appeler</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.messageButton} onPress={onMessage}>
          <Text style={styles.messageText}>💬 Message</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primaryTint,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 16,
  },
  caption: {
    fontSize: 12, fontWeight: '700', color: colors.primary,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  name: { fontSize: 17, fontWeight: 'bold', color: colors.textPrimary, marginTop: 6 },
  phone: { fontSize: 20, fontWeight: 'bold', color: colors.primary, marginTop: 2, letterSpacing: 0.5 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  callButton: {
    flex: 1, backgroundColor: colors.primary, borderRadius: 10,
    paddingVertical: 13, alignItems: 'center',
  },
  callText: { color: colors.textOnPrimary, fontSize: 15, fontWeight: 'bold' },
  messageButton: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 10,
    paddingVertical: 13, alignItems: 'center',
    borderWidth: 1, borderColor: colors.primary,
  },
  messageText: { color: colors.primary, fontSize: 15, fontWeight: 'bold' },
});
