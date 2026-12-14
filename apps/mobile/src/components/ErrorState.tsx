import { StyleSheet, Text, View } from 'react-native';

import { colors, rounded, sizes, spacing, typography } from '@jelantahku/shared/tokens';
import { Button } from '@/components/Button';
import { fontFamilies } from '@/theme/fonts';

type ErrorStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function ErrorState({
  title,
  description,
  actionLabel = 'Coba lagi',
  onAction,
}: ErrorStateProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {onAction ? (
        <Button label={actionLabel} variant="danger" onPress={onAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[3],
    padding: sizes.cardPadding,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: rounded.md,
    backgroundColor: colors.background,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: typography.title.size,
    lineHeight: typography.title.lineHeight,
    fontWeight: typography.title.weight,
    color: colors.danger,
    textAlign: 'center',
  },
  description: {
    fontFamily: fontFamilies.regular,
    fontSize: typography.body.size,
    lineHeight: typography.body.lineHeight,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
