import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { changePassword } from '../services/auth';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { checkPasswordChange } from '../utils/passwordChange';
import { FormField } from './FormField';

type Props = { visible: boolean; email: string; onClose: () => void };

export function ChangePasswordModal({ visible, email, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = checkPasswordChange(current, next, repeat);
  const canSave = check.canSave && !busy;

  const close = () => {
    setCurrent('');
    setNext('');
    setRepeat('');
    setError(null);
    setBusy(false);
    onClose();
  };

  const save = async () => {
    if (!canSave) return;
    setBusy(true);
    setError(null);
    const result = await changePassword(email, current, next);
    if (result.error) {
      setError(result.error);
      setBusy(false);
      return;
    }
    close();
    Alert.alert('Password updated', 'Use your new password next time you sign in.');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={[styles.backdrop, { paddingTop: insets.top + 50 }]}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.2}>
                Change password
              </Text>
              <Pressable onPress={close} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
                <Ionicons name="close" size={26} color={colors.black} />
              </Pressable>
            </View>

            <FormField
              label="Current password"
              value={current}
              onChangeText={setCurrent}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
            <FormField
              label="New password"
              value={next}
              onChangeText={setNext}
              error={check.next}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
            <FormField
              label="Repeat new password"
              value={repeat}
              onChangeText={setRepeat}
              error={check.repeat}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              onPress={save}
              disabled={!canSave}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSave }}
              style={[styles.save, !canSave && styles.saveDisabled]}
            >
              <Text style={[styles.saveText, !canSave && styles.saveTextDisabled]} maxFontSizeMultiplier={1.2}>
                {busy ? 'Saving…' : 'Save new password'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(17,17,17,0.4)' },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  card: { backgroundColor: colors.white, borderRadius: 24, padding: 22 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 18 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 24, color: colors.black },
  error: { fontFamily: fonts.body, fontSize: 13, color: colors.red, marginBottom: 10 },
  save: { height: 52, borderRadius: 16, backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  saveDisabled: { backgroundColor: colors.lightGrey },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },
  saveTextDisabled: { color: colors.grey },
});