import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/theme';

export function VolumeKnob({ value = 0.7, onChange, label = 'VOL' }) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const indicatorAngle = -135 + value * 270;

  const rotation = `${indicatorAngle}deg`;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.knobHousing}>
        {/* Indicator dot that shows volume level */}
        <View style={[styles.indicatorTrack, { transform: [{ rotate: rotation }] }]}>
          <View style={styles.indicatorDot} />
        </View>

        {/* Knob body */}
        <View style={styles.knob}>
          <View style={[styles.knobMarker, { transform: [{ rotate: rotation }] }]} />
          <View style={styles.knobRidges}>
            {Array.from({ length: 12 }).map((_, i) => (
              <View
                key={i}
                style={[styles.ridge, { transform: [{ rotate: `${i * 30}deg` }] }]}
              />
            ))}
          </View>
        </View>
      </View>

      {/* Level indicator bar */}
      <View style={styles.levelBar}>
        <View style={[styles.levelFill, { width: `${value * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  label: {
    color: COLORS.lightGray,
    fontSize: 8,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  knobHousing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#161616',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  indicatorTrack: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 3,
  },
  indicatorDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
    shadowColor: COLORS.orange,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 3,
  },
  knob: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#282828',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 3,
    overflow: 'hidden',
  },
  knobMarker: {
    position: 'absolute',
    top: 3,
    width: 2,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 1,
  },
  knobRidges: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ridge: {
    position: 'absolute',
    width: 1,
    height: '85%',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  levelBar: {
    width: 52,
    height: 3,
    backgroundColor: '#1A1A1A',
    borderRadius: 2,
    overflow: 'hidden',
  },
  levelFill: {
    height: '100%',
    backgroundColor: COLORS.orange,
    borderRadius: 2,
  },
});
