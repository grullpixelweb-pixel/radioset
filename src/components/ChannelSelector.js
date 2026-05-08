import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Vibration } from 'react-native';
import { COLORS, CHANNEL_COLORS } from '../constants/theme';
import { MAX_CHANNELS } from '../constants/config';

export function ChannelSelector({ currentChannel, onChannelChange, disabled }) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const prevChannel = useRef(currentChannel);

  const changeChannel = (direction) => {
    if (disabled) return;
    Vibration.vibrate(15);

    const newChannel = direction === 'up'
      ? Math.min(currentChannel + 1, MAX_CHANNELS)
      : Math.max(currentChannel - 1, 1);

    if (newChannel !== currentChannel) {
      // Animate knob rotation
      const rotateAmount = direction === 'up' ? 30 : -30;
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: rotateAmount,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();

      onChannelChange(newChannel);
      prevChannel.current = newChannel;
    }
  };

  const rotation = rotateAnim.interpolate({
    inputRange: [-30, 30],
    outputRange: ['-30deg', '30deg'],
  });

  const channelColor = CHANNEL_COLORS[(currentChannel - 1) % CHANNEL_COLORS.length];
  const anglePerChannel = 270 / MAX_CHANNELS;
  const currentAngle = -135 + (currentChannel - 1) * anglePerChannel;

  return (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>CHANNEL</Text>

      {/* Knob housing */}
      <View style={styles.knobHousing}>
        {/* Tick marks */}
        {Array.from({ length: MAX_CHANNELS }).map((_, i) => {
          const tickAngle = -135 + i * anglePerChannel;
          const isActive = i + 1 === currentChannel;
          return (
            <View
              key={i}
              style={[
                styles.tick,
                {
                  transform: [
                    { rotate: `${tickAngle}deg` },
                    { translateY: -46 },
                  ],
                  backgroundColor: isActive ? channelColor : '#333',
                },
              ]}
            />
          );
        })}

        {/* Knob */}
        <Animated.View style={[styles.knob, { transform: [{ rotate: rotation }] }]}>
          {/* Knob marker */}
          <View style={styles.knobMarker} />
          {/* Knob center */}
          <View style={styles.knobCenter}>
            <Text style={[styles.knobChannelText, { color: channelColor }]}>
              {String(currentChannel).padStart(2, '0')}
            </Text>
          </View>
          {/* Grip lines */}
          {Array.from({ length: 8 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.gripLine,
                { transform: [{ rotate: `${i * 45}deg` }] },
              ]}
            />
          ))}
        </Animated.View>
      </View>

      {/* Up/Down buttons */}
      <View style={styles.channelButtons}>
        <TouchableOpacity
          style={[styles.chBtn, disabled && styles.chBtnDisabled]}
          onPress={() => changeChannel('down')}
          disabled={disabled || currentChannel <= 1}
        >
          <Text style={styles.chBtnText}>▼</Text>
        </TouchableOpacity>

        <View style={styles.channelColorDot}>
          <View style={[styles.colorDot, { backgroundColor: channelColor }]} />
          <Text style={[styles.colorDotLabel, { color: channelColor }]}>
            CH {String(currentChannel).padStart(2, '0')}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.chBtn, disabled && styles.chBtnDisabled]}
          onPress={() => changeChannel('up')}
          disabled={disabled || currentChannel >= MAX_CHANNELS}
        >
          <Text style={styles.chBtnText}>▲</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  selectorContainer: {
    alignItems: 'center',
    gap: 8,
  },
  selectorLabel: {
    color: COLORS.lightGray,
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  knobHousing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  tick: {
    position: 'absolute',
    width: 2,
    height: 6,
    borderRadius: 1,
    transformOrigin: '50% 46px',
  },
  knob: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#3A3A3A',
    position: 'relative',
    overflow: 'hidden',
  },
  knobMarker: {
    position: 'absolute',
    top: 4,
    width: 4,
    height: 12,
    borderRadius: 2,
    backgroundColor: COLORS.orange,
    shadowColor: COLORS.orange,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  knobCenter: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  knobChannelText: {
    fontSize: 13,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  gripLine: {
    position: 'absolute',
    width: 1,
    height: '80%',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  channelButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 3,
  },
  chBtnDisabled: {
    opacity: 0.3,
  },
  chBtnText: {
    color: COLORS.lightGray,
    fontSize: 12,
  },
  channelColorDot: {
    alignItems: 'center',
    gap: 2,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
  },
  colorDotLabel: {
    fontSize: 8,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
});
