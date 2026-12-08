import { memo, useEffect, useState } from 'react';
import { Marker } from 'react-native-maps';
import { Cafe } from '../types/cafe';
import { CafePin } from './CafePin';

type Props = {
  cafe: Cafe;
  visited: boolean;
  selected: boolean;
  onPress: (cafe: Cafe) => void;
};

function CafeMarkerBase({ cafe, visited, selected, onPress }: Props) {
  const [tracking, setTracking] = useState(true);

  // Let the custom pin draw once, then stop re-rendering it (keeps the map fast).
  // The parent gives each marker a key that changes with visited/selected, so a
  // changed pin is rebuilt and drawn again.
  useEffect(() => {
    const timer = setTimeout(() => setTracking(false), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker
      coordinate={{ latitude: cafe.latitude, longitude: cafe.longitude }}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={tracking}
      onPress={(e) => {
        e.stopPropagation();
        onPress(cafe);
      }}
    >
      <CafePin visited={visited} selected={selected} />
    </Marker>
  );
}

export const CafeMarker = memo(CafeMarkerBase);