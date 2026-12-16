import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Stamp } from '../components/Stamp';
import { StampData, fetchStamps } from '../services/passport';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { findStampIndex, spreadCount, spreadOfStamp, stampsOnSpread } from '../utils/passport';

const PAPER = '#FBF7EE';
const CREASE_ALPHAS = [0, 0.02, 0.04, 0.07, 0.1, 0.07, 0.04, 0.02, 0];
const STRIP_WIDTH = 3.5;

// Faint wavy lines, like the security patterns printed on passport pages
function PageLines({ width, height }: { width: number; height: number }) {
  const lines = [];
  for (let y = 18; y < height - 18; y += 16) {
    lines.push(
      <Path
        key={y}
        d={`M0 ${y} Q${width * 0.25} ${y - 6} ${width * 0.5} ${y} Q${width * 0.75} ${y + 6} ${width} ${y}`}
        stroke="#EADFC8"
        strokeWidth={1}
        fill="none"
      />,
    );
  }
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      {lines}
    </Svg>
  );
}

// The shadow where the two pages fold together
function Crease({ pageWidth, pageHeight }: { pageWidth: number; pageHeight: number }) {
  const total = CREASE_ALPHAS.length * STRIP_WIDTH;
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, left: pageWidth - total / 2, width: total, height: pageHeight, flexDirection: 'row' }}
    >
      {CREASE_ALPHAS.map((alpha, i) => (
        <View
          key={`strip${i}`}
          style={{ width: STRIP_WIDTH, height: pageHeight, backgroundColor: `rgba(70,45,10,${alpha})` }}
        />
      ))}
    </View>
  );
}

export default function PassportScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [stamps, setStamps] = useState<StampData[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [spread, setSpread] = useState(0);
  const [query, setQuery] = useState('');
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [rotate] = useState(() => new Animated.Value(0));
  const turning = useRef(false);

  const list = stamps ?? [];
  const lastSpread = spreadCount(list.length) - 1;

  // Load your stamps and open the passport on the newest page
  useEffect(() => {
    let cancelled = false;
    fetchStamps()
      .then((items) => {
        if (cancelled) return;
        setStamps(items);
        setSpread(items.length > 0 ? spreadOfStamp(items.length - 1) : 0);
      })
      .catch((e) => {
        if (__DEV__) console.warn('Passport load failed:', e);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Turn the page: spin to edge-on, swap the stamps, spin back
  const turnTo = useCallback(
    (target: number) => {
      if (turning.current || target === spread || target < 0 || target > lastSpread) return;
      turning.current = true;
      const direction = target > spread ? 1 : -1;
      Animated.timing(rotate, {
        toValue: 90 * direction,
        duration: 170,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        setSpread(target);
        rotate.setValue(-90 * direction);
        Animated.timing(rotate, {
          toValue: 0,
          duration: 170,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }).start(() => {
          turning.current = false;
        });
      });
    },
    [spread, lastSpread, rotate],
  );

  // After a short pause in typing, flip to the first stamp that matches
  useEffect(() => {
    if (!stamps || query.trim().length === 0) return;
    const timer = setTimeout(() => {
      const index = findStampIndex(stamps, query);
      if (index >= 0) {
        setHighlightId(stamps[index].cafeId);
        turnTo(spreadOfStamp(index));
      } else {
        setHighlightId(null);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query, stamps, turnTo]);

  const noMatch = stamps !== null && query.trim().length > 0 && findStampIndex(stamps, query) < 0;

  // Sizes
  const bookWidth = Math.min(width - 32, 520);
  const pageWidth = (bookWidth - 16) / 2;
  const stampSize = Math.min(pageWidth - 28, 150);
  const cellHeight = stampSize + 22;
  const pageHeight = cellHeight * 2 + 44;

  const { left, right } = stampsOnSpread(list, spread);

  const renderPage = (pageStamps: StampData[], pageNumber: number, side: 'left' | 'right', firstIndex: number) => (
    <View
      style={[
        styles.page,
        { width: pageWidth, height: pageHeight },
        side === 'left' ? styles.pageLeft : styles.pageRight,
      ]}
    >
      <PageLines width={pageWidth} height={pageHeight} />
      <View style={styles.pageStamps}>
        {[0, 1].map((slot) => {
          const stamp = pageStamps[slot];
          return (
            <View key={`slot${slot}`} style={{ height: cellHeight, alignItems: 'center', justifyContent: 'center' }}>
              {stamp ? (
                <Stamp
                  key={`${spread}-${stamp.cafeId}`}
                  stamp={stamp}
                  size={stampSize}
                  delay={140 + (firstIndex + slot) * 110}
                  highlighted={stamp.cafeId === highlightId}
                />
              ) : null}
            </View>
          );
        })}
      </View>
      <Text style={styles.pageNumber}>{pageNumber}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={28} color={colors.black} />
        </Pressable>
        <View style={styles.headerBody}>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.15}>
            Cafe passport
          </Text>
          {stamps ? (
            <Text style={styles.count} maxFontSizeMultiplier={1.2}>
              {`${stamps.length} ${stamps.length === 1 ? 'stamp' : 'stamps'}`}
            </Text>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={20} color={colors.inkSoft} />
          <TextInput
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              if (text.trim() === '') setHighlightId(null);
            }}
            placeholder="Search your stamps by cafe name"
            placeholderTextColor={colors.grey}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
            maxFontSizeMultiplier={1.2}
            accessibilityLabel="Search your stamps by cafe name"
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => {
                setQuery('');
                setHighlightId(null);
              }}
              hitSlop={10}
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={18} color={colors.grey} />
            </Pressable>
          ) : null}
        </View>
        {noMatch ? (
          <Text style={styles.message} maxFontSizeMultiplier={1.2}>
            No stamp for that cafe yet.
          </Text>
        ) : null}

        {stamps === null && !failed ? <ActivityIndicator style={styles.spinner} color={colors.black} /> : null}
        {failed ? <Text style={styles.error}>Could not load your passport. Check your connection and try again.</Text> : null}

        {stamps !== null ? (
          <View style={[styles.cover, { width: bookWidth }]}>
            <Animated.View
              style={{
                transform: [
                  { perspective: 1000 },
                  { rotateY: rotate.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] }) },
                ],
              }}
            >
              <View style={styles.spread}>
                {renderPage(left, spread * 2 + 1, 'left', 0)}
                {renderPage(right, spread * 2 + 2, 'right', 2)}
                <Crease pageWidth={pageWidth} pageHeight={pageHeight} />
              </View>
            </Animated.View>
          </View>
        ) : null}

        {stamps !== null ? (
          <View style={styles.controls}>
            <Pressable
              onPress={() => turnTo(spread - 1)}
              disabled={spread === 0}
              style={[styles.arrow, spread === 0 && styles.arrowDisabled]}
              accessibilityRole="button"
              accessibilityLabel="Previous pages"
            >
              <Ionicons name="chevron-back" size={26} color={colors.black} />
            </Pressable>
            <Text style={styles.pages} maxFontSizeMultiplier={1.2}>
              {`Pages ${spread * 2 + 1}–${spread * 2 + 2} of ${(lastSpread + 1) * 2}`}
            </Text>
            <Pressable
              onPress={() => turnTo(spread + 1)}
              disabled={spread >= lastSpread}
              style={[styles.arrow, spread >= lastSpread && styles.arrowDisabled]}
              accessibilityRole="button"
              accessibilityLabel="Next pages"
            >
              <Ionicons name="chevron-forward" size={26} color={colors.black} />
            </Pressable>
          </View>
        ) : null}

        {stamps !== null && stamps.length === 0 ? (
          <Text style={styles.message} maxFontSizeMultiplier={1.2}>
            No stamps yet. Mark a cafe as visited on the map to earn your first stamp.
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  headerBody: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 28, color: colors.black },
  count: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, marginTop: 2 },
  scroll: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 48 },
  searchWrap: {
    alignSelf: 'stretch',
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.black },
  spinner: { marginTop: 30 },
  message: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.inkSoft, textAlign: 'center', marginTop: 4, marginBottom: 12 },
  error: { fontFamily: fonts.body, fontSize: 14, color: colors.red, marginTop: 10 },
  cover: {
    backgroundColor: colors.black,
    borderRadius: 14,
    padding: 8,
    shadowColor: colors.black,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  spread: { flexDirection: 'row' },
  page: { backgroundColor: PAPER, overflow: 'hidden' },
  pageLeft: { borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
  pageRight: { borderTopRightRadius: 6, borderBottomRightRadius: 6 },
  pageStamps: { flex: 1, paddingTop: 6 },
  pageNumber: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    fontFamily: fonts.display,
    fontSize: 13,
    color: colors.inkSoft,
  },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 22 },
  arrow: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  arrowDisabled: { opacity: 0.35 },
  pages: { minWidth: 150, textAlign: 'center', fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black },
});