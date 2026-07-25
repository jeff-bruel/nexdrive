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

function StatusBadge({ status }) {
  const label = BOOKING_STATUS_LABEL[status] || status;
  const cancelled = status === 'cancelled';
  return (
    <View style={[styles.badge, cancelled ? styles.badgeCancelled : styles.badgeConfirmed]}>
      <Text style={[styles.badgeText, cancelled ? styles.badgeTextCancelled : styles.badgeTextConfirmed]}>
        {label}
      </Text>
    </View>
  );
}

export default function DriverBookingsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookings.driverBookings(getUserId());
      setItems(res.bookings || []);
    } catch (e) {
      alerts.error('Chargement impossible', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleRefuse = async (booking) => {
    const ok = await alerts.confirm(
      'Annuler la réservation',
      `${booking.passenger_name} — ${booking.departure} → ${booking.destination}`
    );
    if (!ok) return;
    try {
      await bookings.updateBooking({ booking_id: booking.id, status: 'cancelled', user_id: getUserId() });
      setItems((prev) => prev.map((b) => (b.id === booking.id ? { ...b, status: 'cancelled' } : b)));
      alerts.info('Réservation annulée', `${booking.passenger_name} a été notifié.`);
    } catch (e) {
      alerts.error('Action impossible', e.message);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.passenger}>{item.passenger_name}</Text>
        <StatusBadge status={item.status} />
      </View>
      <Text style={styles.route}>{item.departure} → {item.destination}</Text>
      <Text style={styles.meta}>
        {formatDate(item.ride_date)} · {formatTime(item.ride_time)} · {item.seats} place{item.seats > 1 ? 's' : ''}
      </Text>
      <View style={styles.cardFooter}>
        <Text style={styles.price}>{formatPrice(item.price * item.seats)}</Text>
      </View>
      {item.status === 'confirmed' && (
        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, styles.refuse]} onPress={() => handleRefuse(item)}>
            <Text style={styles.refuseText}>Annuler</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mes réservations</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Aucune réservation reçue.</Text>}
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
  passenger: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, flex: 1, marginRight: 8 },
  route: { fontSize: 15, color: colors.textPrimary, marginTop: 8 },
  meta: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  price: { fontSize: 16, fontWeight: '700', color: colors.primary },
  actionRow: { flexDirection: 'row', marginTop: 14, gap: 10 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  refuse: { borderWidth: 1, borderColor: colors.inputBorder, backgroundColor: colors.surfaceAlt },
  refuseText: { color: colors.textSecondary, fontWeight: '700', fontSize: 14 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeConfirmed: { backgroundColor: '#E7F6EE' },
  badgeCancelled: { backgroundColor: colors.surfaceAlt },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextConfirmed: { color: colors.success },
  badgeTextCancelled: { color: colors.textSecondary },
});
