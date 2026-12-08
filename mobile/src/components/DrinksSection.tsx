import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../providers/AuthProvider';
import { DrinkItem, addDrink, deleteDrink, fetchMyDrinks } from '../services/cafeContent';
import { PickedPhoto, pickPhoto } from '../services/photos';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { FormField } from './FormField';
import { ScorePicker } from './ScorePicker';

export function DrinksSection({ cafeId }: { cafeId: string }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [drinks, setDrinks] = useState<DrinkItem[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load when the screen opens (state is set inside the promise callback)
  useEffect(() => {
    let cancelled = false;
    fetchMyDrinks(cafeId)
      .then((items) => {
        if (!cancelled) setDrinks(items);
      })
      .catch((e) => {
        if (__DEV__) console.warn('Drinks load failed:', e);
      });
    return () => {
      cancelled = true;
    };
  }, [cafeId]);

  // Used after saving a drink
  const reload = async () => {
    try {
      setDrinks(await fetchMyDrinks(cafeId));
    } catch (e) {
      if (__DEV__) console.warn('Drinks reload failed:', e);
    }
  };

  const resetForm = () => {
    setName('');
    setRating(null);
    setComment('');
    setPhoto(null);
    setError(null);
    setAdding(false);
  };

  const choosePhoto = async () => {
    try {
      const picked = await pickPhoto();
      if (picked) setPhoto(picked);
    } catch (e) {
      if (__DEV__) console.warn('Pick photo failed:', e);
      setError("Couldn't open your photos.");
    }
  };

  const save = async () => {
    if (!userId || saving) return;
    if (name.trim().length === 0) {
      setError('Give the drink a name.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await addDrink(userId, cafeId, { name, rating, comment, photo });
      resetForm();
      await reload();
    } catch (e) {
      if (__DEV__) console.warn('Add drink failed:', e);
      setError("Couldn't save that drink. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const confirmRemove = (drink: DrinkItem) => {
    Alert.alert('Delete this drink?', drink.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDrink(drink.id, drink.photoPath);
            setDrinks((prev) => prev.filter((d) => d.id !== drink.id));
          } catch (e) {
            if (__DEV__) console.warn('Delete drink failed:', e);
          }
        },
      },
    ]);
  };

  return (
    <View>
      {drinks.map((drink) => (
        <View key={drink.id} style={styles.row}>
          {drink.photoUrl ? (
            <Image source={{ uri: drink.photoUrl }} style={styles.thumb} accessibilityLabel={`Photo of ${drink.name}`} />
          ) : (
            <View style={[styles.thumb, styles.thumbEmpty]}>
              <Ionicons name="cafe-outline" size={22} color={colors.inkSoft} />
            </View>
          )}
          <View style={styles.rowBody}>
            <Text style={styles.drinkName} maxFontSizeMultiplier={1.2}>
              {drink.name}
              {drink.rating !== null ? <Text style={styles.rating}>{`   ${drink.rating}/10`}</Text> : null}
            </Text>
            {drink.comment ? (
              <Text style={styles.comment} maxFontSizeMultiplier={1.2}>
                {drink.comment}
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={() => confirmRemove(drink)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${drink.name}`}
          >
            <Ionicons name="trash-outline" size={20} color={colors.inkSoft} />
          </Pressable>
        </View>
      ))}

      {adding ? (
        <View style={styles.form}>
          <FormField
            label="Drink name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Iced matcha latte"
            maxLength={60}
          />
          <ScorePicker label="Rating (optional)" value={rating} onChange={setRating} />
          <FormField
            label="Comment (optional)"
            value={comment}
            onChangeText={setComment}
            placeholder="How was it?"
            maxLength={500}
            multiline
          />

          {photo ? (
            <View style={styles.photoRow}>
              <Image source={{ uri: photo.uri }} style={styles.thumb} accessibilityLabel="Selected drink photo" />
              <Pressable onPress={() => setPhoto(null)} accessibilityRole="button">
                <Text style={styles.link}>Remove photo</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={choosePhoto} style={styles.photoButton} accessibilityRole="button">
              <Ionicons name="image-outline" size={20} color={colors.black} />
              <Text style={styles.photoButtonText} maxFontSizeMultiplier={1.2}>
                Add a photo of the drink
              </Text>
            </Pressable>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.formButtons}>
            <Pressable onPress={resetForm} style={[styles.button, styles.cancel]} accessibilityRole="button">
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={save}
              disabled={saving}
              style={[styles.button, styles.saveButton, saving && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save drink'}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable onPress={() => setAdding(true)} style={styles.addButton} accessibilityRole="button">
          <Ionicons name="add" size={22} color={colors.black} />
          <Text style={styles.addText} maxFontSizeMultiplier={1.2}>
            Add a drink
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  thumb: { width: 56, height: 56, borderRadius: 12, backgroundColor: colors.lightGrey },
  thumbEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sand },
  rowBody: { flex: 1 },
  drinkName: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.black },
  rating: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.inkSoft },
  comment: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.inkSoft, marginTop: 2 },
  form: { marginTop: 14 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.white,
    marginBottom: 16,
  },
  photoButtonText: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black },
  link: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.black, textDecorationLine: 'underline' },
  error: { fontFamily: fonts.body, fontSize: 13, color: colors.red, marginBottom: 12 },
  formButtons: { flexDirection: 'row', gap: 12 },
  button: { flex: 1, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cancel: { borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white },
  cancelText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.black },
  saveButton: { backgroundColor: colors.black },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.white },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 50,
    marginTop: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  addText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.black },
  pressed: { opacity: 0.8 },
});