import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { searchCafesByName } from '../services/cafeSearch';
import {
  LocationSuggestion,
  fetchPlaceLocation,
  newSessionToken,
  searchLocations,
} from '../services/geocoding';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';
import { Origin } from '../types/search';
import { boundsAround, distanceKm, formatDistance } from '../utils/geo';
import { Chip } from './Chip';

const RADIUS_OPTIONS: { label: string; km: number | null }[] = [
  { label: 'Any distance', km: null },
  { label: '1 km', km: 1 },
  { label: '2 km', km: 2 },
  { label: '5 km', km: 5 },
  { label: '10 km', km: 10 },
  { label: '25 km', km: 25 },
];

type Props = {
  origin: Origin | null;
  radiusKm: number | null;
  onChangeRadius: (km: number | null) => void;
  onSetOrigin: (origin: Origin) => void;
  onClearOrigin: () => void;
  onSelectCafe: (cafe: Cafe) => void;
  onClose: () => void;
};

type Results = { key: string; cafes: Cafe[]; places: LocationSuggestion[] };

function ResultRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.row} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={colors.black} />
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={2} maxFontSizeMultiplier={1.2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.rowSubtitle} maxFontSizeMultiplier={1.2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export function SearchPanel({
  origin,
  radiusKm,
  onChangeRadius,
  onSetOrigin,
  onClearOrigin,
  onSelectCafe,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const sessionToken = useRef(newSessionToken());
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Results>({ key: '', cafes: [], places: [] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = query.trim();
  const active = trimmed.length >= 2;
  const oLat = origin?.latitude;
  const oLng = origin?.longitude;
  const searchKey = `${trimmed}|${oLat ?? ''}|${oLng ?? ''}|${radiusKm ?? ''}`;

  // Wait for a short pause in typing, then search cafes and locations together
  useEffect(() => {
    if (trimmed.length < 2) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const bounds =
        oLat !== undefined && oLng !== undefined && radiusKm !== null
          ? boundsAround({ latitude: oLat, longitude: oLng }, radiusKm)
          : undefined;
      const [cafes, places] = await Promise.all([
        searchCafesByName(trimmed, bounds).catch((e) => {
          if (__DEV__) console.warn('Name search failed:', e);
          return [] as Cafe[];
        }),
        searchLocations(trimmed, sessionToken.current).catch((e) => {
          if (__DEV__) console.warn('Location search failed:', e);
          return [] as LocationSuggestion[];
        }),
      ]);
      if (!cancelled) setResults({ key: searchKey, cafes, places });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed, oLat, oLng, radiusKm, searchKey]);

  const ready = active && results.key === searchKey;
  const searching = active && !ready;
  const places = ready ? results.places : [];
  const cafeRows = (ready ? results.cafes : [])
    .map((cafe) => ({ cafe, km: origin ? distanceKm(origin, cafe) : null }))
    .filter((row) => row.km === null || radiusKm === null || row.km <= radiusKm)
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))
    .slice(0, 20);

  const chooseLocation = async (suggestion: LocationSuggestion) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const picked = await fetchPlaceLocation(
        suggestion.placeId,
        sessionToken.current,
        suggestion.label,
      );
      sessionToken.current = newSessionToken();
      onSetOrigin(picked);
      onClose();
    } catch (e) {
      if (__DEV__) console.warn('Place lookup failed:', e);
      setError("Couldn't look up that location. Please try again.");
      setBusy(false);
    }
  };

  return (
    <View style={[styles.panel, { paddingTop: insets.top + 8 }]}>
      <View style={styles.inputRow}>
        <View style={styles.inputWrap}>
          <Ionicons name="search" size={20} color={colors.inkSoft} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Search a location or a cafe"
            placeholderTextColor={colors.grey}
            style={styles.input}
            returnKeyType="search"
            autoCorrect={false}
            maxFontSizeMultiplier={1.2}
            accessibilityLabel="Search a location or a cafe"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.grey} />
            </Pressable>
          ) : null}
        </View>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
          <Text style={styles.cancel} maxFontSizeMultiplier={1.2}>
            Cancel
          </Text>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {origin ? (
          <View style={styles.originCard}>
            <View style={styles.originRow}>
              <Ionicons name="navigate" size={18} color={colors.black} />
              <Text style={styles.originText} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {`Your location: ${origin.label}`}
              </Text>
              <Pressable onPress={onClearOrigin} hitSlop={10} accessibilityRole="button">
                <Text style={styles.clear}>Clear</Text>
              </Pressable>
            </View>
            <Text style={styles.filterLabel} maxFontSizeMultiplier={1.2}>
              Show cafes within
            </Text>
            <View style={styles.chips}>
              {RADIUS_OPTIONS.map((o) => (
                <Chip
                  key={o.label}
                  label={o.label}
                  selected={radiusKm === o.km}
                  onPress={() => onChangeRadius(o.km)}
                />
              ))}
            </View>
          </View>
        ) : (
          <Text style={styles.muted} maxFontSizeMultiplier={1.2}>
            Set your location to see distances, travel times, and to filter cafes by distance.
          </Text>
        )}

        {!active ? (
          <Text style={styles.muted} maxFontSizeMultiplier={1.2}>
            Type at least 2 letters to search.
          </Text>
        ) : null}
        {searching ? <ActivityIndicator style={styles.spinner} color={colors.black} /> : null}
        {ready && cafeRows.length === 0 && places.length === 0 ? (
          <Text style={styles.muted} maxFontSizeMultiplier={1.2}>
            No matches. Try a different spelling.
          </Text>
        ) : null}

        {places.length > 0 ? (
          <View>
            <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.2}>
              Locations (pick one to set as your location)
            </Text>
            {places.map((p) => (
              <ResultRow
                key={p.placeId}
                icon="location-outline"
                title={p.label}
                onPress={() => chooseLocation(p)}
              />
            ))}
          </View>
        ) : null}

        {cafeRows.length > 0 ? (
          <View>
            <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.2}>
              Cafes
            </Text>
            {cafeRows.map(({ cafe, km }) => (
              <ResultRow
                key={cafe.id}
                icon="cafe-outline"
                title={cafe.name}
                subtitle={km !== null ? `${formatDistance(km)} away` : undefined}
                onPress={() => onSelectCafe(cafe)}
              />
            ))}
          </View>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { ...StyleSheet.absoluteFill, backgroundColor: colors.cream },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16 },
  inputWrap: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.black },
  cancel: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
  scroll: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 40 },
  originCard: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    marginBottom: 8,
  },
  originRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  originText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 15, color: colors.black },
  clear: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black, textDecorationLine: 'underline' },
  filterLabel: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black, marginTop: 14, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, marginTop: 14 },
  spinner: { marginTop: 20 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 18, color: colors.black, marginTop: 22, marginBottom: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowBody: { flex: 1 },
  rowTitle: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
  rowSubtitle: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft, marginTop: 2 },
  error: { fontFamily: fonts.body, fontSize: 14, color: colors.red, marginTop: 16 },
});