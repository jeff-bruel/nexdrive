import React, { useCallback, useState } from 'react';
import {
  StyleSheet, View, Text, TouchableOpacity, FlatList, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { font, gutter, contentWidthStyle } from '../../theme/responsive';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import StarRating from '../../components/StarRating';
import * as reviews from '../../api/reviews';
import { getUserId } from '../../utils/session';

const EMPTY = { rating_avg: 0, rating_count: 0, reviews: [] };

function formatDate(value) {
  if (!value) return '';
  const d = new Date(String(value).replace(' ', 'T'));
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
}

export default function ReviewsScreen({ navigation, route }) {
  // Par défaut : avis de l'utilisateur courant. On peut cibler un autre via params.
  const targetId = route.params?.userId ?? getUserId();
  const targetName = route.params?.userName;

  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reviews.listReviews({ user_id: targetId });
      setData({
        rating_avg: res.rating_avg || 0,
        rating_count: res.rating_count || 0,
        reviews: res.reviews || [],
      });
    } catch (e) {
      alerts.error('Chargement impossible', e.message);
    } finally {
      setLoading(false);
    }
  }, [targetId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const renderItem = ({ item }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHead}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(item.reviewer_name) || '?'}</Text>
        </View>
        <View style={styles.reviewHeadBody}>
          <Text style={styles.reviewer}>{item.reviewer_name}</Text>
          <Text style={styles.date}>{formatDate(item.created_at)}</Text>
        </View>
        <StarRating value={item.rating} size={16} />
      </View>
      {item.comment ? <Text style={styles.comment}>{item.comment}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{targetName ? `Avis — ${targetName}` : 'Mes avis'}</Text>
      </View>

      <View style={styles.summary}>
        <Text style={styles.avg}>{Number(data.rating_avg).toFixed(1)}</Text>
        <StarRating value={data.rating_avg} size={22} />
        <Text style={styles.countText}>
          {data.rating_count} avis {data.rating_count > 1 ? 'reçus' : 'reçu'}
        </Text>
      </View>

      <FlatList
        data={data.reviews}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={data.reviews.length === 0 ? styles.emptyContainer : styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Aucun avis pour le moment.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 20, paddingHorizontal: gutter, marginBottom: 16 },
  backButton: { color: colors.primary, fontSize: font(17), fontWeight: '600', marginRight: 20 },
  title: { color: colors.textPrimary, fontSize: font(22), fontWeight: 'bold', flex: 1 },
  summary: {
    alignItems: 'center', marginHorizontal: 20, marginBottom: 12, paddingVertical: 20,
    backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  avg: { fontSize: 40, fontWeight: 'bold', color: colors.textPrimary },
  countText: { marginTop: 8, color: colors.textSecondary, fontSize: 14 },
  // Sur tablette, la liste reste une colonne centrée plutôt qu'étirée.
  listContent: { paddingHorizontal: gutter, paddingBottom: 30, ...contentWidthStyle },
  emptyContainer: { flexGrow: 1, alignItems: 'center' },
  emptyText: { color: colors.textSecondary, fontSize: 16, marginTop: 40 },
  reviewCard: {
    backgroundColor: colors.surface, borderRadius: 14, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  reviewHead: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryTint,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  avatarText: { color: colors.primary, fontWeight: 'bold' },
  reviewHeadBody: { flex: 1 },
  reviewer: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  date: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  comment: { fontSize: 14, color: colors.textPrimary, marginTop: 10, lineHeight: 20 },
});
