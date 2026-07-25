import React, { useCallback, useState } from 'react';
import {
  StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList,
} from 'react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import * as emergencyApi from '../../api/emergency';
import { getUserId } from '../../utils/session';

export default function EmergencyContactsScreen({ navigation }) {
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await emergencyApi.listEmergencyContacts({ user_id: getUserId() });
      setContacts(res.contacts || []);
    } catch (e) {
      alerts.error('Chargement impossible', e.message);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleAdd = async () => {
    const n = name.trim();
    const p = phone.trim();
    if (!n || !p) {
      alerts.info('Champs requis', 'Renseignez le nom et le téléphone.');
      return;
    }
    if (contacts.length >= 5) {
      alerts.info('Limite atteinte', 'Vous pouvez enregistrer 5 contacts maximum.');
      return;
    }
    setBusy(true);
    try {
      await emergencyApi.createEmergencyContact({ user_id: getUserId(), name: n, phone: p });
      setName('');
      setPhone('');
      await load();
    } catch (e) {
      alerts.error('Ajout impossible', e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (contact) => {
    const ok = await alerts.confirm('Supprimer', `Supprimer ${contact.name} ?`);
    if (!ok) return;
    try {
      await emergencyApi.deleteEmergencyContact({ user_id: getUserId(), contact_id: contact.id });
      await load();
    } catch (e) {
      alerts.error('Suppression impossible', e.message);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.name}</Text>
        <Text style={styles.contactPhone}>{item.phone}</Text>
      </View>
      <TouchableOpacity onPress={() => handleDelete(item)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={styles.delete}>Supprimer</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Screen>
      <ScreenHeader title="Contacts d'urgence" onBack={() => navigation.goBack()} />

      <Text style={styles.intro}>
        En cas d'urgence, le bouton SOS partagera votre position en direct avec ces personnes.
      </Text>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Nom du contact"
          placeholderTextColor={colors.textSecondary}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Téléphone (+225…)"
          placeholderTextColor={colors.textSecondary}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <TouchableOpacity style={[styles.addButton, busy && styles.addDisabled]} onPress={handleAdd} disabled={busy}>
          <Text style={styles.addButtonText}>Ajouter le contact</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={contacts}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>Aucun contact enregistré.</Text>}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.textSecondary, fontSize: 14, marginBottom: 16, lineHeight: 20 },
  form: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 20,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  input: {
    borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 10, padding: 14,
    fontSize: 15, color: colors.textPrimary, backgroundColor: colors.surfaceAlt, marginBottom: 12,
  },
  addButton: { backgroundColor: colors.primary, padding: 15, borderRadius: 10, alignItems: 'center' },
  addDisabled: { opacity: 0.6 },
  addButtonText: { color: colors.textOnPrimary, fontSize: 16, fontWeight: 'bold' },
  listContent: { paddingBottom: 30 },
  emptyText: { color: colors.textSecondary, fontSize: 15, textAlign: 'center', marginTop: 20 },
  contactCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 12, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.border,
  },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  contactPhone: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  delete: { color: colors.primary, fontWeight: '600', fontSize: 14 },
});
