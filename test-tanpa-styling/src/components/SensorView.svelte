<script>
  import { onMount } from 'svelte';
  import { sensorStore, startSensorStream, stopSensorStream } from '../stores/sensor.js';

  onMount(() => {
    startSensorStream();
    return () => stopSensorStream();
  });

  $: sensor = $sensorStore;

  const formatTime = (value) => {
    if (!value) return '-';
    return new Date(value).toLocaleString();
  };
</script>

<section class="rounded-xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur">
  <header class="mb-4 flex items-center justify-between">
    <div>
      <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Sensor</p>
      <h2 class="text-lg font-semibold text-slate-900">Realtime Environment</h2>
    </div>
    <div class="text-xs text-slate-500">{sensor.connecting ? 'Connecting...' : 'Live'}</div>
  </header>

  <div class="grid gap-3 md:grid-cols-3">
    <div class="rounded-lg bg-gradient-to-br from-sky-50 to-white p-3">
      <p class="text-xs text-slate-500">Temperature</p>
      <p class="text-2xl font-semibold text-slate-900">
        {sensor.temperature ?? '--'}<span class="text-sm text-slate-500"> &deg;C</span>
      </p>
    </div>
    <div class="rounded-lg bg-gradient-to-br from-emerald-50 to-white p-3">
      <p class="text-xs text-slate-500">Humidity</p>
      <p class="text-2xl font-semibold text-slate-900">
        {sensor.humidity ?? '--'}<span class="text-sm text-slate-500"> %</span>
      </p>
    </div>
    <div class="rounded-lg bg-gradient-to-br from-amber-50 to-white p-3">
      <p class="text-xs text-slate-500">Last Update</p>
      <p class="text-sm font-medium text-slate-900">{formatTime(sensor.timestamp)}</p>
      {#if sensor.deviceId}
        <p class="text-xs text-slate-500">Device: {sensor.deviceId}</p>
      {/if}
    </div>
  </div>
</section>
