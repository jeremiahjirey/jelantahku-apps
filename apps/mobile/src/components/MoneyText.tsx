import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, typography } from '@jelantahku/shared/tokens';
import { fontFamilies } from '@/theme/fonts';

type MoneyTextProps = Omit<TextProps, 'children'> & {
  value: number;
};

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function MoneyText({ value, style, ...textProps }: MoneyTextProps) {
  return (
    <Text style={[styles.text, style]} {...textProps}>
      {rupiahFormatter.format(value)}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontFamily: fontFamilies.semibold,
    fontSize: typography.body.size,
    lineHeight: typography.body.lineHeight,
    fontWeight: typography.label.weight,
    color: colors.primary,
  },
});
