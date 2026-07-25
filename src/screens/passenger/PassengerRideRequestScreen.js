import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { alerts } from '../../components/alerts/alertBus';
import * as requests from '../../api/requests';
import { getUserId } from '../../utils/session';

export default function PassengerRideRequestScreen({ navigation }) {
  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [passengers, setPassengers] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmitRequest = async () => {
    if (!departure || !destination || !date) {
      alerts.error('Champs requis', 'Départ, destination et date sont obligatoires.');
      return;
    }

    // Récapitulatif énoncé à voix haute (le message d'alerte est lu par la voix).
    const summary = `Demande de trajet de ${departure} vers ${destination}, le ${date}. `
      + 'Votre demande a été envoyée, les conducteurs seront notifiés.';

    // Après la demande : écran de recherche (carte + voix) qui annonce
    // « Recherche d'un chauffeur pour <destination> ».
    const goToSearching = () =>
      navigation.navigate('Searching', {
        role: 'passenger',
        departure,
        destination,
        date,
        time,
      });

    try {
      setLoading(true);
      await requests.createRequest({
        passenger_id: getUserId(),
        departure,
        destination,
        date,
        time,
        passengers,
        notes,
      });
      await alerts.success('Demande envoyée', summary);
      goToSearching();
    } catch (e) {
      alerts.error('Envoi impossible', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Demander un trajet" onBack={() => navigation.goBack()} />

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ville de départ</Text>
            <TextInput
              style={styles.input}
              placeholder="Cocody"
              placeholderTextColor={colors.textSecondary}
              value={departure}
              onChangeText={setDeparture}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ville de destination</Text>
            <TextInput
              style={styles.input}
              placeholder="Plateau"
              placeholderTextColor={colors.textSecondary}
              value={destination}
              onChangeText={setDestination}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date</Text>
            <TextInput
              style={styles.input}
              placeholder="JJ/MM/AAAA"
              placeholderTextColor={colors.textSecondary}
              value={date}
              onChangeText={setDate}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Heure souhaitée</Text>
            <TextInput
              style={styles.input}
              placeholder="HH:MM"
              placeholderTextColor={colors.textSecondary}
              value={time}
              onChangeText={setTime}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nombre de passagers</Text>
            <TextInput
              style={styles.input}
              placeholder="2"
              placeholderTextColor={colors.textSecondary}
              value={passengers}
              onChangeText={setPassengers}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Remarques (optionnel)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Bagages volumineux, animaux, etc."
              placeholderTextColor={colors.textSecondary}
              value={notes}
              onChangeText={setNotes}
              multiline
            />
          </View>

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmitRequest} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.submitButtonText}>Envoyer la demande</Text>
            )}
          </TouchableOpacity>
        </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 25,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow
  },
  inputGroup: {
    marginBottom: 15
  },
  label: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8
  },
  input: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top'
  },
  submitButton: {
    backgroundColor: colors.primary,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10
  },
  submitButtonText: {
    color: colors.textOnPrimary,
    fontSize: 18,
    fontWeight: 'bold'
  }
});
