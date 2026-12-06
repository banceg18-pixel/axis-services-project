<!DOCTYPE html>
<html lang="fr">
<head>
    @php
        // Mon profil reste dans l'espace de travail : seule la gestion des comptes relève de la Configuration.
        $ownProfile = request()->routeIs('users.edit') && request()->route('user')?->is(auth()->user());
        $inConfiguration = request()->routeIs('companies.*', 'system.*', 'settings.*', 'users.*') && ! $ownProfile;
    @endphp
    @include('partials.head', ['configTheme' => $inConfiguration])
</head>
<body class="bg-[#f5f6f8] min-h-screen font-sans text-gray-900 antialiased">

    @php
        $receivedCount = \App\Models\Quote::where('status', 'received')->count();
        $notifications = \App\Models\Quote::notifications();
        $receivedUrl = route('quotes.index');
        $quotesUrl = route('quotes.index', ['view' => 'quotes']);
        $currentQuote = request()->route('quote');
        $onQuotes = request()->routeIs('quotes.*') && (request('view') === 'quotes' || ($currentQuote instanceof \App\Models\Quote && $currentQuote->status !== 'received'));
        $homeIcon = '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
        $navItems = $inConfiguration ? [
            ['Accueil', route('dashboard'), false, $homeIcon, 0],
            ['Société', route('companies.index'), request()->routeIs('companies.*'), '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/>', 0],
            ['Système', route('system.config'), request()->routeIs('system.*'), '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01M6 18h.01"/>', 0],
            ['Paramètres', route('settings.index'), request()->routeIs('settings.*'), '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>', 0],
            ['Utilisateurs', route('users.index'), request()->routeIs('users.*'), '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', 0],
        ] : [
            ['Accueil', route('dashboard'), request()->routeIs('dashboard'), $homeIcon, 0],
            ['Commandes', $receivedUrl, request()->routeIs('quotes.*') && ! $onQuotes, '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>', $receivedCount],
            ['Devis', $quotesUrl, $onQuotes, '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>', 0],
            ['Clients', route('clients.index'), request()->routeIs('clients.*'), '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', 0],
            ['Pilotage', route('pilotage'), false, '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>', 0],
        ];
        $iconButton = 'relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white text-indigo-600 transition-colors hover:bg-indigo-50';
    @endphp

    <header class="max-w-screen-2xl mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3">
        <div>
            @unless (request()->routeIs('dashboard'))
                <button type="button" aria-label="Retour" onclick="history.back()" class="{{ $iconButton }}">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
                </button>
            @endunless
        </div>

        <a href="{{ route('dashboard') }}" aria-label="Accueil">
            @include('partials.brand')
        </a>

        <div class="flex items-center justify-end gap-2">
            <div x-data="{ open: false }" class="relative">
                <button type="button" @click="open = !open" :aria-expanded="open" aria-haspopup="menu" aria-label="Notifications : {{ $receivedCount }}" title="Notifications : {{ $receivedCount }}" class="{{ $iconButton }}">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                    @if ($receivedCount > 0)
                        <span class="absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full bg-red-600"></span>
                    @endif
                </button>
                <div x-show="open" @click.away="open = false" x-cloak role="menu"
                     class="absolute right-0 z-30 mt-1 w-72 rounded-md border border-gray-200 bg-white p-1">
                    <div class="px-2.5 py-1.5 text-sm font-bold text-gray-900">Notifications</div>
                    <div class="my-1 h-px bg-gray-200"></div>
                    @forelse ($notifications as $notification)
                        <a href="{{ $notification['url'] }}" class="menu-item flex items-center justify-between gap-3">
                            <span class="min-w-0">
                                <span class="block truncate font-bold">{{ $notification['number'] }}</span>
                                <span class="block truncate text-xs text-gray-500">{{ $notification['client'] }}</span>
                            </span>
                            <span class="flex-shrink-0 text-xs text-gray-500">{{ $notification['date'] }}</span>
                        </a>
                    @empty
                        <p class="px-2.5 py-3 text-center text-sm text-gray-500">Aucune notification</p>
                    @endforelse
                    @if ($receivedCount > count($notifications))
                        <div class="my-1 h-px bg-gray-200"></div>
                        <a href="{{ $receivedUrl }}" class="menu-item">Voir toutes les commandes</a>
                    @endif
                </div>
            </div>

            <div x-data="{ open: false }" class="relative">
                <button @click="open = !open" :aria-expanded="open" aria-haspopup="menu" class="flex items-center gap-2 rounded-md text-left">
                    <span class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md border border-gray-200 bg-indigo-50 text-indigo-600">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </span>
                    <span class="hidden leading-tight sm:block">
                        <span class="block text-sm font-black text-gray-900">{{ auth()->user()->name }}</span>
                        <span class="block text-xs text-gray-500">Administrateur</span>
                    </span>
                    <svg class="hidden h-3.5 w-3.5 text-gray-400 sm:block" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
                    </svg>
                </button>
                <div x-show="open" @click.away="open = false" x-cloak role="menu"
                     class="absolute right-0 z-30 mt-1 w-52 rounded-md border border-gray-200 bg-white p-1">
                    <a href="{{ route('users.edit', auth()->id()) }}" class="menu-item">
                        <svg class="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        Mon profil
                    </a>
                    <a href="{{ route('companies.index') }}" class="menu-item">
                        <svg class="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/></svg>
                        Configuration
                    </a>
                    <a href="{{ route('documentation') }}" class="menu-item">
                        <svg class="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>
                        Documentation
                    </a>
                    <div class="my-1 h-px bg-gray-200"></div>
                    <form method="POST" action="{{ route('logout') }}">
                        @csrf
                        <button type="submit" class="menu-item menu-item-danger">
                            <svg class="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>
                            Déconnexion
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </header>

    <div class="max-w-screen-2xl mx-auto px-4">
        <nav aria-label="Navigation principale" class="flex items-center gap-1 overflow-x-auto rounded-lg bg-indigo-600 p-1 [scrollbar-width:none]">
            @foreach ($navItems as [$label, $href, $active, $icon, $badge])
                <a href="{{ $href }}" aria-label="{{ $label }}" title="{{ $label }}" @if ($active) aria-current="page" @endif
                   class="flex h-8 flex-shrink-0 items-center justify-center gap-2 rounded-md px-3 text-sm font-bold transition-colors max-sm:flex-1 max-sm:px-2 {{ $active ? 'bg-white text-indigo-600' : 'text-white/85 hover:bg-white/10 hover:text-white' }}">
                    <svg class="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">{!! $icon !!}</svg>
                    {{-- Sur téléphone, seule la page en cours garde son libellé pour que tout tienne sur une ligne. --}}
                    <span class="{{ $active ? '' : 'max-sm:hidden' }}">{{ $label }}</span>
                    @if ($badge > 0)
                        <span class="flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-black {{ $active ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600' }}">{{ $badge }}</span>
                    @endif
                </a>
            @endforeach
        </nav>
    </div>

    @if (session('success') || session('error') || session('status'))
        <div class="max-w-screen-2xl mx-auto px-4 pt-4">
            @if (session('success') || session('status'))
                <div class="bg-green-50 border border-green-200 text-green-800 text-sm rounded-md p-3">
                    {{ session('success') ?? session('status') }}
                </div>
            @endif
            @if (session('error'))
                <div class="bg-red-50 border border-red-200 text-red-800 text-sm rounded-md p-3">
                    {{ session('error') }}
                </div>
            @endif
        </div>
    @endif

    <main class="max-w-screen-2xl mx-auto py-4 px-4">
        @yield('content')
    </main>

    @include('partials.form-modal')

</body>
</html>
