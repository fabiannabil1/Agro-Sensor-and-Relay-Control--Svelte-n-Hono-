<script>
  import SensorView from './components/SensorView.svelte';
  import RelayControl from './components/RelayControl.svelte';
</script>

<main class="min-h-screen bg-slate-50">
  <div class="mx-auto max-w-4xl px-4 py-10">
    <header class="mb-8">
      <p class="text-xs uppercase tracking-[0.25em] text-slate-500">IoT Dashboard</p>
      <h1 class="text-2xl font-bold text-slate-900">Agro Sensor & Relay Control</h1>
      <p class="text-sm text-slate-600">Realtime monitor suhu & kelembapan, kontrol relay via REST.</p>
    </header>

    <div class="grid gap-6 md:grid-cols-2">
      <SensorView />
      <RelayControl />
    </div>
  </div>
</main>
