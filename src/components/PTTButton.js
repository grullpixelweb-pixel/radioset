import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Vibration } from 'react-native';
import { COLORS } from '../constants/theme';

export function PTTButton({ isTransmitting, onPressIn, onPressOut, disabled }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isTransmitting) {
      // Press down animation
      Animated.spring(scaleAnim, {
        toValue: 0.94,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }).start();

      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }).start();

      // Pulse while transmitting
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.03, duration: 400, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 0.97, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }).start();

      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();

      pulseAnim.stopAnimation();
      Animated.timing(pulseAnim, { toValue: 1, duration: 100, useNativeDriver: true }).start();
    }
  }, [isTransmitting]);

  const handlePressIn = () => {
    if (disabled) return;
    Vibration.vibrate(30);
    onPressIn?.();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Vibration.vibrate(20);
    onPressOut?.();
  };

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View style={styles.pttOuter}>
      {/* Glow ring */}
      <Animated.View style={[styles.glowRing, { opacity: glowOpacity }]} />

      <Animated.View
        style={[
          styles.buttonWrapper,
          { transform: [{ scale: Animated.multiply(scaleAnim, pulseAnim) }] },
        ]}
      >
        {/* Outer rim */}
        <View style={[styles.outerRim, isTransmitting && styles.outerRimActive]}>
          {/* Inner shadow ring */}
          <View style={styles.innerShadowRing}>
            {/* Main button */}
            <TouchableOpacity
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              activeOpacity={1}
              disabled={disabled}
              style={[styles.pttButton, isTransmitting && styles.pttButtonActive]}
            >
              {/* Button texture */}
              <View style={styles.buttonTextureGrid}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <View key={i} style={styles.textureRow}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <View
                        key={j}
                        style={[
                          styles.textureDot,
                          isTransmitting && styles.textureDotActive,
                        ]}
                      />
                    ))}
                  </View>
                ))}
              </View>

              {/* Center label */}
              <View style={styles.labelContainer}>
                <Text style={[styles.pttLabel, isTransmitting && styles.pttLabelActive]}>
                  {isTransmitting ? '● TX' : 'PTT'}
                </Text>
                <Text style={[styles.pttSubLabel, isTransmitting && styles.pttSubLabelActive]}>
                  {isTransmitting ? 'TRANSMITTING' : 'PUSH TO TALK'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      {/* Label below */}
      <Text style={styles.bottomLabel}>
        {disabled ? 'CONNECT FIRST' : isTransmitting ? '🔴 ON AIR' : 'HOLD TO SPEAK'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pttOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  glowRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'transparent',
    borderWidth: 3,
    borderColor: COLORS.orange,
    shadowColor: COLORS.orange,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
  },
  buttonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRim: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 15,
    borderWidth: 2,
    borderColor: '#333',
  },
  outerRimActive: {
    borderColor: COLORS.orange,
    shadowColor: COLORS.orange,
    shadowOpacity: 0.6,
  },
  innerShadowRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },
  pttButton: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3A3A3A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.7,
    shadowRadius: 5,
  },
  pttButtonActive: {
    backgroundColor: '#1E0A00',
    borderColor: COLORS.orangeDark,
    shadowColor: COLORS.orange,
    shadowOpacity: 0.5,
  },
  buttonTextureGrid: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  textureRow: {
    flexDirection: 'row',
    gap: 6,
  },
  textureDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  textureDotActive: {
    backgroundColor: 'rgba(232, 133, 42, 0.08)',
  },
  labelContainer: {
    alignItems: 'center',
    zIndex: 1,
  },
  pttLabel: {
    color: '#888',
    fontSize: 18,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  pttLabelActive: {
    color: COLORS.orange,
    textShadowColor: COLORS.orange,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  pttSubLabel: {
    color: '#444',
    fontSize: 7,
    fontFamily: 'monospace',
    letterSpacing: 1,
    marginTop: 2,
  },
  pttSubLabelActive: {
    color: COLORS.orangeDark,
  },
  bottomLabel: {
    color: '#666',
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
});
