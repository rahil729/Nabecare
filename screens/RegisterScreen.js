import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { BACKEND_URL } from '../api/config';

export default function RegisterScreen({ onSwitch, onRegister }) {
  const [fullName, setFullName] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [abha, setAbha] = useState('');
  const [password, setPassword] = useState('');

  async function handleRegister() {
    try {
      const payload = { fullName, aadhaar, abha, password };
      const res = await fetch(`${BACKEND_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        onRegister(data.user || { fullName });
      } else {
        Alert.alert('Register failed', data.message || 'Could not register');
      }
    } catch (err) {
      Alert.alert('Network error', String(err));
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>
      <TextInput style={styles.input} placeholder="Full name" value={fullName} onChangeText={setFullName} />
      <TextInput style={styles.input} placeholder="Aadhaar" value={aadhaar} onChangeText={setAadhaar} />
      <TextInput style={styles.input} placeholder="ABHA" value={abha} onChangeText={setAbha} />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Register" onPress={handleRegister} />
      <View style={{ height: 12 }} />
      <Button title="Go to Login" onPress={onSwitch} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 400, alignItems: 'center' },
  title: { fontSize: 24, marginBottom: 12 },
  input: { width: '90%', padding: 8, borderWidth: 1, borderColor: '#ccc', marginBottom: 8, borderRadius: 4 },
});
