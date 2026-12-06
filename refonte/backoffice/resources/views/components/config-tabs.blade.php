{{-- Onglets d'une page de configuration ; le parent porte la variable Alpine « tab ». --}}
@props(['tabs'])
<div role="tablist" class="config-tabs">
    @foreach ($tabs as $key => $label)
        <button type="button" role="tab" class="config-tab" :aria-selected="tab === '{{ $key }}'" @click="tab = '{{ $key }}'">{{ $label }}</button>
    @endforeach
</div>
