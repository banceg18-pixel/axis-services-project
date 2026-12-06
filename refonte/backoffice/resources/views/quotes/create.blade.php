@php($embed = request()->boolean('embed'))
@extends($embed ? 'layouts.embed' : 'layouts.app')
@section('title', 'Nouveau devis')

@section('content')
<div>
    @unless ($embed)
        <x-list-banner title="Nouveau devis" />
    @endunless

    <form action="{{ route('quotes.store') }}" method="POST" enctype="multipart/form-data"
          x-data="quoteForm()" @submit="if (!clientId) { $event.preventDefault(); clientMissing = true }"
          class="{{ $embed ? 'min-h-screen bg-[#f5f6f8] p-4 pb-0' : '' }}">
        @csrf
        @if ($embed)
            <input type="hidden" name="embed" value="1">
        @endif
        <input type="hidden" name="client_id" :value="clientId">

        {{-- Client --}}
        <section class="list-card">
            <h2 class="mb-3 text-sm font-black text-gray-900">Client</h2>
            <label for="client_search" class="field-label">Rechercher un client</label>
            <div class="relative">
                <input id="client_search" type="text" x-model="clientSearch" @focus="showDropdown = true" @input="showDropdown = true"
                       placeholder="Nom ou e-mail" autocomplete="off" class="w-full">
                <div x-show="showDropdown && clientSearch.length > 0" @click.outside="showDropdown = false" x-cloak
                     class="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white p-1">
                    <template x-for="c in filteredClients" :key="c.id">
                        <button type="button" @click="selectClient(c)" class="menu-item justify-between">
                            <span class="min-w-0">
                                <span class="block truncate font-bold" x-text="c.name"></span>
                                <span class="block truncate text-xs text-gray-500" x-text="c.email"></span>
                            </span>
                            <span class="flex-shrink-0 text-xs text-gray-500" x-text="c.type === 'pro' ? 'Professionnel' : 'Particulier'"></span>
                        </button>
                    </template>
                    <template x-if="filteredClients.length === 0 && clientSearch.length > 0">
                        <div class="p-3 text-center text-sm text-gray-500">Aucun client trouvé.</div>
                    </template>
                </div>
            </div>
            <p x-show="clientMissing && !clientId" x-cloak class="mt-1 text-sm text-red-600">Choisissez un client dans la liste.</p>
            <p x-show="selectedType" x-cloak class="field-hint" x-text="selectedType === 'pro' ? 'Professionnel : devis en HT, sans TVA.' : 'Particulier : devis avec TVA.'"></p>
        </section>

        {{-- Produits --}}
        <section class="list-card">
            <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 class="text-sm font-black text-gray-900">Produits et services</h2>
                <button type="button" @click="addItem()" class="btn btn-secondary !h-8 !px-3">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                    Ajouter une ligne
                </button>
            </div>

            <div class="relative mb-3">
                <label for="product_search" class="field-label">Importer depuis WooCommerce</label>
                <input id="product_search" type="text" x-model="search.query" @input.debounce.400ms="runSearch()" @focus="search.open = true" @click.outside="search.open = false"
                       placeholder="Nom ou SKU, 2 caractères minimum" autocomplete="off" class="w-full">
                <div x-show="search.open && (search.loading || search.results.length > 0 || search.error)" x-cloak
                     class="absolute z-20 mt-1 max-h-80 w-full overflow-auto rounded-md border border-gray-200 bg-white p-1">
                    <template x-if="search.loading"><div class="p-3 text-sm text-gray-500">Recherche en cours…</div></template>
                    <template x-if="!search.loading && search.error"><div class="p-3 text-sm text-red-600" x-text="search.error"></div></template>
                    <template x-if="!search.loading && !search.error && search.results.length === 0 && search.query.length >= 2"><div class="p-3 text-sm text-gray-500">Aucun produit trouvé.</div></template>
                    <template x-for="p in search.results" :key="p.id + ':' + (p.variation_id || 'x')">
                        <button type="button" @click="pickProduct(p)" class="menu-item">
                            <img :src="p.image_url || ''" alt="" onerror="this.style.visibility='hidden'" class="h-10 w-10 flex-shrink-0 rounded border border-gray-200 bg-white object-cover">
                            <span class="min-w-0">
                                <span class="block truncate font-bold" x-text="p.name"></span>
                                <span class="block text-xs text-gray-500"><span x-show="p.sku">SKU <span x-text="p.sku"></span> · </span><span x-text="formatPrice(p.price) + ' €'"></span></span>
                            </span>
                        </button>
                    </template>
                </div>
            </div>

            {{-- Historique produits client --}}
            <div x-show="clientId" x-cloak class="mb-3 rounded-md border border-gray-200 p-3">
                <div class="mb-2 flex items-center justify-between gap-2">
                    <p class="text-sm font-bold text-gray-900">
                        Déjà commandés par ce client
                        <span x-show="!clientProducts.loading && clientProducts.items.length > 0" class="ml-1 text-xs text-gray-500" x-text="'(' + clientProducts.items.length + ')'"></span>
                    </p>
                    <button type="button" @click="loadClientProducts(true)" class="text-xs font-bold text-indigo-600 hover:underline">Rafraîchir</button>
                </div>
                <template x-if="clientProducts.loading"><p class="text-sm text-gray-500">Chargement de l'historique…</p></template>
                <template x-if="!clientProducts.loading && clientProducts.error"><p class="text-sm text-red-600" x-text="clientProducts.error"></p></template>
                <template x-if="!clientProducts.loading && !clientProducts.error && clientProducts.items.length === 0">
                    <p class="text-sm text-gray-500">Aucun produit dans l'historique de ce client.</p>
                </template>
                <div x-show="!clientProducts.loading && clientProducts.items.length > 0" class="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                    <template x-for="p in clientProducts.items" :key="(p.wc_product_id || 'x') + ':' + p.name">
                        <div class="flex items-center gap-2 rounded-md border border-gray-200 p-2">
                            <img :src="p.image_url || ''" alt="" onerror="this.style.visibility='hidden'" class="h-10 w-10 flex-shrink-0 rounded border border-gray-200 bg-gray-50 object-cover">
                            <div class="min-w-0 flex-1">
                                <div class="truncate text-sm font-bold text-gray-900" :title="p.name" x-text="p.name"></div>
                                <div class="text-xs text-gray-500" x-text="formatPrice(p.price) + ' €'"></div>
                            </div>
                            <button type="button" @click="addFromHistory(p)" class="btn btn-secondary !h-7 !px-2 !text-xs">Ajouter</button>
                        </div>
                    </template>
                </div>
            </div>

            {{-- Lignes produits --}}
            <div class="mb-1 hidden items-center gap-2 px-2 text-xs font-bold text-gray-500 sm:flex" aria-hidden="true">
                <span class="w-[4.25rem] flex-shrink-0"></span>
                <span class="min-w-0 flex-1">Désignation</span>
                <span class="w-16 flex-shrink-0">Qté</span>
                <span class="w-24 flex-shrink-0">Prix unitaire</span>
                <span class="w-24 flex-shrink-0 text-right">Total</span>
                <span class="w-6 flex-shrink-0"></span>
            </div>
            <div class="space-y-2" x-ref="itemsList">
                <template x-for="(item, index) in items" :key="item._id">
                    <div class="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-[#f8f9fb] p-2">
                        <div class="drag-handle w-5 flex-shrink-0 cursor-move select-none text-center text-gray-400" title="Glisser pour réordonner">☰</div>
                        <div class="h-10 w-10 flex-shrink-0">
                            <template x-if="item.image_url">
                                <img :src="item.image_url" alt="" class="h-10 w-10 rounded border border-gray-200 bg-white object-cover" onerror="this.style.visibility='hidden'">
                            </template>
                            <template x-if="!item.image_url">
                                <label class="flex h-10 w-10 cursor-pointer items-center justify-center rounded border border-dashed border-gray-300 bg-white text-gray-400 hover:border-indigo-400" title="Ajouter une image">
                                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                                    <input type="file" :name="`items[${index}][image_file]`" class="hidden" accept="image/*" @change="handleFileChange($event, item)">
                                </label>
                            </template>
                        </div>
                        <div class="min-w-[10rem] flex-1">
                            <input type="text" :name="`items[${index}][product_name]`" x-model="item.product_name" placeholder="Nom du produit ou service" aria-label="Désignation" required class="w-full">
                            <div class="mt-1 text-xs text-gray-500" x-show="item.sku">SKU <span x-text="item.sku"></span></div>
                        </div>
                        <div class="w-16 flex-shrink-0">
                            <input type="number" :name="`items[${index}][quantity]`" x-model.number="item.quantity" @input="calculateTotal()" min="1" aria-label="Quantité" required class="w-full !px-2">
                        </div>
                        <div class="w-24 flex-shrink-0">
                            <input type="number" :name="`items[${index}][unit_price]`" x-model.number="item.unit_price" @input="calculateTotal()" min="0" step="0.01" aria-label="Prix unitaire" required placeholder="€" class="w-full !px-2">
                        </div>
                        <div class="min-w-[5rem] flex-1 whitespace-nowrap text-right text-sm font-bold sm:w-24 sm:flex-none"><span x-text="formatPrice(item.quantity * item.unit_price)"></span> €</div>
                        <div class="w-6 flex-shrink-0 text-center">
                            <button type="button" @click="removeItem(index)" x-show="items.length > 1" aria-label="Retirer la ligne" title="Retirer la ligne" class="text-gray-400 hover:text-red-600">
                                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
                            </button>
                        </div>
                        <input type="hidden" :name="`items[${index}][wc_product_id]`" :value="item.wc_product_id || ''">
                        <input type="hidden" :name="`items[${index}][variation_id]`" :value="item.variation_id || ''">
                        <input type="hidden" :name="`items[${index}][sku]`" :value="item.sku || ''">
                        <input type="hidden" :name="`items[${index}][image_path]`" :value="item.image_path || ''">
                        <input type="hidden" :name="`items[${index}][image_url]`" :value="item.image_url || ''">
                        <input type="hidden" :name="`items[${index}][wc_permalink]`" :value="item.wc_permalink || ''">
                        <input type="hidden" :name="`items[${index}][description]`" :value="item.description || ''">
                    </div>
                </template>
            </div>
        </section>

        {{-- Tarification --}}
        <section class="list-card">
            <h2 class="mb-3 text-sm font-black text-gray-900">Tarification</h2>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="sm:col-span-2">
                    <span class="field-label">TVA</span>
                    <input type="hidden" name="tax_rate_override" :value="taxRateOverride">
                    <div class="flex flex-wrap gap-2">
                        <button type="button" @click="taxRateOverride = 0" :class="{ 'choice-on': taxRateOverride === 0 }" class="choice">Pro, 0 %</button>
                        <button type="button" @click="taxRateOverride = 20" :class="{ 'choice-on': taxRateOverride === 20 }" class="choice">France, 20 %</button>
                        <button type="button" @click="taxRateOverride = 19" :class="{ 'choice-on': taxRateOverride === 19 }" class="choice">Allemagne, 19 %</button>
                    </div>
                </div>
                <div>
                    <label for="shipping_amount" class="field-label">Frais de livraison (€)</label>
                    <input id="shipping_amount" type="number" name="shipping_amount" x-model.number="shippingAmount" @input="calculateTotal()" min="0" step="0.01" placeholder="0,00" class="w-full">
                    <p x-show="shippingSuggestion !== null" x-cloak class="field-hint">
                        Suggestion : <button type="button" @click="shippingAmount = shippingSuggestion; calculateTotal()" class="font-bold text-indigo-600 underline" x-text="formatPrice(shippingSuggestion) + ' €'"></button>
                    </p>
                </div>
                <div>
                    <label for="discount_percent" class="field-label">Remise (%)</label>
                    <input id="discount_percent" type="number" name="discount_percent" x-model.number="discountPercent" @input="calculateTotal()" min="0" max="100" step="0.5" placeholder="0" class="w-full">
                </div>
            </div>

            {{-- Récap --}}
            <dl class="mt-4 space-y-1 border-t border-gray-200 pt-3 text-sm">
                <div class="flex justify-between gap-4"><dt class="text-gray-500">Sous-total articles</dt><dd class="font-bold" x-text="formatPrice(total) + ' €'"></dd></div>
                <template x-if="discountPercent > 0"><div class="flex justify-between gap-4"><dt class="text-gray-500">Remise (<span x-text="discountPercent"></span> %)</dt><dd class="font-bold" x-text="'−' + formatPrice(total * discountPercent / 100) + ' €'"></dd></div></template>
                <template x-if="shippingAmount > 0"><div class="flex justify-between gap-4"><dt class="text-gray-500">Livraison</dt><dd class="font-bold" x-text="formatPrice(shippingAmount) + ' €'"></dd></div></template>
                <template x-if="taxRateOverride > 0"><div class="flex justify-between gap-4"><dt class="text-gray-500">TVA (<span x-text="taxRateOverride"></span> %)</dt><dd class="font-bold" x-text="'+' + formatPrice(((total - total * discountPercent / 100) + shippingAmount) * taxRateOverride / 100) + ' €'"></dd></div></template>
            </dl>
        </section>

        {{-- Paramètres devis --}}
        <section class="list-card">
            <h2 class="mb-3 text-sm font-black text-gray-900">Conditions</h2>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label for="valid_until" class="field-label">Validité jusqu'au</label>
                    <input id="valid_until" type="date" name="valid_until" value="{{ now()->addDays(30)->format('Y-m-d') }}" class="w-full">
                </div>
                <div>
                    <label for="language" class="field-label">Langue du devis</label>
                    <select id="language" name="language" x-model="quoteLanguage" @change="fetchShippingSuggestion(); if (selectedType !== 'pro') taxRateOverride = ($event.target.value === 'de' ? 19 : 20)">
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                    </select>
                </div>
                <div>
                    <label for="payment_terms" class="field-label">Conditions de paiement</label>
                    <input id="payment_terms" type="text" name="payment_terms" :value="getAutoPaymentTerms()" class="w-full">
                </div>
                <div>
                    <label for="payment_percent" class="field-label">Pourcentage à payer (%)</label>
                    <input id="payment_percent" type="number" name="payment_percent" min="1" max="100" step="1" value="100" @input="paymentPercent = $event.target.value" class="w-full">
                </div>
                <div class="sm:col-span-2">
                    <label for="notes" class="field-label">Notes</label>
                    <textarea id="notes" name="notes" rows="3" class="w-full" placeholder="Notes ou commentaires"></textarea>
                </div>
            </div>
        </section>

        <div class="flex flex-wrap items-center justify-between gap-3 {{ $embed ? 'sticky bottom-0 z-30 -mx-4 border-t border-gray-200 bg-white px-4 py-3' : 'list-card' }}">
            <p class="text-sm">
                <span class="text-gray-500" x-text="taxRateOverride > 0 ? 'Total TTC' : 'Total HT'"></span>
                <span class="ml-1 text-lg font-black text-indigo-600" x-text="formatPrice(((total - total * discountPercent / 100) + shippingAmount) * (1 + taxRateOverride / 100)) + ' €'"></span>
            </p>
            <div class="flex gap-2">
                @if ($embed)
                    <button type="button" onclick="closeFormModal()" class="btn btn-secondary">Annuler</button>
                @else
                    <a href="{{ route('quotes.index') }}" class="btn btn-secondary">Annuler</a>
                @endif
                <button type="submit" class="btn btn-primary">Créer le devis</button>
            </div>
        </div>
    </form>
</div>

@push('head')
<script>
let _itemId = 0;
const newItem = (o = {}) => Object.assign({ _id: ++_itemId, product_name: '', quantity: 1, unit_price: 0, wc_product_id: '', variation_id: '', sku: '', image_path: '', image_url: '', wc_permalink: '', description: '' }, o);
const CSRF = document.querySelector('meta[name="csrf-token"]')?.content || '';

function quoteForm() {
    return {
        items: [ newItem() ],
        total: 0,
        shippingAmount: 0,
        discountPercent: 0,
        taxRateOverride: 20,
        shippingSuggestion: null,
        quoteLanguage: 'fr',
        clientId: {{ (int) $preselect }} || '',
        paymentPercent: '100',
        clientsList: @json($clientsList),
        clientSearch: '',
        showDropdown: false,
        clientMissing: false,
        selectedType: '',
        brackets: @json($brackets),

        get filteredClients() {
            const q = this.clientSearch.toLowerCase();
            return this.clientsList.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
        },

        search: { query: '', results: [], loading: false, open: false, error: '', abortController: null },
        clientProducts: { loading: false, items: [], error: '', clientId: null, abortController: null },

        init() {
            if (this.clientId) {
                const c = this.clientsList.find(x => x.id == this.clientId);
                if (c) { this.clientSearch = c.name + ' (' + c.email + ')'; this.selectedType = c.type; if (c.type === 'pro') this.taxRateOverride = 0; }
                this.loadClientProducts();
            }
            this.$nextTick(() => {
                if (window.Sortable) {
                    Sortable.create(this.$refs.itemsList, {
                        handle: '.drag-handle', animation: 150, ghostClass: 'opacity-50',
                        onEnd: (evt) => {
                            if (evt.oldIndex === evt.newIndex) return;
                            const moved = this.items.splice(evt.oldIndex, 1)[0];
                            this.items.splice(evt.newIndex, 0, moved);
                            this.calculateTotal();
                        }
                    });
                }
            });
            this.calculateTotal();
        },

        formatPrice(n) { return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n) || 0); },

        getAutoPaymentTerms() {
            const p = this.paymentPercent;
            return this.quoteLanguage === 'de' ? `${p} % Überweisung vor Versand.` : `${p} % virement bancaire avant expédition.`;
        },

        selectClient(c) {
            this.clientId = c.id;
            this.clientSearch = c.name + ' (' + c.email + ')';
            this.selectedType = c.type;
            this.taxRateOverride = c.type === 'pro' ? 0 : (this.quoteLanguage === 'de' ? 19 : 20);
            this.showDropdown = false;
            this.loadClientProducts();
        },

        addItem() { this.items.push(newItem()); },
        removeItem(i) { this.items.splice(i, 1); this.calculateTotal(); },
        calculateTotal() {
            this.total = this.items.reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.unit_price) || 0), 0);
            this.fetchShippingSuggestion();
        },

        fetchShippingSuggestion() {
            const base = this.total;
            if (base <= 0 || !this.brackets) { this.shippingSuggestion = null; return; }
            const key = this.quoteLanguage === 'de' ? 'de' : 'fr';
            for (const b of this.brackets) {
                if (b.max === null || base <= Number(b.max)) { this.shippingSuggestion = b[key] !== null ? Number(b[key]) : null; return; }
            }
            this.shippingSuggestion = null;
        },

        handleFileChange(e, item) {
            const f = e.target.files[0];
            if (f) item.image_url = URL.createObjectURL(f);
        },

        async runSearch() {
            const q = this.search.query.trim();
            this.search.error = '';
            if (q.length < 2) { this.search.results = []; this.search.open = false; return; }
            if (this.search.abortController) this.search.abortController.abort();
            this.search.abortController = new AbortController();
            this.search.loading = true; this.search.open = true;
            try {
                const res = await fetch(`{{ route('api.products.search') }}?q=${encodeURIComponent(q)}&lang=${encodeURIComponent(this.quoteLanguage)}`, { signal: this.search.abortController.signal, headers: { 'Accept': 'application/json' } });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                this.search.results = data.results || [];
            } catch (e) {
                if (e.name === 'AbortError') return;
                this.search.error = 'Recherche indisponible : ' + e.message;
                this.search.results = [];
            } finally { this.search.loading = false; }
        },

        async pickProduct(p) {
            this.search.open = false; this.search.query = ''; this.search.results = [];
            try {
                const body = { id: p.id };
                if (p.variation_id) body.variation_id = p.variation_id;
                const res = await fetch('{{ route('api.products.import') }}', { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': CSRF }, body: JSON.stringify(body) });
                const data = await res.json();
                if (!res.ok || !data.ok) throw new Error(data.error || 'HTTP ' + res.status);
                const pr = data.product;
                this.items.push(newItem({ product_name: pr.product_name, unit_price: pr.unit_price, wc_product_id: pr.wc_product_id, variation_id: pr.variation_id || '', sku: pr.sku || '', image_path: pr.image_path || '', image_url: pr.image_url || '', wc_permalink: pr.wc_permalink || '', description: pr.description || '' }));
                this.calculateTotal();
            } catch (e) { alert('Import produit impossible : ' + e.message); }
        },

        async loadClientProducts(force = false) {
            if (!this.clientId) { this.clientProducts.items = []; return; }
            if (!force && this.clientProducts.clientId == this.clientId && this.clientProducts.items.length > 0) return;
            this.clientProducts.loading = true; this.clientProducts.error = ''; this.clientProducts.clientId = this.clientId;
            try {
                const res = await fetch(`{{ url('/api/clients') }}/${parseInt(this.clientId, 10)}/woo-products`, { headers: { 'Accept': 'application/json' } });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                this.clientProducts.items = data.results || [];
            } catch (e) {
                this.clientProducts.error = 'Historique indisponible : ' + e.message;
                this.clientProducts.items = [];
            } finally { this.clientProducts.loading = false; }
        },

        addFromHistory(p) {
            this.items.push(newItem({ product_name: p.name, unit_price: p.price, wc_product_id: p.wc_product_id || '', sku: p.sku || '', image_url: p.image_url || '' }));
            this.calculateTotal();
        },
    };
}
</script>
@endpush
@endsection
