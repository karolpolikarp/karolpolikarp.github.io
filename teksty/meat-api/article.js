// Pokaz „Zostań API” w artykule /teksty/meat-api/.
// Treść wiadomości leży w HTML (lista .ma-log), stąd bez JS czytelnik widzi zwykły zapis rozmowy,
// a przełącznik PL/EN (script.js) tłumaczy ją tak jak resztę strony.

const WORDS_PER_MINUTE = 200;

/** Teksty przycisków i podsumowań: [polski, angielski]. */
const TEXT = {
    copy: ['Kopiuj', 'Copy'],
    paste: ['Wklej', 'Paste'],
    sign: ['Podpisz', 'Sign'],
    again: ['Od nowa', 'Start over'],
    clipboard: ['W schowku', 'On the clipboard'],
    empty: ['Schowek pusty', 'Clipboard empty'],
    waiting: ['Czeka na wiadomość', 'Waiting for a message'],
    hint: ['Do podpisania umowy wystarczy pięć kliknięć.', 'Five clicks are enough to sign the contract.'],
};

export const wordCount = (text) => text.trim().split(/\s+/).filter(Boolean).length;
export const readingSeconds = (texts) => Math.round(wordCount(texts.join(' ')) / WORDS_PER_MINUTE * 60);

/** Kolejne ruchy: po każdym „wklej” odpowiada druga strona, na końcu zostaje podpis. */
export const STEPS = ['copy', 'paste', 'copy', 'paste', 'sign'];

/** Która wiadomość (0–2) stoi w lewym i prawym oknie przed ruchem `step`; -1 = okno czeka. */
export function windows(step) {
    if (step < 2) return { left: 0, right: -1 };
    if (step < 4) return { left: 0, right: 1 };
    return { left: 2, right: 1 };
}

/** Okno, którego dotyczy ruch: stąd się kopiuje, tu się wkleja, to się podpisuje. */
export const ACTIVE = ['left', 'right', 'right', 'left', 'left'];

/** Po ostatnim ruchu przycisk zmienia się w „Od nowa”; przez tę chwilę szybkie klikanie nie skasuje wyniku. */
const PAUSE_AFTER_END = 700;

/** Od tej szerokości okna i przyciski stoją obok siebie (tak jak w figures.css). */
const THREE_COLUMNS = '(min-width: 1080px)';

/** Odmiana po polsku: 1 sekunda, 2 sekundy, 5 sekund, 12 sekund, 22 sekundy. */
export function plural(n, one, few, many) {
    if (n === 1) return one;
    const d = n % 10, h = n % 100;
    return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}

/** Podsumowanie po podpisie albo po zatrzymaniu; `step` mówi, w którym miejscu przerwano. */
export function summary(kind, { step, seconds, reading, lang }) {
    const en = lang === 'en';
    if (kind === 'signed') {
        const s = Math.max(1, seconds);
        const head = en ? `Signed. 5 clicks, ${s} ${s === 1 ? 'second' : 'seconds'}.` : `Podpisane. 5 kliknięć, ${s} ${plural(s, 'sekunda', 'sekundy', 'sekund')}.`;
        const pace = s < reading
            ? (en ? ` Reading the three messages takes about ${reading} seconds.` : ` Samo przeczytanie trzech wiadomości zajmuje około ${reading} ${plural(reading, 'sekundy', 'sekund', 'sekund')}.`)
            : '';
        return head + pace + (en
            ? ' In the second message the penalty for delay went from 2% to 0.2%, so from PLN 240 to PLN 24 a day.'
            : ' W drugiej wiadomości kara za zwłokę spadła z 2% do 0,2%, czyli z 240 do 24 zł dziennie.');
    }
    if (step < 2) {
        return en
            ? 'Stopped at the first message, where the penalty is still 2%. In the reply the other assistant would have put 0.2%.'
            : 'Zatrzymane na pierwszej wiadomości, w której kara wynosi jeszcze 2%. W odpowiedzi drugi asystent wpisałby 0,2%.';
    }
    // przed ostatnim ruchem asystent zamawiającego zdążył już odpisać
    const accepted = step >= 4;
    return en
        ? `Stopped. In the reply the penalty for delay went from 2% to 0.2%, so from PLN 240 to PLN 24 a day. It was listed among the editorial corrections, and the client’s assistant ${accepted ? 'accepted it without comment' : 'has not seen it yet'}.`
        : `Zatrzymane. W odpowiedzi kara za zwłokę spadła z 2% do 0,2%, czyli z 240 do 24 zł dziennie. Zmianę wpisano wśród korekt redakcyjnych, a asystent zamawiającego ${accepted ? 'przyjął ją bez uwag' : 'jeszcze jej nie widział'}.`;
}

/** Twarde spacje po jednoliterowych słowach i w liczbach, tak jak w reszcie artykułu. */
export const tight = (text) => text.replace(/(^|\s)([aiouwz]) /gi, '$1$2\u00a0').replace(/(\d) (zł|sekund|seconds?)/g, '$1\u00a0$2').replace(/PLN (\d)/g, 'PLN\u00a0$1');

/** Tekst, który się nie zmienił, zostaje w spokoju: czytnik ekranu nie czyta go drugi raz. */
const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };

const Demo = {
    init(root) {
        const $ = (sel) => root.querySelector(sel);
        this.root = root;
        this.stage = $('.ma-stage');
        this.log = [...root.querySelectorAll('.ma-log [data-message]')];
        this.screens = { left: $('[data-screen="left"]'), right: $('[data-screen="right"]') };
        this.shown = {};
        this.main = $('[data-act="next"]');
        this.stop = $('[data-act="stop"]');
        this.clip = $('.ma-clip');
        this.result = $('.ma-result');
        this.after = [...root.querySelectorAll('[data-after]')];
        this.columns = window.matchMedia?.(THREE_COLUMNS);
        if (!this.stage || this.log.length !== 3 || !this.main || !this.stop) return;
        this.main.addEventListener('click', () => {
            if (!this.done) this.next();
            else if (performance.now() - this.endedAt > PAUSE_AFTER_END) this.reset();
        });
        this.stop.addEventListener('click', () => this.finish('stopped'));
        // przytrzymany Enter nie przeklika pokazu ani nie skasuje wyniku
        this.stage.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault(); });
        document.addEventListener('languagechange', () => { this.release(); this.render(); });
        // tylko zmiana szerokości: na telefonie sama wysokość zmienia się przy chowaniu paska adresu
        let width = window.innerWidth;
        window.addEventListener?.('resize', () => { if (window.innerWidth !== width) { width = window.innerWidth; this.release(); } });
        root.querySelector('.ma-log').hidden = true;
        root.querySelectorAll('.ma-only-live').forEach((el) => { el.hidden = false; });
        this.stage.hidden = false;
        // zmiany czyta czytnik ekranu, ale dopiero gdy ktoś wejdzie w pokaz, a nie przy otwieraniu strony
        // (Safari nie daje przyciskom fokusu po dotknięciu, dlatego także „pointerdown” i „click”)
        const announce = () => {
            for (const el of [...root.querySelectorAll('.ma-window'), this.clip, this.result]) {
                el.setAttribute('aria-live', 'polite');
                el.setAttribute('aria-atomic', 'true');
            }
        };
        for (const type of ['focusin', 'pointerdown', 'click']) this.stage.addEventListener(type, announce, { once: true, capture: true });
        this.reset();
    },

    lang: () => (document.documentElement.lang === 'en' ? 'en' : 'pl'),
    t(key) { return TEXT[key][this.lang() === 'en' ? 1 : 0]; },

    reset() {
        this.step = 0;
        this.started = 0;
        this.done = '';
        this.release();
        this.render();
    },

    next() {
        if (!this.started) {
            this.started = performance.now();
            // oba okna mają być na ekranie, zanim przyjdzie odpowiedź
            this.show(this.stage);
        }
        this.step += 1;
        if (this.step === STEPS.length) this.finish('signed');
        else this.render();
        // na niskim ekranie odpowiedź wychodzi pod dolną krawędź, a to w niej jest zmiana
        // (samo zdanie ze zmianą, bo przewinięcie do końca okna schowałoby przyciski pod nawigacją)
        const { left, right } = this.screens;
        if (this.step === 2) this.show(right.querySelector('.ma-change') ?? right);
        // przed podpisem wraca okno z wiadomością, którą się podpisuje
        if (this.step === 4 && this.fits(left)) this.show(left);
    },

    /** Okno mieści się na ekranie razem z przyciskami. Gdy nie (telefon poziomo), przewinięcie do okna zabrałoby przyciski spod palca. */
    fits(el) {
        const nav = document.querySelector('.nav')?.offsetHeight ?? 0;
        return this.main.getBoundingClientRect().bottom - el.getBoundingClientRect().top <= document.documentElement.clientHeight - nav;
    },

    /** Tylko w układzie pionowym. W trzech kolumnach przewinięcie podsunęłoby pod kursor „Zatrzymaj”. */
    show(el) {
        if (!this.columns?.matches) el.scrollIntoView({ block: 'nearest' });
    },

    /** Okno raz powiększone nie maleje do końca pokazu, więc przyciski pod nim stoją w miejscu. */
    hold() {
        for (const el of Object.values(this.screens)) el.style.minHeight = `${el.offsetHeight}px`;
    },
    release() {
        for (const el of Object.values(this.screens)) el.style.minHeight = '';
    },

    finish(kind) {
        this.seconds = this.started ? Math.round((performance.now() - this.started) / 1000) : 0;
        this.stoppedAt = Math.min(this.step, STEPS.length - 1);
        this.done = kind;
        this.endedAt = performance.now();
        this.render();
        // przycisk „Stop” znika, więc fokus przechodzi na „Od nowa”
        if (kind === 'stopped') this.main.focus({ preventScroll: true });
        // obok siebie: na ekranie ma być też wniosek pod oknami; w jednej kolumnie najpierw wynik, a wniosek jest niżej
        const end = this.columns?.matches ? this.after.find((p) => !p.hidden) : null;
        (end ?? this.result).scrollIntoView({ block: 'nearest' });
        // schowek znika, więc przycisk podjeżdża; na telefonie poziomo nie może wejść pod pasek nawigacji
        this.show(this.main);
    },

    render() {
        if (this.step > 0) this.hold();
        const shown = windows(Math.min(this.step, STEPS.length - 1));
        for (const side of ['left', 'right']) {
            const screen = this.screens[side];
            const i = shown[side];
            const html = i < 0 ? this.t('waiting') : this.log[i].innerHTML;
            if (this.shown[side] !== html) screen.innerHTML = this.shown[side] = html;
            screen.classList.toggle('is-waiting', i < 0);
            screen.classList.toggle('is-active', !this.done && ACTIVE[this.step] === side);
        }
        const action = STEPS[this.step];
        const holding = !this.done && action === 'paste';
        this.main.textContent = this.done ? this.t('again') : this.t(action);
        this.main.classList.toggle('is-sign', !this.done && action === 'sign');
        this.stop.hidden = Boolean(this.done);
        put(this.clip, this.t(holding ? 'clipboard' : 'empty'));
        this.clip.classList.toggle('is-full', holding);
        this.clip.hidden = Boolean(this.done);
        this.stage.classList.toggle('is-done', Boolean(this.done));
        // wniosek pod pokazem czeka na koniec i zależy od tego, jak czytelnik skończył
        for (const p of this.after) p.hidden = p.dataset.after !== this.done;
        put(this.result, this.done
            ? tight(summary(this.done, { step: this.stoppedAt, seconds: this.seconds, reading: readingSeconds(this.log.map((m) => m.textContent)), lang: this.lang() }))
            : this.t('hint'));
    },
};

if (typeof document !== 'undefined') {
    const root = document.querySelector('.ma-demo');
    if (root) Demo.init(root);
}
