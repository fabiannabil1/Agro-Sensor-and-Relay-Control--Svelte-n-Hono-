import { writable } from 'svelte/store';

const SENSOR_WS_URL = 'wss://iot.archilst.my.id/ws/sensor';

const initialState = {
  deviceId: null,
  temperature: null,
  humidity: null,
  timestamp: null,
  connecting: false,
};

export const sensorStore = writable(initialState);

let socket;
let reconnectTimer;
let reconnectDelay = 1000;
const maxDelay = 10000;

function scheduleReconnect() {
  clearTimeout(reconnectTimer);
  reconnectTimer = setTimeout(connect, reconnectDelay);
  reconnectDelay = Math.min(reconnectDelay * 2, maxDelay);
}

function handleMessage(event) {
  try {
    const data = JSON.parse(event.data);
    if (data.type === 'sensor_reading') {
      sensorStore.set({
        deviceId: data.device_id ?? null,
        temperature: data.temperature ?? null,
        humidity: data.humidity ?? null,
        timestamp: data.timestamp ?? null,
        connecting: false,
      });
      return;
    }

    if (data.sensor && data.value !== undefined) {
      // Fallback for messages shaped like { sensor: 'suhu', value: 30, timestamp: '...' }
      sensorStore.update((state) => {
        const next = {
          ...state,
          timestamp: data.timestamp ?? new Date().toISOString(),
          deviceId: state.deviceId ?? data.device_id ?? data.sensor ?? null,
          connecting: false,
        };
        if (data.sensor === 'suhu') {
          next.temperature = data.value;
        } else if (data.sensor === 'kelembapan_udara') {
          next.humidity = data.value;
        }
        return next;
      });
      return;
    }

    console.warn('Unknown sensor message', data);
  } catch (error) {
    console.error('Failed to parse sensor message', error, event.data);
  }
}

function connect() {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  sensorStore.update((state) => ({ ...state, connecting: true }));

  socket = new WebSocket(SENSOR_WS_URL);

  socket.addEventListener('open', () => {
    reconnectDelay = 1000;
    sensorStore.update((state) => ({ ...state, connecting: false }));
    console.info('Sensor websocket connected');
  });

  socket.addEventListener('message', handleMessage);

  socket.addEventListener('close', (event) => {
    console.warn('Sensor websocket closed', event.reason);
    scheduleReconnect();
  });

  socket.addEventListener('error', (error) => {
    console.error('Sensor websocket error', error);
    socket?.close();
  });
}

export function startSensorStream() {
  connect();
}

export function stopSensorStream() {
  clearTimeout(reconnectTimer);
  if (socket && socket.readyState !== WebSocket.CLOSED && socket.readyState !== WebSocket.CLOSING) {
    socket.close();
  }
  socket = undefined;
  reconnectDelay = 1000;
}
