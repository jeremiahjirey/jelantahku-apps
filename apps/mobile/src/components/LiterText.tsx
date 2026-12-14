import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, typography } from '@jelantahku/shared/tokens';
import { fontFamilies } from '@/theme/fonts';

type LiterTextProps = Omit<TextProps, 'children'> & {
  value: number;
};

const literFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function LiterText({ value, style, ...textProps }: LiterTextProps) {
  return (
    <Text style={[styles.text, style]} {...textProps}>
      {literFormatter.format(value)} L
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
