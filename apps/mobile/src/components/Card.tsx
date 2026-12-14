import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, rounded, sizes } from '@jelantahku/shared/tokens';

type CardProps = ViewProps;

export function Card({ style, ...viewProps }: CardProps) {
  return <View style={[styles.card, style]} {...viewProps} />;
}

const styles = StyleSheet.create({
  card: {
    padding: sizes.cardPadding,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: rounded.md,
    backgroundColor: colors.surface,
  },
});
