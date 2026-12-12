import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import {
  CROWD,
  NOISE,
  OUTLETS,
  RATING_CATEGORIES,
  TABLE_SIZE,
  WIFI,
  labelFor,
} from '../constants/reviewOptions';
import { useAuth } from '../providers/AuthProvider';
import { CafePhotoItem, DrinkItem, fetchMyCafePhotos, fetchMyDrinks } from '../services/cafeContent';
import { fetchMyReview } from '../services/reviews';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Review } from '../types/review';

type Data = { key: string; review: Review | null; photos: CafePhotoItem[]; drinks: DrinkItem[] };

function buildFacts(r: Review): string[] {
  const facts: string[] = [];
  const add = (name: string, value: string | null) => {
    if (value) facts.push(`${name}: ${value}`);
  };
  add('Wifi', labelFor(WIFI, r.wifi));
  add('Outlets', labelFor(OUTLETS, r.outlets));
  add('Laptop-friendly', r.laptopFriendly === null ? null : r.laptopFriendly ? 'Yes' : 'No');
  add('Tables', labelFor(TABLE_SIZE, r.tableSize));
  add('Noise', labelFor(NOISE, r.noise));
  add('Seating time limit', r.timeLimit === null ? null : r.timeLimit ? 'Yes' : 'No');
  add('Crowd', labelFor(CROWD, r.crowd));
  add('Peak hours', r.peakHours || null);
  return facts;
}

export function MyReviewSummary({ cafeId, refreshKey }: { cafeId: string; refreshKey: number }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [data, setData] = useState<Data | null>(null);
  const key = `${cafeId}|${refreshKey}`;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([fetchMyReview(userId, cafeId), fetchMyCafePhotos(cafeId), fetchMyDrinks(cafeId)])
      .then(([review, photos, drinks]) => {
        if (!cancelled) setData({ key, review, photos, drinks });
      })
      .catch((e) => {
        if (__DEV__) console.warn('My review load failed:', e);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, cafeId, key]);

  if (!data || data.key !== key) {
    return <Text style={styles.muted}>Loading your notes…</Text>;
  }
  const { review, photos, drinks } = data;

  return (
    <View>
      <Text style={styles.title} maxFontSizeMultiplier={1.2}>
        Your review
      </Text>

      {!review && photos.length === 0 && drinks.length === 0 ? (
        <Text style={styles.muted}>You have not reviewed this cafe yet.</Text>
      ) : null}

      {review ? (
        <View>
          <Text style={styles.overall} maxFontSizeMultiplier={1.2}>
            {`Overall: ${review.overall ?? '–'}/10`}
          </Text>
          {RATING_CATEGORIES.map(({ key: k, label }) => {
            const score = review.scores[k];
            return score !== null ? (
              <Text key={k} style={styles.line} maxFontSizeMultiplier={1.2}>
                {`${label}: ${score}/10`}
              </Text>
            ) : null;
          })}
          {buildFacts(review).length > 0 ? (
            <View style={styles.chips}>
              {buildFacts(review).map((f) => (
                <Text key={f} style={styles.fact} maxFontSizeMultiplier={1.2}>
                  {f}
                </Text>
              ))}
            </View>
          ) : null}
          {review.vibeTags.length > 0 ? (
            <View style={styles.chips}>
              {review.vibeTags.map((v) => (
                <Text key={v} style={styles.vibe} maxFontSizeMultiplier={1.2}>
                  {v}
                </Text>
              ))}
            </View>
          ) : null}
          {review.comment ? (
            <Text style={styles.comment} maxFontSizeMultiplier={1.2}>
              {review.comment}
            </Text>
          ) : null}
        </View>
      ) : null}

      {photos.length > 0 ? (
        <View style={styles.photoRow}>
          {photos.map((p) => (
            <Image key={p.id} source={{ uri: p.url }} style={styles.photo} accessibilityLabel="Your photo of this cafe" />
          ))}
        </View>
      ) : null}

      {drinks.length > 0 ? (
        <View style={styles.drinks}>
          <Text style={styles.subTitle} maxFontSizeMultiplier={1.2}>
            Drinks you tried
          </Text>
          {drinks.map((d) => (
            <View key={d.id} style={styles.drinkRow}>
              {d.photoUrl ? (
                <Image source={{ uri: d.photoUrl }} style={styles.drinkPhoto} accessibilityLabel={`Photo of ${d.name}`} />
              ) : null}
              <View style={styles.drinkBody}>
                <Text style={styles.drinkName} maxFontSizeMultiplier={1.2}>
                  {d.rating !== null ? `${d.name}  ${d.rating}/10` : d.name}
                </Text>
                {d.comment ? (
                  <Text style={styles.line} maxFontSizeMultiplier={1.2}>
                    {d.comment}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 20, color: colors.black, marginTop: 26, marginBottom: 10 },
  subTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.black, marginBottom: 8 },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft },
  overall: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.black, marginBottom: 6 },
  line: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.inkSoft },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  fact: { fontFamily: fonts.body, fontSize: 13, color: colors.black, backgroundColor: colors.sand, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, overflow: 'hidden' },
  vibe: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.black, backgroundColor: colors.latte, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, overflow: 'hidden' },
  comment: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.black, marginTop: 12 },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  photo: { width: 84, height: 84, borderRadius: 12, backgroundColor: colors.lightGrey },
  drinks: { marginTop: 18 },
  drinkRow: { flexDirection: 'row', gap: 12, paddingVertical: 8 },
  drinkPhoto: { width: 52, height: 52, borderRadius: 10, backgroundColor: colors.lightGrey },
  drinkBody: { flex: 1 },
  drinkName: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.black },
});