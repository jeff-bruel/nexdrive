import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { font, gutter, contentWidthStyle } from '../../theme/responsive';
import { alerts } from '../../components/alerts/alertBus';
import * as bookings from '../../api/bookings';
import { getUserId } from '../../utils/session';
import { formatPrice, formatDate, formatTime } from '../../utils/format';

// Historique : trajets terminés ou réservations annulées.
function isHistory(b) {
  return b.status === 'cancelled' || b.ride_status === 'completed' || b.ride_status === 'cancelled';
}

function StatusBadge({ booking }) {
  const cancelled = booking.status === 'cancelled' || booking.ride_status === 'cancelled';
  return (
    <View style={[styles.badge, cancelled ? styles.badgeCancelled : styles.badgeDone]}>
      <Text style={[styles.badgeText, cancelled ? styles.badgeTextCancelled : styles.badgeTextDone]}>
        {cancelled ? 'Annulé' : 'Terminé'}
      </Text>
    </View>
  );
}

export default function PassengerMyRidesScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookings.passengerBookings(getUserId());
      setItems((res.bookings || []).filter(isHistory));
    } catch (e) {
      alerts.error('Chargement impossible', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.route}>{item.departure} → {item.destination}</Text>
        <StatusBadge booking={item} />
      </View>
      <Text style={styles.meta}>{formatDate(item.ride_date)} · {formatTime(item.ride_time)}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.driver}>Conducteur : {item.driver_name}</Text>
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
      </View>
      <Text style={styles.seats}>{item.seats} place{item.seats > 1 ? 's' : ''}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mes trajets</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Aucun trajet pour le moment.</Text>}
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
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeDone: { backgroundColor: '#E7F6EE' },
  badgeCancelled: { backgroundColor: colors.primaryTint },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextDone: { color: colors.success },
  badgeTextCancelled: { color: colors.primary },
});
