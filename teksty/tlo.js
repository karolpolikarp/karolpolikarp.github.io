// Tło /teksty/. Wariant z atrybutu data-tlo na <canvas id="tlo">: warstwice | zorza | trasy.
// Marmur jest w samym CSS. Rysuje najwyżej 24 klatki na sekundę (zorza 15), staje w ukrytej karcie,
// a przy prefers-reduced-motion rysuje jedną nieruchomą klatkę.
(() => {
    const cv = document.getElementById('tlo');
    const c = cv?.getContext?.('2d');
    if (!cv || !c) return;
    const spokoj = matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, id = 0, ostatnia = 0;
    const ciemny = () => document.documentElement.dataset.theme === 'dark';

    // Szum wartościowy 3D (x, y, czas), wynik 0–1.
    const los = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
    const g = (t) => t * t * (3 - 2 * t);
    const mix = (a, b, t) => a + (b - a) * t;
    const szum = (x, y, z) => {
        const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = g(x - X), v = g(y - Y);
        const p = (k) => mix(mix(los(X, Y, k), los(X + 1, Y, k), u), mix(los(X, Y + 1, k), los(X + 1, Y + 1, k), u), v);
        return mix(p(Z), p(Z + 1), g(z - Z));
    };

    // Linie jednakowej wysokości jak na mapie, co czwarta złota i grubsza.
    function warstwice(t) {
        const k = 18, nx = Math.ceil(w / k) + 1, ny = Math.ceil(h / k) + 1, f = [];
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) f.push(szum(i * k / 330, j * k / 330, t / 26) * 0.78 + szum(i * k / 130 + 9, j * k / 130, t / 20) * 0.22);
        for (let n = 0; n < 14; n++) {
            const p = 0.14 + n * 0.055, gl = n % 4 === 1;
            c.beginPath();
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
                const o = j * (nx + 1) + i, a = f[o], b = f[o + 1], d = f[o + nx + 1], e = f[o + nx + 2], q = [];
                if (a > p !== b > p) q.push(i + (p - a) / (b - a), j);
                if (b > p !== e > p) q.push(i + 1, j + (p - b) / (e - b));
                if (d > p !== e > p) q.push(i + (p - d) / (e - d), j + 1);
                if (a > p !== d > p) q.push(i, j + (p - a) / (d - a));
                for (let r = 0; r + 3 < q.length; r += 4) { c.moveTo(q[r] * k, q[r + 1] * k); c.lineTo(q[r + 2] * k, q[r + 3] * k); }
            }
            c.lineWidth = gl ? 1.5 : 1;
            c.strokeStyle = ciemny() ? (gl ? 'rgba(201,169,98,.62)' : 'rgba(72,176,120,.42)') : (gl ? 'rgba(160,122,45,.55)' : 'rgba(0,77,43,.26)');
            c.stroke();
        }
    }

    // Kurtyny światła liczone w małym obrazie i powiększane, stąd miękkie krawędzie bez rozmycia CSS.
    const maly = document.createElement('canvas'), m = maly.getContext('2d');
    function zorza(t) {
        const W = 110, H = 56, noc = ciemny(), im = m.createImageData(maly.width = W, maly.height = H);
        for (let x = 0; x < W; x++) {
            const s = x / W * (w < 700 ? 1.6 : 4);
            const wst = [0, 1, 2].map((n) => ({
                dol: 0.34 + n * 0.17 + (szum(s * 0.55 + n * 7, n, t / 15) - 0.5) * 0.52,
                moc: Math.pow(szum(s * 1.1 + n * 13, 5 + n, t / 9), 1.7) * (0.6 + 0.6 * szum(s * 13 + n * 5, 2, t / 3.5)),
                wys: 0.24 + 0.3 * szum(s * 0.9, 9 + n, t / 12)
            }));
            for (let y = 0; y < H; y++) {
                let z = 0, zl = 0;
                for (let n = 0; n < 3; n++) {
                    const r = (wst[n].dol - y / H) / wst[n].wys;
                    const i = r < 0 ? Math.exp(r * 16) : Math.exp(-r * 2.3);
                    if (n === 2) zl += i * wst[n].moc * 0.5; else z += i * wst[n].moc;
                }
                const o = (y * W + x) * 4, a = Math.min(1, z + zl), q = zl / (z + zl + 1e-6);
                const A = noc ? [38, 176, 112] : [0, 120, 70], B = noc ? [201, 169, 98] : [190, 150, 70];
                for (let k = 0; k < 3; k++) im.data[o + k] = mix(A[k], B[k], q);
                im.data[o + 3] = a * (noc ? 190 : 105);
            }
        }
        m.putImageData(im, 0, 0);
        c.imageSmoothingQuality = 'high';
        c.drawImage(maly, 0, 0, w, h);
    }

    // Jedno źródło po prawej u góry i drogi, którymi wiadomość rozchodzi się dalej.
    function trasy(t) {
        const zr = [w * 0.9, h * 0.2], noc = ciemny(), ile = w < 700 ? 14 : 26;
        c.lineCap = 'butt';
        for (let n = 0; n < ile; n++) {
            const u = n / (ile - 1), r1 = los(n, 1, 0), r2 = los(n, 2, 0);
            const cel = u < 0.6 ? [-20, h * (u / 0.6) * 1.05] : [w * (u - 0.6) / 0.4 * 1.05, h + 20];
            const s1 = [mix(zr[0], cel[0], 0.35), zr[1] - h * (0.05 + 0.25 * r1) + Math.sin(t / 9 + n) * 14];
            const s2 = [mix(zr[0], cel[0], 0.75), mix(zr[1], cel[1], 0.6 + 0.3 * r2) + Math.cos(t / 11 + n) * 14];
            const pkt = (q) => { const p = 1 - q; return [0, 1].map((k) => p * p * p * zr[k] + 3 * p * p * q * s1[k] + 3 * p * q * q * s2[k] + q * q * q * cel[k]); };
            c.beginPath(); c.moveTo(...zr); c.bezierCurveTo(...s1, ...s2, ...cel);
            c.lineWidth = 1; c.strokeStyle = noc ? 'rgba(72,176,120,.3)' : 'rgba(0,77,43,.2)'; c.stroke();
            const zloty = n % 3 === 0, czas = 9 + r1 * 9, q = ((t + r2 * 40) / czas) % 1.5;
            for (let k = 0; k < 16; k++) {
                const a = q - k * 0.011, b = a - 0.0115;
                if (b < 0 || a > 1) continue;
                const kol = zloty ? (noc ? '226,190,112' : '160,118,36') : (noc ? '96,214,150' : '0,96,54');
                c.beginPath(); c.moveTo(...pkt(a)); c.lineTo(...pkt(b));
                c.lineWidth = 2.2; c.strokeStyle = `rgba(${kol},${(1 - k / 16) * 0.95})`; c.stroke();
            }
        }
    }

    const rysuj = { warstwice, zorza, trasy };
    function klatka(ms) {
        c.clearRect(0, 0, w, h);
        rysuj[/** @type {keyof typeof rysuj} */ (cv.dataset.tlo)]?.(40 + ms / 1000);
    }
    function petla(ms) {
        id = requestAnimationFrame(petla);
        if (ms - ostatnia < (cv.dataset.tlo === 'zorza' ? 66 : 41)) return;
        ostatnia = ms;
        klatka(ms);
    }
    function ustaw() {
        const d = Math.min(devicePixelRatio || 1, 1.5);
        w = innerWidth; h = cv.clientHeight || innerHeight;
        cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
        start();
    }
    function start() {
        cancelAnimationFrame(id);
        klatka(ostatnia);
        if (!spokoj.matches && !document.hidden && rysuj[cv.dataset.tlo]) id = requestAnimationFrame(petla);
    }
    addEventListener('resize', ustaw);
    document.addEventListener('visibilitychange', start);
    spokoj.addEventListener('change', start);
    new MutationObserver(start).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    new MutationObserver(start).observe(cv, { attributeFilter: ['data-tlo'] });
    ustaw();
})();
