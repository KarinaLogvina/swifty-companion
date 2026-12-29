import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Project } from '../api';
import { colors } from '../theme';
import { Section } from './section';

const FILTERS = ['All', 'Passed', 'Failed'] as const;

export function Projects({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const visible = projects.filter((p) => filter === 'All' || p.passed === (filter === 'Passed'));

  return (
    <Section title="Projects" count={projects.length}>
      <View style={styles.filters}>
        {FILTERS.map((name) => (
          <Pressable
            key={name}
            style={[styles.chip, filter === name && styles.chipActive]}
            onPress={() => setFilter(name)}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === name }}>
            <Text style={[styles.chipText, filter === name && styles.chipTextActive]}>{name}</Text>
          </Pressable>
        ))}
      </View>

      {visible.length === 0 && <Text style={styles.empty}>No projects here.</Text>}
      {visible.map((project) => (
        <View key={project.id} style={styles.row}>
          <Text style={styles.name}>{project.name}</Text>
          <Text style={[styles.mark, { backgroundColor: project.passed ? colors.success : colors.danger }]}>
            {project.passed ? '✓' : '✗'} {project.mark ?? '-'}
          </Text>
        </View>
      ))}
    </Section>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.background },
  chipActive: { backgroundColor: colors.dark },
  chipText: { color: colors.text },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  empty: { color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  name: { flex: 1, color: colors.text },
  mark: { color: '#fff', fontWeight: '700', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 8, overflow: 'hidden', minWidth: 58, textAlign: 'center' },
});
