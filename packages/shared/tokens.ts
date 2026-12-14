// Token desain JelantahKu — sumber: DESIGN.md Bagian 3.
// Ditulis sekali di packages/shared, dipakai mobile dan web.

export const colors = {
  primary: '#283F1C', // Deep Green — teks utama, tombol utama, header, sidebar
  background: '#FFFFFF', // White — latar, teks di atas Deep Green
  secondary: '#68EDCC', // Seafoam — sukses, item terpilih, badge terverifikasi
  accent: '#FAA51A', // Sunflower — aksi penting tunggal, peringatan, menunggu sinyal
  surface: '#F4F6F3', // latar kartu dan baris tabel
  border: '#D5DCD1', // garis pemisah
  textMuted: '#55664D', // teks keterangan
  danger: '#B3261E', // ditolak, error, hapus
} as const;

// Kontras: di atas Seafoam/Sunflower selalu teks Deep Green.
// Jangan teks putih di atasnya, dan jangan pakai keduanya sebagai warna teks di latar putih.

export const typography = {
  fontFamily: 'Plus Jakarta Sans',
  display: { size: 32, lineHeight: 40, weight: '700' },
  title: { size: 22, lineHeight: 28, weight: '700' },
  body: { size: 16, lineHeight: 24, weight: '400' },
  label: { size: 14, lineHeight: 20, weight: '600' },
  caption: { size: 12, lineHeight: 16, weight: '400' },
} as const;

// Rupiah dan liter memakai angka tabular, format Rp4.500 dan 2,50 L.
// Formatting-nya nanti di MoneyText/LiterText, bukan di token ini.

export const spacing = [4, 8, 12, 16, 24, 32] as const;

export const rounded = { sm: 8, md: 12 } as const;

export const sizes = {
  touchTargetMin: 48, // target sentuh minimal mobile
  buttonHeightMobile: 52,
  buttonHeightWeb: 40,
  cardPadding: 16,
} as const;

export type ColorToken = keyof typeof colors;
