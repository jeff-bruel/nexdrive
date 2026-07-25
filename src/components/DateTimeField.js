import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal, Platform } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { colors } from '../theme/colors';

// Champ « date » ou « heure » : on ne saisit plus rien au clavier, on ouvre le
// calendrier (ou l'horloge) natif du téléphone.
//  - Android : boîte de dialogue native (DateTimePickerAndroid.open)
//  - iOS     : calendrier en ligne dans une modale, validé par « Confirmer »
export default function DateTimeField({
  label,
  mode = 'date',            // 'date' | 'time'
  value,                    // objet Date, ou null si rien de choisi
  onChange,                 // (Date) => void
  placeholder,
  minimumDate,
  clearable = false,        // affiche « Effacer » (utile pour la recherche)
}) {
  const [iosOpen, setIosOpen] = useState(false);
  const [iosDraft, setIosDraft] = useState(value || new Date());

  const isDate = mode === 'date';
  const icon = isDate ? '📅' : '🕐';
  const hint = placeholder || (isDate ? 'Choisir une date' : 'Choisir une heure');

  const display = value
    ? isDate
      ? value.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      : value.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h')
    : hint;

  const open = () => {
    const base = value || defaultFor(mode, minimumDate);

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: base,
        mode,
        is24Hour: true,
        display: isDate ? 'calendar' : 'clock',
        minimumDate: isDate ? minimumDate : undefined,
        onChange: (event, selected) => {
          if (event.type === 'set' && selected) onChange(selected);
        },
      });
      return;
    }

    setIosDraft(base);
    setIosOpen(true);
  };

  return (
    <View style={styles.group}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity style={styles.field} onPress={open} activeOpacity={0.7}>
        <Text style={styles.fieldIcon}>{icon}</Text>
        <Text style={[styles.fieldText, !value && styles.fieldPlaceholder]} numberOfLines={1}>
          {display}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </TouchableOpacity>

      {clearable && value ? (
        <TouchableOpacity onPress={() => onChange(null)} style={styles.clear}>
          <Text style={styles.clearText}>Effacer</Text>
        </TouchableOpacity>
      ) : null}

      {/* iOS : calendrier / horloge dans une modale */}
      <Modal visible={iosOpen} transparent animationType="slide" onRequestClose={() => setIosOpen(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{label || hint}</Text>
            <DateTimePicker
              value={iosDraft}
              mode={mode}
              display={isDate ? 'inline' : 'spinner'}
              locale="fr-FR"
              is24Hour
              minimumDate={isDate ? minimumDate : undefined}
              accentColor={colors.primary}
              themeVariant="light"
              onChange={(event, selected) => { if (selected) setIosDraft(selected); }}
            />
            <TouchableOpacity
              style={styles.confirm}
              onPress={() => { onChange(iosDraft); setIosOpen(false); }}
            >
              <Text style={styles.confirmText}>Confirmer</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancel} onPress={() => setIosOpen(false)}>
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Valeur pré-sélectionnée à l'ouverture : aujourd'hui pour une date,
// la prochaine demi-heure ronde pour une heure.
function defaultFor(mode, minimumDate) {
  const now = new Date();
  if (mode === 'date') {
    return minimumDate && minimumDate > now ? new Date(minimumDate) : now;
  }
  const d = new Date(now);
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0);
  return d;
}

const styles = StyleSheet.create({
  group: { marginBottom: 15 },
  label: { color: colors.textPrimary, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: colors.surfaceAlt,
  },
  fieldIcon: { fontSize: 16, marginRight: 10 },
  fieldText: { flex: 1, fontSize: 16, color: colors.textPrimary, textTransform: 'capitalize' },
  fieldPlaceholder: { color: colors.textSecondary, textTransform: 'none' },
  chevron: { color: colors.textSecondary, fontSize: 14, marginLeft: 8 },
  clear: { alignSelf: 'flex-start', paddingVertical: 6 },
  clearText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 34,
  },
  sheetTitle: {
    fontSize: 18, fontWeight: 'bold', color: colors.textPrimary,
    marginBottom: 10, textAlign: 'center',
  },
  confirm: {
    backgroundColor: colors.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginTop: 10,
  },
  confirmText: { color: colors.textOnPrimary, fontSize: 16, fontWeight: 'bold' },
  cancel: { paddingVertical: 12, alignItems: 'center' },
  cancelText: { color: colors.textSecondary, fontSize: 15, fontWeight: '600' },
});
