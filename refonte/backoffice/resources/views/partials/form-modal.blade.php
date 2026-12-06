{{-- Popup de formulaire : tout lien portant data-form-modal="Titre" s'ouvre ici plutôt qu'en pleine page. --}}
<div x-data="formModal()" x-show="open" x-cloak x-transition.opacity
     @form-modal:open.window="show($event.detail)" @keydown.escape.window="hide()" @message.window="receive($event)"
     class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-gray-900/50"></div>
    <div role="dialog" aria-modal="true" :aria-label="title" class="relative w-full overflow-hidden rounded-lg bg-white" :class="width">
        <div class="flex items-center justify-between bg-indigo-600 px-4 py-2.5 text-white">
            <h2 class="truncate text-sm font-black uppercase tracking-[0.14em]" x-text="title"></h2>
            <div class="flex flex-shrink-0 items-center gap-1">
                <a x-show="download" :href="download" class="flex h-7 items-center rounded-md px-2 text-xs font-bold hover:bg-white/15">Télécharger</a>
                <button type="button" aria-label="Fermer" @click="hide()" class="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/15">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
            </div>
        </div>
        <div class="relative">
            <p x-show="!loaded" class="absolute inset-0 flex items-center justify-center text-sm text-gray-500">Chargement…</p>
            <iframe :src="src" :title="title" class="block w-full" :class="loaded ? '' : 'opacity-0'" :style="`height:${height}`"
                    @load="loaded = src !== 'about:blank'"></iframe>
        </div>
    </div>
</div>

<script>
    function formModal() {
        return {
            open: false,
            loaded: false,
            title: '',
            src: 'about:blank',
            width: 'max-w-2xl',
            height: '60vh',
            download: '',

            show({ url, title, size, pdf }) {
                const target = new URL(url, window.location.origin);
                if (!pdf) target.searchParams.set('embed', '1');
                this.title = title;
                this.width = size === 'lg' || pdf ? 'max-w-5xl' : 'max-w-2xl';
                this.height = pdf ? 'calc(92vh - 44px)' : '60vh';
                this.download = pdf ?? '';
                this.loaded = false;
                this.src = target.href;
                this.open = true;
                document.body.classList.add('overflow-hidden');
            },

            hide() {
                this.open = false;
                this.src = 'about:blank';
                document.body.classList.remove('overflow-hidden');
            },

            receive(event) {
                if (event.origin !== window.location.origin) return;
                if (event.data?.type === 'form-modal:close') this.hide();
                if (event.data?.type === 'form-modal:height') {
                    this.height = `${Math.min(event.data.height, window.innerHeight * 0.85 - 44)}px`;
                }
            },
        };
    }

    document.addEventListener('click', (event) => {
        const link = event.target.closest('[data-form-modal]');
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;

        event.preventDefault();
        window.dispatchEvent(new CustomEvent('form-modal:open', {
            detail: { url: link.href, title: link.dataset.formModal, size: link.dataset.modalSize, pdf: link.dataset.modalPdf },
        }));
    });
</script>
