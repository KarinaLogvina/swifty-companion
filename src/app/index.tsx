import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/button';
import { colors } from '../theme';

export default function Search() {
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  function search() {
    const login = query.trim().toLowerCase();
    if (!login) return setError('Enter a login.');
    if (!/^[a-z0-9_-]+$/.test(login)) {
      return setError('A login has only letters, digits, - and _.');
    }
    setError('');
    router.navigate({ pathname: '/user/[login]', params: { login } });
  }

  return (
    <View style={styles.screen}>
      <View style={styles.form}>
        <Text style={styles.heading}>Find a student</Text>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={search}
          placeholder="42 login"
          placeholderTextColor="#888"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Search" onPress={search} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  form: { width: '100%', maxWidth: 400, gap: 12 },
  heading: { fontSize: 28, fontWeight: '700', color: colors.text, textAlign: 'center', marginBottom: 8 },
  input: { backgroundColor: colors.card, borderRadius: 12, padding: 14, fontSize: 16, color: colors.text },
  error: { color: colors.danger },
});
