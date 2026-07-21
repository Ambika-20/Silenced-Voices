import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import StorySharingScreen from './src/screens/StorySharingScreen';
import SisterhoodSpaceScreen from './src/screens/SisterhoodSpaceScreen';
import LearnWithLoveScreen from './src/screens/LearnWithLoveScreen';
import EmotionalSanctuaryScreen from './src/screens/EmotionalSanctuaryScreen';
import EmergencySupportScreen from './src/screens/EmergencySupportScreen';
import LoveFromSistersScreen from './src/screens/LoveFromSistersScreen';
import LetterWritingScreen from './src/screens/LetterWritingScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import { colors } from './src/theme/colors';

const Stack = createNativeStackNavigator();
const NAVIGATION_PERSISTENCE_KEY = '@silenced_voices_nav_state_v2';

function LoadingSplash() {
  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingIcon}>🌸</Text>
      <Text style={styles.loadingTitle}>Silenced Voices</Text>
      <Text style={styles.loadingSubtitle}>Restoring your safe space...</Text>
      <ActivityIndicator size="small" color={colors.accent} style={{ marginTop: 20 }} />
    </View>
  );
}

export default function App() {
  const [isNavReady, setIsNavReady] = useState(false);
  const [initialNavState, setInitialNavState] = useState();

  useEffect(() => {
    const restoreNavState = async () => {
      try {
        const savedStateString = await AsyncStorage.getItem(NAVIGATION_PERSISTENCE_KEY);
        const state = savedStateString ? JSON.parse(savedStateString) : undefined;
        if (state !== undefined) {
          setInitialNavState(state);
        }
      } catch (e) {
        // Fallback to default initial route if restoration fails
      } finally {
        setIsNavReady(true);
      }
    };

    restoreNavState();
  }, []);

  if (!isNavReady) {
    return <LoadingSplash />;
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer
          initialState={initialNavState}
          onStateChange={(state) =>
            AsyncStorage.setItem(NAVIGATION_PERSISTENCE_KEY, JSON.stringify(state)).catch(() => {})
          }
        >
          <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Login">
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Main" component={HomeScreen} />
            <Stack.Screen name="StorySharing" component={StorySharingScreen} />
            <Stack.Screen name="SisterhoodSpace" component={SisterhoodSpaceScreen} />
            <Stack.Screen name="LearnWithLove" component={LearnWithLoveScreen} />
            <Stack.Screen name="EmotionalSanctuary" component={EmotionalSanctuaryScreen} />
            <Stack.Screen name="EmergencySupport" component={EmergencySupportScreen} />
            <Stack.Screen name="LoveFromSisters" component={LoveFromSistersScreen} />
            <Stack.Screen name="LetterWriting" component={LetterWritingScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FDF5FB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingIcon: {
    fontSize: 60,
    marginBottom: 10,
  },
  loadingTitle: {
    fontSize: 26,
    fontWeight: '300',
    color: colors.textPrimary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  loadingSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
    fontStyle: 'italic',
  },
});
