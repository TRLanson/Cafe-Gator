import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../providers/AuthProvider';
import {
  CafePhotoItem,
  addCafePhoto,
  deleteCafePhoto,
  fetchMyCafePhotos,
} from '../services/cafeContent';
import { pickPhoto } from '../services/photos';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

export function MyPhotos({ cafeId }: { cafeId: string }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [photos, setPhotos] = useState<CafePhotoItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

    // Load when the screen opens (state is set inside the promise callback)
  useEffect(() => {
    let cancelled = false;
    fetchMyCafePhotos(cafeId)
      .then((items) => {
        if (!cancelled) setPhotos(items);
      })
      .catch((e) => {
        if (__DEV__) console.warn('Photos load failed:', e);
      });
    return () => {
      cancelled = true;
    };
  }, [cafeId]);

  // Used after adding a photo
  const reload = async () => {
    try {
      setPhotos(await fetchMyCafePhotos(cafeId));
    } catch (e) {
      if (__DEV__) console.warn('Photos reload failed:', e);
    }
  };

  const add = async () => {
    if (!userId || busy) return;
    setError(null);
    try {
      const picked = await pickPhoto();
      if (!picked) return;
      setBusy(true);
      await addCafePhoto(userId, cafeId, picked);
      await reload();
    } catch (e) {
      if (__DEV__) console.warn('Add photo failed:', e);
      setError("Couldn't upload that photo. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const confirmRemove = (photo: CafePhotoItem) => {
    Alert.alert('Delete this photo?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCafePhoto(photo.id, photo.path);
            setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
          } catch (e) {
            if (__DEV__) console.warn('Delete photo failed:', e);
            setError("Couldn't delete that photo. Please try again.");
          }
        },
      },
    ]);
  };

  return (
    <View>
      <View style={styles.grid}>
        {photos.map((photo) => (
          <View key={photo.id} style={styles.thumbWrap}>
            <Image source={{ uri: photo.url }} style={styles.thumb} accessibilityLabel="Your photo of this cafe" />
            <Pressable
              onPress={() => confirmRemove(photo)}
              hitSlop={8}
              style={styles.remove}
              accessibilityRole="button"
              accessibilityLabel="Delete photo"
            >
              <Ionicons name="close" size={14} color={colors.white} />
            </Pressable>
          </View>
        ))}
        <Pressable
          onPress={add}
          disabled={busy}
          style={styles.addTile}
          accessibilityRole="button"
          accessibilityLabel="Add a photo"
        >
          {busy ? (
            <ActivityIndicator color={colors.black} />
          ) : (
            <>
              <Ionicons name="add" size={26} color={colors.black} />
              <Text style={styles.addText} maxFontSizeMultiplier={1.2}>
                Add photo
              </Text>
            </>
          )}
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const SIZE = 96;

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  thumbWrap: { width: SIZE, height: SIZE },
  thumb: { width: SIZE, height: SIZE, borderRadius: 14, backgroundColor: colors.lightGrey },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    width: SIZE,
    height: SIZE,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.black },
  error: { fontFamily: fonts.body, fontSize: 13, color: colors.red, marginTop: 10 },
});