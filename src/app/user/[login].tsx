import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiError, fetchUser, type User } from '../../api';
import { Avatar } from '../../components/avatar';
import { Button } from '../../components/button';
import { ProgressBar } from '../../components/progress-bar';
import { Projects } from '../../components/projects';
import { Section } from '../../components/section';
import { colors } from '../../theme';

/** Progress toward the next level (level 4.53 = 53%). */
const percentOf = (level: number) => Math.round((level % 1) * 100);

export default function Profile() {
  const { login } = useLocalSearchParams<{ login: string }>();
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setUser(await fetchUser(login));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong.');
    }
  }, [login]);

  useEffect(() => {
    load();
  }, [load]);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  // A failed refresh keeps the profile on screen and shows the error above it.
  if (!user) {
    return (
      <View style={styles.center}>
        {error ? (
          <>
            <Text style={styles.error}>{error}</Text>
            <Button title="Try again" onPress={load} />
            <Button title="Back to search" onPress={() => router.dismissTo('/')} />
          </>
        ) : (
          <ActivityIndicator size="large" color={colors.primary} />
        )}
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 16 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.hero}>
        <Avatar user={user} />
        <Text style={styles.login}>{user.login}</Text>
        <Text style={styles.name}>{user.name}</Text>
        <View style={styles.level}>
          <View style={styles.levelRow}>
            <Text style={styles.levelText}>Level {Math.floor(user.level)}</Text>
            <Text style={styles.levelText}>{percentOf(user.level)}%</Text>
          </View>
          <ProgressBar percent={percentOf(user.level)} height={12} />
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label="Wallet" value={`${user.wallet} ₳`} />
        <Stat label="Eval. points" value={String(user.points)} />
        <Stat label="Location" value={user.location ?? '—'} />
      </View>

      <View style={styles.card}>
        <Detail label="Email" value={user.email ?? 'Unavailable'} />
        <Detail label="Mobile" value={user.phone ?? 'Unavailable'} />
      </View>

      <Section title="Skills" count={user.skills.length}>
        {user.skills.length === 0 && <Text style={styles.muted}>No skills yet.</Text>}
        {user.skills.map((skill) => (
          <View key={skill.name} style={styles.skill}>
            <View style={styles.row}>
              <Text style={styles.value}>{skill.name}</Text>
              <Text style={styles.muted}>
                {skill.level.toFixed(2)} · {percentOf(skill.level)}%
              </Text>
            </View>
            <ProgressBar percent={percentOf(skill.level)} />
          </View>
        ))}
      </Section>

      <Projects projects={user.projects} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={2}>
        {value}
      </Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={[styles.value, styles.right]} selectable>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  content: { padding: 16, gap: 12, width: '100%', maxWidth: 600, alignSelf: 'center' },
  hero: { backgroundColor: colors.dark, borderRadius: 20, padding: 20, alignItems: 'center' },
  login: { fontSize: 26, fontWeight: '700', color: '#fff', marginTop: 12 },
  name: { color: '#c5cbe0' },
  level: { alignSelf: 'stretch', marginTop: 16, gap: 6 },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  levelText: { color: '#fff', fontWeight: '600' },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 16, padding: 12, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  value: { flexShrink: 1, color: colors.text },
  right: { textAlign: 'right' },
  muted: { color: colors.muted },
  skill: { gap: 4 },
  error: { color: colors.danger, textAlign: 'center', fontSize: 16 },
});
