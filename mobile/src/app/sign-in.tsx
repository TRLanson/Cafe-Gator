import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FormField } from '../components/FormField';
import { signInWithEmail, signUpWithEmail } from '../services/auth';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  NAME_MAX_LENGTH,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

export default function SignInScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [isRegistering, setIsRegistering] = useState(mode === 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const nameError = isRegistering ? validateName(name) : null;
  const emailError = validateEmail(email);
  const passwordError = isRegistering
    ? validatePassword(password)
    : password.length === 0
      ? 'Password is required'
      : null;
  const hasErrors = !!(nameError || emailError || passwordError);

  const handleContinue = async () => {
    setSubmitted(true);
    setFormError(null);
    if (hasErrors) return;

    setSubmitting(true);
    const result = isRegistering
      ? await signUpWithEmail(name, email, password)
      : await signInWithEmail(email, password);
    setSubmitting(false);

    if (result.error) setFormError(result.error);
    // On success the app notices the new session and opens the map by itself.
  };

  const toggleMode = () => {
    setIsRegistering((current) => !current);
    setSubmitted(false);
    setFormError(null);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.column}>
            <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.15}>
              {isRegistering ? 'Join Cafe Gator' : 'Welcome back'}
            </Text>
            <Text style={styles.subtitle} maxFontSizeMultiplier={1.2}>
              {isRegistering
                ? 'Create an account to start your cafe passport.'
                : 'Sign in to pick up where you left off.'}
            </Text>

            {isRegistering && (
              <FormField
                label="What should the Gators call you?"
                value={name}
                onChangeText={setName}
                error={submitted ? nameError : null}
                maxLength={NAME_MAX_LENGTH}
              />
            )}

            <FormField
              label="Email"
              value={email}
              onChangeText={setEmail}
              error={submitted ? emailError : null}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <FormField
              label="Password"
              value={password}
              onChangeText={setPassword}
              error={submitted ? passwordError : null}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />

            {formError ? (
              <Text style={styles.formError} accessibilityLiveRegion="polite">
                {formError}
              </Text>
            ) : null}

            <Pressable
              onPress={handleContinue}
              disabled={submitting}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.primary,
                (pressed || submitting) && styles.pressed,
              ]}
            >
              <Text style={styles.primaryText} maxFontSizeMultiplier={1.2}>
                {submitting ? 'Please wait…' : 'Continue'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.replace('/')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryText} maxFontSizeMultiplier={1.2}>
                Cancel
              </Text>
            </Pressable>

            <Pressable onPress={toggleMode} accessibilityRole="button" style={styles.toggle}>
              <Text style={styles.toggleText} maxFontSizeMultiplier={1.2}>
                {isRegistering ? 'Already a regular? ' : 'First time at Gator Cafe? '}
                <Text style={styles.toggleBold}>{isRegistering ? 'Sign in' : 'Register'}</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 28, paddingTop: 40, paddingBottom: 24 },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontFamily: fonts.display, fontSize: 36, letterSpacing: -0.6, color: colors.black },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.inkSoft,
    marginTop: 8,
    marginBottom: 28,
  },
  formError: { fontFamily: fonts.body, fontSize: 14, color: colors.red, marginBottom: 12 },
  primary: {
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  primaryText: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.white },
  secondary: {
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  secondaryText: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
  toggle: { paddingVertical: 20, alignItems: 'center' },
  toggleText: { fontFamily: fonts.body, fontSize: 15, color: colors.inkSoft },
  toggleBold: { fontFamily: fonts.bodyBold, color: colors.black },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});