import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

type Props = {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  hint?: string;
};

const ROWS = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10],
];

export function ScorePicker({ label, value, onChange, hint }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
      {ROWS.map((row) => (
        <View key={row[0]} style={styles.row}>
          {row.map((n) => {
            const on = value === n;
            return (
              <Pressable
                key={n}
                onPress={() => onChange(on ? null : n)}
                accessibilityRole="button"
                accessibilityLabel={`${label}: ${n} out of 10`}
                accessibilityState={{ selected: on }}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{n}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 18 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  chip: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.black, borderColor: colors.black },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
  chipTextOn: { color: colors.white },
  hint: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft },
});