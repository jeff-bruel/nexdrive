// Étoiles de notation NEXDRIVE — affichage (lecture seule) ou saisie interactive.
//
//   <StarRating value={4.5} />                       // affichage
//   <StarRating value={note} onChange={setNote} editable size={32} />  // saisie
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function StarRating({
  value = 0,
  onChange,
  editable = false,
  size = 18,
  showValue = false,
  count,
}) {
  const stars = [1, 2, 3, 4, 5];

  const glyph = (i) => {
    // En lecture seule on gère les demi-étoiles ; en saisie, plein ou vide.
    if (editable) return i <= value ? '★' : '☆';
    if (value >= i) return '★';
    if (value >= i - 0.5) return '⯨'; // demi-étoile
    return '☆';
  };

  return (
    <View style={styles.row}>
      {stars.map((i) => {
        const star = (
          <Text style={[styles.star, { fontSize: size }, glyph(i) !== '☆' && styles.filled]}>
            {glyph(i)}
          </Text>
        );
        return editable ? (
          <TouchableOpacity
            key={i}
            onPress={() => onChange && onChange(i)}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
          >
            {star}
          </TouchableOpacity>
        ) : (
          <View key={i}>{star}</View>
        );
      })}

      {showValue ? (
        <Text style={styles.value}>
          {Number(value).toFixed(1)}
          {typeof count === 'number' ? ` (${count})` : ''}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  star: { color: colors.inputBorder, marginRight: 2 },
  filled: { color: '#F5B301' },
  value: { marginLeft: 6, fontSize: 14, color: colors.textSecondary, fontWeight: '600' },
});
