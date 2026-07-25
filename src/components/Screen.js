import React from 'react';
import { StyleSheet, View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { gutter, contentWidthStyle } from '../theme/responsive';

// Conteneur d'écran commun à toute l'application. Il règle d'un coup les trois
// problèmes d'adaptation aux différentes tailles d'écran :
//
//  1. `scroll`   : le contenu défile dès qu'il dépasse (petits écrans, grandes
//                  polices système) au lieu d'être coupé ;
//  2. `keyboard` : le clavier ne masque plus les champs de saisie ;
//  3. tablette   : le contenu est centré et sa largeur plafonnée, et la marge
//                  latérale s'adapte (16 / 20 / 40 dp selon l'écran).
export default function Screen({
  children,
  scroll = false,
  keyboard = true,
  padded = true,
  edges = ['top', 'left', 'right'],
  style,
  contentContainerStyle,
  ...scrollProps
}) {
  const padding = padded ? { paddingHorizontal: gutter } : null;

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scrollContent, padding, contentWidthStyle, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      {...scrollProps}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padding, contentWidthStyle, contentContainerStyle]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, style]} edges={edges}>
      {keyboard ? (
        <KeyboardAvoidingView
          style={styles.flex}
          // Android redimensionne déjà la fenêtre (softwareKeyboardLayoutMode
          // « resize ») : ajouter un décalage y créerait un double espacement.
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },
});
