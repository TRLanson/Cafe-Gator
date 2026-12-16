import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { usePlaceDetails } from '../hooks/usePlaceDetails';
import { StampData } from '../services/passport';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { formatStampDate, stampLook } from '../utils/passport';

const INKS = { black: colors.black, red: colors.red, green: colors.gatorGreen };

type Props = { stamp: StampData; size: number; delay: number; highlighted: boolean };

type BodyProps = { name: string; date: string; place: string; ink: string; wide: boolean };

function StampBody({ name, date, place, ink, wide }: BodyProps) {
  return (
    <View style={styles.body}>
      <Text style={[styles.brand, { color: ink }]}>CAFE GATOR</Text>
      <Text
        style={[styles.name, { color: ink, fontSize: wide ? 13 : 11.5 }]}
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {name.toUpperCase()}
      </Text>
      <View style={[styles.rule, { backgroundColor: ink }]} />
      <Text style={[styles.date, { color: ink }]}>{date}</Text>
      {place ? (
        <Text style={[styles.place, { color: ink }]} numberOfLines={2}>
          {place}
        </Text>
      ) : null}
    </View>
  );
}

export function Stamp({ stamp, size, delay, highlighted }: Props) {
  const { details, error } = usePlaceDetails(stamp.googlePlaceId);
  const look = stampLook(stamp.cafeId);
  const ink = INKS[look.ink];
  const [scale] = useState(() => new Animated.Value(stamp.isNew ? 2.6 : 1.7));
  const [opacity] = useState(() => new Animated.Value(0));

  // The "stamping" animation: drops in large and thumps down onto the page
  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 140, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }),
      ]),
    ]);
    animation.start();
    return () => animation.stop();
  }, [delay, opacity, scale]);

  const place = details
    ? [details.city, details.region, details.country].filter(Boolean).join(' · ')
    : error
      ? ''
      : '…';
  const date = formatStampDate(stamp.visitedAt);
  const wide = look.shape === 'rect';

  return (
    <Animated.View style={{ opacity, transform: [{ rotate: `${look.tilt}deg` }, { scale }] }}>
      <View style={[styles.wrap, highlighted && styles.highlight]}>
        {wide ? (
          <View style={[styles.rect, { width: size, height: Math.round(size * 0.8), borderColor: ink }]}>
            <View style={[styles.rectInner, { borderColor: ink }]}>
              <StampBody name={stamp.name} date={date} place={place} ink={ink} wide />
            </View>
          </View>
        ) : (
          <View style={[styles.round, { width: size, height: size, borderRadius: size / 2, borderColor: ink }]}>
            <View
              style={[
                styles.roundInner,
                { width: size - 14, height: size - 14, borderRadius: (size - 14) / 2, borderColor: ink },
              ]}
            >
              <StampBody name={stamp.name} date={date} place={place} ink={ink} wide={false} />
            </View>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 4, borderRadius: 18, opacity: 0.92 },
  highlight: { backgroundColor: colors.latte },
  rect: { borderWidth: 3, borderRadius: 12, padding: 6, alignItems: 'center', justifyContent: 'center' },
  rectInner: {
    flex: 1,
    width: '100%',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  round: { borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  roundInner: { borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  body: { alignItems: 'center', gap: 2 },
  brand: { fontFamily: fonts.bodyBold, fontSize: 7, letterSpacing: 2 },
  name: { fontFamily: fonts.display, textAlign: 'center' },
  rule: { width: 46, height: 1.5, marginVertical: 3, borderRadius: 1 },
  date: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1 },
  place: { fontFamily: fonts.bodyMedium, fontSize: 7.5, letterSpacing: 0.6, textAlign: 'center', textTransform: 'uppercase' },
});