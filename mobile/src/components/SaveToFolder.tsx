import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../providers/AuthProvider';
import {
  Folder,
  addCafeToFolder,
  createFolder,
  fetchFolderIdsForCafe,
  fetchFolders,
  removeCafeFromFolder,
} from '../services/folders';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { DEFAULT_FOLDER_NAME } from '../utils/folderName';
import { FolderNameForm } from './FolderNameForm';

type Mode = 'closed' | 'pick' | 'name';
type Status = 'loading' | 'ready' | 'failed';

export function SaveToFolder({ cafeId }: { cafeId: string }) {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const userId = session?.user.id;
  const [folders, setFolders] = useState<Folder[]>([]);
  const [memberIds, setMemberIds] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<Status>('loading');
  const [mode, setMode] = useState<Mode>('closed');
  const [error, setError] = useState<string | null>(null);

  // Load your folders and which ones already hold this cafe
  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchFolders(), fetchFolderIdsForCafe(cafeId)])
      .then(([all, ids]) => {
        if (cancelled) return;
        setFolders(all);
        setMemberIds(new Set(ids));
        setStatus('ready');
      })
      .catch((e) => {
        if (__DEV__) console.warn('Folders load failed:', e);
        if (!cancelled) setStatus('failed');
      });
    return () => {
      cancelled = true;
    };
  }, [cafeId, userId]);

  const openPopup = () => {
    if (status === 'loading') return;
    if (status === 'failed') {
      Alert.alert("Couldn't load your folders", 'Check your connection, then reopen this cafe.');
      return;
    }
    setError(null);
    // No folders yet: go straight to naming the first one
    setMode(folders.length === 0 ? 'name' : 'pick');
  };

  const toggle = async (folder: Folder) => {
    if (!userId) return;
    const wasIn = memberIds.has(folder.id);
    const update = (add: boolean) =>
      setMemberIds((prev) => {
        const next = new Set(prev);
        if (add) next.add(folder.id);
        else next.delete(folder.id);
        return next;
      });

    setError(null);
    update(!wasIn); // update the tick instantly
    try {
      if (wasIn) await removeCafeFromFolder(folder.id, cafeId);
      else await addCafeToFolder(userId, folder.id, cafeId);
    } catch (e) {
      if (__DEV__) console.warn('Folder update failed:', e);
      update(wasIn); // the save failed, so put it back
      setError("Couldn't update that folder. Please try again.");
    }
  };

  // Create a folder, then put this cafe in it
  const createAndSave = async (name: string) => {
    if (!userId) throw new Error('Not signed in');
    const folder = await createFolder(userId, name);
    setFolders((prev) => [...prev, folder]);
    await addCafeToFolder(userId, folder.id, cafeId);
    setMemberIds((prev) => new Set(prev).add(folder.id));
    setMode('closed');
  };

  const saved = memberIds.size > 0;
  const firstFolder = folders.length === 0;

  return (
    <>
      <Pressable
        onPress={openPopup}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Saved. Change folders' : 'Save to a folder'}
        style={status === 'loading' ? styles.loading : undefined}
      >
        <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={26} color={colors.black} />
      </Pressable>

      <Modal
        visible={mode !== 'closed'}
        transparent
        animationType="fade"
        onRequestClose={() => setMode('closed')}
      >
        <View
          style={[
            styles.backdrop,
            mode === 'name'
              ? { justifyContent: 'flex-start', paddingTop: insets.top + 80, paddingHorizontal: 20 }
              : { justifyContent: 'flex-end' },
          ]}
        >
          {mode === 'pick' ? (
            <>
              <Pressable
                style={StyleSheet.absoluteFill}
                onPress={() => setMode('closed')}
                accessibilityLabel="Close"
              />
              <View style={[styles.sheet, { paddingBottom: 20 + insets.bottom }]}>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle} accessibilityRole="header" maxFontSizeMultiplier={1.2}>
                    Save to folder
                  </Text>
                  <Pressable onPress={() => setMode('closed')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
                    <Ionicons name="close" size={26} color={colors.black} />
                  </Pressable>
                </View>

                <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
                  {folders.map((folder) => {
                    const on = memberIds.has(folder.id);
                    return (
                      <Pressable
                        key={folder.id}
                        onPress={() => toggle(folder)}
                        style={styles.row}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: on }}
                      >
                        <Ionicons name="folder-outline" size={22} color={colors.black} />
                        <Text style={styles.rowText} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                          {folder.name}
                        </Text>
                        <Ionicons name={on ? 'checkbox' : 'square-outline'} size={24} color={colors.black} />
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable
                  onPress={() => {
                    setError(null);
                    setMode('name');
                  }}
                  style={styles.newButton}
                  accessibilityRole="button"
                >
                  <Ionicons name="add" size={22} color={colors.black} />
                  <Text style={styles.newText} maxFontSizeMultiplier={1.2}>
                    New folder
                  </Text>
                </Pressable>
              </View>
            </>
          ) : null}

          {mode === 'name' ? (
            <View style={styles.card}>
              <FolderNameForm
                title={firstFolder ? 'Create your first folder' : 'New folder'}
                initialName={firstFolder ? DEFAULT_FOLDER_NAME : ''}
                onSubmit={createAndSave}
                onClose={() => setMode('closed')}
              />
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { opacity: 0.4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(17,17,17,0.4)' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sheetTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.black },
  list: { maxHeight: 280 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGrey,
  },
  rowText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black },
  error: { fontFamily: fonts.body, fontSize: 13, color: colors.red, marginTop: 12 },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 50,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  newText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.black },
  card: { backgroundColor: colors.white, borderRadius: 24, padding: 22 },
});