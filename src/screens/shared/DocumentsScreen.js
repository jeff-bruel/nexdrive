import React, { useCallback, useState } from 'react';
import {
  StyleSheet, View, Text, TouchableOpacity, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gutter, contentWidthStyle } from '../../theme/responsive';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import * as documentsApi from '../../api/documents';
import { getUserId } from '../../utils/session';

const DOC_TYPES = [
  { key: 'id_card', label: 'Pièce d\'identité' },
  { key: 'license', label: 'Permis de conduire' },
  { key: 'registration', label: 'Carte grise' },
  { key: 'insurance', label: 'Attestation d\'assurance' },
];

const STATUS_META = {
  approved: { label: 'Vérifié', style: 'badgeGreen' },
  pending: { label: 'En attente', style: 'badgeAmber' },
  rejected: { label: 'Rejeté', style: 'badgeRed' },
};

export default function DocumentsScreen({ navigation }) {
  // Map type -> statut connu.
  const [byType, setByType] = useState({});
  const [uploading, setUploading] = useState(null); // type en cours

  const load = useCallback(async () => {
    try {
      const res = await documentsApi.listDocuments({ user_id: getUserId() });
      const map = {};
      (res.documents || []).forEach((d) => { map[d.type] = d.status; });
      setByType(map);
    } catch (e) {
      // silencieux : l'écran reste utilisable
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const pickAndUpload = async (type) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      alerts.info('Autorisation requise', 'Autorisez l\'accès aux photos pour envoyer un document.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.7,
    });
    if (result.canceled) return;

    const asset = result.assets[0];

    setUploading(type);
    try {
      await documentsApi.uploadDocument({ user_id: getUserId(), type, asset });
      setByType((prev) => ({ ...prev, [type]: 'pending' }));
      await alerts.success('Document envoyé', 'Il sera vérifié par notre équipe.');
    } catch (e) {
      alerts.error('Envoi impossible', e.message);
    } finally {
      setUploading(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mes documents</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.intro}>
          Envoyez vos documents pour faire vérifier votre profil. Formats acceptés :
          JPEG, PNG, WebP ou PDF (5 Mo max).
        </Text>

        {DOC_TYPES.map((doc) => {
          const status = byType[doc.key];
          const meta = status ? STATUS_META[status] : null;
          const busy = uploading === doc.key;
          return (
            <View key={doc.key} style={styles.docCard}>
              <View style={styles.docInfo}>
                <Text style={styles.docLabel}>{doc.label}</Text>
                {meta ? (
                  <View style={[styles.badge, styles[meta.style]]}>
                    <Text style={styles.badgeText}>{meta.label}</Text>
                  </View>
                ) : (
                  <Text style={styles.notSent}>Non envoyé</Text>
                )}
              </View>
              <TouchableOpacity
                style={[styles.uploadButton, busy && styles.uploadDisabled]}
                onPress={() => pickAndUpload(doc.key)}
                disabled={busy}
              >
                {busy ? (
                  <ActivityIndicator color={colors.textOnPrimary} />
                ) : (
                  <Text style={styles.uploadButtonText}>
                    {status ? 'Remplacer' : 'Envoyer'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: gutter },
  scrollContent: { flexGrow: 1, paddingBottom: 40, ...contentWidthStyle },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 20, marginBottom: 16 },
  backButton: { color: colors.primary, fontSize: 18, fontWeight: '600', marginRight: 20 },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: 'bold' },
  intro: { color: colors.textSecondary, fontSize: 14, marginBottom: 20, lineHeight: 20 },
  docCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 14, padding: 18, marginBottom: 12,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  docInfo: { flex: 1 },
  docLabel: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 6 },
  notSent: { fontSize: 13, color: colors.textSecondary },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeGreen: { backgroundColor: '#E7F6EE' },
  badgeAmber: { backgroundColor: '#FCF3E3' },
  badgeRed: { backgroundColor: colors.primaryTint },
  uploadButton: {
    backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 12,
    borderRadius: 10, minWidth: 100, alignItems: 'center',
  },
  uploadDisabled: { opacity: 0.6 },
  uploadButtonText: { color: colors.textOnPrimary, fontSize: 15, fontWeight: 'bold' },
});
