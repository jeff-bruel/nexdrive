import React, { useState } from 'react';
import {
  StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import StarRating from '../../components/StarRating';
import * as reviews from '../../api/reviews';
import { getUserId } from '../../utils/session';

// Params : { revieweeId, revieweeName, rideId?, role? }
// role = rôle de la personne notée ('conducteur' | 'passager') pour l'intitulé.
export default function LeaveReviewScreen({ navigation, route }) {
  const { revieweeId, revieweeName, rideId, role } = route.params || {};

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating < 1) {
      alerts.info('Note requise', 'Sélectionnez une note de 1 à 5 étoiles.');
      return;
    }
    setSubmitting(true);
    try {
      await reviews.createReview({
        reviewer_id: getUserId(),
        reviewee_id: revieweeId,
        ride_id: rideId,
        rating,
        comment,
      });
      await alerts.success('Merci !', 'Votre avis a bien été enregistré.');
      navigation.goBack();
    } catch (e) {
      alerts.error('Envoi impossible', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Laisser un avis" onBack={() => navigation.goBack()} />
        <View style={styles.card}>
          <Text style={styles.subject}>
            {role ? `Notez votre ${role}` : 'Notez'}
          </Text>
          <Text style={styles.name}>{revieweeName || 'Utilisateur'}</Text>

          <View style={styles.starsWrap}>
            <StarRating value={rating} onChange={setRating} editable size={40} />
          </View>
          <Text style={styles.ratingHint}>
            {rating > 0 ? `${rating} / 5` : 'Touchez les étoiles pour noter'}
          </Text>

          <Text style={styles.label}>Commentaire (facultatif)</Text>
          <TextInput
            style={styles.input}
            value={comment}
            onChangeText={setComment}
            placeholder="Ponctualité, conduite, ambiance…"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={1000}
          />

          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.submitText}>Envoyer mon avis</Text>
            )}
          </TouchableOpacity>
        </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface, borderRadius: 20, padding: 24,
    borderWidth: 1, borderColor: colors.border, ...cardShadow,
  },
  subject: { fontSize: 15, color: colors.textSecondary, textAlign: 'center' },
  name: {
    fontSize: 22, fontWeight: 'bold', color: colors.textPrimary,
    textAlign: 'center', marginTop: 4, marginBottom: 20,
  },
  starsWrap: { alignItems: 'center', marginBottom: 8 },
  ratingHint: { textAlign: 'center', color: colors.textSecondary, marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 12,
    padding: 14, fontSize: 15, color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt, minHeight: 100, textAlignVertical: 'top',
    marginBottom: 24,
  },
  submitButton: {
    backgroundColor: colors.primary, padding: 18, borderRadius: 14, alignItems: 'center',
  },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: colors.textOnPrimary, fontSize: 17, fontWeight: 'bold' },
});
