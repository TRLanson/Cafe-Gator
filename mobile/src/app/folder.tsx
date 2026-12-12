import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, LayoutAnimation, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FolderCafeRow } from '../components/FolderCafeRow';
import { fetchFolderCafes } from '../services/folders';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Cafe } from '../types/cafe';

export default function FolderScreen() {
  const router = useRouter();
  const { folderId, folderName } = useLocalSearchParams<{ folderId: string; folderName?: string }>();
  const [cafes, setCafes] = useState<Cafe[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!folderId) return;
    let cancelled = false;
    fetchFolderCafes(folderId)
      .then((list) => {
        if (!cancelled) setCafes(list);
      })
      .catch((e) => {
        if (__DEV__) console.warn('Folder load failed:', e);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [folderId]);

  // Refresh scores and reviews when coming back from the review screen
  useFocusEffect(
    useCallback(() => {
      setRefreshKey((v) => v + 1);
    }, []),
  );

  const toggle = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={28} color={colors.black} />
        </Pressable>
        <Text style={styles.title} numberOfLines={2} accessibilityRole="header" maxFontSizeMultiplier={1.15}>
          {folderName ?? 'Folder'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {cafes === null && !failed ? <ActivityIndicator style={styles.spinner} color={colors.black} /> : null}
        {failed ? <Text style={styles.error}>Could not load this folder. Check your connection and try again.</Text> : null}
        {cafes && cafes.length === 0 ? (
          <Text style={styles.muted}>This folder is empty. Open a cafe on the map and tap the bookmark to add it.</Text>
        ) : null}
        {cafes?.map((cafe) => (
          <FolderCafeRow
            key={cafe.id}
            cafe={cafe}
            expanded={openId === cafe.id}
            refreshKey={refreshKey}
            onToggle={() => toggle(cafe.id)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 28, color: colors.black },
  scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  spinner: { marginTop: 30 },
  muted: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.inkSoft, marginTop: 10 },
  error: { fontFamily: fonts.body, fontSize: 14, color: colors.red, marginTop: 10 },
});