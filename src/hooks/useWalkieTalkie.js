import { useState, useEffect, useCallback, useRef } from 'react';
import audioService from '../services/agoraService';

export function useWalkieTalkie() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [isReceiving, setIsReceiving] = useState(false);
  const [currentChannel, setCurrentChannel] = useState(1);
  const [usersOnChannel, setUsersOnChannel] = useState([]);
  const [connectionError, setConnectionError] = useState(null);
  const [signalStrength, setSignalStrength] = useState(0);
  const [isMockMode] = useState(false);

  const signalIntervalRef = useRef(null);

  useEffect(() => {
    initializeAudio();
    return () => cleanup();
  }, []);

  const initializeAudio = async () => {
    const success = await audioService.initialize();
    setIsInitialized(success);

    if (!success) {
      setConnectionError('Microphone permission denied');
      return;
    }

    // Connection events
    audioService.on('joined', ({ channel, uid }) => {
      setIsConnected(true);
      setConnectionError(null);
      startSignalSimulation();
    });

    audioService.on('left', () => {
      setIsConnected(false);
      setUsersOnChannel([]);
      stopSignalSimulation();
    });

    // User events
    audioService.on('userJoined', (uid) => {
      setUsersOnChannel((prev) => [...prev, uid]);
    });

    audioService.on('userLeft', (uid) => {
      setUsersOnChannel((prev) => prev.filter((u) => u !== uid));
    });

    // Transmit events
    audioService.on('transmitStart', () => setIsTransmitting(true));
    audioService.on('transmitStop', () => setIsTransmitting(false));

    // Receive events
    audioService.on('receiveStart', () => setIsReceiving(true));
    audioService.on('receiveEnd', () => setIsReceiving(false));

    // Errors
    audioService.on('error', (msg) => {
      setConnectionError(msg);
      setIsConnected(false);
    });
  };

  const startSignalSimulation = () => {
    stopSignalSimulation();
    signalIntervalRef.current = setInterval(() => {
      setSignalStrength(Math.floor(Math.random() * 3) + 2);
    }, 2000);
    setSignalStrength(3);
  };

  const stopSignalSimulation = () => {
    if (signalIntervalRef.current) {
      clearInterval(signalIntervalRef.current);
      signalIntervalRef.current = null;
    }
    setSignalStrength(0);
  };

  const joinChannel = useCallback(async (channelNumber) => {
    setConnectionError(null);
    setIsConnected(false);
    const success = await audioService.joinChannel(channelNumber);
    if (success) {
      setCurrentChannel(channelNumber);
    } else {
      setConnectionError('Cannot connect — check SERVER_IP in config.js');
    }
    return success;
  }, []);

  const leaveChannel = useCallback(async () => {
    await audioService.leaveChannel();
    setIsConnected(false);
    setUsersOnChannel([]);
    stopSignalSimulation();
  }, []);

  const startTransmitting = useCallback(async () => {
    if (!isConnected) return;
    await audioService.startTransmitting();
  }, [isConnected]);

  const stopTransmitting = useCallback(async () => {
    await audioService.stopTransmitting();
  }, []);

  const cleanup = () => {
    stopSignalSimulation();
    audioService.destroy();
  };

  return {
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
  };
}
