<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->string('search')->toString();
        $type = $request->string('type')->toString();

        $clients = Client::withCount('quotes')
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when(in_array($type, ['particulier', 'pro'], true), fn ($q) => $q->where('client_type', $type))
            ->latest()
            ->get();

        return view('clients.index', compact('clients', 'search', 'type'));
    }

    public function create()
    {
        return view('clients.create');
    }

    public function store(Request $request)
    {
        $data = $this->validateClient($request);
        $client = Client::create($data + ['company_profile_id' => active_company()?->id]);

        return $this->redirectAfterCreate($request, route('clients.show', $client), 'Client créé.');
    }

    public function show(Client $client)
    {
        $client->load(['quotes' => fn ($q) => $q->latest()]);

        return view('clients.show', compact('client'));
    }

    public function edit(Client $client)
    {
        return view('clients.edit', compact('client'));
    }

    public function update(Request $request, Client $client)
    {
        $client->update($this->validateClient($request));

        return redirect()->route('clients.show', $client)->with('success', 'Client mis à jour.');
    }

    public function destroy(Client $client)
    {
        $client->delete();

        return redirect()->route('clients.index')->with('success', 'Client supprimé.');
    }

    /** Bascule du type de client (AJAX JSON). */
    public function updateType(Request $request, Client $client)
    {
        $data = $request->validate([
            'client_type' => ['required', 'in:particulier,pro'],
        ]);

        $client->update(['client_type' => $data['client_type']]);

        return response()->json(['client_type' => $client->client_type]);
    }

    private function validateClient(Request $request): array
    {
        return $request->validate([
            'first_name'  => ['required', 'string', 'max:255'],
            'last_name'   => ['nullable', 'string', 'max:255'],
            'email'       => ['required', 'email', 'max:255'],
            'phone'       => ['nullable', 'string', 'max:255'],
            'address'     => ['nullable', 'string', 'max:500'],
            'client_type' => ['nullable', 'in:particulier,pro'],
        ]);
    }
}
