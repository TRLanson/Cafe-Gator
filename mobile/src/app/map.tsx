import { Ionicons } from '@expo/vector-icons';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CafeCard } from '../components/CafeCard';
import { CafePin } from '../components/CafePin';
import { GatorFace } from '../components/GatorFace';
import { useCafes } from '../hooks/useCafes';
import { signOut } from '../services/auth';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';
import { useFocusEffect } from 'expo-router';

// Starting view covering Toronto and Mississauga. We never track the user's location.
const START_REGION = {
  latitude: 43.64,
  longitude: -79.5,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5,
};

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const { cafes, visited, loading, error, toggleVisited } = useCafes();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const [statsVersion, setStatsVersion] = useState(0);
  // Refresh the scorecard whenever we come back from the review screen
  useFocusEffect(
    useCallback(() => {
      setStatsVersion((v) => v + 1);
    }, []),
  );

  const selected = cafes.find((c) => c.id === selectedId) ?? null;
  // The profile and naviGator buttons sit above the popup so they stay visible
  const buttonsBottom = selected ? cardHeight + 16 : insets.bottom + 16;

  const selectCafe = (cafe: Cafe) => {
    setSelectedId(cafe.id);
    mapRef.current?.animateToRegion(
      {
        latitude: cafe.latitude,
        longitude: cafe.longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      },
      400,
    );
  };

  return (
    <View style={styles.screen}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={START_REGION}
        toolbarEnabled={false}
        onPress={() => setSelectedId(null)}
      >
        {cafes.map((cafe) => (
          <Marker
            key={cafe.id}
            coordinate={{ latitude: cafe.latitude, longitude: cafe.longitude }}
            anchor={{ x: 0.5, y: 1 }}
            onPress={(e) => {
              e.stopPropagation();
              selectCafe(cafe);
            }}
          >
            <CafePin visited={visited.has(cafe.id)} selected={cafe.id === selectedId} />
          </Marker>
        ))}
      </MapView>

      {/* Search bar (becomes functional in the search stage) */}
      <View style={[styles.searchWrap, { top: insets.top + 12 }]}>
        <Pressable style={styles.search} accessibilityRole="button" accessibilityLabel="Enter a location">
          <Ionicons name="search" size={20} color={colors.inkSoft} />
          <Text style={styles.searchText} maxFontSizeMultiplier={1.2}>
            Enter a location
          </Text>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      {/* Profile above naviGator, bottom right */}
      <View style={[styles.buttons, { bottom: buttonsBottom }]}>
        {/* TEMPORARY: signs out until the profile screen is built */}
        <Pressable
          onPress={signOut}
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
          onToggleVisited={() => toggleVisited(selected.id)}
          onClose={() => setSelectedId(null)}
          onHeight={setCardHeight}
          refreshKey={statsVersion}
        />
      ) : null}

      {loading ? (
        <View style={styles.loading} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.black} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  searchWrap: { position: 'absolute', left: 16, right: 16 },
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
    loading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});