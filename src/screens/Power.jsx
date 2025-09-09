import {
  StyleSheet,
  Text,
  View,
  Button,
  Alert,
  Platform,
  Linking,
  NativeModules,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import ReactNativeBiometrics from 'react-native-biometrics';

const { PowerAccessibility } = NativeModules;

const Power = ({ navigation }) => {
  const [biometryType, setBiometryType] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      await checkBiometricAvailability();
    };
    initAuth();
  }, []);
  useEffect(() => {
    if (biometryType) {
      handleBiometricAuth();
    }
  }, [biometryType]);
  useEffect(() => {
    if (biometryType && isSuccess) {
      handleOpenPowerMenu();
    }
  }, [isSuccess]);
  const checkBiometricAvailability = async () => {
    try {
      const rnBiometrics = new ReactNativeBiometrics();
      const { available, biometryType } =
        await rnBiometrics.isSensorAvailable();

      if (available && biometryType) {
        setBiometryType(biometryType);
      } else {
        Alert.alert(
          'Error',
          'Biometric authentication is not available on this device.',
        );
      }
    } catch (error) {}
  };

  const handleBiometricAuth = async () => {
    if (!biometryType) {
      Alert.alert('Error', 'Biometric authentication not available');
      return;
    }

    setIsLoading(true);
    const rnBiometrics = new ReactNativeBiometrics();

    try {
      const resultObject = await rnBiometrics.simplePrompt({
        promptMessage: 'Authenticate to access power options',
        cancelButtonText: 'Cancel',
        allowDeviceCredentials: true,
      });

      const { success } = resultObject;

      if (success) {
        setIsSuccess(true);
      } else {
        setIsSuccess(false);
        navigation.navigate('Home');
        Alert.alert('Authentication Failed', 'Please try again');
      }
    } catch (error) {
      setIsSuccess(false);
      Alert.alert('Error', 'Only Authenticated users have access');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenPowerMenu = async () => {
    try {
      const isEnabled =
        await PowerAccessibility.isAccessibilityServiceEnabled();
      if (isEnabled) {
        PowerAccessibility.showPowerDialog();
      } else {
        Alert.alert(
          'Accessibility Service Disabled',
          'Please enable the Accessibility Service for this app to open the power menu.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => PowerAccessibility.openAccessibilitySettings(),
            },
          ],
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Power Menu Access</Text>

      {biometryType && (
        <Text style={styles.biometryInfo}>Available: {biometryType}</Text>
      )}

      {!isSuccess ? (
        <View style={styles.authContainer}>
          <Text style={styles.instructionText}>
            Please authenticate to access power options
          </Text>

          <Button
            title={isLoading ? 'Authenticating...' : 'Authenticate'}
            onPress={handleBiometricAuth}
            disabled={isLoading || !biometryType}
          />
        </View>
      ) : (
        <View style={styles.successContainer}>
          <Text style={styles.successText}>✅ Authentication Successful</Text>
          <Text style={styles.instructionText}>
            Choose a power menu access method:
          </Text>

          <View style={styles.buttonContainer}>
            <Button title="Open Power Menu" onPress={handleOpenPowerMenu} />
          </View>
        </View>
      )}

      {Platform.OS !== 'android' && (
        <Text style={styles.warningText}>
          ⚠️ Power options are only available on Android devices
        </Text>
      )}
    </View>
  );
};

export default Power;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  biometryInfo: {
    color: '#4CAF50',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  authContainer: {
    alignItems: 'center',
  },
  successContainer: {
    alignItems: 'center',
    width: '100%',
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    opacity: 0.8,
  },
  successText: {
    color: '#4CAF50',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 250,
  },
  buttonSpacer: {
    height: 12,
  },
  warningText: {
    color: '#FFA726',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
    opacity: 0.8,
  },
  disclaimerText: {
    color: '#90A4AE',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 15,
    opacity: 0.7,
    paddingHorizontal: 20,
  },
});
