import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { font, gutter, contentWidthStyle } from '../../theme/responsive';
import { alerts } from '../../components/alerts/alertBus';
import * as rides from '../../api/rides';
import { getUserId } from '../../utils/session';
import { formatPrice, formatDate, formatTime, RIDE_STATUS_LABEL } from '../../utils/format';

function StatusBadge({ status }) {
  const label = RIDE_STATUS_LABEL[status] || status;
  const map = {
    active: [styles.badgeActive, styles.badgeTextActive],
    full: [styles.badgeFull, styles.badgeTextFull],
    completed: [styles.badgeDone, styles.badgeTextDone],
    cancelled: [styles.badgeDone, styles.badgeTextDone],
  };
  const [boxStyle, textStyle] = map[status] || map.active;
  return (
    <View style={[styles.badge, boxStyle]}>
      <Text style={[styles.badgeText, textStyle]}>{label}</Text>
    </View>
  );
}

export default function DriverPublishedRidesScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await rides.driverRides(getUserId());
      setItems(res.rides || []);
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
        <StatusBadge status={item.status} />
      </View>
      <Text style={styles.meta}>{formatDate(item.ride_date)} · {formatTime(item.ride_time)}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.seats}>{item.seats_available} place{item.seats_available > 1 ? 's' : ''} restante{item.seats_available > 1 ? 's' : ''}</Text>
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}> Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mes trajets publiés</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Vous n'avez pas encore publié de trajet.</Text>}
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
  seats: { fontSize: 14, color: colors.textPrimary },
  price: { fontSize: 16, fontWeight: '700', color: colors.primary },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeActive: { backgroundColor: '#E7F6EE' },
  badgeFull: { backgroundColor: colors.primaryTint },
  badgeDone: { backgroundColor: colors.surfaceAlt },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextActive: { color: colors.success },
  badgeTextFull: { color: colors.primary },
  badgeTextDone: { color: colors.textSecondary },
});
