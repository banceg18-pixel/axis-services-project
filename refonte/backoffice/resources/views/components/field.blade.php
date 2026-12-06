{{-- Champ de formulaire : libellé, saisie et aide. Passer textarea pour un texte long. --}}
@props(['label', 'name', 'value' => null, 'type' => 'text', 'hint' => null, 'textarea' => false])
<div {{ $attributes->only('class') }}>
    <label for="{{ $name }}" class="field-label">{{ $label }}</label>
    @if ($textarea)
        <textarea id="{{ $name }}" name="{{ $name }}" {{ $attributes->except('class')->merge(['rows' => 4, 'class' => 'w-full']) }}>{{ old($name, $value) }}</textarea>
    @else
        <input id="{{ $name }}" type="{{ $type }}" name="{{ $name }}" @unless ($type === 'password') value="{{ old($name, $value) }}" @endunless {{ $attributes->except('class')->merge(['class' => 'w-full']) }}>
    @endif
    @if ($hint)
        <p class="field-hint">{{ $hint }}</p>
    @endif
</div>
