// TransTrack WebSocket STOMP Client (/ws -> /topic/armada & /topic/notifikasi/{idAkun})
// Mendukung SockJS + stompjs klasik (window.SockJS & window.Stomp) secara aman
// tanpa menyebabkan error jika CDN/backend belum tersedia.

import { API_CONFIG, getToken } from './api.js';

let stompClient = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
let manualDisconnect = false;
const MAX_RECONNECT = 3;

function cleanupSocket() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (stompClient) {
    try {
      stompClient.disconnect(() => {});
    } catch {
      // Abaikan error saat disconnect paksa
    }
    stompClient = null;
  }
}

function buildNotifikasiTopic(idAkun) {
  const baseTopic = String(API_CONFIG.ENDPOINTS?.ws?.topicNotifikasi || '/topic/notifikasi').replace(/\/+$/, '');
  if (idAkun !== null && idAkun !== undefined && idAkun !== '') {
    return `${baseTopic}/${idAkun}`;
  }
  return baseTopic;
}

function openSocket(options) {
  const { onArmadaUpdate, onNotifikasi, onStatusChange, idAkun = null } = options;
  cleanupSocket();

  if (typeof window.SockJS === 'undefined' || typeof window.Stomp === 'undefined') {
    onStatusChange?.(false, 'Library SockJS/STOMP tidak termuat (mode polling/lokal).');
    return;
  }

  try {
    const socket = new window.SockJS(API_CONFIG.WS_URL);
    const client = window.Stomp.over(socket);
    client.debug = () => {};

    const token = getToken();
    const connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
    const armadaTopic = API_CONFIG.ENDPOINTS?.ws?.topicArmada || '/topic/armada';
    const notifTopic = buildNotifikasiTopic(idAkun);

    client.connect(
      connectHeaders,
      () => {
        if (manualDisconnect) {
          try {
            client.disconnect(() => {});
          } catch {
            // Abaikan error
          }
          return;
        }

        stompClient = client;
        reconnectAttempts = 0;
        onStatusChange?.(true, 'WebSocket STOMP terhubung');

        client.subscribe(armadaTopic, (message) => {
          try {
            const payload = JSON.parse(message.body);
            onArmadaUpdate?.(payload);
          } catch (e) {
            console.warn(`Payload ${armadaTopic} bukan JSON valid:`, e);
          }
        });

        client.subscribe(notifTopic, (message) => {
          try {
            const payload = JSON.parse(message.body);
            onNotifikasi?.(payload);
          } catch (e) {
            console.warn(`Payload ${notifTopic} bukan JSON valid:`, e);
          }
        });
      },
      () => {
        stompClient = null;
        if (manualDisconnect) return;

        onStatusChange?.(false, 'WebSocket terputus');
        if (reconnectAttempts < MAX_RECONNECT) {
          reconnectAttempts += 1;
          reconnectTimer = setTimeout(() => {
            if (!manualDisconnect) openSocket(options);
          }, 3000 * reconnectAttempts);
        }
      }
    );
  } catch (err) {
    onStatusChange?.(false, err?.message || 'Gagal membuka WebSocket');
  }
}

export function connectWebSocket(options = {}) {
  manualDisconnect = false;
  reconnectAttempts = 0;
  openSocket(options);
}

export function disconnectWebSocket() {
  manualDisconnect = true;
  reconnectAttempts = 0;
  cleanupSocket();
}