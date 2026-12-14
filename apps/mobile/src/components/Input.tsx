import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import {
  colors,
  rounded,
  sizes,
  spacing,
  typography,
} from '@jelantahku/shared/tokens';
import { fontFamilies } from '@/theme/fonts';

type InputProps = Omit<TextInputProps, 'style'> & {
  label: string;
  helperText?: string;
  errorText?: string;
  containerStyle?: ViewStyle;
};

export function Input({
  label,
  helperText,
  errorText,
  containerStyle,
  editable = true,
  onFocus,
  onBlur,
  ...textInputProps
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(errorText);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        editable={editable}
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          isFocused ? styles.inputFocused : null,
          hasError ? styles.inputError : null,
          !editable ? styles.inputDisabled : null,
        ]}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        {...textInputProps}
      />
      {hasError ? (
        <Text style={styles.errorText}>{errorText}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[1],
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: typography.label.size,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
    color: colors.primary,
  },
  input: {
    minHeight: sizes.buttonHeightMobile,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: rounded.md,
    backgroundColor: colors.background,
    fontFamily: fontFamilies.regular,
    fontSize: typography.body.size,
    lineHeight: typography.body.lineHeight,
    color: colors.primary,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  inputError: {
    borderColor: colors.danger,
  },
  inputDisabled: {
    backgroundColor: colors.surface,
    color: colors.textMuted,
    opacity: 0.7,
  },
  helperText: {
    fontFamily: fontFamilies.regular,
    fontSize: typography.caption.size,
    lineHeight: typography.caption.lineHeight,
    color: colors.textMuted,
  },
  errorText: {
    fontFamily: fontFamilies.regular,
    fontSize: typography.caption.size,
    lineHeight: typography.caption.lineHeight,
    color: colors.danger,
  },
});
