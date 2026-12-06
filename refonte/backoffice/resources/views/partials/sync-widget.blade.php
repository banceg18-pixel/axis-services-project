{{-- Widget de synchronisation WooCommerce (bouton + modale Alpine). $label personnalise le libellé. --}}
@php($label = $label ?? 'Sync WooCommerce')
@php($buttonClass = $buttonClass ?? 'inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium disabled:opacity-60 disabled:cursor-wait')
<div x-data="syncWidget()" class="inline-block">
    <button type="button" @click="start()" :disabled="open"
            class="{{ $buttonClass }}">
        <svg class="h-4 w-4 opacity-70" :class="open ? 'animate-spin' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
        </svg>
        <span x-text="open ? 'Sync en cours…' : @js($label)"></span>
    </button>

    <div x-show="open" x-cloak class="fixed inset-0 z-50 overflow-y-auto" x-transition.opacity>
        <div class="fixed inset-0 bg-gray-900/60" @click="canClose() && close()"></div>
        <div class="flex min-h-screen items-center justify-center p-4">
            <div class="relative w-full max-w-2xl rounded-lg border border-gray-200 bg-white" @click.stop>
                <div class="border-b border-gray-200 p-4">
                    <div class="flex items-center justify-between">
                        <h2 class="flex items-center gap-2 text-sm font-black text-gray-900">
                            <span x-show="state.status === 'running'" class="inline-block w-3 h-3 bg-blue-500 rounded-full animate-pulse"></span>
                            <span x-show="state.status === 'done'" class="inline-block w-3 h-3 bg-green-500 rounded-full"></span>
                            <span x-show="state.status === 'error'" class="inline-block w-3 h-3 bg-red-500 rounded-full"></span>
                            <span x-text="titleForStatus()"></span>
                        </h2>
                        <button type="button" @click="close()" :disabled="!canClose()"
                                class="text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed text-2xl leading-none">×</button>
                    </div>
                    <p class="text-sm text-gray-600 mt-2" x-text="state.message"></p>
                </div>
                <div class="space-y-4 p-4">
                    <div>
                        <div class="flex justify-between text-xs text-gray-600 mb-1">
                            <span x-text="(state.imported + state.updated + state.skipped) + ' / ' + (state.total || '?') + ' commandes'"></span>
                            <span x-text="progressPercent() + '%'"></span>
                        </div>
                        <div class="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div class="h-full transition-all duration-300"
                                 :class="state.status === 'error' ? 'bg-red-500' : (state.status === 'done' ? 'bg-green-500' : 'bg-indigo-500')"
                                 :style="`width: ${progressPercent()}%`"></div>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                        <div class="rounded-md border border-gray-200 p-2">
                            <div class="text-xs text-gray-500">Clients</div>
                            <div class="text-base font-bold text-gray-900" x-text="state.customers"></div>
                        </div>
                        <div class="rounded-md border border-gray-200 p-2">
                            <div class="text-xs text-gray-500">Importés</div>
                            <div class="text-base font-bold text-gray-900" x-text="state.imported"></div>
                        </div>
                        <div class="rounded-md border border-gray-200 p-2">
                            <div class="text-xs text-gray-500">Mis à jour</div>
                            <div class="text-base font-bold text-gray-900" x-text="state.updated"></div>
                        </div>
                        <div class="rounded-md border border-gray-200 p-2">
                            <div class="text-xs text-gray-500">Ignorés</div>
                            <div class="text-base font-bold text-gray-900" x-text="state.skipped"></div>
                        </div>
                    </div>
                    <div x-show="state.error" class="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-800">
                        <div class="font-semibold mb-1">Erreur :</div>
                        <div x-text="state.error" class="font-mono text-xs"></div>
                    </div>
                </div>
                <div class="flex justify-end gap-2 border-t border-gray-200 p-4">
                    <button type="button" @click="close()" :disabled="!canClose()" class="btn btn-secondary">Fermer</button>
                    <a x-show="state.status === 'done' && (state.imported + state.updated) > 0" href="{{ route('quotes.index') }}" class="btn btn-primary">Voir les commandes</a>
                </div>
            </div>
        </div>
    </div>
</div>

@once
@push('head')
<script>
if (typeof syncWidget === 'undefined') {
    window.SYNC_CSRF = document.querySelector('meta[name="csrf-token"]')?.content || '';
    function syncWidget() {
        return {
            open: false,
            polling: null,
            state: { status: 'idle', message: '', customers: 0, imported: 0, updated: 0, skipped: 0, total: 0, error: null },
            titleForStatus() {
                if (this.state.status === 'done')  return 'Synchronisation terminée';
                if (this.state.status === 'error') return 'Synchronisation interrompue';
                return 'Synchronisation en cours…';
            },
            progressPercent() {
                const done = (this.state.imported || 0) + (this.state.updated || 0) + (this.state.skipped || 0);
                const total = this.state.total || 0;
                if (total <= 0) return done > 0 ? 100 : 0;
                return Math.min(100, Math.round((done / total) * 100));
            },
            canClose() {
                return ['done', 'error', 'idle'].includes(this.state.status);
            },
            async start() {
                this.open = true;
                this.state = { status: 'running', message: 'Démarrage…', customers: 0, imported: 0, updated: 0, skipped: 0, total: 0, error: null };
                this.startPolling();
                try {
                    const res = await fetch('{{ route('yith.sync') }}', {
                        method: 'POST',
                        headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': window.SYNC_CSRF },
                    });
                    const data = await res.json();
                    if (data && data.progress) this.state = data.progress;
                    this.stopPolling();
                } catch (e) {
                    this.state.status = 'error';
                    this.state.error = 'Connexion perdue : ' + e.message;
                    this.state.message = '❌ ' + this.state.error;
                    this.stopPolling();
                }
            },
            startPolling() { this.stopPolling(); this.polling = setInterval(() => this.refresh(), 800); },
            stopPolling() { if (this.polling) { clearInterval(this.polling); this.polling = null; } },
            async refresh() {
                try {
                    const res = await fetch('{{ route('yith.sync.status') }}', { headers: { 'Accept': 'application/json' } });
                    if (!res.ok) return;
                    const data = await res.json();
                    if (data.status === 'idle') return;
                    this.state = data;
                    if (['done', 'error'].includes(data.status)) this.stopPolling();
                } catch (_) {}
            },
            close() {
                if (!this.canClose()) return;
                this.stopPolling();
                this.open = false;
                if ((this.state.imported || 0) + (this.state.updated || 0) > 0) window.location.reload();
            },
        };
    }
}
</script>
@endpush
@endonce
