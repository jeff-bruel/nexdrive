import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs } from '../../theme/responsive';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { alerts } from '../../components/alerts/alertBus';
import * as rides from '../../api/rides';
import { getUserId } from '../../utils/session';
import DateTimeField from '../../components/DateTimeField';
import { toApiDate, toApiTime, formatDateLong, formatTimeShort } from '../../utils/format';

export default function PublishRideScreen({ navigation }) {
  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  // Date et heure sont des objets Date choisis dans le calendrier / l'horloge.
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [price, setPrice] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');
  const [loading, setLoading] = useState(false);

  // On ne peut pas publier un trajet dans le passé.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handlePublish = async () => {
    if (!departure || !destination || !date || !time) {
      alerts.error('Champs requis', 'Départ, destination, date et heure sont obligatoires.');
      return;
    }

    const apiDate = toApiDate(date);
    const apiTime = toApiTime(time);
    const readableDate = formatDateLong(date);
    const readableTime = formatTimeShort(time);

    // Récapitulatif énoncé à voix haute (le message d'alerte est lu par la voix).
    const pricePart = price ? `, ${price} francs CFA` : '';
    const summary = `Trajet de ${departure} vers ${destination}, le ${readableDate} à ${readableTime}`
      + `${pricePart}, publié avec succès.`;

    // Après publication : on bascule sur l'écran de recherche (carte + voix)
    // qui annonce « Nous sommes à la recherche d'un passager pour l'itinéraire… ».
    const goToSearching = () =>
      navigation.navigate('Searching', {
        role: 'driver',
        departure,
        destination,
        date: readableDate,
        time: readableTime,
      });

    try {
      setLoading(true);
      await rides.publishRide({
        driver_id: getUserId(),
        departure,
        destination,
        date: apiDate,
        time: apiTime,
        price,
        seats: seatsAvailable,
      });
      await alerts.success('Trajet publié', summary);
      goToSearching();
    } catch (e) {
      alerts.error('Publication impossible', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Publier un trajet" onBack={() => navigation.goBack()} />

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

          <DateTimeField
            label="Date du trajet"
            mode="date"
            value={date}
            onChange={setDate}
            minimumDate={today}
            placeholder="Ouvrir le calendrier"
          />

          <DateTimeField
            label="Heure de départ"
            mode="time"
            value={time}
            onChange={setTime}
            placeholder="Choisir l'heure"
          />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Prix par passager (FCFA)</Text>
            <TextInput
              style={styles.input}
              placeholder="1500"
              placeholderTextColor={colors.textSecondary}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Places disponibles</Text>
            <TextInput
              style={styles.input}
              placeholder="4"
              placeholderTextColor={colors.textSecondary}
              value={seatsAvailable}
              onChangeText={setSeatsAvailable}
              keyboardType="numeric"
            />
          </View>

          <TouchableOpacity style={styles.publishButton} onPress={handlePublish} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.publishButtonText}>Publier le trajet</Text>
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
    marginBottom: vs(15)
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
  publishButton: {
    backgroundColor: colors.primary,
    padding: ms(18),
    borderRadius: ms(15),
    alignItems: 'center',
    marginTop: vs(10)
  },
  publishButtonText: {
    color: colors.textOnPrimary,
    fontSize: font(17),
    fontWeight: 'bold'
  }
});
