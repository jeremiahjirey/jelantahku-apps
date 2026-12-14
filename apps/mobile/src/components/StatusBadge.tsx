import { StyleSheet, Text, View } from 'react-native';

import { colors, rounded, spacing, typography } from '@jelantahku/shared/tokens';
import { fontFamilies } from '@/theme/fonts';

type StatusBadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

type StatusBadgeProps = {
  label: string;
  tone?: StatusBadgeTone;
};

const toneStyles = {
  neutral: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    textColor: colors.textMuted,
  },
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    textColor: colors.background,
  },
  success: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
    textColor: colors.primary,
  },
  warning: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
    textColor: colors.primary,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
    textColor: colors.background,
  },
} as const;

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  const toneStyle = toneStyles[tone];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: toneStyle.backgroundColor,
          borderColor: toneStyle.borderColor,
        },
      ]}
    >
      <Text style={[styles.label, { color: toneStyle.textColor }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[0],
    borderWidth: 1,
    borderRadius: rounded.sm,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: typography.caption.size,
    lineHeight: typography.caption.lineHeight,
    fontWeight: typography.label.weight,
  },
});
