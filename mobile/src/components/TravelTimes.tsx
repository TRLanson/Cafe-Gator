import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTravelTimes } from '../hooks/useTravelTimes';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';
import { Origin } from '../types/search';
import { distanceKm, formatDistance, formatMinutes } from '../utils/geo';

type TileProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  minutes: number | null | undefined;
  loading: boolean;
  emptyText: string;
};

function Tile({ icon, label, minutes, loading, emptyText }: TileProps) {
  return (
    <View style={styles.tile}>
      <Ionicons name={icon} size={22} color={colors.black} />
      <Text style={styles.label} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
      {loading ? (
        <ActivityIndicator size="small" color={colors.black} />
      ) : (
        <Text style={styles.value} maxFontSizeMultiplier={1.2}>
          {minutes !== null && minutes !== undefined ? formatMinutes(minutes) : emptyText}
        </Text>
      )}
    </View>
  );
}

export function TravelTimes({ origin, cafe }: { origin: Origin; cafe: Cafe }) {
  const { times, loading, failed } = useTravelTimes(origin, cafe);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title} maxFontSizeMultiplier={1.2}>
        {`Getting there from ${origin.label}`}
      </Text>
      <Text style={styles.distance} maxFontSizeMultiplier={1.2}>
        {`${formatDistance(distanceKm(origin, cafe))} away in a straight line`}
      </Text>
      <View style={styles.row}>
        <Tile icon="car-outline" label="Drive" minutes={times?.drive} loading={loading} emptyText="–" />
        <Tile icon="bus-outline" label="Bus" minutes={times?.transit} loading={loading} emptyText="No route" />
        <Tile icon="walk-outline" label="Walk" minutes={times?.walk} loading={loading} emptyText="–" />
      </View>
      {failed ? <Text style={styles.error}>Travel times are unavailable right now.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 26 },
  title: { fontFamily: fonts.display, fontSize: 20, color: colors.black },
  distance: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, marginTop: 4, marginBottom: 12 },
  row: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: colors.sand,
  },
  label: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft },
  value: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.black },
  error: { fontFamily: fonts.body, fontSize: 13, color: colors.red, marginTop: 10 },
});