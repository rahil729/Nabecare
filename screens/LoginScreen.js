import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { BACKEND_URL } from '../api/config';

export default function LoginScreen({ onSwitch, onLogin }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  async function handleLogin() {
    try {
      const res = await fetch(`${BACKEND_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (res.ok) {
        onLogin({ fullName: identifier });
      } else {
        Alert.alert('Login failed', data.message || 'Invalid credentials');
      }
    } catch (err) {
      Alert.alert('Network error', String(err));
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput style={styles.input} placeholder="Aadhaar or ABHA" value={identifier} onChangeText={setIdentifier} />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Login" onPress={handleLogin} />
      <View style={{ height: 12 }} />
      <Button title="Go to Register" onPress={onSwitch} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 400, alignItems: 'center' },
  title: { fontSize: 24, marginBottom: 12 },
  input: { width: '90%', padding: 8, borderWidth: 1, borderColor: '#ccc', marginBottom: 8, borderRadius: 4 },
});
