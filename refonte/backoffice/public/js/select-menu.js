// Remplace l'affichage natif des <select> par un menu à la charte.
// Le <select> reste dans le formulaire et garde la valeur : seul son affichage change.
(() => {
    const CHECK = '<svg class="h-3.5 w-3.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    const CHEVRON = '<svg class="h-3.5 w-3.5 flex-shrink-0 text-gray-400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

    let current = null;

    const close = (refocus = false) => {
        if (!current) return;
        current.menu.remove();
        current.trigger.setAttribute('aria-expanded', 'false');
        if (refocus) current.trigger.focus();
        current = null;
    };

    const labelOf = (select) => select.selectedOptions[0]?.textContent.trim() ?? '';

    const place = (menu, trigger) => {
        const rect = trigger.getBoundingClientRect();
        menu.style.minWidth = `${rect.width}px`;
        const fitsBelow = rect.bottom + menu.offsetHeight + 8 <= window.innerHeight;
        menu.style.top = `${fitsBelow ? rect.bottom + 4 : Math.max(8, rect.top - menu.offsetHeight - 4)}px`;
        menu.style.left = `${Math.min(rect.left, window.innerWidth - menu.offsetWidth - 8)}px`;
    };

    const choose = (select, option) => {
        select.value = option.value;
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
        close(true);
    };

    const open = (select, trigger) => {
        close();

        const menu = document.createElement('div');
        menu.setAttribute('role', 'listbox');
        menu.setAttribute('aria-label', trigger.getAttribute('aria-label') ?? '');
        menu.className = 'fixed z-[60] max-h-64 overflow-auto rounded-md border border-gray-200 bg-white p-1';

        [...select.options].forEach((option) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.setAttribute('role', 'option');
            item.setAttribute('aria-selected', String(option.selected));
            item.className = 'flex w-full items-center justify-between gap-4 whitespace-nowrap rounded px-2.5 py-1.5 text-left text-sm focus:outline-none focus:bg-gray-100 '
                + (option.selected ? 'bg-indigo-50 font-bold text-indigo-600' : 'text-gray-700 hover:bg-gray-100');
            item.textContent = option.textContent.trim();
            if (option.selected) item.insertAdjacentHTML('beforeend', CHECK);
            item.addEventListener('click', () => choose(select, option));
            menu.append(item);
        });

        menu.addEventListener('keydown', (event) => {
            const items = [...menu.children];
            const index = items.indexOf(document.activeElement);
            const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 };
            if (event.key in moves) {
                event.preventDefault();
                items[(moves[event.key] + items.length) % items.length].focus();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                close(true);
            } else if (event.key === 'Tab') {
                close(true);
            }
        });

        document.body.append(menu);
        place(menu, trigger);
        trigger.setAttribute('aria-expanded', 'true');
        current = { menu, trigger };
        (menu.querySelector('[aria-selected="true"]') ?? menu.firstElementChild)?.focus();
    };

    const enhance = (select) => {
        if (select.dataset.enhanced || select.multiple || select.dataset.native !== undefined) return;
        select.dataset.enhanced = 'true';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-left text-sm text-gray-900 transition-colors hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50';
        trigger.disabled = select.disabled;
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        const name = select.labels?.[0]?.textContent.trim() ?? select.closest('div')?.querySelector('label')?.textContent.trim();
        if (name) trigger.setAttribute('aria-label', name);

        const value = document.createElement('span');
        value.className = 'truncate';
        const sync = () => { value.textContent = labelOf(select); };
        sync();
        trigger.append(value);
        trigger.insertAdjacentHTML('beforeend', CHEVRON);

        trigger.addEventListener('click', () => (current?.trigger === trigger ? close() : open(select, trigger)));
        trigger.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                open(select, trigger);
            }
        });
        select.addEventListener('change', sync);
        document.addEventListener('alpine:initialized', sync);

        select.classList.add('sr-only');
        select.tabIndex = -1;
        select.setAttribute('aria-hidden', 'true');
        select.after(trigger);
    };

    document.querySelectorAll('select').forEach(enhance);

    document.addEventListener('mousedown', (event) => {
        if (current && !current.menu.contains(event.target) && !current.trigger.contains(event.target)) close();
    });
    window.addEventListener('resize', () => close());
    document.addEventListener('scroll', (event) => {
        if (current && !current.menu.contains(event.target)) close();
    }, true);
})();
