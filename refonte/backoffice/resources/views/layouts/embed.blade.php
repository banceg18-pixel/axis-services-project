<!DOCTYPE html>
<html lang="fr">
<head>
    @include('partials.head')
</head>
<body class="overflow-x-hidden bg-white font-sans text-gray-900 antialiased">
    @if ($errors->any())
        <div class="mx-4 mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <ul class="list-inside list-disc">
                @foreach ($errors->all() as $error)
                    <li>{{ $error }}</li>
                @endforeach
            </ul>
        </div>
    @endif

    @yield('content')

    <script>
        // Le cadre informe le popup parent : fermeture et hauteur du formulaire.
        const notifyParent = (message) => window.parent.postMessage(message, window.location.origin);
        const closeFormModal = () => notifyParent({ type: 'form-modal:close' });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeFormModal();
        });
        new ResizeObserver(() => notifyParent({ type: 'form-modal:height', height: document.body.scrollHeight })).observe(document.body);
    </script>
</body>
</html>
