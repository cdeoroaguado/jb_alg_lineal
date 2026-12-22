/* Laboratorios interactivos del capítulo de matrices (sin dependencias). */
(function () {
  const el = (t, a = {}, ...h) => { const e = document.createElement(t);
    for (const k in a) k.startsWith('on') ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k]);
    e.append(...h); return e; };
  const azar = (m, n) => Array.from({ length: m }, () => Array.from({ length: n }, () => Math.floor(Math.random() * 10) - 4));
  const par = x => (x < 0 ? '(' + x + ')' : '' + x).replace('-', '−');
  const tabla = (M, cls) => { const t = el('table', { class: 'mat' }), b = el('tbody'); t.append(b);
    M.forEach((f, i) => { const r = el('tr'); b.append(r); f.forEach((x, j) => r.append(el('td', { class: cls(i, j) || '' }, ('' + x).replace('-', '−')))); }); return t; };

  /* 1. Producto fila por columna */
  function producto(d) {
    let A, B, paso, timer = null;
    const esc = el('div', { class: 'escena' }), msg = el('div', { class: 'msg', 'aria-live': 'polite' });
    const tam = el('select', { 'aria-label': 'Tamaños', onchange: nuevo });
    ['2×3 por 3×2', '2×2 por 2×2', '3×2 por 2×4', '1×3 por 3×1', '3×1 por 1×3'].forEach(t => tam.append(el('option', {}, t)));
    const ant = el('button', { onclick: () => { parar(); paso--; pinta(); } }, '‹ Anterior');
    const sig = el('button', { onclick: () => { parar(); paso++; pinta(); } }, 'Siguiente ›');
    const aut = el('button', { onclick: () => { if (timer) return parar(); if (paso >= tot() - 1) paso = -1; aut.textContent = '⏸ Pausa';
      timer = setInterval(() => { if (paso >= tot() - 1) return parar(); paso++; pinta(); }, 1500); } }, 'Animar');
    const tot = () => A.length * B[0].length;
    function parar() { clearInterval(timer); timer = null; aut.textContent = 'Animar'; }
    function nuevo() { parar(); const m = tam.value.match(/\d/g).map(Number); A = azar(m[0], m[1]); B = azar(m[2], m[3]); paso = 0; pinta(); }
    function pinta() {
      const p = B[0].length, i = Math.floor(paso / p), j = paso % p;
      const C = A.map((f, r) => B[0].map((_, s) => r * p + s <= paso ? f.reduce((a, x, k) => a + x * B[k][s], 0) : '·'));
      esc.replaceChildren(tabla(A, r => r === i ? 'f' : ''), tabla(B, (r, s) => s === j ? 'c' : ''), el('b', {}, '='), tabla(C, (r, s) => r === i && s === j ? 'r' : ''));
      msg.replaceChildren('c', el('sub', {}, `${i + 1}${j + 1}`), ' = ' + A[i].map((x, k) => `${par(x)}·${par(B[k][j])}`).join(' + ') + ' = ', el('b', {}, ('' + C[i][j]).replace('-', '−')));
      ant.disabled = paso <= 0; sig.disabled = paso >= tot() - 1;
    }
    d.append(el('h5', {}, 'Laboratorio: producto fila por columna'), el('div', { class: 'barra' }, tam, ant, sig, aut, el('button', { onclick: nuevo }, 'Otra matriz')), esc, msg);
    nuevo();
  }

  /* 2. Transformación del plano */
  function transformacion(d) {
    const v = { a: 1, b: 0.5, c: 0, d: 1 }, W = 380, u = 38, NS = 'http://www.w3.org/2000/svg', inp = {}, out = {};
    const s = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = s('svg', { viewBox: `0 0 ${W} ${W}`, width: W, role: 'img', 'aria-label': 'Imagen del cuadrado unitario por la matriz' });
    const P = (x, y) => [W / 2 + u * x, W / 2 - u * y], T = (x, y) => P(v.a * x + v.b * y, v.c * x + v.d * y);
    const msg = el('div', { class: 'msg', 'aria-live': 'polite' }), ctl = el('div');
    const linea = (p, q, a) => svg.append(s('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], ...a }));
    function pinta() {
      svg.replaceChildren();
      for (let k = -5; k <= 5; k++) { linea(P(k, -5), P(k, 5), { stroke: 'currentColor', 'stroke-opacity': k ? .1 : .5 }); linea(P(-5, k), P(5, k), { stroke: 'currentColor', 'stroke-opacity': k ? .1 : .5 }); }
      for (let k = -5; k <= 5; k++) { linea(T(k, -5), T(k, 5), { stroke: '#257de0', 'stroke-opacity': .3 }); linea(T(-5, k), T(5, k), { stroke: '#257de0', 'stroke-opacity': .3 }); }
      const det = v.a * v.d - v.b * v.c, poli = q => q.map(z => z.map(n => n.toFixed(1)).join(',')).join(' ');
      svg.append(s('polygon', { points: poli([P(0, 0), P(1, 0), P(1, 1), P(0, 1)]), fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '4 3' }));
      svg.append(s('polygon', { points: poli([T(0, 0), T(1, 0), T(1, 1), T(0, 1)]), fill: det < 0 ? '#f47230' : '#00b894', 'fill-opacity': .35 }));
      linea(P(0, 0), T(1, 0), { stroke: '#257de0', 'stroke-width': 3 }); linea(P(0, 0), T(0, 1), { stroke: '#f47230', 'stroke-width': 3 });
      [[1, 0, 'Ae₁'], [0, 1, 'Ae₂']].forEach(([x, y, t]) => { const p = T(x, y), e = s('text', { x: p[0] + 5, y: p[1] - 5, fill: 'currentColor', 'font-size': 14 }); e.textContent = t; svg.append(e); });
      for (const k in v) { inp[k].value = v[k]; out[k].textContent = v[k].toFixed(2).replace('-', '−'); }
      const D = Math.abs(det) < 0.005 ? 0 : det;
      msg.replaceChildren('det A = ', el('b', {}, D.toFixed(2).replace('-', '−')), D === 0 ? ': el plano se aplasta y A no es invertible.' : `: las áreas se multiplican por ${Math.abs(D).toFixed(2)}` + (D < 0 ? ' y se invierte la orientación.' : ' y se conserva la orientación.'));
    }
    const nom = { a: 'a₁₁', b: 'a₁₂', c: 'a₂₁', d: 'a₂₂' };
    for (const k in v) { inp[k] = el('input', { type: 'range', min: -2, max: 2, step: .05, 'aria-label': nom[k], oninput: e => { v[k] = +e.target.value; pinta(); } }); out[k] = el('span'); ctl.append(el('label', {}, nom[k], inp[k], out[k])); }
    const pre = { Identidad: [1, 0, 0, 1], 'Rotación 45°': [.7071, -.7071, .7071, .7071], 'Reflexión en el eje x': [1, 0, 0, -1], Cizalla: [1, 1, 0, 1], Escalamiento: [2, 0, 0, .5], 'Proyección en y = x': [.5, .5, .5, .5] };
    const bar = el('div', { class: 'barra' });
    for (const n in pre) bar.append(el('button', { onclick: () => { [v.a, v.b, v.c, v.d] = pre[n]; pinta(); } }, n));
    d.append(el('h5', {}, 'Laboratorio: una matriz 2×2 mueve el plano'), bar, el('div', { class: 'escena' }, svg, ctl), msg); pinta();
  }

  /* 3. Operaciones elementales con fracciones exactas */
  const mcd = (a, b) => b ? mcd(b, a % b) : Math.abs(a);
  const F = (n, d = 1) => { const g = mcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g + 0, s * d / g]; };
  const mul = (x, y) => F(x[0] * y[0], x[1] * y[1]), sum = (x, y) => F(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
  const txt = x => x[1] === 1 ? '' + x[0] : x[0] + '/' + x[1];
  const lee = t => { const m = t.replace(/\s|−/g, c => c === '−' ? '-' : '').match(/^(-?\d+)(?:\/(\d+))?$/); return m && +(m[2] || 1) ? F(+m[1], +(m[2] || 1)) : null; };
  function filas(d) {
    const sis = d.classList.contains('lab-sistema');
    const ej = sis ? { 'Solución única 2×2': [[2, 1, 8], [5, 3, 21]], 'Solución única 3×3': [[1, 1, 2, 9], [2, 4, -3, 1], [3, 6, -5, 0]], 'Infinitas soluciones': [[1, 2, -1, 3], [2, 5, 1, 7], [3, 7, 0, 10]], 'Sin solución': [[1, -1, -5, 0], [2, 2, -2, 1], [3, 4, -1, 1]] } : { 'Inversa 2×2': [[1, 2], [2, 5]], 'Inversa 3×3': [[2, 4, 6], [4, 5, 6], [3, 1, -2]], 'Una matriz singular': [[1, 2, 3], [2, 1, 4], [3, 3, 7]] };
    let M, hist, n; const esc = el('div', { class: 'escena' }), msg = el('div', { class: 'msg', 'aria-live': 'polite' }), lista = el('ol');
    const sel = el('select', { 'aria-label': 'Matriz', onchange: ini }); for (const k in ej) sel.append(el('option', {}, k));
    const fi = [0, 1, 2, 3, 4].map(() => el('select', { 'aria-label': 'Fila' })), c1 = el('input', { class: 'num', value: '1/2', 'aria-label': 'Factor' }), c2 = el('input', { class: 'num', value: '-2', 'aria-label': 'Múltiplo' });
    function ini() { const A = ej[sel.value]; n = A.length; hist = []; if (sis) n = A[0].length - 1; M = A.map((f, i) => [...f.map(x => F(x)), ...(sis ? [] : f.map((_, j) => F(+(i === j))))]);
      fi.forEach((s, k) => { s.replaceChildren(...A.map((_, i) => el('option', { value: i }, 'F' + (i + 1)))); s.value = [0, 1, 0, 1, 0][k]; }); pinta(''); }
    function haz(t, g) { hist.push([M, t]); M = M.map(f => f.slice()); g(M); pinta(''); }
    function pinta(e) {
      esc.replaceChildren(tabla(M.map(f => f.map(txt)), (i, j) => (j === n ? 'sep ' : '') + (j < n && (sis ? M[i].findIndex(x => x[0]) === j : i === j) && txt(M[i][j]) === '1' ? 'r' : '')));
      lista.replaceChildren(...hist.map(h => el('li', {}, h[1])));
      const I = M.every((f, i) => f.slice(0, n).every((x, j) => x[0] === +(i === j) && x[1] === 1)), z = M.some(f => f.slice(0, n).every(x => x[0] === 0));
      msg.textContent = e || (sis ? estado() : I ? `¡Listo en ${hist.length} pasos! A la derecha está la inversa de A.` : z ? 'Apareció una fila de ceros a la izquierda: A no es invertible.' : 'Objetivo: convertir el bloque izquierdo en la identidad.');
    }
    function estado() {
      if (M.some(f => f.slice(0, n).every(x => !x[0]) && f[n][0])) return 'Una fila dice 0 = c con c distinto de 0: el sistema no tiene solución.';
      const p = M.map(f => f.slice(0, n).findIndex(x => x[0])), nz = p.filter(c => c >= 0);
      const red = p.every((c, i) => c < 0 ? p.slice(i).every(k => k < 0) : (!i || p[i - 1] < c) && M.every((f, r) => txt(f[c]) === (r === i ? '1' : '0')));
      if (!red) return 'Objetivo: pivotes iguales a 1, con ceros arriba y abajo.';
      const nom = n === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
      if (nz.length === n) return `¡Listo en ${hist.length} pasos! Solución única: ` + nom.map((v, i) => `${v} = ${txt(M[i][n])}`).join(', ') + '.';
      return `¡Listo en ${hist.length} pasos! Infinitas soluciones. Incógnitas libres: ` + nom.filter((_, c) => !nz.includes(c)).join(', ') + '.';
    }
    const op = (b, ...h) => el('div', { class: 'barra' }, ...h, b);
    d.append(el('h5', {}, sis ? 'Laboratorio: resuelva el sistema por filas' : 'Laboratorio: operaciones elementales sobre [A | I]'), el('div', { class: 'barra' }, sel, el('button', { onclick: () => { if (hist.length) { M = hist.pop()[0]; pinta(''); } } }, '↶ Deshacer'), el('button', { onclick: ini }, 'Reiniciar')), esc, msg,
      op(el('button', { onclick: () => { const i = +fi[0].value, j = +fi[1].value; if (i === j) return pinta('Elija dos filas distintas.'); haz(`F${i + 1} ↔ F${j + 1}`, X => { [X[i], X[j]] = [X[j], X[i]]; }); } }, 'Intercambiar'), 'Tipo 1:', fi[0], '↔', fi[1]),
      op(el('button', { onclick: () => { const i = +fi[2].value, c = lee(c1.value); if (!c || !c[0]) return pinta('El factor debe ser un número distinto de cero, por ejemplo 1/2.'); haz(`F${i + 1} → (${txt(c)}) F${i + 1}`, X => { X[i] = X[i].map(x => mul(c, x)); }); } }, 'Multiplicar'), 'Tipo 2:', fi[2], '→', c1, '· la misma fila'),
      op(el('button', { onclick: () => { const i = +fi[3].value, j = +fi[4].value, c = lee(c2.value); if (i === j) return pinta('Elija dos filas distintas.'); if (!c) return pinta('Escriba un entero o una fracción, por ejemplo -2 o 3/4.'); haz(`F${i + 1} → F${i + 1} + (${txt(c)}) F${j + 1}`, X => { X[i] = X[i].map((x, k) => sum(x, mul(c, X[j][k]))); }); } }, 'Sumar múltiplo'), 'Tipo 3:', fi[3], '→ la misma fila +', c2, '·', fi[4]), lista);
    ini();
  }

  /* 4. Dos rectas en el plano */
  function rectas(d) {
    const v = { a: 2, b: -1, c: 3 }, W = 380, u = 30, NS = 'http://www.w3.org/2000/svg', inp = {}, out = {};
    const s = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = s('svg', { viewBox: `0 0 ${W} ${W}`, width: W, role: 'img', 'aria-label': 'Las dos rectas del sistema' });
    const P = (x, y) => [W / 2 + u * x, W / 2 - u * y], msg = el('div', { class: 'msg', 'aria-live': 'polite' }), ctl = el('div'), sis = el('p', { class: 'ec' });
    const linea = (p, q, a) => svg.append(s('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], ...a }));
    const recta = (a, b, c, at) => { const m = a * a + b * b, x = a * c / m, y = b * c / m, L = 20; linea(P(x - L * b, y + L * a), P(x + L * b, y - L * a), at); };
    const menos = t => ('' + t).replace(/-/g, '−');
    const ec = (a, b, c) => { const t = (k, n, ini) => !k ? '' : (k < 0 ? (ini ? '−' : ' − ') : ini ? '' : ' + ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + n; return ((t(a, 'x', true) + t(b, 'y', !a)) || '0') + ' = ' + menos(c); };
    function pinta() {
      svg.replaceChildren();
      for (let k = -6; k <= 6; k++) { const o = { stroke: 'currentColor', 'stroke-opacity': k ? .1 : .5 }; linea(P(k, -6), P(k, 6), o); linea(P(-6, k), P(6, k), o); }
      const { a, b, c } = v, D = b - 2 * a;
      recta(1, 2, 4, { stroke: '#257de0', 'stroke-width': 5 });
      if (a || b) recta(a, b, c, { stroke: '#f47230', 'stroke-width': 2.5 });
      sis.replaceChildren(el('span', { style: 'border-bottom:3px solid #257de0' }, 'x + 2y = 4'), el('span', { style: 'border-bottom:3px solid #f47230' }, ec(a, b, c)));
      let t;
      if (!a && !b) t = c ? 'La segunda ecuación dice 0 = ' + menos(c) + ': no hay solución.' : 'La segunda ecuación dice 0 = 0: no informa nada y quedan infinitas soluciones.';
      else if (D) { const x = F(4 * b - 2 * c, D), y = F(c - 4 * a, D), p = P(x[0] / x[1], y[0] / y[1]);
        const visto = p.every(z => z >= 0 && z <= W);
        svg.append(s('circle', { cx: p[0], cy: p[1], r: 6, fill: '#00b894', stroke: '#fff', 'stroke-width': 2 })); t = `Solución única: (${menos(txt(x))}, ${menos(txt(y))})` + (visto ? '.' : ', fuera del dibujo.'); }
      else t = c === 4 * a ? 'Las rectas coinciden: hay infinitas soluciones.' : 'Las rectas son paralelas: no hay solución.';
      msg.textContent = t;
      for (const k in v) { inp[k].value = v[k]; out[k].textContent = menos(v[k]); }
    }
    for (const k in v) { const m = k === 'c' ? 12 : 4; inp[k] = el('input', { type: 'range', min: -m, max: m, step: 1, 'aria-label': 'Coeficiente ' + k, oninput: e => { v[k] = +e.target.value; pinta(); } }); out[k] = el('span'); ctl.append(el('label', {}, k, inp[k], out[k])); }
    const pre = { 'Se cortan': [2, -1, 3], Paralelas: [2, 4, -4], Coinciden: [2, 4, 8] }, bar = el('div', { class: 'barra' });
    for (const n in pre) bar.append(el('button', { onclick: () => { [v.a, v.b, v.c] = pre[n]; pinta(); } }, n));
    d.append(el('h5', {}, 'Laboratorio: dos rectas, ax + by = c'), bar, sis, el('div', { class: 'escena' }, svg, ctl), msg); pinta();
  }
  /* 5. Vectores que se arrastran: suma, resta, producto por escalar y producto punto */
  function vectores(d) {
    const punto = d.dataset.modo === 'punto', W = 420, R = punto ? 5 : 6, T = punto ? 4 : 3, u = W / 2 / (R + .4), NS = 'http://www.w3.org/2000/svg';
    const ini = punto ? { a: [4, 1], b: [2, 3] } : { a: [3, 1], b: [1, 2] }, v = { a: ini.a.slice(), b: ini.b.slice() };
    let modo = punto ? 'punto' : 'suma', k = 2;
    const C = { a: '#257de0', b: '#f47230', r: '#00b894' };
    const s = (t, a, x) => { const e = document.createElementNS(NS, t); for (const q in a) e.setAttribute(q, a[q]); if (x) e.textContent = x; return e; };
    const svg = s('svg', { viewBox: `0 0 ${W} ${W}`, width: W, role: 'group', 'aria-label': 'Plano con los vectores a y b' });
    const fondo = s('g', {}), dib = s('g', {}), msg = el('div', { class: 'msg', 'aria-live': 'polite' });
    const P = p => [W / 2 + u * p[0], W / 2 - u * p[1]], num = x => ('' + +x.toFixed(2)).replace('-', '−'), par = x => x < 0 ? `(${num(x)})` : num(x);
    const vec = p => `(${num(p[0])}, ${num(p[1])})`;
    const linea = (g, p, q, a) => { const [x1, y1] = P(p), [x2, y2] = P(q); g.append(s('line', { x1, y1, x2, y2, ...a })); };
    for (let i = -R; i <= R; i++) { const o = { stroke: 'currentColor', 'stroke-opacity': i ? .1 : .5 }; linea(fondo, [i, -R], [i, R], o); linea(fondo, [-R, i], [R, i], o);
      if (i && i % 2 === 0) { const [x, y] = P([i, 0]), [X, Y] = P([0, i]), o2 = { fill: 'currentColor', 'fill-opacity': .6, 'font-size': 11 }; fondo.append(s('text', { x, y: y + 14, 'text-anchor': 'middle', ...o2 }, num(i)), s('text', { x: X - 6, y: Y + 4, 'text-anchor': 'end', ...o2 }, num(i))); } }
    function flecha(p, col, ancho, nombre) {
      const L = Math.hypot(...p); if (L < 1e-9) return;
      const [x, y] = P(p), c = p[0] / L, n = -p[1] / L, h = Math.min(13, L * u * .6), w = h * .42, bx = x - h * c, by = y - h * n;
      dib.append(s('line', { x1: W / 2, y1: W / 2, x2: bx, y2: by, stroke: col, 'stroke-width': ancho }), s('polygon', { points: `${x},${y} ${bx - w * n},${by + w * c} ${bx + w * n},${by - w * c}`, fill: col }));
      if (nombre) dib.append(s('text', { x: x + 16 * c, y: y + 16 * n + 5, 'text-anchor': c < -.3 ? 'end' : c > .3 ? 'start' : 'middle', fill: 'currentColor', 'font-size': 15, 'font-weight': 700 }, nombre));
    }
    const asa = {};
    for (const q of ['a', 'b']) {
      const g = asa[q] = s('circle', { r: 15, fill: C[q], 'fill-opacity': .18, stroke: C[q], 'stroke-opacity': .7, tabindex: 0, role: 'button', style: 'cursor:grab;touch-action:none' });
      const pon = (x, y) => { const z = t => Math.max(-T, Math.min(T, Math.round(t * 2) / 2)); v[q] = [z(x), z(y)]; pinta(); };
      g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); g.style.cursor = 'grabbing'; e.preventDefault(); g.focus({ preventScroll: true }); });
      g.addEventListener('pointermove', e => { if (!g.hasPointerCapture(e.pointerId)) return; const m = svg.getBoundingClientRect(), f = W / m.width; pon(((e.clientX - m.left) * f - W / 2) / u, (W / 2 - (e.clientY - m.top) * f) / u); });
      g.addEventListener('pointerup', () => { g.style.cursor = 'grab'; });
      g.addEventListener('keydown', e => { const t = { ArrowRight: [.5, 0], ArrowLeft: [-.5, 0], ArrowUp: [0, .5], ArrowDown: [0, -.5] }[e.key]; if (t) { e.preventDefault(); pon(v[q][0] + t[0], v[q][1] + t[1]); } });
    }
    const kin = el('input', { type: 'range', min: -2, max: 2, step: .5, 'aria-label': 'Escalar k', oninput: e => { k = +e.target.value; pinta(); } }), kt = el('span'), kl = el('label', {}, 'k', kin, kt);
    const lee = el('div'), M = { suma: 'Suma a + b', resta: 'Resta a − b', escalar: 'Producto k·a' }, bot = {}, bar = el('div', { class: 'barra' });
    if (!punto) for (const m in M) bar.append(bot[m] = el('button', { onclick: () => { modo = m; pinta(); } }, M[m]));
    bar.append(el('button', { onclick: () => { v.a = ini.a.slice(); v.b = ini.b.slice(); k = 2; pinta(); } }, 'Reiniciar'));
    function pinta() {
      dib.replaceChildren(); const { a, b } = v, g = { 'stroke-width': 1.8, 'stroke-dasharray': '6 4' };
      for (const m in bot) { bot[m].setAttribute('aria-pressed', m === modo); bot[m].style.borderColor = m === modo ? C.a : ''; bot[m].style.fontWeight = m === modo ? 700 : ''; }
      asa.b.style.display = modo === 'escalar' ? 'none' : ''; kl.style.display = modo === 'escalar' ? '' : 'none';
      let r, t;
      if (modo === 'suma') { r = [a[0] + b[0], a[1] + b[1]]; linea(dib, a, r, { stroke: C.b, ...g }); linea(dib, b, r, { stroke: C.a, ...g });
        t = `a + b = (${num(a[0])} + ${par(b[0])}, ${num(a[1])} + ${par(b[1])}) = `; }
      else if (modo === 'resta') { r = [a[0] - b[0], a[1] - b[1]]; linea(dib, b, a, { stroke: C.r, ...g }); t = `a − b = (${num(a[0])} − ${par(b[0])}, ${num(a[1])} − ${par(b[1])}) = `; }
      else if (modo === 'escalar') { r = [k * a[0], k * a[1]]; t = `k·a = ${num(k)}·${vec(a)} = `; }
      if (modo === 'punto') {
        const p = a[0] * b[0] + a[1] * b[1], nulo = !Math.hypot(...a) || !Math.hypot(...b);
        flecha(a, C.a, 4, 'a'); flecha(b, C.b, 4, 'b');
        msg.replaceChildren(`a·b = ${par(a[0])}·${par(b[0])} + ${par(a[1])}·${par(b[1])} = `, el('b', {}, num(p)), nulo ? ': uno de los vectores es nulo.' : a[0] * b[1] === a[1] * b[0] ? (p > 0 ? ': tienen el mismo sentido (ángulo de 0°).' : ': tienen sentidos opuestos (ángulo de 180°).') : p > 0 ? ': el ángulo es agudo.' : p < 0 ? ': el ángulo es obtuso.' : ': son perpendiculares.');
      } else {
        const N = { suma: 'a + b', resta: 'a − b', escalar: 'k·a' }[modo];
        flecha(r, C.r, modo === 'escalar' ? 8 : 4, r[0] === a[0] && r[1] === a[1] ? '' : N); flecha(a, C.a, 4, 'a'); if (modo !== 'escalar') flecha(b, C.b, 4, 'b');
        msg.replaceChildren(t, el('b', {}, vec(r)));
      }
      for (const q in asa) { const [x, y] = P(v[q]); asa[q].setAttribute('cx', x); asa[q].setAttribute('cy', y); asa[q].setAttribute('aria-label', `Punta de ${q}, en ${vec(v[q])}. Muévala con las flechas del teclado.`); }
      kin.value = k; kt.textContent = num(k);
      lee.replaceChildren(el('p', { style: `margin:0;border-bottom:3px solid ${C.a}` }, 'a = ' + vec(a)), ...(modo === 'escalar' ? [] : [el('p', { style: `margin:.5rem 0 0;border-bottom:3px solid ${C.b}` }, 'b = ' + vec(b))]), el('p', { style: 'height:.6rem;margin:0' }));
    }
    svg.append(fondo, dib, asa.b, asa.a);
    d.append(el('h5', {}, punto ? 'Laboratorio: producto punto y ángulo' : 'Laboratorio: operaciones con vectores'), bar, el('p', { style: 'margin:0 0 .5rem;font-size:.88rem' }, 'Arrastre los círculos para mover las puntas de los vectores.'), el('div', { class: 'escena' }, svg, el('div', { style: 'min-width:8rem' }, lee, kl)), msg); pinta();
  }
  function arranca() { const w = { 'lab-producto': producto, 'lab-transformacion': transformacion, 'lab-filas': filas, 'lab-sistema': filas, 'lab-rectas': rectas, 'lab-vectores': vectores };
    for (const c in w) document.querySelectorAll('.' + c).forEach(d => { if (d.dataset.listo) return; d.dataset.listo = 1; d.replaceChildren(); d.classList.add('lab'); w[c](d); }); }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', arranca) : arranca();
})();

/* Marca las fórmulas en línea que no caben en su párrafo (ver .desborda en matrices.css) */
(function () {
  function revisar() {
    document.querySelectorAll('article mjx-container:not([display="true"])').forEach(m => {
      const p = m.closest('p, li, td, dd');
      m.classList.remove('desborda');
      if (p && p.clientWidth && m.getBoundingClientRect().width > p.clientWidth) m.classList.add('desborda');
    });
  }
  window.addEventListener('load', () => {
    const mj = window.MathJax && window.MathJax.startup;
    (mj && mj.promise ? mj.promise : Promise.resolve()).then(revisar);
    document.addEventListener('toggle', revisar, true);   // al abrir una solución
    let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(revisar, 200); });
  });
})();
