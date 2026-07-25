import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Modal, Image } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs, maxContentWidth } from '../../theme/responsive';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { alerts } from '../../components/alerts/alertBus';
import * as ridesApi from '../../api/rides';
import * as bookings from '../../api/bookings';
import { PAYMENT_PROVIDERS } from '../../api/payments';
import { getUserId } from '../../utils/session';
import { speak } from '../../utils/voice';
import StarRating from '../../components/StarRating';
import DateTimeField from '../../components/DateTimeField';
import DriverContactCard from '../../components/DriverContactCard';
import { toApiDate, formatDateLong } from '../../utils/format';

const providerLabel = (key) => PAYMENT_PROVIDERS.find((p) => p.key === key)?.label || key;

export default function SearchRideScreen({ navigation }) {
  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  // Date choisie dans le calendrier (null = toutes les dates).
  const [date, setDate] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filtres avancés
  const [showFilters, setShowFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState('');
  const [minSeats, setMinSeats] = useState('');
  const [minRating, setMinRating] = useState(0); // 0 = toutes
  const [sort, setSort] = useState('date'); // date | price | rating

  // Paiement au moment de réserver : choix de l'opérateur mobile money.
  const [paymentRide, setPaymentRide] = useState(null); // trajet en attente de paiement
  const [payingProvider, setPayingProvider] = useState(null); // opérateur en cours

  // Trajet réservé : on montre au passager le numéro du chauffeur (appel / message).
  const [bookedRide, setBookedRide] = useState(null);

  const priceOf = (r) => Number.parseFloat(String(r.price).replace(/[^\d.]/g, '')) || 0;

  // On ne recherche pas de trajet dans le passé.
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  // Normalise un trajet renvoyé par l'API vers la forme attendue par les cartes.
  const normalize = (r) => ({
    id: r.id,
    driverId: r.driver_id ?? r.driverId,
    driverName: r.driver_name || r.driverName,
    driverPhone: r.driver_phone || r.driverPhone || '',
    rating: r.rating_avg != null ? Number(r.rating_avg) : (r.rating ?? 0),
    car: [r.brand, r.model].filter(Boolean).join(' ') || r.car || '',
    departure: r.departure,
    destination: r.destination,
    date: r.ride_date || r.date,
    time: r.ride_time || r.time,
    price: r.price != null ? `${r.price} FCFA` : (r.price || ''),
    seats: r.seats_available ?? r.seats,
  });

  // Phrase vocale récapitulant les critères saisis.
  const searchSummary = () => {
    const dep = departure.trim() || 'départ non précisé';
    const dest = destination.trim() || 'destination non précisée';
    const when = date ? `, le ${formatDateLong(date)}` : '';
    return `Recherche d'un trajet de ${dep} vers ${dest}${when}.`;
  };

  // Phrase vocale annonçant les résultats trouvés.
  const resultsSummary = (list) => {
    if (list.length === 0) return 'Aucun trajet trouvé pour cette recherche.';
    const n = list.length;
    const cheapest = list.reduce((a, b) => (priceOf(b) < priceOf(a) ? b : a), list[0]);
    const price = priceOf(cheapest);
    return `${n} trajet${n > 1 ? 's' : ''} trouvé${n > 1 ? 's' : ''}. `
      + `Le moins cher est à ${price} francs CFA avec ${cheapest.driverName}.`;
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      // On énonce d'abord les critères ; la latence réseau laisse la phrase se terminer.
      speak(searchSummary());
      const data = await ridesApi.searchRides({
        departure, destination,
        date: date ? toApiDate(date) : '',
        maxPrice: maxPrice || undefined,
        minSeats: minSeats || undefined,
        minRating: minRating || undefined,
        sort,
      });
      const results = (data.rides || []).map(normalize);
      setSearchResults(results);
      speak(resultsSummary(results));
    } catch (e) {
      alerts.error('Recherche impossible', e.message);
    } finally {
      setLoading(false);
    }
  };

  // Étape 1 : le passager choisit d'abord son moyen de paiement.
  const handleBookRide = (ride) => {
    setPaymentRide(ride);
  };

  // Étape 2 : paiement avec l'opérateur choisi puis réservation.
  const confirmPayment = async (provider) => {
    const ride = paymentRide;
    if (!ride) return;

    setPayingProvider(provider);
    try {
      await bookings.createBooking({
        ride_id: ride.id,
        passenger_id: getUserId(),
        seats: 1,
        payment_method: provider,
      });
    } catch (e) {
      setPayingProvider(null);
      alerts.error('Réservation impossible', e.message);
      return;
    }
    setPayingProvider(null);
    setPaymentRide(null);

    // Annonce vocale du paiement + confirmation.
    speak(
      `Paiement de ${ride.price} par ${providerLabel(provider)}. `
        + `Réservation confirmée avec ${ride.driverName}. `
        + 'Vous pouvez maintenant l\'appeler ou lui envoyer un message.'
    );

    // L'alerte "success" joue automatiquement le son de succès.
    await alerts.success(
      'Réservation confirmée',
      `Payé avec ${providerLabel(provider)}. Votre place est réservée avec ${ride.driverName} !`
    );

    // Puis on affiche les coordonnées du conducteur (appel / message).
    setBookedRide(ride);
  };

  const handleContact = (ride) => {
    if (!ride.driverId) {
      alerts.info('Indisponible', 'Conducteur introuvable pour cette conversation.');
      return;
    }
    navigation.navigate('Chat', { otherId: ride.driverId, otherName: ride.driverName, rideId: ride.id });
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Rechercher un trajet" onBack={() => navigation.goBack()} />

        <View style={styles.searchForm}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Départ</Text>
            <TextInput
              style={styles.input}
              placeholder="Ville de départ"
              placeholderTextColor={colors.textSecondary}
              value={departure}
              onChangeText={setDeparture}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Destination</Text>
            <TextInput
              style={styles.input}
              placeholder="Ville de destination"
              placeholderTextColor={colors.textSecondary}
              value={destination}
              onChangeText={setDestination}
            />
          </View>

          <DateTimeField
            label="Date"
            mode="date"
            value={date}
            onChange={setDate}
            minimumDate={todayStart}
            placeholder="Toutes les dates"
            clearable
          />

          <TouchableOpacity
            style={styles.filtersToggle}
            onPress={() => setShowFilters((v) => !v)}
          >
            <Text style={styles.filtersToggleText}>
              {showFilters ? '▲ Masquer les filtres avancés' : '▼ Filtres avancés'}
            </Text>
          </TouchableOpacity>

          {showFilters && (
            <View style={styles.filtersBox}>
              <View style={styles.filterRow}>
                <View style={styles.filterCol}>
                  <Text style={styles.label}>Prix max (FCFA)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="ex : 3000"
                    placeholderTextColor={colors.textSecondary}
                    value={maxPrice}
                    onChangeText={setMaxPrice}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.filterCol}>
                  <Text style={styles.label}>Places min</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="ex : 2"
                    placeholderTextColor={colors.textSecondary}
                    value={minSeats}
                    onChangeText={setMinSeats}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={styles.label}>Note minimale du conducteur</Text>
              <View style={styles.chipRow}>
                {[0, 3, 4, 4.5].map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.chip, minRating === r && styles.chipActive]}
                    onPress={() => setMinRating(r)}
                  >
                    <Text style={[styles.chipText, minRating === r && styles.chipTextActive]}>
                      {r === 0 ? 'Toutes' : `${r}★+`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Trier par</Text>
              <View style={styles.chipRow}>
                {[
                  { k: 'date', l: 'Date' },
                  { k: 'price', l: 'Prix' },
                  { k: 'rating', l: 'Note' },
                ].map((o) => (
                  <TouchableOpacity
                    key={o.k}
                    style={[styles.chip, sort === o.k && styles.chipActive]}
                    onPress={() => setSort(o.k)}
                  >
                    <Text style={[styles.chipText, sort === o.k && styles.chipTextActive]}>{o.l}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.searchButton} onPress={handleSearch} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.searchButtonText}>Rechercher</Text>
            )}
          </TouchableOpacity>
        </View>

        {searchResults.length > 0 && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>Résultats de recherche</Text>
            {searchResults.map((ride) => (
              <View key={ride.id} style={styles.rideCard}>
                <View style={styles.rideHeader}>
                  <View style={styles.driverBlock}>
                    <Text style={styles.driverName}>{ride.driverName}</Text>
                    {ride.rating > 0 ? (
                      <StarRating value={ride.rating} size={14} showValue />
                    ) : null}
                  </View>
                  <Text style={styles.car}>{ride.car}</Text>
                </View>

                <View style={styles.rideDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Départ:</Text>
                    <Text style={styles.detailValue}>{ride.departure}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Destination:</Text>
                    <Text style={styles.detailValue}>{ride.destination}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date:</Text>
                    <Text style={styles.detailValue}>{ride.date} - {ride.time}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Places:</Text>
                    <Text style={styles.detailValue}>{ride.seats}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Prix:</Text>
                    <Text style={styles.price}>{ride.price}</Text>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.contactButton}
                    onPress={() => handleContact(ride)}
                  >
                    <Text style={styles.contactButtonText}>💬 Contacter</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.bookButton, styles.bookButtonFlex]}
                    onPress={() => handleBookRide(ride)}
                  >
                    <Text style={styles.bookButtonText}>Réserver</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

      {/* Modale : choix du moyen de paiement au moment de réserver */}
      <Modal
        visible={!!paymentRide}
        transparent
        animationType="slide"
        onRequestClose={() => setPaymentRide(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Payer votre trajet</Text>
            {paymentRide ? (
              <Text style={styles.modalSubtitle}>
                {paymentRide.departure} → {paymentRide.destination} · {paymentRide.price}
              </Text>
            ) : null}
            <Text style={styles.modalHint}>Choisissez votre moyen de paiement :</Text>

            {PAYMENT_PROVIDERS.map((p) => {
              const busy = payingProvider === p.key;
              return (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.payOption, { borderColor: p.color }]}
                  onPress={() => confirmPayment(p.key)}
                  disabled={!!payingProvider}
                >
                  <Image source={p.logo} style={styles.payLogo} resizeMode="contain" />
                  <Text style={styles.payLabel}>{p.label}</Text>
                  {busy ? <ActivityIndicator color={p.color} /> : <Text style={[styles.payGo, { color: p.color }]}>Payer ›</Text>}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setPaymentRide(null)}
              disabled={!!payingProvider}
            >
              <Text style={styles.modalCancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modale : coordonnées du conducteur juste après la réservation */}
      <Modal
        visible={!!bookedRide}
        transparent
        animationType="slide"
        onRequestClose={() => setBookedRide(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Place réservée ✅</Text>
            {bookedRide ? (
              <>
                <Text style={styles.modalSubtitle}>
                  {bookedRide.departure} → {bookedRide.destination} · {bookedRide.date} {bookedRide.time}
                </Text>
                <Text style={styles.modalHint}>
                  Contactez votre conducteur pour convenir du point de rendez-vous :
                </Text>

                <DriverContactCard
                  name={bookedRide.driverName}
                  phone={bookedRide.driverPhone}
                  onMessage={() => {
                    const ride = bookedRide;
                    setBookedRide(null);
                    handleContact(ride);
                  }}
                />

                <TouchableOpacity
                  style={styles.trackButton}
                  onPress={() => {
                    const ride = bookedRide;
                    setBookedRide(null);
                    navigation.navigate('RealTimeTracking', { ride });
                  }}
                >
                  <Text style={styles.trackButtonText}>🚗 Suivre le véhicule sur la carte</Text>
                </TouchableOpacity>
              </>
            ) : null}

            <TouchableOpacity style={styles.modalCancel} onPress={() => setBookedRide(null)}>
              <Text style={styles.modalCancelText}>Plus tard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchForm: {
    backgroundColor: colors.surface,
    borderRadius: ms(20),
    padding: ms(22),
    marginBottom: vs(20),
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
  filtersToggle: {
    paddingVertical: 10,
    alignItems: 'center'
  },
  filtersToggleText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14
  },
  filtersBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    padding: 14,
    marginBottom: 6
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12
  },
  filterCol: {
    flex: 1
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.surface
  },
  chipActive: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary
  },
  chipText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13
  },
  chipTextActive: {
    color: colors.primary
  },
  searchButton: {
    backgroundColor: colors.primary,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10
  },
  searchButtonText: {
    color: colors.textOnPrimary,
    fontSize: 18,
    fontWeight: 'bold'
  },
  resultsContainer: {
    marginTop: 20
  },
  resultsTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15
  },
  rideCard: {
    backgroundColor: colors.surface,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  driverBlock: {
    flex: 1
  },
  driverName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4
  },
  car: {
    fontSize: 14,
    color: colors.textSecondary
  },
  rideDetails: {
    marginBottom: 15
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: vs(8)
  },
  detailLabel: {
    fontSize: font(15),
    color: colors.textSecondary,
    width: ms(110)
  },
  detailValue: {
    fontSize: font(15),
    color: colors.textPrimary,
    flex: 1
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'stretch'
  },
  contactButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
    borderWidth: 1,
    borderColor: colors.primary,
    marginRight: 10
  },
  contactButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold'
  },
  bookButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  bookButtonFlex: {
    flex: 1
  },
  bookButtonText: {
    color: colors.textOnPrimary,
    fontSize: 16,
    fontWeight: 'bold'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: ms(22),
    paddingBottom: ms(32),
    // Sur tablette, la feuille reste une colonne centrée et lisible.
    width: '100%',
    maxWidth: maxContentWidth || undefined,
    alignSelf: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 6,
  },
  modalHint: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 12,
    marginBottom: 16,
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    backgroundColor: colors.surfaceAlt,
  },
  payLogo: { width: 46, height: 30, marginRight: 14, borderRadius: 5 },
  payLabel: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  payGo: { fontSize: 16, fontWeight: 'bold' },
  modalCancel: {
    padding: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  modalCancelText: { color: colors.textSecondary, fontSize: 16, fontWeight: '600' },
  trackButton: {
    backgroundColor: colors.textPrimary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 14,
  },
  trackButtonText: { color: colors.textOnPrimary, fontSize: 16, fontWeight: 'bold' },
});
