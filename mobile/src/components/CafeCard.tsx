import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCafeReviews } from '../hooks/useCafeReviews';
import { usePlaceDetails } from '../hooks/usePlaceDetails';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';
import { PhotoCarousel } from './PhotoCarousel';
import { SaveToFolder } from './SaveToFolder';
import { Origin } from '../types/search';
import { TravelTimes } from './TravelTimes';
import { Scorecard } from './ScoreCard';

type Props = {
  cafe: Cafe;
  visited: boolean;
  refreshKey: number;
  origin: Origin | null;
  onToggleVisited: () => void;
  onClose: () => void;
  onHeight: (height: number) => void;
};

// Google lists Monday first; JavaScript's getDay() starts on Sunday
function todayHours(lines: string[]): string | null {
  if (lines.length !== 7) return null;
  return lines[(new Date().getDay() + 6) % 7].replace(/^[^:]+:\s*/, '');
}

export function CafeCard({
  cafe,
  visited,
  refreshKey,
  origin,
  onToggleVisited,
  onClose,
  onHeight,
}: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { details, loading, error } = usePlaceDetails(cafe.googlePlaceId);
  const { stats, hasMyReview } = useCafeReviews(cafe.id, refreshKey);
  const [showAllHours, setShowAllHours] = useState(false);
  const today = details ? todayHours(details.weekdayHours) : null;

  return (
    <View
      style={[styles.card, { maxHeight: screenHeight * 0.72 }]}
      onLayout={(e) => onHeight(e.nativeEvent.layout.height)}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={2} maxFontSizeMultiplier={1.2}>
          {cafe.name}
        </Text>
        <SaveToFolder cafeId={cafe.id} />
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
          <Ionicons name="close" size={26} color={colors.black} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 + insets.bottom }}
      >
        {loading ? (
          <View style={styles.placeholder}>
            <ActivityIndicator color={colors.black} />
          </View>
        ) : null}

        {error ? (
          <Text style={styles.muted}>
            {"Couldn't load details from Google. You can still mark this cafe as visited."}
          </Text>
        ) : null}

        {details ? (
          <>
            <PhotoCarousel photos={details.photos} />

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={18} color={colors.black} />
              <Text style={styles.ratingText} maxFontSizeMultiplier={1.2}>
                {details.rating !== null ? `${details.rating.toFixed(1)} on Google` : 'No Google rating yet'}
                {details.ratingCount ? (
                  <Text style={styles.muted}>{` (${details.ratingCount.toLocaleString()} reviews)`}</Text>
                ) : null}
              </Text>
            </View>

            {details.address ? (
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={20} color={colors.inkSoft} />
                <Text style={[styles.infoText, styles.infoBody]} maxFontSizeMultiplier={1.2}>
                  {details.address}
                </Text>
              </View>
            ) : null}

            {details.weekdayHours.length > 0 ? (
              <Pressable
                onPress={() => setShowAllHours((v) => !v)}
                style={styles.infoRow}
                accessibilityRole="button"
                accessibilityLabel="Show opening hours"
              >
                <Ionicons name="time-outline" size={20} color={colors.inkSoft} />
                <View style={styles.infoBody}>
                  <Text style={styles.infoText} maxFontSizeMultiplier={1.2}>
                    {details.openNow !== null ? (
                      <Text style={details.openNow ? styles.open : styles.closed}>
                        {details.openNow ? 'Open now' : 'Closed'}
                      </Text>
                    ) : null}
                    {today ? `${details.openNow !== null ? ' · ' : ''}${today}` : ''}
                  </Text>
                  {showAllHours
                    ? details.weekdayHours.map((line) => (
                        <Text key={line} style={styles.hoursLine} maxFontSizeMultiplier={1.2}>
                          {line}
                        </Text>
                      ))
                    : null}
                </View>
                <Ionicons name={showAllHours ? 'chevron-up' : 'chevron-down'} size={18} color={colors.inkSoft} />
              </Pressable>
            ) : (
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={20} color={colors.inkSoft} />
                <Text style={[styles.infoText, styles.infoBody]}>Hours not available</Text>
              </View>
            )}
          </>
        ) : null}

        {origin ? <TravelTimes origin={origin} cafe={cafe} /> : null}
        <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.2}>
          Cafe Gator scorecard
        </Text>
        <Scorecard stats={stats} />

        <View style={styles.visitRow}>
          <Text style={styles.visitLabel} maxFontSizeMultiplier={1.2}>
            I&apos;ve been here
          </Text>
          <Switch
            value={visited}
            onValueChange={onToggleVisited}
            trackColor={{ false: colors.lightGrey, true: colors.gatorGreen }}
            thumbColor={colors.white}
          />
        </View>

        {visited ? (
          <Pressable
            onPress={() =>
              router.push({ pathname: '/review', params: { cafeId: cafe.id, cafeName: cafe.name } })
            }
            accessibilityRole="button"
            style={({ pressed }) => [styles.rateButton, pressed && styles.pressed]}
          >
            <Text style={styles.rateText} maxFontSizeMultiplier={1.2}>
              {hasMyReview ? 'Edit your review' : 'Rate this cafe'}
            </Text>
          </Pressable>
        ) : (
          <Text style={[styles.muted, styles.hintGap]}>Mark this cafe as visited to rate it.</Text>
        )}
      </ScrollView>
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
  placeholder: {
    height: 170,
    marginTop: 14,
    borderRadius: 16,
    backgroundColor: colors.sand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 },
  ratingText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.black },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 14 },
  infoBody: { flex: 1 },
  infoText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.black },
  open: { fontFamily: fonts.bodyBold, color: colors.black },
  closed: { fontFamily: fonts.bodyBold, color: colors.red },
  hoursLine: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.inkSoft },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.black, marginTop: 26, marginBottom: 12 },
  visitRow: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.lightGrey,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  visitLabel: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
  rateButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  rateText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },
  hintGap: { marginTop: 14 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});