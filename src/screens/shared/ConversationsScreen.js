import React, { useCallback, useState } from 'react';
import {
  StyleSheet, View, Text, TouchableOpacity, FlatList, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { font, gutter, contentWidthStyle } from '../../theme/responsive';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import * as messages from '../../api/messages';
import { getUserId } from '../../utils/session';

const POLL_INTERVAL = 8000;

function formatTime(value) {
  if (!value) return '';
  const d = new Date(value.replace(' ', 'T'));
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) {
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
}

export default function ConversationsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async ({ silent } = {}) => {
    if (!silent) setLoading(true);
    try {
      const res = await messages.listConversations({ user_id: getUserId() });
      setItems(res.conversations || []);
    } catch (e) {
      if (!silent) alerts.error('Chargement impossible', e.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Charge au focus et sonde périodiquement tant que l'écran est affiché.
  useFocusEffect(useCallback(() => {
    load();
    const id = setInterval(() => load({ silent: true }), POLL_INTERVAL);
    return () => clearInterval(id);
  }, [load]));

  const openChat = (item) => {
    navigation.navigate('Chat', {
      otherId: item.other_id,
      otherName: item.other_name,
    });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.row} onPress={() => openChat(item)} activeOpacity={0.7}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials(item.other_name) || '?'}</Text>
      </View>
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={styles.name} numberOfLines={1}>{item.other_name}</Text>
          <Text style={styles.time}>{formatTime(item.last_time)}</Text>
        </View>
        <View style={styles.rowBottom}>
          <Text style={styles.preview} numberOfLines={1}>
            {item.last_content || 'Nouvelle conversation'}
          </Text>
          {item.unread_count > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.unread_count}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.other_id)}
        renderItem={renderItem}
        contentContainerStyle={items.length === 0 ? styles.emptyContainer : styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aucune conversation pour le moment.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingTop: 20, paddingHorizontal: gutter, marginBottom: 10 },
  title: { color: colors.textPrimary, fontSize: font(23), fontWeight: 'bold' },
  // Sur tablette, la liste reste une colonne centrée plutôt qu'étirée.
  listContent: { paddingHorizontal: gutter, paddingBottom: 30, ...contentWidthStyle },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: colors.textSecondary, fontSize: 16, textAlign: 'center', marginTop: 80 },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primaryTint,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  avatarText: { color: colors.primary, fontWeight: 'bold', fontSize: 16 },
  rowBody: { flex: 1 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, flex: 1, marginRight: 8 },
  time: { fontSize: 12, color: colors.textSecondary },
  rowBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  preview: { fontSize: 14, color: colors.textSecondary, flex: 1, marginRight: 8 },
  badge: {
    minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6,
  },
  badgeText: { color: colors.textOnPrimary, fontSize: 12, fontWeight: 'bold' },
});
