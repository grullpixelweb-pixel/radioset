import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/theme';

// Speaker grille component mimicking a real radio speaker mesh
export function SpeakerGrille({ isActive = false }) {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      Animated.timing(pulseAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [isActive]);

  const overlayOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.15],
  });

  const rows = 8;
  const cols = 12;

  return (
    <View style={styles.grilleContainer}>
      <View style={styles.grilleInset}>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <View key={rowIdx} style={styles.grilleRow}>
            {Array.from({ length: cols }).map((_, colIdx) => (
              <View
                key={colIdx}
                style={[
                  styles.grilleHole,
                  (rowIdx + colIdx) % 2 === 0 && styles.grilleHoleDark,
                ]}
              />
            ))}
          </View>
        ))}
        {/* Active overlay */}
        <Animated.View
          style={[styles.activeOverlay, { opacity: overlayOpacity }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grilleContainer: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.grilleColor,
    padding: 4,
  },
  grilleInset: {
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: COLORS.grilleShadow,
    padding: 6,
    position: 'relative',
  },
  grilleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  grilleHole: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#111',
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 1,
  },
  grilleHoleDark: {
    backgroundColor: '#0D0D0D',
  },
  activeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.orange,
    borderRadius: 6,
  },
});
