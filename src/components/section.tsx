import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

/** A card whose content can be hidden by tapping its title. */
export function Section({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  const [open, setOpen] = useState(true);

  return (
    <View style={styles.card}>
      <Pressable
        style={styles.header}
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}>
        <Text style={styles.title}>
          {title} <Text style={styles.count}>({count})</Text>
        </Text>
        <Text style={styles.toggle}>{open ? 'Hide ▲' : 'Show ▼'}</Text>
      </Pressable>
      {open && <View style={styles.body}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  count: { color: colors.muted, fontWeight: '400' },
  toggle: { color: colors.primary, fontWeight: '600' },
  body: { marginTop: 12, gap: 12 },
});
