import React, { useCallback, useState } from 'react';
import {
  StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Image,
} from 'react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import * as paymentsApi from '../../api/payments';
import { PAYMENT_PROVIDERS } from '../../api/payments';
import { getUserId } from '../../utils/session';
import { speak } from '../../utils/voice';

const providerLabel = (key) =>
  PAYMENT_PROVIDERS.find((p) => p.key === key)?.label || key;

export default function PaymentMethodsScreen({ navigation }) {
  const [provider, setProvider] = useState('moov');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [methods, setMethods] = useState([]); // [{ id, provider, account_phone }]

  const load = useCallback(async () => {
    try {
      const res = await paymentsApi.listPaymentMethods({ user_id: getUserId() });
      setMethods(res.methods || []);
    } catch (e) {
      // silencieux : l'écran reste utilisable
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleSave = async () => {
    const account = phone.trim();
    if (account.length < 8) {
      alerts.error('Numéro invalide', 'Saisissez le numéro associé à votre compte mobile money.');
      return;
    }

    const label = providerLabel(provider);

    try {
      setSaving(true);
      await paymentsApi.savePaymentMethod({
        user_id: getUserId(),
        provider,
        account_phone: account,
      });
      setPhone('');
      await alerts.success('Moyen de paiement ajouté', `${label} enregistré sur le ${account}.`);
      load();
    } catch (e) {
      alerts.error('Enregistrement impossible', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (method) => {
    const confirmed = await alerts.confirm(
      'Supprimer',
      `Retirer ${providerLabel(method.provider)} (${method.account_phone}) ?`
    );
    if (!confirmed) return;

    try {
      await paymentsApi.deletePaymentMethod({ id: method.id, user_id: getUserId() });
      load();
    } catch (e) {
      alerts.error('Suppression impossible', e.message);
    }
  };

  const selected = PAYMENT_PROVIDERS.find((p) => p.key === provider);

  return (
    <Screen scroll>
      <ScreenHeader title="Modes de paiement" onBack={() => navigation.goBack()} />
        <Text style={styles.intro}>
          Choisissez votre opérateur mobile money pour payer (ou être payé pour) vos trajets.
        </Text>

        {/* Sélection de l'opérateur */}
        <View style={styles.providerRow}>
          {PAYMENT_PROVIDERS.map((p) => {
            const active = provider === p.key;
            return (
              <TouchableOpacity
                key={p.key}
                style={[styles.providerCard, active && { borderColor: p.color, backgroundColor: colors.primaryTint }]}
                onPress={() => { setProvider(p.key); speak(p.label); }}
              >
                <Image source={p.logo} style={styles.providerLogo} resizeMode="contain" />
                <Text style={[styles.providerLabel, active && { color: p.color }]}>{p.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Numéro {selected?.label}</Text>
        <TextInput
          style={styles.input}
          placeholder="+225 07 00 00 00 00"
          placeholderTextColor={colors.textSecondary}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color={colors.textOnPrimary} />
          ) : (
            <Text style={styles.saveButtonText}>Enregistrer ce moyen de paiement</Text>
          )}
        </TouchableOpacity>

        {/* Liste des moyens enregistrés */}
        {methods.length > 0 && (
          <View style={styles.listBlock}>
            <Text style={styles.listTitle}>Enregistrés</Text>
            {methods.map((m) => {
              const meta = PAYMENT_PROVIDERS.find((p) => p.key === m.provider);
              return (
                <View key={m.id} style={styles.methodCard}>
                  {meta?.logo ? (
                    <Image source={meta.logo} style={styles.methodLogo} resizeMode="contain" />
                  ) : (
                    <Text style={styles.methodEmoji}>💳</Text>
                  )}
                  <View style={styles.methodInfo}>
                    <Text style={styles.methodLabel}>{meta?.label || m.provider}</Text>
                    <Text style={styles.methodPhone}>{m.account_phone}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDelete(m)}>
                    <Text style={styles.methodDelete}>Retirer</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.textSecondary, fontSize: 14, marginBottom: 20, lineHeight: 20 },
  providerRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  providerCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    ...cardShadow,
  },
  providerLogo: { width: 54, height: 34, marginBottom: 8, borderRadius: 6 },
  providerLabel: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  label: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 10, padding: 14,
    fontSize: 16, color: colors.textPrimary, backgroundColor: colors.surfaceAlt,
  },
  saveButton: {
    marginTop: 20, backgroundColor: colors.primary, padding: 16,
    borderRadius: 12, alignItems: 'center',
  },
  saveButtonText: { color: colors.textOnPrimary, fontSize: 16, fontWeight: 'bold' },
  listBlock: { marginTop: 28 },
  listTitle: { fontSize: 16, fontWeight: 'bold', color: colors.textPrimary, marginBottom: 12 },
  methodCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 14, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  methodEmoji: { fontSize: 24, marginRight: 14 },
  methodLogo: { width: 44, height: 28, marginRight: 14, borderRadius: 5 },
  methodInfo: { flex: 1 },
  methodLabel: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  methodPhone: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  methodDelete: { color: colors.primary, fontWeight: '600', fontSize: 14 },
});
