import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';

type Props = {
  cafe: Cafe;
  visited: boolean;
  onToggleVisited: () => void;
  onClose: () => void;
  onHeight: (height: number) => void;
};

export function CafeCard({ cafe, visited, onToggleVisited, onClose, onHeight }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.card, { paddingBottom: 20 + insets.bottom }]}
      onLayout={(e) => onHeight(e.nativeEvent.layout.height)}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={2} maxFontSizeMultiplier={1.2}>
          {cafe.name}
        </Text>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
          <Ionicons name="close" size={26} color={colors.black} />
        </Pressable>
      </View>
      <View style={styles.row}>
        <Text style={styles.label} maxFontSizeMultiplier={1.2}>
          I&apos;ve been here
        </Text>
        <Switch
          value={visited}
          onValueChange={onToggleVisited}
          trackColor={{ false: colors.lightGrey, true: colors.gatorGreen }}
          thumbColor={colors.white}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 22,
    shadowColor: colors.black,
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 16,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  name: { flex: 1, fontFamily: fonts.display, fontSize: 24, color: colors.black },
  row: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
});