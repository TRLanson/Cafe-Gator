import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';
import { colors } from '../theme/colors';
import { Origin } from '../types/search';

export function OriginMarker({ origin }: { origin: Origin }) {
  const [tracking, setTracking] = useState(true);

  // Let the custom pin draw once, then stop re-rendering it
  useEffect(() => {
    const timer = setTimeout(() => setTracking(false), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker
      coordinate={{ latitude: origin.latitude, longitude: origin.longitude }}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracking}
      title={origin.label}
    >
      <View style={styles.dot}>
        <Ionicons name="navigate" size={16} color={colors.white} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.black,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});