/**
 * Radioset - WebSocket Relay Server
 * Run with: node server/server.js
 * Clients on the same WiFi connect to ws://<YOUR_MAC_IP>:3001
 */

const WebSocket = require('ws');
const os = require('os');

const PORT = 3001;
const wss = new WebSocket.Server({ port: PORT });

// Map of channelId -> Set of clients
const channels = new Map();

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

wss.on('connection', (ws) => {
  ws.channel = null;
  ws.userId = Math.random().toString(36).slice(2, 8);

  console.log(`[+] Client connected: ${ws.userId} (total: ${wss.clients.size})`);

  ws.on('message', (data) => {
    try {
      const raw = data.toString(); // Buffer → string
      const msg = JSON.parse(raw);

      switch (msg.type) {
        case 'join': {
          // Leave old channel
          if (ws.channel && channels.has(ws.channel)) {
            channels.get(ws.channel).delete(ws);
            broadcastToChannel(ws.channel, {
              type: 'userLeft',
              uid: ws.userId,
              count: channels.get(ws.channel).size,
            }, ws);
          }

          // Join new channel
          ws.channel = String(msg.channel);
          if (!channels.has(ws.channel)) {
            channels.set(ws.channel, new Set());
          }
          channels.get(ws.channel).add(ws);

          // Confirm join to this client
          ws.send(JSON.stringify({
            type: 'joined',
            channel: ws.channel,
            uid: ws.userId,
            usersOnChannel: channels.get(ws.channel).size - 1,
          }));

          // Notify others on channel
          broadcastToChannel(ws.channel, {
            type: 'userJoined',
            uid: ws.userId,
            count: channels.get(ws.channel).size,
          }, ws);

          console.log(`[>] ${ws.userId} joined channel ${ws.channel} (${channels.get(ws.channel).size} users)`);
          break;
        }

        case 'audio': {
          // Relay audio chunk to everyone else on the same channel
          if (ws.channel && channels.has(ws.channel)) {
            channels.get(ws.channel).forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(raw); // send as string (already JSON with base64)
              }
            });
          }
          break;
        }

        case 'ping': {
          ws.send(JSON.stringify({ type: 'pong' }));
          break;
        }
      }
    } catch (e) {
      console.error('Message parse error:', e.message);
    }
  });

  ws.on('close', () => {
    if (ws.channel && channels.has(ws.channel)) {
      channels.get(ws.channel).delete(ws);
      broadcastToChannel(ws.channel, {
        type: 'userLeft',
        uid: ws.userId,
        count: channels.get(ws.channel).size,
      }, ws);
      if (channels.get(ws.channel).size === 0) {
        channels.delete(ws.channel);
      }
    }
    console.log(`[-] Client disconnected: ${ws.userId} (total: ${wss.clients.size})`);
  });

  ws.on('error', (err) => {
    console.error(`[!] Error for ${ws.userId}:`, err.message);
  });
});

function broadcastToChannel(channel, msg, exclude) {
  if (!channels.has(channel)) return;
  const str = JSON.stringify(msg);
  channels.get(channel).forEach((client) => {
    if (client !== exclude && client.readyState === WebSocket.OPEN) {
      client.send(str);
    }
  });
}

const ip = getLocalIP();
console.log('');
console.log('🎙️  RADIOSET WebSocket Server');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`✅  Listening on port ${PORT}`);
console.log(`📱  Set SERVER_IP in config.js to: ${ip}`);
console.log(`🔗  ws://${ip}:${PORT}`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('');
