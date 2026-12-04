import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../providers/AuthProvider';
import { signOut } from '../services/auth';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

export default function MapScreen() {
  const { session } = useAuth();
  const name = session?.user.user_metadata?.display_name ?? 'friend';

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <Text style={styles.title}>Hi, {name}!</Text>
        <Text style={styles.body}>The map goes here.</Text>
      </View>
      <Pressable
        onPress={signOut}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream, paddingHorizontal: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.display, fontSize: 34, color: colors.black },
  body: { fontFamily: fonts.body, fontSize: 16, color: colors.inkSoft, marginTop: 8 },
  button: {
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  buttonText: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});