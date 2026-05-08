import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/theme';

// LED indicator light
export function LED({ active = false, color = COLORS.green, label, size = 10 }) {
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.5, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      glowAnim.stopAnimation();
      Animated.timing(glowAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [active]);

  const glowStyle = {
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: glowAnim,
    shadowRadius: size,
  };

  return (
    <View style={styles.ledWrapper}>
      <Animated.View
        style={[
          styles.led,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: active ? color : '#111',
            borderColor: active ? color : '#333',
          },
          glowStyle,
        ]}
      />
      {label && <Text style={styles.ledLabel}>{label}</Text>}
    </View>
  );
}

// Antenna decoration
export function Antenna() {
  return (
    <View style={styles.antennaContainer}>
      <View style={styles.antennaBase} />
      <View style={styles.antennaSegment1} />
      <View style={styles.antennaSegment2} />
      <View style={styles.antennaSegment3} />
      <View style={styles.antennaTip} />
    </View>
  );
}

// Battery indicator
export function BatteryIndicator({ level = 0.8 }) {
  const color = level > 0.5 ? COLORS.green : level > 0.2 ? '#FFA500' : COLORS.red;

  return (
    <View style={styles.batteryContainer}>
      <View style={styles.batteryBody}>
        <View style={[styles.batteryFill, { width: `${level * 100}%`, backgroundColor: color }]} />
        <View style={styles.batteryTerminals}>
          {Array.from({ length: 3 }).map((_, i) => (
            <View
              key={i}
              style={[styles.batterySegment, { opacity: i < Math.ceil(level * 3) ? 1 : 0.2 }]}
            />
          ))}
        </View>
      </View>
      <View style={styles.batteryTip} />
      <Text style={[styles.batteryLabel, { color }]}>
        {Math.round(level * 100)}%
      </Text>
    </View>
  );
}

// Screw decoration (real hardware look)
export function Screw({ size = 10 }) {
  return (
    <View style={[styles.screw, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={styles.screwSlot} />
    </View>
  );
}

const styles = StyleSheet.create({
  // LED
  ledWrapper: {
    alignItems: 'center',
    gap: 3,
  },
  led: {
    borderWidth: 1,
  },
  ledLabel: {
    color: COLORS.lightGray,
    fontSize: 7,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },

  // Antenna
  antennaContainer: {
    alignItems: 'center',
    gap: 0,
  },
  antennaBase: {
    width: 14,
    height: 8,
    backgroundColor: COLORS.metalLight,
    borderRadius: 2,
  },
  antennaSegment1: {
    width: 10,
    height: 30,
    backgroundColor: COLORS.chrome,
    borderRadius: 2,
  },
  antennaSegment2: {
    width: 8,
    height: 25,
    backgroundColor: COLORS.metalLight,
    borderRadius: 2,
  },
  antennaSegment3: {
    width: 6,
    height: 20,
    backgroundColor: COLORS.chrome,
    borderRadius: 2,
  },
  antennaTip: {
    width: 3,
    height: 15,
    backgroundColor: COLORS.chrome,
    borderRadius: 2,
  },

  // Battery
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  batteryBody: {
    width: 30,
    height: 14,
    borderWidth: 1.5,
    borderColor: '#555',
    borderRadius: 2,
    overflow: 'hidden',
    position: 'relative',
  },
  batteryFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 1,
    opacity: 0.8,
  },
  batteryTerminals: {
    flex: 1,
    flexDirection: 'row',
    padding: 2,
    gap: 2,
  },
  batterySegment: {
    flex: 1,
    backgroundColor: '#888',
    borderRadius: 1,
  },
  batteryTip: {
    width: 3,
    height: 7,
    backgroundColor: '#555',
    borderRadius: 1,
  },
  batteryLabel: {
    fontSize: 8,
    fontFamily: 'monospace',
  },

  // Screw
  screw: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#444',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.6,
    shadowRadius: 2,
  },
  screwSlot: {
    width: '60%',
    height: 1.5,
    backgroundColor: '#333',
    transform: [{ rotate: '45deg' }],
  },
});
