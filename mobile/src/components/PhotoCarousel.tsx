import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { PlacePhoto } from '../types/place';

const SLIDE_WIDTH = 260;
const GAP = 12;

export function PhotoCarousel({ photos }: { photos: PlacePhoto[] }) {
  if (photos.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No photos yet</Text>
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={SLIDE_WIDTH + GAP}
      decelerationRate="fast"
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {photos.map((photo) => (
        <View key={photo.url} style={styles.slide}>
          <Image
            source={{ uri: photo.url }}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel="Photo of the cafe"
          />
          {photo.author ? (
            <Text style={styles.credit} numberOfLines={1}>
              Photo: {photo.author}
            </Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Runs edge to edge inside the card's 24pt side padding
  scroll: { marginHorizontal: -24, marginTop: 14 },
  row: { paddingHorizontal: 24, gap: GAP },
  slide: {
    width: SLIDE_WIDTH,
    height: 170,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.lightGrey,
  },
  image: { width: '100%', height: '100%' },
  credit: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    maxWidth: SLIDE_WIDTH - 16,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.55)',
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  empty: {
    height: 90,
    marginTop: 14,
    borderRadius: 16,
    backgroundColor: colors.sand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft },
});