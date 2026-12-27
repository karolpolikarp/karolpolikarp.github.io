// Zapis na listę na /teksty/. Bez JavaScriptu formularz też działa (zwykłe wysłanie POST do dostawcy).
// Adresy wejścia: ?projekt=candor zaznacza projekt (nieznany, w tym dawny „zorza”, nic nie zaznacza), ?z=<skąd> zapisuje źródło, ?zapis=wyslane|potwierdzone
// to powroty z listy mailingowej.
(() => {
    const form = document.getElementById('zapisForm');
    if (!form) return;
    const params = new URLSearchParams(location.search);
    const pokaz = (id) => {
        for (const el of document.querySelectorAll('.zapis-komunikat')) el.hidden = el.id !== id;
        const el = document.getElementById(id);
        if (!el) return;
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'center' });
    };

    // Newslettera nigdy nie zaznacza link: zgoda musi być czynnością czytelnika.
    const projekt = params.get('projekt');
    for (const pole of form.querySelectorAll('input[name="PROJEKTY[]"]')) {
        if (pole.dataset.projekt === projekt) pole.checked = true;
    }
    const zrodlo = params.get('z') ?? '';
    if (/^[a-z0-9-]{1,40}$/.test(zrodlo)) form.elements.ZRODLO.value = zrodlo;

    const stan = params.get('zapis');
    if (stan === 'wyslane') pokaz('zapisWyslane');
    if (stan === 'potwierdzone') pokaz('zapisPotwierdzone');

    form.addEventListener('submit', (e) => {
        if (!form.querySelector('fieldset input:checked')) {
            e.preventDefault();
            pokaz('zapisBrakWyboru');
        } else if (!form.getAttribute('action')) {
            // Adres listy nie jest jeszcze wpisany: nic nie wysyłaj i powiedz to wprost.
            e.preventDefault();
            pokaz('zapisWylaczony');
        }
    });
})();
