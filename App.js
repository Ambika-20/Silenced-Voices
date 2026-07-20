import React from 'react';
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

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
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
