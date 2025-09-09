import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Animated,
  TouchableOpacity,
} from 'react-native';
import SystemSetting from 'react-native-system-setting';

export default function VolumeControl() {
  const [volume, setVolume] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const volumeRef = useRef(0);
  const accumulatedDelta = useRef(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const hideTimeoutRef = useRef(null);

  // Show volume indicator with animation
  const showVolumeIndicator = () => {
    setIsVisible(true);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Clear existing timeout
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }

    // Hide after 2 seconds
    hideTimeoutRef.current = setTimeout(() => {
      hideVolumeIndicator();
    }, 2000);
  };

  // Hide volume indicator with animation
  const hideVolumeIndicator = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsVisible(false);
    });
  };

  useEffect(() => {
    let volumeListener = null;

    const initializeVolume = async () => {
      try {
        // Force refresh the volume
        await SystemSetting.setVolume(await SystemSetting.getVolume());

        const vol = await SystemSetting.getVolume();
        const validVolume = typeof vol === 'number' && !isNaN(vol) ? vol : 0;

        setVolume(validVolume);
        volumeRef.current = validVolume;
        setIsLoading(false);

        console.log('Initial volume loaded:', validVolume);
      } catch (error) {
        console.error('Error getting initial volume:', error);
        setVolume(0);
        volumeRef.current = 0;
        setIsLoading(false);
      }
    };

    const setupVolumeListener = () => {
      // Remove any existing listener first
      SystemSetting.removeVolumeListener();

      volumeListener = vol => {
        console.log('Volume listener triggered:', vol);
        const validVolume =
          typeof vol === 'number' && !isNaN(vol) ? vol : volumeRef.current;

        if (validVolume !== volumeRef.current) {
          setVolume(validVolume);
          volumeRef.current = validVolume;
          showVolumeIndicator();
        }
      };

      SystemSetting.addVolumeListener(volumeListener);
    };

    initializeVolume().then(() => {
      setupVolumeListener();
    });

    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      SystemSetting.removeVolumeListener();
    };
  }, []);

  const changeVolume = delta => {
    try {
      const currentVolume =
        typeof volumeRef.current === 'number' && !isNaN(volumeRef.current)
          ? volumeRef.current
          : 0;

      let newVolume = Math.min(Math.max(currentVolume + delta, 0), 1);

      if (isNaN(newVolume)) {
        newVolume = 0;
      }

      SystemSetting.setVolume(newVolume, { type: 'music', showUI: false });
      setVolume(newVolume);
      volumeRef.current = newVolume;
      showVolumeIndicator();

      console.log('Volume changed to:', newVolume);
    } catch (error) {
      console.error('Error changing volume:', error);
    }
  };

  const increaseVolume = () => {
    changeVolume(0.1);
  };

  const decreaseVolume = () => {
    changeVolume(-0.1);
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        if (isLoading) return;

        accumulatedDelta.current += -gestureState.dy * 0.001;

        if (accumulatedDelta.current >= 0.05) {
          changeVolume(0.05);
          accumulatedDelta.current = 0;
        } else if (accumulatedDelta.current <= -0.05) {
          changeVolume(-0.05);
          accumulatedDelta.current = 0;
        }
      },
      onPanResponderRelease: () => {
        accumulatedDelta.current = 0;
      },
    }),
  ).current;

  // Render volume bars (iOS style)
  const renderVolumeBars = () => {
    const bars = [];
    const totalBars = 16;
    const filledBars = Math.round(volume * totalBars);

    for (let i = 0; i < totalBars; i++) {
      bars.push(
        <View
          key={i}
          style={[
            styles.volumeBar,
            {
              backgroundColor:
                i < filledBars ? '#FFFFFF' : 'rgba(255, 255, 255, 0.3)',
              height: 4 + i * 0.5, 
            },
          ]}
        />,
      );
    }
    return bars;
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading volume...</Text>
      </View>
    );
  }

  const displayVolume =
    typeof volume === 'number' && !isNaN(volume) ? volume : 0;

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Text style={styles.instructionText}>
        Swipe Up/Down or Use Buttons to Adjust Volume
      </Text>

      {/* Volume Control Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.volumeButton} onPress={decreaseVolume}>
          <Text style={styles.buttonText}>−</Text>
        </TouchableOpacity>

        <View style={styles.volumeDisplay}>
          <Text style={styles.volumeText}>
            {Math.round(displayVolume * 100)}%
          </Text>
        </View>

        <TouchableOpacity style={styles.volumeButton} onPress={increaseVolume}>
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>
      </View>

      {isVisible && (
        <Animated.View
          style={[
            styles.volumeIndicator,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.indicatorHeader}>
            <View style={styles.speakerIcon}>
              <Text style={styles.speakerText}>
                {Math.round(displayVolume * 100) > 50
                  ? '🔊'
                  : Math.round(displayVolume * 100) < 20 &&
                    Math.round(displayVolume * 100) != 0
                  ? '🔈'
                  : Math.round(displayVolume * 100) == 0
                  ? '🔇'
                  : '🔉'}
              </Text>
            </View>
            <View style={styles.volumeBarsContainer}>{renderVolumeBars()}</View>
          </View>
          <Text style={styles.percentageText}>
            {Math.round(displayVolume * 100)}%
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    opacity: 0.8,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  volumeButton: {
    width: 60,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  volumeDisplay: {
    minWidth: 100,
    alignItems: 'center',
  },
  volumeText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  volumeIndicator: {
    position: 'absolute',
    top: '40%',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    borderRadius: 16,
    padding: 20,
    minWidth: 200,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  indicatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  speakerIcon: {
    marginRight: 12,
  },
  speakerText: {
    fontSize: 20,
  },
  volumeBarsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 20,
  },
  volumeBar: {
    width: 3,
    marginHorizontal: 1,
    borderRadius: 1.5,
  },
  percentageText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
});
