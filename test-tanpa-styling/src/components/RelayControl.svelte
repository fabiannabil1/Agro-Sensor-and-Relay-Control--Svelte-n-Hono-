<script>
  import { onMount } from 'svelte';
  import { relayStore, initRelay, stopRelay, turnOn, turnOff } from '../stores/relay.js';

  let relay = {
    status: 'unknown',
    lastUpdated: null,
    connecting: false,
    loading: false,
  };

  onMount(() => {
    const unsubscribe = relayStore.subscribe((value) => {
      relay = value;
    });
    initRelay();
    return () => {
      unsubscribe?.();
      stopRelay();
    };
  });

  const statusColor = relay.status === 'on' ? 'text-emerald-600' : relay.status === 'off' ? 'text-slate-600' : 'text-slate-400';
</script>

<section class="rounded-xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur">
  <header class="mb-4 flex items-center justify-between">
    <div>
      <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Relay</p>
      <h2 class="text-lg font-semibold text-slate-900">Control</h2>
    </div>
    <div class="text-xs text-slate-500">
      {relay.connecting ? 'Connecting...' : 'Realtime'}
    </div>
  </header>

  <div class="mb-4 flex items-center gap-3">
    <div class={`text-sm font-semibold ${statusColor}`}>
      Status: {relay.status?.toUpperCase() ?? 'UNKNOWN'}
    </div>
    {#if relay.lastUpdated}
      <div class="text-xs text-slate-500">Updated: {new Date(relay.lastUpdated).toLocaleTimeString()}</div>
    {/if}
  </div>

  <div class="flex gap-3">
    <button
      class="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
      on:click={turnOn}
      disabled={relay.loading}
    >
      Turn ON
    </button>
    <button
      class="flex-1 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-900 disabled:opacity-50"
      on:click={turnOff}
      disabled={relay.loading}
    >
      Turn OFF
    </button>
  </div>
</section>
