import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CafeCard } from '../components/CafeCard';
import { CafeMarker } from '../components/CafeMarker';
import { GatorFace } from '../components/GatorFace';
import { OriginMarker } from '../components/OriginMarker';
import { SearchPanel } from '../components/SearchPanel';
import { useCafes } from '../hooks/useCafes';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';
import { LatLng, Origin } from '../types/search';
import { distanceKm } from '../utils/geo';

// Starting view covering Toronto and Mississauga. We never track the user's location.
const START_REGION = {
  latitude: 43.64,
  longitude: -79.5,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5,
};

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const { cafes, visited, loading, tooFarOut, hitLimit, error, loadRegion, toggleVisited } =
    useCafes();
  const [selected, setSelected] = useState<Cafe | null>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const [statsVersion, setStatsVersion] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [radiusKm, setRadiusKm] = useState<number | null>(null);

  // Refresh the scorecard whenever we come back from the review screen
  useFocusEffect(
    useCallback(() => {
      setStatsVersion((v) => v + 1);
    }, []),
  );

  // The profile and naviGator buttons sit above the popup so they stay visible
  const buttonsBottom = selected ? cardHeight + 16 : insets.bottom + 16;

  // Only draw cafes inside the chosen distance
  const visibleCafes =
    origin && radiusKm !== null ? cafes.filter((c) => distanceKm(origin, c) <= radiusKm) : cafes;

  const flyTo = useCallback((center: LatLng, radius: number | null) => {
    const delta = radius ? Math.max(0.03, (radius / 111) * 2.6) : 0.06;
    mapRef.current?.animateToRegion(
      {
        latitude: center.latitude,
        longitude: center.longitude,
        latitudeDelta: delta,
        longitudeDelta: delta,
      },
      500,
    );
  }, []);

  const selectCafe = useCallback((cafe: Cafe) => {
    setSelected(cafe);
    mapRef.current?.animateToRegion(
      {
        latitude: cafe.latitude,
        longitude: cafe.longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      },
      400,
    );
  }, []);

  const handleSetOrigin = (next: Origin) => {
    setOrigin(next);
    flyTo(next, radiusKm);
  };

  const handleChangeRadius = (km: number | null) => {
    setRadiusKm(km);
    if (origin) flyTo(origin, km);
  };

  const clearOrigin = () => {
    setOrigin(null);
    setRadiusKm(null);
  };

  const hint = tooFarOut
    ? 'Zoom in to see cafes'
    : hitLimit
      ? 'Showing 250 cafes. Zoom in to see more.'
      : loading
        ? 'Searching this area…'
        : null;

  return (
    <View style={styles.screen}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={START_REGION}
        toolbarEnabled={false}
        onMapReady={() => loadRegion(START_REGION)}
        onRegionChangeComplete={loadRegion}
        onPress={() => setSelected(null)}
      >
        {origin && radiusKm !== null ? (
          <Circle
            center={{ latitude: origin.latitude, longitude: origin.longitude }}
            radius={radiusKm * 1000}
            strokeColor="rgba(17,17,17,0.6)"
            fillColor="rgba(17,17,17,0.06)"
            strokeWidth={2}
          />
        ) : null}

        {visibleCafes.map((cafe) => {
          const isVisited = visited.has(cafe.id);
          const isSelected = selected?.id === cafe.id;
          return (
            <CafeMarker
              key={`${cafe.id}-${isVisited}-${isSelected}`}
              cafe={cafe}
              visited={isVisited}
              selected={isSelected}
              onPress={selectCafe}
            />
          );
        })}

        {origin ? <OriginMarker key={`${origin.latitude}-${origin.longitude}`} origin={origin} /> : null}
      </MapView>

      <View style={[styles.searchWrap, { top: insets.top + 12 }]}>
        <Pressable
          onPress={() => setSearchOpen(true)}
          style={styles.search}
          accessibilityRole="button"
          accessibilityLabel="Enter a location"
        >
          <Ionicons name="search" size={20} color={colors.inkSoft} />
          <Text style={styles.searchText} maxFontSizeMultiplier={1.2}>
            Enter a location
          </Text>
        </Pressable>

        {origin ? (
          <View style={styles.pill}>
            <Pressable
              onPress={() => setSearchOpen(true)}
              style={styles.pillMain}
              accessibilityRole="button"
              accessibilityLabel="Change location or distance"
            >
              <Ionicons name="navigate" size={14} color={colors.black} />
              <Text style={styles.pillText} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {`${origin.label}${radiusKm !== null ? ` · within ${radiusKm} km` : ''}`}
              </Text>
            </Pressable>
            <Pressable onPress={clearOrigin} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear location">
              <Ionicons name="close" size={16} color={colors.inkSoft} />
            </Pressable>
          </View>
        ) : null}

        {hint ? (
          <View style={styles.pill}>
            <Text style={styles.pillText} maxFontSizeMultiplier={1.2}>
              {hint}
            </Text>
          </View>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      {/* Profile above naviGator, bottom right */}
      <View style={[styles.buttons, { bottom: buttonsBottom }]}>
        {/* TEMPORARY: signs out until the profile screen is built */}
        <Pressable
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Profile"
          style={styles.roundButton}
        >
          <Ionicons name="person" size={24} color={colors.black} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ask naviGator"
          style={[styles.roundButton, styles.gatorButton]}
        >
          <GatorFace size={42} />
        </Pressable>
      </View>

      {selected ? (
        <CafeCard
          key={selected.id}
          cafe={selected}
          visited={visited.has(selected.id)}
          refreshKey={statsVersion}
          origin={origin}
          onToggleVisited={() => toggleVisited(selected.id)}
          onClose={() => setSelected(null)}
          onHeight={setCardHeight}
        />
      ) : null}

      {searchOpen ? (
        <SearchPanel
          origin={origin}
          radiusKm={radiusKm}
          onChangeRadius={handleChangeRadius}
          onSetOrigin={handleSetOrigin}
          onClearOrigin={clearOrigin}
          onSelectCafe={(cafe) => {
            selectCafe(cafe);
            setSearchOpen(false);
          }}
          onClose={() => setSearchOpen(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  searchWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'stretch' },
  search: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 10,
    shadowColor: colors.black,
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  searchText: { fontFamily: fonts.body, fontSize: 16, color: colors.inkSoft },
  pill: {
    alignSelf: 'center',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  pillMain: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillText: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.black },
  error: {
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.red,
    backgroundColor: colors.white,
    padding: 8,
    borderRadius: 10,
  },
  buttons: { position: 'absolute', right: 16, gap: 12 },
  roundButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  gatorButton: { backgroundColor: colors.latte },
});