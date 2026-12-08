import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ReactNode, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../components/Chip';
import { ChoiceChips } from '../components/ChoiceChips';
import { FormField } from '../components/FormField';
import { DrinksSection } from '../components/DrinksSection';
import { MyPhotos } from '../components/MyPhotos';
import { ScorePicker } from '../components/ScorePicker';
import {
  CROWD,
  MAX_VIBE_TAGS,
  NOISE,
  OUTLETS,
  RATING_CATEGORIES,
  RatingKey,
  TABLE_SIZE,
  VIBE_TAGS,
  WIFI,
  YES_NO,
} from '../constants/reviewOptions';
import { useAuth } from '../providers/AuthProvider';
import { fetchMyReview, saveReview } from '../services/reviews';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Review } from '../types/review';

const EMPTY: Review = {
  overall: null,
  scores: { coffee: null, matcha: null, interior: null, food: null, seating: null, value_for_money: null },
  wifi: null,
  outlets: null,
  laptopFriendly: null,
  tableSize: null,
  noise: null,
  timeLimit: null,
  crowd: null,
  peakHours: '',
  vibeTags: [],
  comment: '',
};

const yesNo = (v: boolean | null) => (v === null ? null : v ? 'yes' : 'no');
const fromYesNo = (v: string | null) => (v === null ? null : v === 'yes');

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header" maxFontSizeMultiplier={1.2}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function ReviewScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const userId = session?.user.id;
  const { cafeId, cafeName } = useLocalSearchParams<{ cafeId: string; cafeName?: string }>();
  const [draft, setDraft] = useState<Review>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill the form if you've already reviewed this cafe
  useEffect(() => {
    if (!userId || !cafeId) return;
    let cancelled = false;
    fetchMyReview(userId, cafeId)
      .then((existing) => {
        if (!cancelled && existing) setDraft(existing);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId, cafeId]);

  const setScore = (key: RatingKey, value: number | null) =>
    setDraft((d) => ({ ...d, scores: { ...d.scores, [key]: value } }));

  const toggleTag = (tag: string) =>
    setDraft((d) => {
      if (d.vibeTags.includes(tag)) return { ...d, vibeTags: d.vibeTags.filter((t) => t !== tag) };
      if (d.vibeTags.length >= MAX_VIBE_TAGS) return d;
      return { ...d, vibeTags: [...d.vibeTags, tag] };
    });

  const save = async () => {
    if (!userId || !cafeId) return;
    if (draft.overall === null) {
      setError('Pick an overall score from 1 to 10.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveReview(userId, cafeId, draft);
      router.back();
    } catch (e) {
      if (__DEV__) console.warn('Save review failed:', e);
      setError("Couldn't save your review. Please try again.");
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2} maxFontSizeMultiplier={1.15}>
            {cafeName ?? 'Rate this cafe'}
          </Text>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
            <Ionicons name="close" size={28} color={colors.black} />
          </Pressable>
        </View>

        <Section title="Your photos">
            <Text style={styles.note} maxFontSizeMultiplier={1.2}>
              Photos and drinks save as soon as you add them.
            </Text>
            <MyPhotos cafeId={cafeId} />
          </Section>

          <Section title="Drinks you tried">
            <DrinksSection cafeId={cafeId} />
        </Section>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Section title="Overall">
            <ScorePicker
              label="Your overall score (required)"
              value={draft.overall}
              onChange={(v) => setDraft((d) => ({ ...d, overall: v }))}
            />
          </Section>

          <Section title="Rate the details (optional)">
            {RATING_CATEGORIES.map(({ key, label }) => (
              <ScorePicker
                key={key}
                label={label}
                value={draft.scores[key]}
                onChange={(v) => setScore(key, v)}
                hint={key === 'matcha' ? "Leave blank if they don't serve matcha" : undefined}
              />
            ))}
          </Section>

          <Section title="Good to know">
            <ChoiceChips label="Wifi" options={WIFI} value={draft.wifi} onChange={(v) => setDraft((d) => ({ ...d, wifi: v }))} />
            <ChoiceChips label="Power outlets" options={OUTLETS} value={draft.outlets} onChange={(v) => setDraft((d) => ({ ...d, outlets: v }))} />
            <ChoiceChips label="Laptop / iPad friendly seating" options={YES_NO} value={yesNo(draft.laptopFriendly)} onChange={(v) => setDraft((d) => ({ ...d, laptopFriendly: fromYesNo(v) }))} />
            <ChoiceChips label="Table size and comfort" options={TABLE_SIZE} value={draft.tableSize} onChange={(v) => setDraft((d) => ({ ...d, tableSize: v }))} />
            <ChoiceChips label="Noise level" options={NOISE} value={draft.noise} onChange={(v) => setDraft((d) => ({ ...d, noise: v }))} />
            <ChoiceChips label="Time limit on seating" options={YES_NO} value={yesNo(draft.timeLimit)} onChange={(v) => setDraft((d) => ({ ...d, timeLimit: fromYesNo(v) }))} />
            <ChoiceChips label="Typical crowd" options={CROWD} value={draft.crowd} onChange={(v) => setDraft((d) => ({ ...d, crowd: v }))} />
            <FormField
              label="Peak hours"
              value={draft.peakHours}
              onChangeText={(t) => setDraft((d) => ({ ...d, peakHours: t }))}
              placeholder="e.g. weekdays 8 to 10am"
              maxLength={100}
            />
          </Section>

          <Section title={`Vibe (pick up to ${MAX_VIBE_TAGS})`}>
            <View style={styles.tagRow}>
              {VIBE_TAGS.map((tag) => (
                <Chip key={tag} label={tag} selected={draft.vibeTags.includes(tag)} onPress={() => toggleTag(tag)} />
              ))}
            </View>
          </Section>

          <Section title="Your thoughts (optional)">
            <FormField
              label="Comment"
              value={draft.comment}
              onChangeText={(t) => setDraft((d) => ({ ...d, comment: t }))}
              multiline
              maxLength={1000}
              placeholder="What stood out?"
            />
          </Section>
        </ScrollView>

        <View style={styles.footer}>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable
            onPress={save}
            disabled={saving}
            accessibilityRole="button"
            style={({ pressed }) => [styles.save, (pressed || saving) && styles.pressed]}
          >
            <Text style={styles.saveText} maxFontSizeMultiplier={1.2}>
              {saving ? 'Saving…' : 'Save review'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 28, color: colors.black },
  scroll: { paddingHorizontal: 24, paddingBottom: 24 },
  section: { marginTop: 20 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.black, marginBottom: 12 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    note: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft, marginBottom: 12 },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 12, backgroundColor: colors.cream },
  error: { fontFamily: fonts.body, fontSize: 14, color: colors.red, marginBottom: 8 },
  save: {
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.white },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});