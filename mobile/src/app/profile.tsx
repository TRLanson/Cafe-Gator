import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChangePasswordModal } from '../components/ChangePasswordModal';
import { FolderNameForm } from '../components/FolderNameForm';
import { useAuth } from '../providers/AuthProvider';
import { deleteMyAccount } from '../services/account';
import { signOut } from '../services/auth';
import { FolderSummary, fetchFoldersWithCounts, renameFolder } from '../services/folders';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const user = session?.user;
  const name: string = user?.user_metadata?.display_name ?? 'Gator';
  const email = user?.email ?? '';

  const [folders, setFolders] = useState<FolderSummary[]>([]);
  const [foldersLoaded, setFoldersLoaded] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [renaming, setRenaming] = useState<FolderSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchFoldersWithCounts()
      .then((list) => {
        if (cancelled) return;
        setFolders(list);
        setFoldersLoaded(true);
      })
      .catch((e) => {
        if (__DEV__) console.warn('Folders load failed:', e);
        if (!cancelled) setFoldersLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const confirmDelete = () => {
    Alert.alert(
      'Delete your account?',
      'This permanently deletes your account, reviews, photos, folders, and passport stamps. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            setDeleting(true);
            try {
              await deleteMyAccount(user.id);
              // The app notices you are signed out and returns to the welcome screen
            } catch (e) {
              if (__DEV__) console.warn('Delete account failed:', e);
              setDeleting(false);
              Alert.alert("Couldn't delete your account", 'Please try again in a moment.');
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.15}>
          Your profile
        </Text>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close profile">
          <Ionicons name="close" size={30} color={colors.black} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{name.trim().charAt(0).toUpperCase() || 'G'}</Text>
          </View>
          <View style={styles.identityBody}>
            <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {name}
            </Text>
            <Text style={styles.email} numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {email}
            </Text>
          </View>
        </View>

        <Pressable onPress={() => setPasswordOpen(true)} style={styles.outlineButton} accessibilityRole="button">
          <Ionicons name="lock-closed-outline" size={20} color={colors.black} />
          <Text style={styles.outlineText} maxFontSizeMultiplier={1.2}>
            Change password
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/passport')}
          style={[styles.outlineButton, { marginTop: 12 }]}
          accessibilityRole="button"
        >
          <Ionicons name="book-outline" size={20} color={colors.black} />
          <Text style={styles.outlineText} maxFontSizeMultiplier={1.2}>
            Cafe passport
          </Text>
        </Pressable>

        <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.2}>
          Your folders
        </Text>
        {!foldersLoaded ? <ActivityIndicator color={colors.black} /> : null}
        {foldersLoaded && folders.length === 0 ? (
          <Text style={styles.muted}>No folders yet. Open a cafe on the map and tap the bookmark to save it.</Text>
        ) : null}
        {folders.map((folder) => (
          <View key={folder.id} style={styles.folderRow}>
            <Pressable
              onPress={() =>
                router.push({ pathname: '/folder', params: { folderId: folder.id, folderName: folder.name } })
              }
              style={styles.folderMain}
              accessibilityRole="button"
              accessibilityLabel={`Open folder ${folder.name}`}
            >
              <Ionicons name="folder-outline" size={24} color={colors.black} />
              <View style={styles.folderBody}>
                <Text style={styles.folderName} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                  {folder.name}
                </Text>
                <Text style={styles.folderCount} maxFontSizeMultiplier={1.2}>
                  {`${folder.cafeCount} ${folder.cafeCount === 1 ? 'cafe' : 'cafes'}`}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.inkSoft} />
            </Pressable>
            <Pressable
              onPress={() => setRenaming(folder)}
              hitSlop={10}
              style={styles.renameButton}
              accessibilityRole="button"
              accessibilityLabel={`Rename folder ${folder.name}`}
            >
              <Ionicons name="pencil" size={18} color={colors.black} />
            </Pressable>
          </View>
        ))}

        <Pressable onPress={signOut} style={styles.logOut} accessibilityRole="button">
          <Text style={styles.logOutText} maxFontSizeMultiplier={1.2}>
            Log out
          </Text>
        </Pressable>

        <Pressable onPress={confirmDelete} disabled={deleting} style={styles.deleteButton} accessibilityRole="button">
          {deleting ? (
            <ActivityIndicator color={colors.red} />
          ) : (
            <Text style={styles.deleteText} maxFontSizeMultiplier={1.2}>
              Delete account
            </Text>
          )}
        </Pressable>
      </ScrollView>

      <ChangePasswordModal visible={passwordOpen} email={email} onClose={() => setPasswordOpen(false)} />

      <Modal visible={renaming !== null} transparent animationType="fade" onRequestClose={() => setRenaming(null)}>
        <View style={[styles.backdrop, { paddingTop: insets.top + 80 }]}>
          {renaming ? (
            <View style={styles.modalCard}>
              <FolderNameForm
                key={renaming.id}
                title="Rename folder"
                initialName={renaming.name}
                requireChange
                onSubmit={async (newName) => {
                  await renameFolder(renaming.id, newName);
                  setFolders((prev) => prev.map((f) => (f.id === renaming.id ? { ...f, name: newName } : f)));
                  setRenaming(null);
                }}
                onClose={() => setRenaming(null)}
              />
            </View>
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8 },
  title: { fontFamily: fonts.display, fontSize: 30, color: colors.black },
  scroll: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 48 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, marginBottom: 14 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.latte, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.display, fontSize: 28, color: colors.black },
  identityBody: { flex: 1 },
  name: { fontFamily: fonts.display, fontSize: 22, color: colors.black },
  email: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft, marginTop: 2 },
  outlineButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: 16, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white },
  outlineText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.black },
  sectionTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.black, marginTop: 30, marginBottom: 12 },
  muted: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.inkSoft },
  folderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  folderMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line },
  folderBody: { flex: 1 },
  folderName: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.black },
  folderCount: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft, marginTop: 2 },
  renameButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  logOut: { height: 54, borderRadius: 18, backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center', marginTop: 36 },
  logOutText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },
  deleteButton: { height: 50, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  deleteText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.red },
  backdrop: { flex: 1, backgroundColor: 'rgba(17,17,17,0.4)', paddingHorizontal: 20 },
  modalCard: { backgroundColor: colors.white, borderRadius: 24, padding: 22 },
});