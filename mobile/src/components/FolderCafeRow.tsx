import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCafeReviews } from '../hooks/useCafeReviews';
import { usePlaceDetails } from '../hooks/usePlaceDetails';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';
import { todayHours } from '../utils/hours';
import { MyReviewSummary } from './MyReviewSummary';
import { PhotoCarousel } from './PhotoCarousel';
import { Scorecard } from './ScoreCard';

type Props = {
  cafe: Cafe;
  expanded: boolean;
  refreshKey: number;
  onToggle: () => void;
};

export function FolderCafeRow({ cafe, expanded, refreshKey, onToggle }: Props) {
  const router = useRouter();
  const { details, error } = usePlaceDetails(cafe.googlePlaceId);
  const { stats, hasMyReview } = useCafeReviews(cafe.id, refreshKey);

  const score = stats && stats.reviewCount > 0 ? stats.overall : null;
  const reviewCount = stats?.reviewCount ?? 0;
  const vibes = stats ? stats.topVibes.slice(0, 3) : [];

  let hoursLabel = 'Hours not available';
  if (details) {
    const status = details.openNow === null ? null : details.openNow ? 'Open now' : 'Closed';
    const parts = [status, todayHours(details.weekdayHours)].filter(Boolean);
    if (parts.length > 0) hoursLabel = parts.join(' · ');
  } else if (!error) {
    hoursLabel = 'Loading hours…';
  }

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={styles.summary}
      >
        <View style={styles.summaryBody}>
          <Text style={styles.name} maxFontSizeMultiplier={1.2}>
            {cafe.name}
          </Text>
          <View style={styles.line}>
            <Ionicons name="location-outline" size={16} color={colors.inkSoft} />
            <Text style={styles.lineText} maxFontSizeMultiplier={1.2}>
              {details?.address ?? (error ? 'Location unavailable' : 'Loading location…')}
            </Text>
          </View>
          <View style={styles.line}>
            <Ionicons name="star-outline" size={16} color={colors.inkSoft} />
            <Text style={styles.lineText} maxFontSizeMultiplier={1.2}>
              {score !== null
                ? `${score.toFixed(1)}/10 · ${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`
                : 'No ratings yet'}
            </Text>
          </View>
          <View style={styles.line}>
            <Ionicons name="time-outline" size={16} color={colors.inkSoft} />
            <Text style={styles.lineText} maxFontSizeMultiplier={1.2}>
              {hoursLabel}
            </Text>
          </View>
          {vibes.length > 0 ? (
            <View style={styles.tags}>
              {vibes.map((v) => (
                <Text key={v} style={styles.tag} maxFontSizeMultiplier={1.2}>
                  {v}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.inkSoft} />
      </Pressable>

      {expanded ? (
        <View style={styles.details}>
          {details ? (
            <>
              <PhotoCarousel photos={details.photos} />
              {details.rating !== null ? (
                <Text style={styles.googleLine} maxFontSizeMultiplier={1.2}>
                  {`${details.rating.toFixed(1)} on Google`}
                  {details.ratingCount ? ` (${details.ratingCount.toLocaleString()} reviews)` : ''}
                </Text>
              ) : null}
              {details.weekdayHours.length > 0 ? (
                <View style={styles.hours}>
                  {details.weekdayHours.map((l) => (
                    <Text key={l} style={styles.hoursLine} maxFontSizeMultiplier={1.2}>
                      {l}
                    </Text>
                  ))}
                </View>
              ) : null}
            </>
          ) : null}

          <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.2}>
            Cafe Gator scorecard
          </Text>
          <Scorecard stats={stats} />

          <MyReviewSummary cafeId={cafe.id} refreshKey={refreshKey} />

          <Pressable
            onPress={() =>
              router.push({ pathname: '/review', params: { cafeId: cafe.id, cafeName: cafe.name } })
            }
            accessibilityRole="button"
            style={styles.reviewButton}
          >
            <Text style={styles.reviewButtonText} maxFontSizeMultiplier={1.2}>
              {hasMyReview ? 'Edit your review' : 'Rate this cafe'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    overflow: 'hidden',
    marginBottom: 14,
  },
  summary: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 18 },
  summaryBody: { flex: 1 },
  name: { fontFamily: fonts.display, fontSize: 20, color: colors.black, marginBottom: 8 },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 4 },
  lineText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.inkSoft },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  tag: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.black, backgroundColor: colors.latte, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' },
  details: { paddingHorizontal: 24, paddingBottom: 24, borderTopWidth: 1, borderTopColor: colors.lightGrey },
  googleLine: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.black, marginTop: 16 },
  hours: { marginTop: 8 },
  hoursLine: { fontFamily: fonts.body, fontSize: 13, lineHeight: 21, color: colors.inkSoft },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.black, marginTop: 26, marginBottom: 12 },
  reviewButton: { height: 50, borderRadius: 16, backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  reviewButtonText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.white },
});