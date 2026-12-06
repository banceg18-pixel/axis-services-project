{{-- Badge de type client éditable (particulier/pro) via PATCH AJAX. $size = 'sm' | 'lg'. --}}
@php($size = $size ?? 'sm')
<span x-data="{
        type: '{{ $client->client_type }}',
        open: false,
        saving: false,
        async save(newType) {
            this.saving = true;
            const res = await fetch('{{ route('clients.type', $client) }}', {
                method: 'PATCH',
                headers: {'Content-Type':'application/json','X-CSRF-TOKEN':'{{ csrf_token() }}','Accept':'application/json'},
                body: JSON.stringify({ client_type: newType })
            });
            const data = await res.json();
            this.type = data.client_type;
            this.saving = false;
            this.open = false;
        }
    }" class="inline-block">
    @if($size === 'lg')
        <button type="button" @click="open = true"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity"
                :class="type === 'pro' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'">
            <span x-text="type === 'pro' ? 'Pro, HT' : 'Particulier, TTC'"></span>
            <svg class="w-3 h-3 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
        </button>
    @else
        <button type="button" @click="open = true"
                class="inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium cursor-pointer hover:opacity-80"
                :class="type === 'pro' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'">
            <span x-text="type === 'pro' ? 'Pro' : 'Particulier'"></span>
            <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
        </button>
    @endif

    <div x-show="open" x-cloak class="fixed inset-0 z-50 flex items-center justify-center" x-transition.opacity>
        <div class="fixed inset-0 bg-black/40" @click="open = false"></div>
        <div class="relative z-10 w-72 rounded-lg border border-gray-200 bg-white p-4" @click.stop>
            <h3 class="mb-3 text-sm font-black text-gray-900">Type de client</h3>
            <div class="mb-3 grid grid-cols-2 gap-2">
                <button type="button" @click="save('particulier')" :disabled="saving" :class="type==='particulier' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'"
                        class="rounded-md border p-2 text-left transition-colors disabled:opacity-50">
                    <span class="block text-sm font-bold text-gray-900">Particulier</span>
                    <span class="block text-xs text-gray-500">Avec TVA</span>
                </button>
                <button type="button" @click="save('pro')" :disabled="saving" :class="type==='pro' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'"
                        class="rounded-md border p-2 text-left transition-colors disabled:opacity-50">
                    <span class="block text-sm font-bold text-gray-900">Pro</span>
                    <span class="block text-xs text-gray-500">En HT</span>
                </button>
            </div>
            <div class="flex justify-end"><button type="button" @click="open = false" class="btn btn-secondary">Annuler</button></div>
        </div>
    </div>
</span>
