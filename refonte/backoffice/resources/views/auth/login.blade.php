<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Connexion - Quotes Generator</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen flex items-center justify-center p-4"
      style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">

    <div class="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden">
        <div class="px-8 py-8 text-center text-white"
             style="background: linear-gradient(135deg, #5b53d6 0%, #7c3aed 100%);">
            <h1 class="text-2xl font-bold">Quotes Generator</h1>
            <p class="text-sm opacity-90 mt-1">Connexion administrateur</p>
        </div>

        <form method="POST" action="{{ route('login') }}" class="px-8 py-8 space-y-6">
            @csrf

            @if ($errors->any())
                <div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md p-3">
                    {{ $errors->first() }}
                </div>
            @endif

            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" name="email" value="{{ old('email') }}" required autofocus
                       class="block w-full border-0 border-b border-gray-300 focus:border-indigo-500 focus:ring-0 px-0 py-2">
            </div>

            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                <input type="password" name="password" required
                       class="block w-full border-0 border-b border-gray-300 focus:border-indigo-500 focus:ring-0 px-0 py-2">
            </div>

            <label class="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" name="remember" value="1" class="rounded border-gray-300 text-indigo-600">
                Rester connecté
            </label>

            <button type="submit"
                    class="w-full py-2.5 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition">
                Connexion
            </button>
        </form>
    </div>

</body>
</html>
