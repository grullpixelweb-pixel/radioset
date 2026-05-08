/**
 * agoraService.js
 * Walkie-talkie audio engine using the REAL Agora RTC SDK.
 * Requires Development Build (npx expo run:ios/android).
 */

import createAgoraRtcEngine, {
  ChannelProfileType,
  ClientRoleType,
  AudioProfileType,
  AudioScenarioType,
} from 'react-native-agora';
import { Platform, PermissionsAndroid } from 'react-native';
import { AGORA_APP_ID, CHANNEL_PREFIX, AGORA_TOKEN } from '../constants/config';

class AgoraAudioService {
  constructor() {
    this.engine = null;
    this.isJoined = false;
    this.currentChannel = null;
    this.listeners = {};
    this.uid = 0; // Usar 0 para mayor compatibilidad con tokens temporales
  }

  // ── Initialize Engine ──────────────────────────────────────────────────────
  async initialize() {
    if (this.engine) return true;

    try {
      // Request permissions
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) return false;
      }

      // Create engine
      this.engine = createAgoraRtcEngine();
      this.engine.initialize({
        appId: AGORA_APP_ID,
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
      });

      // Optimization for Walkie-Talkie voice
      this.engine.setAudioProfile(
        AudioProfileType.AudioProfileSpeechStandard,
        AudioScenarioType.AudioScenarioChatroom
      );

      // Register Events
      this._registerEvents();
      
      return true;
    } catch (e) {
      console.error('[Agora] init error:', e);
      return false;
    }
  }

  _registerEvents() {
    this.engine.addListener('onJoinChannelSuccess', (connection, elapsed) => {
      console.log('[Agora] Joined successfully:', connection.channelId);
      this.isJoined = true;
      this._emit('joined', { channel: connection.channelId, uid: connection.localUid });
    });

    this.engine.addListener('onUserJoined', (connection, remoteUid, elapsed) => {
      console.log('[Agora] Remote user joined:', remoteUid);
      this._emit('userJoined', remoteUid);
    });

    this.engine.addListener('onUserOffline', (connection, remoteUid, reason) => {
      console.log('[Agora] Remote user left:', remoteUid);
      this._emit('userLeft', remoteUid);
    });

    this.engine.addListener('onRemoteAudioStateChanged', (connection, remoteUid, state, reason, elapsed) => {
      // state 1 = Starting, 2 = Playing, 0 = Stopped
      if (state === 2) this._emit('receiveStart');
      if (state === 0) this._emit('receiveEnd');
    });

    this.engine.addListener('onError', (err, msg) => {
      console.error('[Agora] Error:', err, msg);
      this._emit('error', `Error ${err}: ${msg}`);
    });
  }

  // ── Join / Leave ──────────────────────────────────────────────────────────
  async joinChannel(channelNumber) {
    if (!this.engine) await this.initialize();
    
    // If we are already joined, we MUST leave first to switch channels
    if (this.isJoined) {
      console.log('[Agora] Leaving current channel before switching...');
      await this.leaveChannel();
      // Wait for a bit to ensure the engine is ready
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    const channelName = `${CHANNEL_PREFIX}${channelNumber}`;
    this.currentChannel = channelName;

    try {
      console.log(`[Agora] Joining channel: ${channelName}`);
      // Start as muted (Walkie-talkie mode)
      await this.engine.muteLocalAudioStream(true);
      
      await this.engine.joinChannel(AGORA_TOKEN || '', channelName, this.uid, {
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        publishMicrophoneTrack: true,
        autoSubscribeAudio: true,
      });
      return true;
    } catch (e) {
      console.error('[Agora] join error:', e);
      this.isJoined = false;
      return false;
    }
  }

  async leaveChannel() {
    if (!this.engine) return;
    try {
      await this.engine.leaveChannel();
      this.isJoined = false;
      this.currentChannel = null;
      this._emit('left');
    } catch (e) {
      console.error('[Agora] leave error:', e);
    }
  }

  // ── PTT: Transmit ─────────────────────────────────────────────────────────
  async startTransmitting() {
    if (!this.isJoined || !this.engine) return;
    console.log('[Agora] Mic ON');
    try {
      await this.engine.muteLocalAudioStream(false);
      this._emit('transmitStart');
    } catch (e) {
      console.error('[Agora] startTransmitting error:', e);
    }
  }

  async stopTransmitting() {
    if (!this.isJoined || !this.engine) return;
    console.log('[Agora] Mic OFF');
    try {
      await this.engine.muteLocalAudioStream(true);
      this._emit('transmitStop');
    } catch (e) {
      console.error('[Agora] stopTransmitting error:', e);
    }
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
    }
  }

  _emit(event, data) {
    (this.listeners[event] || []).forEach((cb) => cb(data));
  }

  async destroy() {
    if (this.engine) {
      this.engine.unregisterEventHandler();
      this.engine.release();
      this.engine = null;
    }
  }
}

export default new AgoraAudioService();
