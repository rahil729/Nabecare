import React, { useState } from 'react';
import { SafeAreaView, View, Text, Button, StyleSheet } from 'react-native';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

export default function App() {
  const [screen, setScreen] = useState('login');
  const [user, setUser] = useState(null);

  if (user) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Welcome, {user.fullName || 'User'}!</Text>
        <Button title="Logout" onPress={() => setUser(null)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {screen === 'login' ? (
        <LoginScreen onSwitch={() => setScreen('register')} onLogin={setUser} />
      ) : (
        <RegisterScreen onSwitch={() => setScreen('login')} onRegister={setUser} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontSize: 20, marginBottom: 12 },
});
