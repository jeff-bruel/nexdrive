import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { font, ms, vs } from '../theme/responsive';

// En-tête « ← Retour + titre » commun aux écrans secondaires.
// Le titre passe automatiquement à la ligne suivante plutôt que d'être tronqué
// sur les petits écrans ou quand l'utilisateur a agrandi la police du système.
export default function ScreenHeader({ title, onBack, right, style }) {
  return (
    <View style={[styles.header, style]}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} hitSlop={HIT_SLOP} style={styles.backTouch}>
          <Text style={styles.back}>← Retour</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.title} numberOfLines={2}>{title}</Text>

      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: vs(20),
    marginBottom: vs(20),
  },
  backTouch: { marginRight: ms(16) },
  back: { color: colors.primary, fontSize: font(17), fontWeight: '600' },
  title: { color: colors.textPrimary, fontSize: font(23), fontWeight: 'bold', flex: 1 },
  right: { marginLeft: ms(12) },
});
