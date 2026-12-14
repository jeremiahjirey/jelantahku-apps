import { StyleSheet, Text, View } from 'react-native';

import {
  colors,
  rounded,
  sizes,
  spacing,
  typography,
} from '@jelantahku/shared/tokens';

import { fontFamilies } from '@/theme/fonts';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
    <Text style={styles.eyebrow}>Aplikasi mitra warung</Text>
    <Text style={styles.title}>JelantahKu</Text>
    <Text style={styles.body}>
        Catat setoran minyak jelantah, tukar sembako, dan kelola jeriken
        bersegel dari warung mitra.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Fondasi mobile</Text>
        <Text style={styles.cardBody}>
          Expo Router dan token desain bersama sudah terhubung. Huruf dan
          komponen dasar menyusul pada sub-langkah berikutnya.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing[4],
    padding: spacing[4],
    backgroundColor: colors.background,
  },
  eyebrow: {
    fontFamily: fontFamilies.semibold,
    fontSize: typography.label.size,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
    color: colors.primary,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: typography.display.size,
    lineHeight: typography.display.lineHeight,
    fontWeight: typography.display.weight,
    color: colors.primary,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: typography.body.size,
    lineHeight: typography.body.lineHeight,
    fontWeight: typography.body.weight,
    color: colors.textMuted,
  },
  card: {
    gap: spacing[2],
    padding: sizes.cardPadding,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: rounded.md,
    backgroundColor: colors.surface,
  },
  cardTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: typography.label.size,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
    color: colors.primary,
  },
  cardBody: {
    fontFamily: fontFamilies.regular,
    fontSize: typography.body.size,
    lineHeight: typography.body.lineHeight,
    fontWeight: typography.body.weight,
    color: colors.textMuted,
  },
});
