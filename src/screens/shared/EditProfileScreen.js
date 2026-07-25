import React, { useState } from 'react';
import {
  StyleSheet, View, Text, TextInput, TouchableOpacity, Image, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, cardShadow } from '../../theme/colors';
import { ms } from '../../theme/responsive';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { alerts } from '../../components/alerts/alertBus';
import * as profileApi from '../../api/profile';
import { getUserId, updateSessionUser } from '../../utils/session';

// Écran d'édition du profil, partagé conducteur & passager.
// Les valeurs initiales arrivent via route.params ; la sauvegarde appelle
// l'endpoint profil et téléverse la photo choisie.
export default function EditProfileScreen({ navigation, route }) {
  const params = route?.params || {};
  const isDriver = params.role === 'driver';

  const [name, setName] = useState(params.name || '');
  const [email, setEmail] = useState(params.email || '');
  const [phone, setPhone] = useState(params.phone || '');
  const [car, setCar] = useState(params.car || '');
  const [plate, setPlate] = useState(params.plate || '');
  const [photo, setPhoto] = useState(params.photo || null); // { uri, ... } ou url
  const [saving, setSaving] = useState(false);

  // Source de l'avatar : photo choisie (uri) sinon logo par défaut.
  const photoUri = typeof photo === 'string' ? photo : photo?.uri;
  const avatarSource = photoUri ? { uri: photoUri } : require('../../../assets/logo.png');

  const handlePickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      alerts.info('Autorisation requise', 'Autorisez l\'accès aux photos pour choisir une photo de profil.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (result.canceled) return;
    setPhoto(result.assets[0]);
  };

  const handleSave = async () => {
    if (!name.trim() || !email.trim()) {
      alerts.error('Champs requis', 'Le nom et l\'e-mail sont obligatoires.');
      return;
    }

    try {
      setSaving(true);
      const userId = getUserId();
      // Envoie d'abord la nouvelle photo si l'utilisateur en a choisi une.
      if (photo?.uri) {
        await profileApi.uploadProfilePhoto({ user_id: userId, asset: photo });
      }
      await profileApi.updateProfile({
        user_id: userId,
        full_name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        ...(isDriver ? { car: car.trim(), plate: plate.trim() } : {}),
      });
      // Répercute la mise à jour dans la session courante.
      updateSessionUser({ full_name: name.trim(), email: email.trim(), phone: phone.trim() });
      await alerts.success('Profil enregistré', `Vos informations ont été mises à jour, ${name.trim()}.`);
      navigation.goBack();
    } catch (e) {
      alerts.error('Enregistrement impossible', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader title="Modifier mon profil" onBack={() => navigation.goBack()} />
        <View style={styles.avatarBlock}>
          <Image source={avatarSource} style={styles.avatar} />
          <TouchableOpacity style={styles.photoButton} onPress={handlePickPhoto}>
            <Text style={styles.photoButtonText}>📷 {photoUri ? 'Changer la photo' : 'Ajouter une photo'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Nom complet</Text>
          <TextInput
            style={styles.input}
            placeholder="Votre nom"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="vous@email.com"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Téléphone</Text>
          <TextInput
            style={styles.input}
            placeholder="+225 07 00 00 00 00"
            placeholderTextColor={colors.textSecondary}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          {isDriver && (
            <>
              <Text style={styles.label}>Véhicule</Text>
              <TextInput
                style={styles.input}
                placeholder="Toyota Corolla"
                placeholderTextColor={colors.textSecondary}
                value={car}
                onChangeText={setCar}
              />

              <Text style={styles.label}>Immatriculation</Text>
              <TextInput
                style={styles.input}
                placeholder="AB-123-CD"
                placeholderTextColor={colors.textSecondary}
                value={plate}
                onChangeText={setPlate}
                autoCapitalize="characters"
              />
            </>
          )}

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.saveButtonText}>Enregistrer</Text>
            )}
          </TouchableOpacity>
        </View>
    </Screen>
  );
}

const AVATAR = ms(100);

const styles = StyleSheet.create({
  content: { paddingBottom: 40 },
  avatarBlock: { alignItems: 'center', marginBottom: 20 },
  avatar: {
    width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2,
    marginBottom: 8, backgroundColor: colors.surfaceAlt,
  },
  photoButton: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999,
    borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.primaryTint,
  },
  photoButtonText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  form: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  label: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', marginBottom: 8, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 10, padding: 14,
    fontSize: 15, color: colors.textPrimary, backgroundColor: colors.surfaceAlt,
  },
  saveButton: {
    marginTop: 24, backgroundColor: colors.primary, padding: 16,
    borderRadius: 12, alignItems: 'center',
  },
  saveButtonText: { color: colors.textOnPrimary, fontSize: 16, fontWeight: 'bold' },
});
