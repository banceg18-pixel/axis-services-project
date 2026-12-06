// Recopie l'intitulé de chaque colonne sur ses cellules : les fiches mobiles l'affichent devant la valeur.
document.querySelectorAll('.list-table').forEach((table) => {
    const headers = [...table.querySelectorAll('thead th')].map((th) => th.textContent.replace(/[↑↓↕]/g, '').trim());

    table.querySelectorAll('tbody tr').forEach((row) => {
        [...row.children].forEach((cell, index) => {
            if (!cell.hasAttribute('colspan') && headers[index]) cell.dataset.label = headers[index];
        });
    });
});
