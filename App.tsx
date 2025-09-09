import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  StatusBar,
  View,
  StyleSheet,
  useColorScheme,
  Platform,
} from 'react-native';
import React, { useEffect } from 'react';
// Import your screens
import HomeScreen from './src/screens/HomeScreen';
import PowerScreen from './src/screens/Power.jsx';
import Volume from './src/screens/Volume.jsx';
import SplashScreen from 'react-native-splash-screen';

const Stack = createNativeStackNavigator();

export default function App() {
  const isDarkMode = useColorScheme() === 'dark';
  useEffect(() => {
    if (Platform.OS === 'android') {
      SplashScreen.hide();
    }
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'black' },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Power" component={PowerScreen} />
          <Stack.Screen name="Volume" component={Volume} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
