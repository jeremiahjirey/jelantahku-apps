import { StyleSheet, Text, View } from 'react-native';

import { colors, rounded, sizes, spacing, typography } from '@jelantahku/shared/tokens';
import { Button } from '@/components/Button';
import { fontFamilies } from '@/theme/fonts';

type EmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} variant="outline" onPress={onAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[3],
    padding: sizes.cardPadding,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: rounded.md,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: typography.title.size,
    lineHeight: typography.title.lineHeight,
    fontWeight: typography.title.weight,
    color: colors.primary,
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
