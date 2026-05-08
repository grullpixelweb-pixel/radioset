import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, CHANNEL_COLORS } from '../constants/theme';

export function LCD({ channel, isConnected, isTransmitting, isReceiving, signalStrength }) {
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const scanAnim = useRef(new Animated.Value(0)).current;
  const txAnim = useRef(new Animated.Value(0)).current;

  // Blink CH indicator when not connected
  useEffect(() => {
    if (!isConnected) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(blinkAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
          Animated.timing(blinkAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      blinkAnim.stopAnimation();
      Animated.timing(blinkAnim, { toValue: 1, duration: 100, useNativeDriver: true }).start();
    }
  }, [isConnected]);

  // Scan line animation
  useEffect(() => {
    Animated.loop(
      Animated.timing(scanAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // TX flash animation
  useEffect(() => {
    if (isTransmitting) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(txAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
          Animated.timing(txAnim, { toValue: 0.4, duration: 150, useNativeDriver: true }),
        ])
      ).start();
    } else {
      txAnim.stopAnimation();
      Animated.timing(txAnim, { toValue: 0, duration: 100, useNativeDriver: true }).start();
    }
  }, [isTransmitting]);

  const channelColor = CHANNEL_COLORS[(channel - 1) % CHANNEL_COLORS.length];
  const channelStr = String(channel).padStart(2, '0');

  const signalBars = () => {
    return [1, 2, 3, 4].map((bar) => (
      <View
        key={bar}
        style={[
          styles.signalBar,
          { height: bar * 4 + 4 },
          bar <= signalStrength
            ? { backgroundColor: COLORS.green }
            : { backgroundColor: COLORS.lcdDim },
        ]}
      />
    ));
  };

  return (
    <View style={styles.lcdContainer}>
      {/* LCD bezel */}
      <View style={styles.lcdBezel}>
        {/* Scan line effect */}
        <Animated.View
          style={[
            styles.scanLine,
            {
              transform: [
                {
                  translateY: scanAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-2, 70],
                  }),
                },
              ],
            },
          ]}
        />

        {/* Top row: SQUELCH label + signal bars */}
        <View style={styles.topRow}>
          <Text style={styles.smallLabel}>RADIOSET</Text>
          <View style={styles.signalContainer}>{signalBars()}</View>
        </View>

        {/* Main channel display */}
        <View style={styles.channelRow}>
          <Text style={styles.chLabel}>CH</Text>
          <Animated.Text
            style={[styles.channelNum, { color: channelColor, opacity: isConnected ? 1 : blinkAnim }]}
          >
            {channelStr}
          </Animated.Text>
        </View>

        {/* Status row */}
        <View style={styles.statusRow}>
          {/* TX indicator */}
          <Animated.View style={[styles.statusBadge, styles.txBadge, { opacity: txAnim }]}>
            <Text style={styles.statusBadgeText}>TX</Text>
          </Animated.View>

          {/* RX indicator */}
          <View style={[styles.statusBadge, styles.rxBadge, { opacity: isReceiving ? 1 : 0.15 }]}>
            <Text style={styles.statusBadgeText}>RX</Text>
          </View>

          {/* CONN indicator */}
          <View style={[styles.statusBadge, styles.connBadge, { opacity: isConnected ? 1 : 0.15 }]}>
            <Text style={styles.statusBadgeText}>{isConnected ? 'CONN' : 'STBY'}</Text>
          </View>
        </View>

        {/* Frequency-style display */}
        <Text style={styles.freqDisplay}>
          {`462.${(channel * 6125).toString().slice(0, 4)}`} MHz
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lcdContainer: {
    width: '100%',
    padding: 3,
    backgroundColor: '#111',
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 5,
  },
  lcdBezel: {
    backgroundColor: COLORS.lcdBg,
    borderRadius: 4,
    padding: 10,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#1A3318',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(57, 255, 20, 0.06)',
    zIndex: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  smallLabel: {
    color: COLORS.lcdDim,
    fontSize: 8,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  signalContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  signalBar: {
    width: 4,
    borderRadius: 1,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  chLabel: {
    color: COLORS.lcdDim,
    fontSize: 12,
    fontFamily: 'monospace',
    marginRight: 6,
  },
  channelNum: {
    fontSize: 42,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    letterSpacing: 4,
    textShadowColor: COLORS.green,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  statusBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 1,
  },
  txBadge: {
    borderColor: COLORS.orange,
    backgroundColor: 'rgba(232, 133, 42, 0.2)',
  },
  rxBadge: {
    borderColor: COLORS.green,
    backgroundColor: 'rgba(57, 255, 20, 0.1)',
  },
  connBadge: {
    borderColor: '#00CFCF',
    backgroundColor: 'rgba(0, 207, 207, 0.1)',
  },
  statusBadgeText: {
    color: COLORS.lcdText,
    fontSize: 8,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  freqDisplay: {
    color: COLORS.lcdDim,
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 1,
    textAlign: 'right',
  },
});
