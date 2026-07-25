import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { font, gutter, contentWidthStyle } from '../../theme/responsive';
import { alerts } from '../../components/alerts/alertBus';
import * as bookings from '../../api/bookings';
import { getUserId } from '../../utils/session';
import { formatPrice, formatDate, formatTime, BOOKING_STATUS_LABEL } from '../../utils/format';
import DriverContactCard from '../../components/DriverContactCard';

function StatusBadge({ status }) {
  const label = BOOKING_STATUS_LABEL[status] || status;
  const confirmed = status === 'confirmed';
  return (
    <View style={[styles.badge, confirmed ? styles.badgeConfirmed : styles.badgePending]}>
      <Text style={[styles.badgeText, confirmed ? styles.badgeTextConfirmed : styles.badgeTextPending]}>
        {label}
      </Text>
    </View>
  );
}

// Réservations à venir : confirmées et dont le trajet n'est pas terminé/annulé.
function isUpcoming(b) {
  return b.status === 'confirmed' && b.ride_status !== 'completed' && b.ride_status !== 'cancelled';
}

export default function PassengerMyBookingsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookings.passengerBookings(getUserId());
      setItems((res.bookings || []).filter(isUpcoming));
    } catch (e) {
      alerts.error('Chargement impossible', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleCancel = async (booking) => {
    const ok = await alerts.confirm(
      'Annuler la réservation',
      `Annuler votre place ${booking.departure} → ${booking.destination} ?`
    );
    if (!ok) return;
    try {
      await bookings.updateBooking({ booking_id: booking.id, status: 'cancelled', user_id: getUserId() });
      setItems((prev) => prev.filter((b) => b.id !== booking.id));
      alerts.success('Réservation annulée', 'Votre place a bien été annulée.');
    } catch (e) {
      alerts.error('Annulation impossible', e.message);
    }
  };

  // Ouvre la messagerie interne avec le conducteur de la réservation.
  const handleMessage = (booking) => {
    if (!booking.driver_id) {
      alerts.info('Indisponible', 'Conducteur introuvable pour cette conversation.');
      return;
    }
    navigation.navigate('Chat', {
      otherId: booking.driver_id,
      otherName: booking.driver_name,
      rideId: booking.ride_id,
    });
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.route}>{item.departure} → {item.destination}</Text>
        <StatusBadge status={item.status} />
      </View>
      <Text style={styles.meta}>{formatDate(item.ride_date)} · {formatTime(item.ride_time)}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.driver}>Conducteur : {item.driver_name}</Text>
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
      </View>
      <Text style={styles.seats}>{item.seats} place{item.seats > 1 ? 's' : ''}</Text>

      {/* Numéro du conducteur + appel / message (place confirmée) */}
      <DriverContactCard
        style={styles.contact}
        name={item.driver_name}
        phone={item.driver_phone}
        onMessage={() => handleMessage(item)}
      />

      <TouchableOpacity
        style={styles.trackButton}
        onPress={() => navigation.navigate('RealTimeTracking', {
          ride: {
            id: item.ride_id,
            departure: item.departure,
            destination: item.destination,
            date: formatDate(item.ride_date),
            time: formatTime(item.ride_time),
            driverId: item.driver_id,
            driverName: item.driver_name,
            driverPhone: item.driver_phone,
          },
        })}
      >
        <Text style={styles.trackText}>🚗 Suivre le véhicule</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelButton} onPress={() => handleCancel(item)}>
        <Text style={styles.cancelText}>Annuler la réservation</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mes réservations</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Aucune réservation à venir.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: gutter },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 20, marginBottom: 16 },
  backButton: { color: colors.primary, fontSize: font(17), fontWeight: '600', marginRight: 20 },
  title: { color: colors.textPrimary, fontSize: font(22), fontWeight: 'bold', flex: 1 },
  // Sur tablette, la liste reste une colonne centrée plutôt qu'étirée.
  listContent: { paddingBottom: 30, flexGrow: 1, ...contentWidthStyle },
  emptyText: { color: colors.textSecondary, fontSize: 15, textAlign: 'center', marginTop: 40 },
  card: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  route: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, flex: 1, marginRight: 8 },
  meta: { fontSize: 13, color: colors.textSecondary, marginTop: 6 },
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10,
  },
  driver: { fontSize: 14, color: colors.textPrimary },
  price: { fontSize: 16, fontWeight: '700', color: colors.primary },
  seats: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  contact: { marginTop: 14 },
  trackButton: {
    marginTop: 12, backgroundColor: colors.textPrimary, borderRadius: 10,
    paddingVertical: 13, alignItems: 'center',
  },
  trackText: { color: colors.textOnPrimary, fontSize: 14, fontWeight: '700' },
  cancelButton: {
    marginTop: 10, borderWidth: 1, borderColor: colors.primary, borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
  },
  cancelText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeConfirmed: { backgroundColor: '#E7F6EE' },
  badgePending: { backgroundColor: colors.surfaceAlt },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextConfirmed: { color: colors.success },
  badgeTextPending: { color: colors.textSecondary },
});
