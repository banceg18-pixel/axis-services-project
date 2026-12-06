<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Quotes Generator - @yield('title')</title>
    <style>
        body { display: flex; min-height: 100vh; margin: 0; align-items: center; justify-content: center; background: #f5f6f8; color: #1f2430; font-family: Lato, ui-sans-serif, system-ui, sans-serif; text-align: center; }
        main { max-width: 24rem; padding: 1rem; }
        img { height: 2rem; margin-bottom: 1.5rem; }
        h1 { margin: 0 0 .25rem; font-size: 1.125rem; font-weight: 900; }
        p { margin: 0 0 1rem; color: #6b7280; font-size: .875rem; }
        a { display: inline-block; border-radius: .375rem; background: #1e3a8a; padding: .5rem 1rem; color: #fff; font-size: .875rem; font-weight: 700; text-decoration: none; }
    </style>
</head>
<body>
    <main>
        <img src="{{ asset('images/logo-simon-transit.png') }}" alt="Simon Transit">
        <h1>@yield('title')</h1>
        <p>@yield('message')</p>
        <a href="{{ url('/') }}">Retour à l'accueil</a>
    </main>
</body>
</html>
