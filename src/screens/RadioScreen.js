import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWalkieTalkie } from '../hooks/useWalkieTalkie';
import { SpeakerGrille } from '../components/SpeakerGrille';
import { LCD } from '../components/LCD';
import { PTTButton } from '../components/PTTButton';
import { ChannelSelector } from '../components/ChannelSelector';
import { VolumeKnob } from '../components/VolumeKnob';
import { LED, Antenna, BatteryIndicator, Screw } from '../components/HardwareDecor';
import { COLORS } from '../constants/theme';
import { SERVER_IP, SERVER_PORT } from '../constants/config';

export function RadioScreen() {
  const {
    isInitialized,
    isConnected,
    isTransmitting,
    isReceiving,
    currentChannel,
    usersOnChannel,
    connectionError,
    signalStrength,
    isMockMode,
    joinChannel,
    leaveChannel,
    startTransmitting,
    stopTransmitting,
  } = useWalkieTalkie();

  const [volume, setVolume] = useState(0.75);
  const [squelch, setSquelch] = useState(0.5);
  const [isPoweredOn, setIsPoweredOn] = useState(false);

  const handlePower = async () => {
    if (!isPoweredOn) {
      setIsPoweredOn(true);
      await joinChannel(currentChannel);
    } else {
      setIsPoweredOn(false);
      await leaveChannel();
    }
  };

  const handleChannelChange = useCallback(async (newChannel) => {
    if (isPoweredOn) {
      await joinChannel(newChannel);
    }
  }, [isPoweredOn, joinChannel]);

  const handlePTTPressIn = useCallback(async () => {
    await startTransmitting();
  }, [startTransmitting]);

  const handlePTTPressOut = useCallback(async () => {
    await stopTransmitting();
  }, [stopTransmitting]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bodyGreenDark} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Full radio body */}
        <View style={styles.radioBody}>

          {/* Top cap with antenna */}
          <View style={styles.topCap}>
            <Screw size={8} />
            <Antenna />
            <Screw size={8} />
          </View>

          {/* Header: brand + status LEDs */}
          <View style={styles.headerSection}>
            <View style={styles.brandArea}>
              <Text style={styles.brandName}>RADIOSET</Text>
              <Text style={styles.brandModel}>MODEL RS-01</Text>
            </View>
            <View style={styles.ledPanel}>
              <LED
                active={isPoweredOn}
                color={COLORS.green}
                label="PWR"
                size={10}
              />
              <LED
                active={isConnected}
                color="#00CFCF"
                label="LINK"
                size={10}
              />
              <LED
                active={isTransmitting}
                color={COLORS.orange}
                label="TX"
                size={10}
              />
              <LED
                active={isReceiving}
                color={COLORS.green}
                label="RX"
                size={10}
              />
            </View>
          </View>

          {/* Speaker grille - top */}
          <View style={styles.speakerSection}>
            <View style={styles.speakerFrame}>
              <SpeakerGrille isActive={isReceiving || isTransmitting} />
            </View>
          </View>

          {/* LCD Display */}
          <View style={styles.displaySection}>
            <View style={styles.displayFrame}>
              {isPoweredOn ? (
                <LCD
                  channel={currentChannel}
                  isConnected={isConnected}
                  isTransmitting={isTransmitting}
                  isReceiving={isReceiving}
                  signalStrength={signalStrength}
                />
              ) : (
                <View style={styles.displayOff}>
                  <Text style={styles.displayOffText}>- - -</Text>
                </View>
              )}
            </View>
          </View>

          {/* Mock mode warning */}
          {isMockMode && isPoweredOn && (
            <View style={styles.mockBanner}>
              <Text style={styles.mockBannerText}>
                ⚠ DEMO MODE — Add Agora App ID for real calls
              </Text>
            </View>
          )}

          {/* Connection error */}
          {connectionError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>⚠ {connectionError}</Text>
            </View>
          )}

          {/* Controls row: Volume + Channel knobs */}
          <View style={styles.controlsRow}>
            <VolumeKnob value={volume} label="VOL" />
            <View style={styles.powerButtonContainer}>
              <TouchableOpacity
                onPress={handlePower}
                style={[
                  styles.powerButton,
                  isPoweredOn && styles.powerButtonOn,
                ]}
              >
                <Text style={[styles.powerIcon, isPoweredOn && styles.powerIconOn]}>
                  ⏻
                </Text>
              </TouchableOpacity>
              <Text style={styles.powerLabel}>
                {isPoweredOn ? 'ON' : 'OFF'}
              </Text>
            </View>
            <VolumeKnob value={squelch} label="SQ" />
          </View>

          {/* Divider line */}
          <View style={styles.divider} />

          {/* Main section: PTT + Channel selector */}
          <View style={styles.mainSection}>
            {/* PTT Button */}
            <View style={styles.pttSection}>
              <PTTButton
                isTransmitting={isTransmitting}
                onPressIn={handlePTTPressIn}
                onPressOut={handlePTTPressOut}
                disabled={!isConnected || !isPoweredOn}
              />
            </View>

            {/* Channel selector */}
            <View style={styles.channelSection}>
              <ChannelSelector
                currentChannel={currentChannel}
                onChannelChange={handleChannelChange}
                disabled={!isPoweredOn}
              />

              {/* Users on channel indicator */}
              <View style={styles.usersIndicator}>
                <Text style={styles.usersLabel}>
                  {isConnected
                    ? usersOnChannel.length > 0
                      ? `👥 ${usersOnChannel.length + 1} on channel`
                      : '👤 You are alone'
                    : '⬡ Offline'}
                </Text>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Bottom section: Battery + quick buttons */}
          <View style={styles.bottomSection}>
            <BatteryIndicator level={0.82} />

            <View style={styles.quickButtons}>
              <TouchableOpacity style={styles.quickBtn}>
                <Text style={styles.quickBtnText}>📢</Text>
                <Text style={styles.quickBtnLabel}>LOUD</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn}>
                <Text style={styles.quickBtnText}>🔕</Text>
                <Text style={styles.quickBtnLabel}>MUTE</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn}>
                <Text style={styles.quickBtnText}>📡</Text>
                <Text style={styles.quickBtnLabel}>SCAN</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom speaker grille */}
          <View style={[styles.speakerSection, styles.bottomSpeaker]}>
            <View style={styles.speakerFrame}>
              <SpeakerGrille isActive={isReceiving} />
            </View>
          </View>

          {/* Bottom screws */}
          <View style={styles.bottomScrews}>
            <Screw size={8} />
            <View style={styles.modelPlate}>
              <Text style={styles.modelPlateText}>RADIOSET RS-01 © 2025</Text>
            </View>
            <Screw size={8} />
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bodyGreenDark,
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: COLORS.bodyGreenDark,
  },
  radioBody: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.bodyGreen,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
    // 3D bevel effect
    borderWidth: 2,
    borderColor: COLORS.bodyGreenLight,
    borderBottomColor: COLORS.bodyGreenDark,
    borderRightColor: COLORS.bodyGreenDark,
  },

  // Top cap
  topCap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: COLORS.bodyGreenDark,
  },

  // Header
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.bodyGreenDark,
    borderBottomWidth: 2,
    borderBottomColor: '#1A1E17',
  },
  brandArea: {
    gap: 2,
  },
  brandName: {
    color: COLORS.cream,
    fontSize: 18,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    letterSpacing: 4,
    textShadowColor: COLORS.orange,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  brandModel: {
    color: COLORS.lightGray,
    fontSize: 8,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  ledPanel: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },

  // Speaker
  speakerSection: {
    padding: 12,
    paddingBottom: 0,
    backgroundColor: COLORS.bodyGreenDark,
  },
  bottomSpeaker: {
    paddingBottom: 12,
    paddingTop: 0,
  },
  speakerFrame: {
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#0D0F0B',
  },

  // LCD
  displaySection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bodyGreen,
  },
  displayFrame: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#222',
    backgroundColor: '#111',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  displayOff: {
    height: 90,
    backgroundColor: '#080808',
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayOffText: {
    color: '#1A1A1A',
    fontSize: 28,
    fontFamily: 'monospace',
    letterSpacing: 8,
  },

  // Banners
  mockBanner: {
    backgroundColor: 'rgba(255, 165, 0, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 165, 0, 0.3)',
  },
  mockBannerText: {
    color: '#FFA500',
    fontSize: 9,
    fontFamily: 'monospace',
    textAlign: 'center',
    letterSpacing: 1,
  },
  errorBanner: {
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  errorBannerText: {
    color: COLORS.red,
    fontSize: 9,
    fontFamily: 'monospace',
    textAlign: 'center',
  },

  // Controls row
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bodyGreen,
  },
  powerButtonContainer: {
    alignItems: 'center',
    gap: 4,
  },
  powerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
  },
  powerButtonOn: {
    borderColor: COLORS.green,
    shadowColor: COLORS.green,
    shadowOpacity: 0.5,
  },
  powerIcon: {
    fontSize: 20,
    color: '#555',
  },
  powerIconOn: {
    color: COLORS.green,
  },
  powerLabel: {
    color: COLORS.lightGray,
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },

  // Divider
  divider: {
    height: 2,
    backgroundColor: COLORS.bodyGreenDark,
    marginHorizontal: 0,
  },

  // Main section
  mainSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: COLORS.bodyGreen,
    gap: 12,
  },
  pttSection: {
    flex: 1,
    alignItems: 'center',
  },
  channelSection: {
    alignItems: 'center',
    gap: 12,
  },
  usersIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  usersLabel: {
    color: COLORS.lightGray,
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },

  // Bottom section
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.bodyGreenDark,
  },
  quickButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  quickBtn: {
    alignItems: 'center',
    gap: 2,
    padding: 6,
    backgroundColor: '#1A1E17',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2A3027',
    minWidth: 40,
  },
  quickBtnText: {
    fontSize: 14,
  },
  quickBtnLabel: {
    color: COLORS.lightGray,
    fontSize: 7,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },

  // Bottom screws / model plate
  bottomScrews: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.bodyGreenDark,
  },
  modelPlate: {
    flex: 1,
    alignItems: 'center',
  },
  modelPlateText: {
    color: '#2A3027',
    fontSize: 7,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
});
