import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

type Props = TextInputProps & {
  label: string;
  error?: string | null;
  disabled?: boolean;
};

export function FormField({ label, error, disabled, onFocus, onBlur, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        editable={!disabled}
        placeholderTextColor={colors.grey}
        maxFontSizeMultiplier={1.2}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          inputProps.multiline && styles.multiline,
          focused && styles.inputFocused,
          disabled && styles.disabled,
          !!error && styles.inputError,
        ]}
      />
      {error ? (
        <Text style={styles.error} maxFontSizeMultiplier={1.2}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 18 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black, marginBottom: 8 },
  input: {
    height: 54,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.black,
    backgroundColor: colors.white,
  },
  multiline: { height: 120, paddingTop: 14, textAlignVertical: 'top' },
  inputFocused: { borderColor: colors.black },
  disabled: { backgroundColor: colors.sand, borderColor: colors.line, color: colors.grey },
  inputError: { borderColor: colors.red },
  error: { fontFamily: fonts.body, color: colors.red, fontSize: 13, marginTop: 6 },
});