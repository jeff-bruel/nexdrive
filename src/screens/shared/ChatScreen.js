import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { font, ms, gutter, contentWidthStyle, isTablet } from '../../theme/responsive';
import { alerts } from '../../components/alerts/alertBus';
import * as messages from '../../api/messages';
import { getUserId } from '../../utils/session';

const POLL_INTERVAL = 4000;

// Bouton d'envoi : jamais sous 44 dp, la taille tactile minimale recommandée.
const SEND = Math.max(44, ms(44));

// Modération côté client (miroir du serveur) : bloque le partage de numéros de
// téléphone et d'e-mails avant même l'envoi au serveur.
function containsContactInfo(text) {
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) return true;
  const digits = text.replace(/[\s().+-]/g, '');
  return /\d{8,}/.test(digits);
}

function formatTime(value) {
  if (!value) return '';
  const d = new Date(String(value).replace(' ', 'T'));
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatScreen({ route, navigation }) {
  const { otherId, otherName, rideId } = route.params || {};
  const meId = getUserId();

  const [items, setItems] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const pollRef = useRef(null);

  const scrollToEnd = () => {
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  };

  const load = useCallback(async () => {
    try {
      const res = await messages.listMessages({ user_id: meId, other_id: otherId });
      setItems(res.messages || []);
    } catch (e) {
      // Silencieux pendant le polling pour ne pas spammer l'utilisateur.
    }
  }, [meId, otherId]);

  useEffect(() => {
    load();
    pollRef.current = setInterval(load, POLL_INTERVAL);
    return () => clearInterval(pollRef.current);
  }, [load]);

  const handleSend = async () => {
    const content = text.trim();
    if (!content || sending) return;

    if (containsContactInfo(content)) {
      alerts.error(
        'Message bloqué',
        "Le partage de numéro de téléphone ou d'e-mail n'est pas autorisé. "
        + 'Merci de rester sur la messagerie NEXDRIVE.'
      );
      return;
    }

    setSending(true);
    try {
      await messages.sendMessage({
        sender_id: meId, receiver_id: otherId, ride_id: rideId, content,
      });
      setText('');
      await load();
      scrollToEnd();
    } catch (e) {
      alerts.error('Envoi impossible', e.message);
    } finally {
      setSending(false);
    }
  };

  const renderItem = ({ item }) => {
    const mine = Number(item.sender_id) === Number(meId);
    return (
      <View style={[styles.bubbleRow, mine ? styles.rowMine : styles.rowTheirs]}>
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
          <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>{item.content}</Text>
          <Text style={[styles.bubbleTime, mine && styles.bubbleTimeMine]}>
            {formatTime(item.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← </Text>
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{otherName || 'Conversation'}</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={listRef}
          data={items}
          keyExtractor={(it) => String(it.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={scrollToEnd}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Démarrez la conversation. Le partage de coordonnées est modéré.
            </Text>
          }
        />

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Votre message…"
            placeholderTextColor={colors.textSecondary}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, (!text.trim() || sending) && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!text.trim() || sending}
          >
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: gutter,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backButton: { color: colors.primary, fontSize: font(22), fontWeight: '600', marginRight: 8 },
  title: { color: colors.textPrimary, fontSize: font(18), fontWeight: 'bold', flex: 1 },
  // Sur tablette, la conversation reste une colonne centrée et lisible.
  listContent: { padding: gutter, flexGrow: 1, ...contentWidthStyle },
  emptyText: {
    color: colors.textSecondary, fontSize: font(14), textAlign: 'center',
    marginTop: 60, paddingHorizontal: 24,
  },
  bubbleRow: { flexDirection: 'row', marginBottom: 10 },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  // Bulles plus étroites en proportion sur grand écran : une ligne de texte
  // trop longue est pénible à lire.
  bubble: {
    maxWidth: isTablet ? '68%' : '80%',
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10,
  },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: colors.surfaceAlt, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: font(15), color: colors.textPrimary },
  bubbleTextMine: { color: colors.textOnPrimary },
  bubbleTime: { fontSize: font(11), color: colors.textSecondary, marginTop: 4, alignSelf: 'flex-end' },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.8)' },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface,
    width: '100%', ...contentWidthStyle,
  },
  input: {
    flex: 1, maxHeight: ms(120), backgroundColor: colors.surfaceAlt, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 10, fontSize: font(15), color: colors.textPrimary,
    borderWidth: 1, borderColor: colors.inputBorder,
  },
  sendButton: {
    width: SEND, height: SEND, borderRadius: SEND / 2, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', marginLeft: 8,
  },
  sendButtonDisabled: { backgroundColor: colors.border },
  sendButtonText: { color: colors.textOnPrimary, fontSize: font(18), fontWeight: 'bold' },
});
