import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@jelantahku/shared/tokens';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Input } from '@/components/Input';
import { LiterText } from '@/components/LiterText';
import { MoneyText } from '@/components/MoneyText';
import { StatusBadge } from '@/components/StatusBadge';
import { fontFamilies } from '@/theme/fonts';

export default function HomeScreen() {
  const [pressCount, setPressCount] = useState(0);
  const [phone, setPhone] = useState('');

  const phoneError =
    phone.length > 0 && phone.length < 10
      ? 'Nomor HP minimal 10 digit.'
      : undefined;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.eyebrow}>Aplikasi mitra warung</Text>
      <Text style={styles.title}>JelantahKu</Text>
      <Text style={styles.body}>
        Catat setoran minyak jelantah, tukar sembako, dan kelola jeriken
        bersegel dari warung mitra.
      </Text>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Fondasi mobile</Text>
        <Text style={styles.cardBody}>
          Token, huruf, Button, Card, dan Input sudah terhubung. Tombol utama
          sudah ditekan {pressCount} kali.
        </Text>

         <View style={styles.badgeRow}>
        <StatusBadge label="Terbuka" tone="success" />
        <StatusBadge label="Menunggu ambil" tone="warning" />
        <StatusBadge label="Ditolak" tone="danger" />
        </View>
        <View style={styles.valueRow}>
           <Text style={styles.cardBody}>Contoh nilai:</Text>
           <MoneyText value={125000} />
           <Text style={styles.cardBody}>·</Text>
           <LiterText value={18.5} />
          </View>
      </Card>

      <Input
        label="Nomor HP penyetor"
        placeholder="08xxxxxxxxxx"
        helperText="Dipakai untuk mencari atau mendaftarkan penyetor."
        errorText={phoneError}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
      />

      <Button
        label="Mulai catat setoran"
        onPress={() => setPressCount((count) => count + 1)}
      />
      <Button
        label="Lihat jeriken"
        variant="secondary"
        onPress={() => setPressCount(0)}
      />
      <Button label="Contoh tombol nonaktif" variant="outline" disabled />

      <EmptyState
        title="Belum ada setoran"
        description="Setoran pertama dari penyetor akan muncul di sini."
        actionLabel="Catat setoran pertama"
        onAction={() => setPressCount((count) => count + 1)}
      />
      <ErrorState
        title="Data belum bisa dimuat"
        description="Periksa koneksi internet, lalu coba lagi."
        onAction={() => setPressCount(0)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing[4],
    padding: spacing[4],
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
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  valueRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing[2],
  },
});
