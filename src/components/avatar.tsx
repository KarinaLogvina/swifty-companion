import { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { User } from '../api';
import { colors } from '../theme';

/** Profile picture. Tap it to see it full screen. */
export function Avatar({ user }: { user: User }) {
  const [broken, setBroken] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  if (!user.image || broken) {
    return (
      <View style={[styles.avatar, styles.center]}>
        <Text style={styles.initials}>{user.login.slice(0, 2).toUpperCase()}</Text>
      </View>
    );
  }

  return (
    <>
      <Pressable onPress={() => setZoomed(true)} accessibilityLabel="Enlarge profile picture">
        <Image source={{ uri: user.image, headers: user.imageHeaders }} style={styles.avatar} onError={() => setBroken(true)} />
      </Pressable>
      <Modal visible={zoomed} transparent animationType="fade" onRequestClose={() => setZoomed(false)}>
        <Pressable style={styles.backdrop} onPress={() => setZoomed(false)}>
          <Image source={{ uri: user.imageFull ?? user.image, headers: user.imageHeaders }} style={styles.full} resizeMode="contain" />
          <Text style={styles.hint}>Tap to close</Text>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 130, height: 130, borderRadius: 65, borderWidth: 4, borderColor: colors.primary, backgroundColor: colors.track },
  center: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 36, fontWeight: '700', color: colors.text },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  full: { width: '100%', height: '75%' },
  hint: { color: '#fff', marginTop: 16 },
});
