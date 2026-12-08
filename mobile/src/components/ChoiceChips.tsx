import { StyleSheet, Text, View } from 'react-native';
import { Option } from '../constants/reviewOptions';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Chip } from './Chip';

type Props = {
  label: string;
  options: Option[];
  value: string | null;
  onChange: (value: string | null) => void;
};

export function ChoiceChips({ label, options, value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
      <View style={styles.row}>
        {options.map((o) => (
          <Chip
            key={o.value}
            label={o.label}
            selected={value === o.value}
            onPress={() => onChange(value === o.value ? null : o.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 18 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black, marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});