import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = { visited: boolean; selected: boolean };

// Green pin = visited, grey pin = not visited yet
export function CafePin({ visited, selected }: Props) {
  const color = visited ? colors.gatorGreen : colors.grey;
  return (
    <View style={styles.wrapper}>
      <View style={[styles.circle, { backgroundColor: color }, selected && styles.selected]}>
        <Ionicons name="cafe" size={18} color={colors.white} />
      </View>
      <View style={[styles.tail, { borderTopColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  selected: { borderColor: colors.black, transform: [{ scale: 1.15 }] },
  tail: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});