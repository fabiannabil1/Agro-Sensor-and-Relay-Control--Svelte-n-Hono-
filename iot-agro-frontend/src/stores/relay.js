import { writable } from 'svelte/store';

const BASE_URL = '/api';
const RELAY_WS_URL = 'wss://iot.archilst.my.id/ws/relay';

const initialState = {
  status: 'unknown',
  lastUpdated: null,
  connecting: false,
  loading: false,
};

export const relayStore = writable(initialState);

let socket;
let reconnectTimer;
let reconnectDelay = 1000;
const maxDelay = 10000;

async function fetchInitialStatus() {
  relayStore.update((state) => ({ ...state, loading: true }));
  try {
    const response = await fetch(`${BASE_URL}/relay/status`);
    if (!response.ok) {
      throw new Error(`Status ${response.status}`);
    }
    const data = await response.json();
    const status = data.relay_status ?? data.status ?? 'unknown';
    relayStore.set({
      status,
      lastUpdated: data.timestamp ?? new Date().toISOString(),
      connecting: false,
      loading: false,
    });
  } catch (error) {
    console.error('Failed to fetch relay status', error);
    relayStore.update((state) => ({ ...state, loading: false }));
  }
}

function scheduleReconnect() {
  clearTimeout(reconnectTimer);
  reconnectTimer = setTimeout(connect, reconnectDelay);
  reconnectDelay = Math.min(reconnectDelay * 2, maxDelay);
}

function handleMessage(event) {
  try {
    const data = JSON.parse(event.data);
    if (data.type === 'relay_update' || data.relay || data.relay_status || data.status) {
      const rawStatus = data.relay_status ?? data.relay ?? data.status ?? 'unknown';
      const normalized = String(rawStatus).toLowerCase();
      relayStore.set({
        status: normalized,
        lastUpdated: data.timestamp ?? new Date().toISOString(),
        connecting: false,
        loading: false,
      });
    } else {
      console.warn('Unknown relay message', data);
    }
  } catch (error) {
    console.error('Failed to parse relay message', error, event.data);
  }
}

function connect() {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  relayStore.update((state) => ({ ...state, connecting: true }));

  socket = new WebSocket(RELAY_WS_URL);

  socket.addEventListener('open', () => {
    reconnectDelay = 1000;
    relayStore.update((state) => ({ ...state, connecting: false }));
    console.info('Relay websocket connected');
  });

  socket.addEventListener('message', handleMessage);

  socket.addEventListener('close', (event) => {
    console.warn('Relay websocket closed', event.reason);
    scheduleReconnect();
  });

  socket.addEventListener('error', (error) => {
    console.error('Relay websocket error', error);
    socket?.close();
  });
}

export async function initRelay() {
  await fetchInitialStatus();
  connect();
}

export function stopRelay() {
  clearTimeout(reconnectTimer);
  if (socket && socket.readyState !== WebSocket.CLOSED && socket.readyState !== WebSocket.CLOSING) {
    socket.close();
  }
  socket = undefined;
  reconnectDelay = 1000;
}

async function postRelay(action) {
  const url = `${BASE_URL}/relay/${action}`;
  try {
    relayStore.update((state) => ({ ...state, loading: true }));
    const response = await fetch(url, { method: 'POST' });
    if (!response.ok) {
      throw new Error(`Status ${response.status}`);
    }
    // WebSocket will deliver the final status; we only log success here.
  } catch (error) {
    console.error(`Failed to toggle relay ${action}`, error);
    relayStore.update((state) => ({ ...state, loading: false }));
  }
}

export function turnOn() {
  return postRelay('on');
}

export function turnOff() {
  return postRelay('off');
}
