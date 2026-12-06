    @php
        // La Configuration passe en gris pour qu'on voie tout de suite qu'on n'est plus dans l'espace de travail.
        $brand = ($configTheme ?? false)
            ? [50 => '#f9fafb', 100 => '#f3f4f6', 200 => '#e5e7eb', 300 => '#d1d5db', 400 => '#9ca3af', 500 => '#6b7280', 600 => '#4b5563', 700 => '#374151', 800 => '#1f2937', 900 => '#111827', 950 => '#030712']
            : [50 => '#eef2fb', 100 => '#dbe4f7', 200 => '#b9c9ee', 300 => '#8ea6e0', 400 => '#5f7fcb', 500 => '#3a5bb0', 600 => '#1e3a8a', 700 => '#1a3278', 800 => '#162a66', 900 => '#122254', 950 => '#0b1538'];
    @endphp
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Quotes Generator @hasSection('title') - @yield('title') @endif</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap" rel="stylesheet">

    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        // Charte commune avec les écrans React : la gamme indigo devient le bleu de la marque.
        tailwind.config = {
            theme: {
                extend: {
                    // Pas d'ombres : un simple filet garde les cartes détachées du fond.
                    boxShadow: { sm: 'none', DEFAULT: '0 0 0 1px #e5e7eb', md: '0 0 0 1px #e5e7eb', lg: '0 0 0 1px #e5e7eb', xl: '0 0 0 1px #e5e7eb', '2xl': '0 0 0 1px #e5e7eb' },
                    fontFamily: { sans: ['Lato', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
                    colors: {
                        indigo: @json($brand),
                    },
                },
            },
        };
    </script>
    <script defer src="{{ asset('js/list-table.js') }}"></script>
    <script defer src="{{ asset('js/select-menu.js') }}"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.14.9/dist/cdn.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.6/Sortable.min.js"></script>

    <style>
        [x-cloak] { display: none !important; }

        .list-card { margin-bottom: 1rem; border: 1px solid #e5e7eb; border-radius: .5rem; background: #fff; padding: 1rem; }
        .list-scroll { overflow-x: auto; }
        .list-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: .875rem; }
        .list-table th { background: #f1f3f6; padding: .625rem .75rem; border-bottom: 1px solid #e5e7eb; color: #1f2430; font-weight: 700; text-align: left; white-space: nowrap; }
        .list-table th:first-child { border-top-left-radius: .375rem; }
        .list-table th:last-child { border-top-right-radius: .375rem; }
        .list-table td { padding: .625rem .75rem; border-bottom: 1px solid #e5e7eb; color: #1f2430; vertical-align: middle; }
        .list-table tbody tr:nth-child(even) td { background: #f1f3f6; }
        .list-table .list-actions { text-align: right; width: 1%; white-space: nowrap; }
        .list-table td.list-sub, .list-sub { color: #6b7280; font-size: .75rem; }

        .row-action { display: inline-flex; width: 2rem; height: 2rem; align-items: center; justify-content: center; border-radius: .375rem; vertical-align: middle; transition: background-color .15s; }
        .row-action-primary { background: {{ $brand[600] }}; color: #fff; }
        .row-action-primary:hover { background: {{ $brand[700] }}; }
        .row-action-ghost { border: 1px solid #e5e7eb; background: #fff; color: {{ $brand[600] }}; }
        .row-action-ghost:hover { background: {{ $brand[50] }}; }

        .banner-btn { display: inline-flex; height: 2rem; align-items: center; gap: .5rem; border: 1px solid rgb(255 255 255 / .8); border-radius: .375rem; padding: 0 .75rem; color: #fff; font-size: .875rem; font-weight: 700; transition: background-color .15s; }
        .banner-btn:hover { background: rgb(255 255 255 / .12); }
        .banner-btn:disabled { cursor: wait; opacity: .6; }

        .menu-item { display: flex; align-items: center; gap: .5rem; width: 100%; border-radius: .25rem; padding: .375rem .625rem; color: #374151; font-size: .875rem; text-align: left; }
        .menu-item:hover { background: #f3f4f6; }
        .menu-item-danger { color: #dc2626; }
        .menu-item-danger:hover { background: #fef2f2; }

        .field-label { display: block; margin-bottom: .25rem; color: #374151; font-size: .8125rem; font-weight: 700; }
        .field-hint { margin-top: .25rem; color: #6b7280; font-size: .75rem; }

        .btn { display: inline-flex; height: 2.25rem; align-items: center; gap: .5rem; border-radius: .375rem; padding: 0 1rem; font-size: .875rem; font-weight: 700; white-space: nowrap; transition: background-color .15s; }
        .btn:disabled { cursor: wait; opacity: .6; }
        .btn-primary { background: {{ $brand[600] }}; color: #fff; }
        .btn-primary:hover { background: {{ $brand[700] }}; }
        .btn-secondary { border: 1px solid #e5e7eb; background: #fff; color: #374151; }
        .btn-secondary:hover { background: #f9fafb; }
        .btn-danger { background: #dc2626; color: #fff; }
        .btn-danger:hover { background: #b91c1c; }

        .choice { display: inline-flex; height: 2rem; align-items: center; gap: .5rem; border: 1px solid #e5e7eb; border-radius: .375rem; background: #fff; padding: 0 .75rem; color: #374151; font-size: .8125rem; font-weight: 700; transition: background-color .15s; }
        .choice:hover { background: #f9fafb; }
        .choice-on, .choice-on:hover { border-color: {{ $brand[600] }}; background: {{ $brand[600] }}; color: #fff; }

        .config-tabs { display: flex; gap: .25rem; margin-bottom: 1rem; overflow-x: auto; border: 1px solid #e5e7eb; border-radius: .5rem; background: #fff; padding: .25rem; scrollbar-width: none; }
        .config-tab { flex-shrink: 0; border-radius: .375rem; padding: .375rem .75rem; color: #6b7280; font-size: .875rem; font-weight: 700; transition: background-color .15s; }
        .config-tab:hover { color: #1f2430; }
        .config-tab[aria-selected="true"] { background: {{ $brand[100] }}; color: {{ $brand[600] }}; }

        @media (max-width: 860px) {
            .config-tabs { flex-wrap: wrap; }

            /* Sur petit écran, chaque ligne de tableau devient une fiche : rien ne défile de côté. */
            .list-table thead { display: none; }
            .list-table, .list-table tbody, .list-table tr, .list-table td { display: block; }
            .list-table tr { margin-bottom: .5rem; border: 1px solid #e5e7eb; border-radius: .375rem; overflow: hidden; }
            .list-table tr:last-child { margin-bottom: 0; }
            .list-table td, .list-table tbody tr:nth-child(even) td { display: flex; align-items: center; justify-content: space-between; gap: 1rem; background: #fff; padding: .5rem .75rem; text-align: right; white-space: normal !important; }
            .list-table td[colspan] { display: block; text-align: center; }
            .list-table td:last-child { border-bottom: 0; }
            .list-table td[data-label]::before { content: attr(data-label); flex-shrink: 0; color: #6b7280; font-size: .75rem; font-weight: 700; text-align: left; }
            .list-table .list-actions { width: auto; text-align: right; }
        }
        @media (max-width: 639px) {
            .list-card { padding: .75rem; }
        }

        .tool-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; padding: .75rem 0; border-bottom: 1px solid #e5e7eb; }
        .tool-row:first-child { padding-top: 0; }
        .tool-row:last-child { padding-bottom: 0; border-bottom: 0; }
    </style>
    <style type="text/tailwindcss">
        @layer base {
            input:where(:not([type=checkbox], [type=radio], [type=file], [type=hidden], [type=color])), textarea {
                @apply rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20;
            }
        }
    </style>
    @stack('head')
