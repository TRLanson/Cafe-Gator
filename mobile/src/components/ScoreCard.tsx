import { StyleSheet, Text, View } from 'react-native';
import {
  CROWD,
  NOISE,
  OUTLETS,
  RATING_CATEGORIES,
  TABLE_SIZE,
  WIFI,
  labelFor,
} from '../constants/reviewOptions';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { CafeStats } from '../types/review';

function buildFacts(s: CafeStats): string[] {
  const facts: string[] = [];
  const add = (name: string, value: string | null) => {
    if (value) facts.push(`${name}: ${value}`);
  };
  add('Wifi', labelFor(WIFI, s.wifi));
  add('Outlets', labelFor(OUTLETS, s.outlets));
  add('Laptop-friendly', s.laptopFriendly === null ? null : s.laptopFriendly ? 'Yes' : 'No');
  add('Tables', labelFor(TABLE_SIZE, s.tableSize));
  add('Noise', labelFor(NOISE, s.noise));
  add('Seating time limit', s.timeLimit === null ? null : s.timeLimit ? 'Yes' : 'No');
  add('Crowd', labelFor(CROWD, s.crowd));
  add('Peak hours', s.peakHours);
  return facts;
}

export function Scorecard({ stats }: { stats: CafeStats | null }) {
  if (!stats || stats.reviewCount === 0 || stats.overall === null) {
    return (
      <Text style={styles.muted}>No Cafe Gator reviews yet. Be the first to rate it!</Text>
    );
  }
  const facts = buildFacts(stats);

  return (
    <View>
      <View style={styles.overallRow}>
        <Text style={styles.overall}>{stats.overall.toFixed(1)}</Text>
        <Text style={styles.outOf}>/10</Text>
        <Text style={styles.count}>
          {stats.reviewCount} {stats.reviewCount === 1 ? 'review' : 'reviews'}
        </Text>
      </View>

      {RATING_CATEGORIES.map(({ key, label }) => {
        const score = stats.scores[key];
        return (
          <View key={key} style={styles.barRow}>
            <Text style={styles.barLabel} maxFontSizeMultiplier={1.2}>
              {label}
            </Text>
            <View style={styles.track}>
              {score !== null ? <View style={[styles.fill, { width: `${score * 10}%` }]} /> : null}
            </View>
            <Text style={styles.barValue} maxFontSizeMultiplier={1.2}>
              {score !== null ? score.toFixed(1) : key === 'matcha' ? 'No matcha' : '–'}
            </Text>
          </View>
        );
      })}

      {facts.length > 0 ? (
        <View style={styles.chips}>
          {facts.map((f) => (
            <Text key={f} style={styles.fact} maxFontSizeMultiplier={1.2}>
              {f}
            </Text>
          ))}
        </View>
      ) : null}

      {stats.topVibes.length > 0 ? (
        <View style={styles.chips}>
          {stats.topVibes.map((v) => (
            <Text key={v} style={styles.vibe} maxFontSizeMultiplier={1.2}>
              {v}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft },
  overallRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 },
  overall: { fontFamily: fonts.display, fontSize: 40, color: colors.black },
  outOf: { fontFamily: fonts.body, fontSize: 16, color: colors.inkSoft, marginLeft: 2 },
  count: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, marginLeft: 12 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  barLabel: { width: 118, fontFamily: fonts.body, fontSize: 13, color: colors.black },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.lightGrey, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.black },
  barValue: { width: 62, textAlign: 'right', fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.black },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  fact: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.black,
    backgroundColor: colors.sand,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  vibe: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.black,
    backgroundColor: colors.latte,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
});