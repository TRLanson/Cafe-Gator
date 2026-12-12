import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  FOLDER_NAME_MAX,
  charCount,
  clampFolderName,
  validateFolderName,
} from '../utils/folderName';
import { FormField } from './FormField';

type Props = {
  title: string;
  initialName: string;
  submitLabel?: string;
  requireChange?: boolean; // rename: Save stays grey until the name differs
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
};

export function FolderNameForm({
  title,
  initialName,
  submitLabel = 'Save',
  requireChange = false,
  onSubmit,
  onClose,
}: Props) {
  const [name, setName] = useState(initialName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unchanged = requireChange && name.trim() === initialName.trim();
  // The Save button stays grey until there is a valid name
  const canSave = validateFolderName(name) === null && !unchanged && !busy;

  const submit = async () => {
    if (!canSave) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(name.trim());
      // On success the parent closes this form
    } catch (e) {
      if (__DEV__) console.warn('Save folder failed:', e);
      setError("Couldn't save that folder. Please try again.");
      setBusy(false);
    }
  };

  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.2}>
          {title}
        </Text>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
          <Ionicons name="close" size={26} color={colors.black} />
        </Pressable>
      </View>

      <FormField
        label="Folder name"
        value={name}
        onChangeText={(text) => setName(clampFolderName(text))}
        autoFocus
        selectTextOnFocus
        returnKeyType="done"
        onSubmitEditing={submit}
        placeholder="Name your folder"
      />
      <Text style={styles.counter} maxFontSizeMultiplier={1.2}>
        {`${charCount(name)}/${FOLDER_NAME_MAX}`}
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        onPress={submit}
        disabled={!canSave}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave }}
        style={[styles.save, !canSave && styles.saveDisabled]}
      >
        <Text style={[styles.saveText, !canSave && styles.saveTextDisabled]} maxFontSizeMultiplier={1.2}>
          {busy ? 'Saving…' : submitLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 18 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 24, color: colors.black },
  counter: { marginTop: -10, marginBottom: 14, textAlign: 'right', fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft },
  error: { fontFamily: fonts.body, fontSize: 13, color: colors.red, marginBottom: 10 },
  save: { height: 52, borderRadius: 16, backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  saveDisabled: { backgroundColor: colors.lightGrey },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },
  saveTextDisabled: { color: colors.grey },
});