import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../theme';

export function Button({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button">
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center' },
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  text: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
