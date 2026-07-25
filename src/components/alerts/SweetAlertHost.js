import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs } from '../../theme/responsive';
import { registerAlertHost } from './alertBus';
import { speakAlert } from '../../utils/voice';

const ICON = ms(60);

const VARIANTS = {
  success: { icon: '✓', color: colors.success },
  error: { icon: '✕', color: colors.primary },
  info: { icon: 'i', color: colors.primary },
  confirm: { icon: '?', color: colors.primary },
};

export default function SweetAlertHost() {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const unregister = registerAlertHost((config) => {
      setCurrent(config);
      // Annonce vocale automatique sur chaque action importante (plus
      // instructif qu'un bip). Désactivable via `sound: false` sur une alerte.
      if (config.sound !== false) {
        speakAlert(config.title, config.message);
      }
    });
    return unregister;
  }, []);

  const close = (result) => {
    if (current?.resolve) current.resolve(result);
    setCurrent(null);
  };

  if (!current) return null;

  const variant = VARIANTS[current.type] || VARIANTS.info;

  return (
    <Modal transparent animationType="fade" visible statusBarTranslucent onRequestClose={() => close(false)}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={[styles.iconCircle, { backgroundColor: variant.color }]}>
            <Text style={styles.iconText}>{variant.icon}</Text>
          </View>

          {!!current.title && <Text style={styles.title}>{current.title}</Text>}
          {/* Un message long reste lisible sur un petit écran : il défile
              dans la boîte au lieu de la faire déborder. */}
          {!!current.message && (
            <ScrollView
              style={styles.messageScroll}
              contentContainerStyle={styles.messageContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.message}>{current.message}</Text>
            </ScrollView>
          )}

          <View style={styles.buttonRow}>
            {current.showCancel && (
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => close(false)}
              >
                <Text style={styles.cancelText}>{current.cancelText || 'Annuler'}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.button, styles.confirmButton, current.showCancel && styles.buttonSpaced]}
              onPress={() => close(true)}
            >
              <Text style={styles.confirmText}>{current.confirmText || 'OK'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  card: {
    width: '100%',
    maxWidth: ms(360),
    // La boîte ne dépasse jamais l'écran, même avec un long message.
    maxHeight: '85%',
    backgroundColor: colors.surface,
    borderRadius: ms(20),
    paddingVertical: ms(24),
    paddingHorizontal: ms(22),
    alignItems: 'center',
    ...cardShadow,
  },
  iconCircle: {
    width: ICON,
    height: ICON,
    borderRadius: ICON / 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: vs(16),
  },
  iconText: {
    color: colors.textOnPrimary,
    fontSize: font(32),
    fontWeight: 'bold',
    lineHeight: font(38),
  },
  title: {
    fontSize: font(19),
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: vs(8),
  },
  messageScroll: { alignSelf: 'stretch', flexGrow: 0 },
  messageContent: { paddingBottom: 2 },
  message: {
    fontSize: font(15),
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: font(22),
    marginBottom: vs(8),
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: vs(16),
    alignSelf: 'stretch',
  },
  button: {
    flex: 1,
    paddingVertical: ms(14),
    paddingHorizontal: ms(6),
    borderRadius: ms(12),
    alignItems: 'center',
  },
  buttonSpaced: {
    marginLeft: ms(12),
  },
  confirmButton: {
    backgroundColor: colors.primary,
  },
  confirmText: {
    color: colors.textOnPrimary,
    fontSize: font(15),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: font(15),
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
