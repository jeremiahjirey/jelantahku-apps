/**
 * Normalisasi nomor HP Indonesia ke format +62...
 * Menerima awalan 08, 62, +62, atau 8, dengan spasi/strip/titik/kurung.
 * Mengembalikan null bila nomor tidak valid.
 */
export function normalizePhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-().]/g, "");

  let national: string;
  if (cleaned.startsWith("+62")) {
    national = cleaned.slice(3);
  } else if (cleaned.startsWith("62")) {
    national = cleaned.slice(2);
  } else if (cleaned.startsWith("0")) {
    national = cleaned.slice(1);
  } else if (cleaned.startsWith("8")) {
    national = cleaned;
  } else {
    return null;
  }

  if (!/^8\d{7,11}$/.test(national)) {
    return null;
  }

  return `+62${national}`;
}

export function isValidPhone(input: string): boolean {
  return normalizePhone(input) !== null;
}
