// =============================================================
//  El Atlas · Vínculos — CHART 35 «El perfil de la sociabilidad en cada región»
// =============================================================
//
// Tabla síntesis de la nota: ocho indicadores, uno por columna, y una fila por región (o por
// país). Es un clon de 04-intolerancia/perfil-tabla.js (la tabla «El perfil del racismo en cada
// región») y conserva su criterio: cada celda trae el VALOR y un nivel cualitativo, y lo que
// pinta la celda es el nivel, porque las ocho columnas están en escalas que no se comparan
// (comidas por semana, dos índices centrados en cero, una escala de 1 a 9 y cuatro porcentajes).
//
// Niveles (igual que en el N°4):
//   · Regiones → posición entre las regiones que tienen dato en esa columna.
//   · Países   → cortes fijos, los quintiles de todos los países con dato en la columna, así el
//                nivel de un país no cambia según con quién se lo compare.
// En las ocho columnas "alto" quiere decir más de lo que mide la columna.
//
// Diferencias con el original: una región necesita al menos dos países para tener celda, los
// encabezados son cortos y su definición va en el tooltip, el estado viaja en la URL y el CSV
// trae todas las regiones y todos los países.
//
// Inputs (data-sintesis.js): SN_META, SN_REG, SN_PAIS, SN_REGION_DE.
// State (state[35]): vista ('regiones'|'paises'), selected[], orden, ordenAsc.

const SN_NS = 'http://www.w3.org/2000/svg';
const sn_ns = (t) => document.createElementNS(SN_NS, t);

const SN_NIVELES = ['bajo', 'mediobajo', 'medio', 'medioalto', 'alto'];
const SN_COLORES = ['#F4E4CE', '#E8B98C', '#D98E5B', '#B85A2C', '#7A3418'];
const SN_TINTA   = ['#2E2A25', '#2E2A25', '#2E2A25', '#FBF8F1', '#FBF8F1'];
const SN_BG = '#FBF8F1';
const SN_INK = '#3A3530', SN_SOFT = '#7A6E62', SN_LATAM = '#8B3F1E';
const SN_FONT = '"Source Sans 3", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const SN_MIN_N = 2;                       // países que necesita una región para tener celda
// El Caribe queda afuera de la tabla: solo llega a dos países en dos de las ocho columnas.
const SN_REGIONES = SN_META.regiones.filter(r => r !== 'Caribbean');
const SN_COD = { 'Latin America': 'XLA', 'North America, Australia & New Zealand': 'XNA', 'Western Europe': 'XWE',
  'Eastern Europe & Central Asia': 'XEE', 'East Asia': 'XEA', 'Southeast Asia': 'XSE', 'South Asia': 'XSA',
  'Middle East & North Africa': 'XME', 'Sub-Saharan Africa': 'XSS', 'Caribbean': 'XCA' };
// Países de entrada en la vista de países: cinco latinoamericanos y cinco referencias, todos con
// dato en siete u ocho columnas.
const SN_DEFAULT_PAISES = ['ARG', 'BRA', 'CHL', 'COL', 'MEX', 'USA', 'ESP', 'DEU', 'JPN', 'TUR'];
const SN_SRC_LAYOUT = { ratio: 0.82, escala: 0.89 };
let sn_urlLista = false;

// ---------------- helpers ----------------
function sn_lang() { return (typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'es'; }
function sn_t(k) { return (typeof t === 'function') ? t(k) : k; }
function sn_isMobile() {
  return (typeof isMobileViewport === 'function') ? isMobileViewport()
    : (window.innerWidth || document.documentElement.clientWidth) < 768;
}
function sn_measure(txt, fs, w) {
  if (!sn_measure._c) sn_measure._c = document.createElement('canvas').getContext('2d');
  sn_measure._c.font = (w || 400) + ' ' + fs + 'px "Source Sans 3", system-ui, sans-serif';
  return sn_measure._c.measureText(txt).width;
}
function sn_wrap(txt, ancho, fs, peso) {
  const out = []; let cur = '';
  String(txt).split(' ').forEach(p => {
    const t2 = cur ? cur + ' ' + p : p;
    if (sn_measure(t2, fs, peso || 500) > ancho && cur) { out.push(cur); cur = p; } else cur = t2;
  });
  if (cur) out.push(cur);
  return out;
}
// Valor en el idioma de la página. Los dos índices centrados en cero llevan signo.
function sn_fmt(v, c, dec) {
  const d = (dec == null) ? c.dec : dec;
  const loc = sn_lang() === 'en' ? 'en-US' : 'es-AR';
  const abs = Math.abs(v).toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d });
  const cero = Number(Math.abs(v).toFixed(d)) === 0;
  const signo = cero ? '' : (v < 0 ? '−' : (c.signo ? '+' : ''));
  return signo + abs + c.uni;
}
function sn_colCorto(c) { return sn_t('c35-col-' + c.k); }
function sn_regLabel(r) { return sn_t('reg.' + r); }
function sn_paisLabel(iso, lang) {
  const L = lang || sn_lang();
  if (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[iso]) return COUNTRY_NAMES[iso][L] || COUNTRY_NAMES[iso].en || iso;
  return iso;
}
function sn_normalizar(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

// ---------------- datos ----------------
// Cada fila: { id, label, latam, celdas: {col: {v, n}} }.
// Con promedio se usan los valores que vienen calculados en SN_REG; la mediana se saca acá, de los
// mismos países. stat: 'mean' | 'median' (por defecto, el que eligió el lector).
function sn_stat() { return (state[35] && state[35].stat === 'median') ? 'median' : 'mean'; }
function sn_mediana(vs) {
  const o = vs.slice().sort((a, b) => a - b), m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
}
function sn_filaRegion(r, stat) {
  const celdas = {}, med = (stat || sn_stat()) === 'median';
  SN_META.cols.forEach(c => {
    const d = SN_REG[r] ? SN_REG[r][c.k] : null;
    if (!d || d[1] < SN_MIN_N) return;
    if (!med) { celdas[c.k] = { v: d[0], n: d[1] }; return; }
    const vs = Object.keys(SN_PAIS).filter(i => SN_REGION_DE[i] === r && SN_PAIS[i][c.k] != null).map(i => SN_PAIS[i][c.k]);
    if (vs.length >= SN_MIN_N) celdas[c.k] = { v: sn_mediana(vs), n: vs.length };
  });
  return { id: r, label: sn_regLabel(r), latam: r === 'Latin America', celdas: celdas };
}
function sn_filaPais(iso) {
  const celdas = {};
  SN_META.cols.forEach(c => {
    const v = SN_PAIS[iso][c.k];
    if (v != null) celdas[c.k] = { v: v, n: 1 };
  });
  return { id: iso, label: sn_paisLabel(iso), latam: SN_REGION_DE[iso] === 'Latin America', celdas: celdas };
}
function sn_filas() {
  const s = state[35];
  if (s.vista === 'paises') return (s.selected || []).filter(i => SN_PAIS[i]).map(sn_filaPais);
  return SN_REGIONES.filter(r => SN_REG[r]).map(r => sn_filaRegion(r));
}
let SN_CORTES = null;
function sn_cuantil(ordenados, p) {
  if (!ordenados.length) return null;
  const i = (ordenados.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
  return lo === hi ? ordenados[lo] : ordenados[lo] + (ordenados[hi] - ordenados[lo]) * (i - lo);
}
function sn_cortes() {
  if (SN_CORTES) return SN_CORTES;
  SN_CORTES = {};
  const isos = Object.keys(SN_PAIS);
  SN_META.cols.forEach(c => {
    const vs = isos.filter(i => SN_PAIS[i][c.k] != null).map(i => SN_PAIS[i][c.k]).sort((a, b) => a - b);
    SN_CORTES[c.k] = { n: vs.length, q: [0.2, 0.4, 0.6, 0.8].map(p => sn_cuantil(vs, p)) };
  });
  return SN_CORTES;
}
function sn_key(id, col) { return id + ' ' + col; }
// esPaises: cortes fijos entre todos los países. Si no, posición entre las filas (las regiones).
function sn_niveles(filas, esPaises) {
  const out = {};
  if (esPaises) {
    const cortes = sn_cortes();
    SN_META.cols.forEach(c => {
      const q = cortes[c.k].q;
      if (!q.length || q[0] === null) return;
      filas.forEach(f => {
        const celda = f.celdas[c.k];
        if (!celda) return;
        let k = 0;
        while (k < q.length && celda.v >= q[k]) k++;   // 0 = bajo … 4 = alto
        out[sn_key(f.id, c.k)] = k;
      });
    });
    return out;
  }
  SN_META.cols.forEach(c => {
    const vs = filas.filter(f => f.celdas[c.k]).map(f => ({ id: f.id, v: f.celdas[c.k].v }));
    vs.sort((a, b) => a.v - b.v);
    const n = vs.length;
    vs.forEach((x, i) => { out[sn_key(x.id, c.k)] = Math.min(4, Math.floor((n > 1 ? (i + 0.5) / n : 0.5) * 5)); });
  });
  return out;
}
function sn_ordenar(filas) {
  const s = state[35], c = s.orden;
  if (!c) return filas;
  const dir = s.ordenAsc ? 1 : -1;
  // Las filas sin dato en la columna van siempre al final.
  return filas.slice().sort((a, b) => {
    const va = a.celdas[c], vb = b.celdas[c];
    if (!va && !vb) return 0;
    if (!va) return 1;
    if (!vb) return -1;
    return dir * (va.v - vb.v);
  });
}
function sn_defaultPaises() { return SN_DEFAULT_PAISES.filter(i => SN_PAIS[i]); }
function sn_esDefault() {
  const s = state[35];
  return s.vista === 'regiones' && s.orden === SN_META.cols[0].k && !s.ordenAsc && sn_stat() === 'mean';
}

// ---------------- alto del lienzo en los formatos de PNG ----------------
// El recuadro que le queda a la tabla depende de cuántos renglones ocupen título, subtítulo y
// nota (misma cuenta que pt_pngVbH de puntos.js).
function sn_pngVbH(fmt, W) {
  const F = (typeof PNG_FORMATS !== 'undefined') ? PNG_FORMATS[fmt] : null;
  if (!F) return 910;
  if (fmt !== 'square' && fmt !== 'newsletter' && fmt !== 'mobile') return F.vbH;
  const fallback = fmt === 'square' ? 880 : fmt === 'newsletter' ? 840 : F.vbH;
  try {
    const padX = fmt === 'square' ? 42 : 32;
    const innerW = F.nominalW - 2 * padX;
    const ctx = document.createElement('canvas').getContext('2d');
    const lines = (text, font, maxW) => {
      if (!text) return 0;
      ctx.font = font;
      let n = 1, cur = '';
      String(text).split(/\s+/).forEach(w => {
        const t2 = cur ? cur + ' ' + w : w;
        if (cur && ctx.measureText(t2).width > maxW) { n++; cur = w; } else cur = t2;
      });
      return n;
    };
    const h2 = document.querySelector('.chart-block[data-chart="35"] .chart-title');
    const tl = lines(h2 ? h2.textContent.trim() : '', '700 52px "Source Serif 4", Georgia, serif', innerW);
    const sl = lines(sn_t('c35-subtitle-png'), (window.__atlasPngSubtitleUpright ? '400' : 'italic') + ' 32px "Source Serif 4", Georgia, serif', innerW);
    const at = document.querySelector('.footer a.attribution');
    let attribW = 0;
    if (at) {
      const partes = at.textContent.split('·').map(x => x.trim()).filter(Boolean);
      ctx.font = '700 34px "Source Sans 3", -apple-system, sans-serif';
      attribW = ctx.measureText(partes[0] || '').width;
      ctx.font = '600 27px "Source Sans 3", -apple-system, sans-serif';
      attribW = Math.max(attribW, ctx.measureText(partes.slice(1).join(' · ')).width);
    }
    const srcSize = Math.round(18 * SN_SRC_LAYOUT.escala), srcLineH = Math.round(24 * SN_SRC_LAYOUT.escala);
    const srcMax = Math.min(innerW * SN_SRC_LAYOUT.ratio, innerW - attribW - 30);
    const nl = lines(sn_t('c35-sources-png'), '400 ' + srcSize + 'px "Source Sans 3", -apple-system, sans-serif', srcMax);
    const above = 36 + tl * 64 + (sl ? 6 + sl * 42 : 0) + (fmt === 'mobile' ? 12 : 28);
    const below = 32 + (nl ? (nl - 1) * srcLineH + 39 : 39) + 24;
    const vbH = Math.round(W * (F.nominalH - above - below) / innerW);
    return (vbH > 420 && vbH < 1500) ? vbH : fallback;
  } catch (e) { return fallback; }
}

// ---------------- dibujo ----------------
function drawSintesis() {
  const svg = document.getElementById('chart35');
  if (!svg || typeof SN_META === 'undefined') return;
  svg.innerHTML = '';
  sn_updateTextos();
  // El título va antes de medir el lienzo: el alto del PNG depende de cuántos renglones ocupa.
  if (typeof atlasSetHeading === 'function') atlasSetHeading(35, sn_esDefault(), { title: 'c35-title',
    titleNeutral: state[35].vista === 'paises' ? 'c35-title-neutral-paises' : 'c35-title-neutral' });

  const fmtPng = (typeof getActivePngFormat === 'function') ? getActivePngFormat() : null;
  const bigPng = fmtPng === 'square' || fmtPng === 'newsletter' || fmtPng === 'mobile';
  const mobile = !fmtPng && sn_isMobile();
  const big = bigPng;
  if (typeof applyFormatWrapper === 'function') applyFormatWrapper(svg, fmtPng);

  // En el celular ocho columnas no dejan lugar para la palabra del nivel: la celda lleva solo el
  // valor (el color sigue diciendo la posición y el toque abre el detalle), los encabezados son
  // la versión corta y el lienzo es más angosto para que el texto se dibuje más grande.
  const soloValor = mobile;
  const S = bigPng ? { fila: 23, valor: 22, nivel: 18, head: 19, n: 17 }
          : mobile ? { fila: 15.5, valor: 17, nivel: 17, head: 13, n: 12.5 }
                   : { fila: 13, valor: 14, nivel: 11.5, head: 12, n: 10.5 };
  const colTxt = (c) => { const k = 'c35-colm-' + c.k, v = sn_t(k); return (mobile && v !== k) ? v : sn_colCorto(c); };

  const esPaises = state[35].vista === 'paises';
  const filas = sn_ordenar(sn_filas());
  const niveles = sn_niveles(filas, esPaises);
  const cols = SN_META.cols;
  const W = (fmtPng && typeof PNG_FORMATS !== 'undefined' && PNG_FORMATS[fmtPng]) ? PNG_FORMATS[fmtPng].vbW : (mobile ? 680 : 1100);
  if (!filas.length) {
    svg.setAttribute('viewBox', '0 0 ' + W + ' 90');
    const v = sn_ns('text');
    v.setAttribute('x', 8); v.setAttribute('y', 46);
    v.setAttribute('font-family', SN_FONT); v.style.fontSize = (big ? 24 : 14) + 'px'; v.setAttribute('fill', SN_SOFT);
    v.textContent = sn_t('c35-vacio');
    svg.appendChild(v);
    if (!fmtPng && sn_urlLista) sn_syncUrl();
    return;
  }

  // Columna de nombres: hasta dos renglones, con tope de ancho (ocho columnas necesitan el resto).
  const topeLbl = W * (big ? 0.21 : 0.2);
  const lineasFila = {}; let maxLbl = 0;
  filas.forEach(f => {
    lineasFila[f.id] = sn_wrap(f.label, topeLbl, S.fila, 700);
    lineasFila[f.id].forEach(l => { maxLbl = Math.max(maxLbl, sn_measure(l, S.fila, 700)); });
  });
  const M = { top: 0, right: big ? 8 : 10, left: Math.ceil(maxLbl) + (big ? 18 : 14), bottom: big ? 78 : (mobile ? 64 : 54) };
  const nC = cols.length;
  const cellW = (W - M.left - M.right) / nC;

  // La palabra del nivel y los encabezados se achican lo necesario para entrar en la celda.
  if (soloValor) {
    let maxVal = 0;
    filas.forEach(f => cols.forEach(c => { if (f.celdas[c.k]) maxVal = Math.max(maxVal, sn_measure(sn_fmt(f.celdas[c.k].v, c), S.nivel, 600)); }));
    if (maxVal > cellW - 8) S.nivel = S.nivel * (cellW - 8) / maxVal;
  } else {
    let maxNiv = 0;
    SN_NIVELES.forEach(nv => { maxNiv = Math.max(maxNiv, sn_measure(sn_t('c35-niv-' + nv), S.valor, 600)); });
    if (maxNiv > cellW - 12) S.valor = S.valor * (cellW - 12) / maxNiv;
    S.nivel = Math.min(S.nivel, S.valor * 0.86);
  }
  let maxPal = 0;
  cols.forEach(c => colTxt(c).split(' ').forEach(p => { maxPal = Math.max(maxPal, sn_measure(p, S.head, 700)); }));
  if (maxPal > cellW - 6) S.head = S.head * (cellW - 6) / maxPal;
  const lineasHead = cols.map(c => sn_wrap(colTxt(c), cellW - 6, S.head, 700));
  const maxLineas = Math.max.apply(null, lineasHead.map(l => l.length));
  M.top = Math.ceil(maxLineas * S.head * 1.22) + (big ? 26 : 18);

  let cellH, H;
  if (fmtPng) {
    H = sn_pngVbH(fmtPng, W);
    cellH = Math.min(big ? 96 : 60, (H - M.top - M.bottom) / filas.length);
    const k = Math.min(1, cellH / (S.valor * 2.5));
    if (k < 1) { S.valor = Math.max(9, S.valor * k); S.nivel = Math.max(7, S.nivel * k); S.fila = Math.max(9, S.fila * k); }
  } else {
    cellH = soloValor ? 48 : Math.max(big ? 58 : 42, S.valor * 2.6);
    H = M.top + filas.length * cellH + M.bottom;
  }
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.round(H));
  // En el PNG la tabla puede ser más baja que el lienzo: se centra en el alto que sobra.
  const dy = fmtPng ? Math.max(0, (H - M.top - M.bottom - filas.length * cellH) / 2) : 0;
  const top = M.top + dy;

  // ---- Encabezados: un clic ordena por la columna.
  cols.forEach((c, j) => {
    const x = M.left + j * cellW + cellW / 2;
    const lineas = lineasHead[j];
    const esOrden = (state[35].orden === c.k);
    const g = sn_ns('g');
    g.setAttribute('data-sn-col', c.k);
    lineas.forEach((ln, i) => {
      const tx = sn_ns('text');
      tx.setAttribute('x', x);
      tx.setAttribute('y', top - (big ? 16 : 11) - (lineas.length - 1 - i) * S.head * 1.22);
      tx.setAttribute('text-anchor', 'middle');
      tx.setAttribute('font-family', SN_FONT);
      tx.style.fontSize = S.head + 'px';
      tx.setAttribute('font-weight', esOrden ? 700 : 600);
      tx.setAttribute('fill', (esOrden && !fmtPng) ? SN_LATAM : SN_SOFT);
      tx.textContent = ln + (esOrden && i === lineas.length - 1 && !fmtPng ? (state[35].ordenAsc ? ' ▲' : ' ▼') : '');
      g.appendChild(tx);
    });
    if (!fmtPng) {
      // Zona de clic: toda la cabecera de la columna, no solo las letras.
      const hit = sn_ns('rect');
      hit.setAttribute('x', M.left + j * cellW); hit.setAttribute('y', 0);
      hit.setAttribute('width', cellW); hit.setAttribute('height', top);
      hit.setAttribute('fill', 'transparent'); hit.style.cursor = 'pointer';
      hit.addEventListener('click', (ev) => { ev.stopPropagation(); sn_ordenarPor(c.k); });
      const tip = sn_ns('title'); tip.textContent = sn_t('c35-def-' + c.k);
      hit.appendChild(tip);
      g.appendChild(hit);
    }
    svg.appendChild(g);
  });

  // ---- Filas
  filas.forEach((f, i) => {
    const y = top + i * cellH;
    const ls = lineasFila[f.id];
    const y0 = y + cellH / 2 - (ls.length - 1) * S.fila * 0.58;
    ls.forEach((l, li) => {
      const lbl = sn_ns('text');
      lbl.setAttribute('x', M.left - (big ? 12 : 9));
      lbl.setAttribute('y', y0 + li * S.fila * 1.16);
      lbl.setAttribute('text-anchor', 'end');
      lbl.setAttribute('dominant-baseline', 'central');
      lbl.setAttribute('font-family', SN_FONT);
      lbl.style.fontSize = S.fila + 'px';
      lbl.setAttribute('font-weight', f.latam ? 700 : 600);
      lbl.setAttribute('fill', f.latam ? SN_LATAM : SN_INK);
      lbl.textContent = l;
      svg.appendChild(lbl);
    });

    cols.forEach((c, j) => {
      const x = M.left + j * cellW;
      const celda = f.celdas[c.k];
      const rect = sn_ns('rect');
      rect.setAttribute('x', x); rect.setAttribute('y', y);
      rect.setAttribute('width', cellW); rect.setAttribute('height', cellH);
      rect.setAttribute('stroke', SN_BG); rect.setAttribute('stroke-width', big ? 3 : 2);
      rect.setAttribute('data-sn-celda', f.id + '|' + c.k);
      if (!celda) {
        rect.setAttribute('fill', '#F0EBDF');
        svg.appendChild(rect);
        const sd = sn_ns('text');
        sd.setAttribute('x', x + cellW / 2); sd.setAttribute('y', y + cellH / 2);
        sd.setAttribute('text-anchor', 'middle'); sd.setAttribute('dominant-baseline', 'central');
        sd.setAttribute('font-family', SN_FONT);
        sd.style.fontSize = S.nivel + 'px'; sd.setAttribute('fill', '#A99F8F');
        sd.style.pointerEvents = 'none';
        sd.textContent = sn_t('c35-nodata');
        svg.appendChild(sd);
        if (!fmtPng) {
          const mostrarSd = (ev) => sn_tooltip(ev, f, c, null, null);
          rect.addEventListener('mouseenter', mostrarSd);
          rect.addEventListener('click', (ev) => { ev.stopPropagation(); mostrarSd(ev); });
          rect.addEventListener('mousemove', sn_posTooltip);
          rect.addEventListener('mouseleave', sn_hideTooltip);
        }
        return;
      }
      const niv = niveles[sn_key(f.id, c.k)];
      rect.setAttribute('fill', SN_COLORES[niv]);
      if (!fmtPng) {
        rect.style.cursor = 'pointer';
        const mostrar = (ev) => sn_tooltip(ev, f, c, celda, niv);
        rect.addEventListener('mouseenter', mostrar);
        rect.addEventListener('click', (ev) => { ev.stopPropagation(); mostrar(ev); });
        rect.addEventListener('mousemove', sn_posTooltip);
        rect.addEventListener('mouseleave', sn_hideTooltip);
      }
      svg.appendChild(rect);

      if (soloValor) {
        const v1 = sn_ns('text');
        v1.setAttribute('x', x + cellW / 2); v1.setAttribute('y', y + cellH / 2);
        v1.setAttribute('text-anchor', 'middle'); v1.setAttribute('dominant-baseline', 'central');
        v1.setAttribute('font-family', SN_FONT);
        v1.style.fontSize = S.nivel + 'px';
        v1.setAttribute('font-weight', 600);
        v1.setAttribute('fill', SN_TINTA[niv]);
        v1.style.pointerEvents = 'none';
        v1.textContent = sn_fmt(celda.v, c);
        svg.appendChild(v1);
        return;
      }
      // Jerarquía de la celda (la del N°4): primero el nivel y debajo el valor, más chico.
      const niveltx = sn_ns('text');
      niveltx.setAttribute('x', x + cellW / 2); niveltx.setAttribute('y', y + cellH * 0.37);
      niveltx.setAttribute('text-anchor', 'middle'); niveltx.setAttribute('dominant-baseline', 'central');
      niveltx.setAttribute('font-family', SN_FONT);
      niveltx.style.fontSize = S.valor + 'px';
      niveltx.setAttribute('font-weight', 600);
      niveltx.setAttribute('fill', SN_TINTA[niv]);
      niveltx.style.pointerEvents = 'none';
      niveltx.textContent = sn_t('c35-niv-' + SN_NIVELES[niv]);
      svg.appendChild(niveltx);

      const val = sn_ns('text');
      val.setAttribute('x', x + cellW / 2); val.setAttribute('y', y + cellH * 0.71);
      val.setAttribute('text-anchor', 'middle'); val.setAttribute('dominant-baseline', 'central');
      val.setAttribute('font-family', SN_FONT);
      val.style.fontSize = S.nivel + 'px';
      val.setAttribute('font-weight', 500);
      val.setAttribute('fill', SN_TINTA[niv]);
      val.setAttribute('fill-opacity', 0.9);
      val.style.pointerEvents = 'none';
      val.textContent = sn_fmt(celda.v, c);
      svg.appendChild(val);
    });
  });

  sn_leyenda(svg, M, top + filas.length * cellH + (big ? 36 : (mobile ? 30 : 25)), S, big, esPaises, mobile ? Math.min(96, (W - M.left - M.right) / 5) : 0);
  if (!fmtPng && sn_urlLista) sn_syncUrl();
}

function sn_leyenda(svg, M, y, S, big, esPaises, anchoMuestra) {
  const swW = anchoMuestra || (big ? 104 : 70), swH = big ? 13 : 10;
  const x0 = M.left;
  const tit = sn_ns('text');
  tit.setAttribute('x', x0); tit.setAttribute('y', y - (big ? 10 : 7));
  tit.setAttribute('font-family', SN_FONT);
  tit.style.fontSize = S.n + 'px'; tit.setAttribute('fill', SN_SOFT); tit.setAttribute('font-weight', 600);
  tit.textContent = sn_t(esPaises ? 'c35-legend-paises' : 'c35-legend-reg');
  svg.appendChild(tit);
  SN_NIVELES.forEach((nv, i) => {
    const sw = sn_ns('rect');
    sw.setAttribute('x', x0 + i * swW); sw.setAttribute('y', y);
    sw.setAttribute('width', swW); sw.setAttribute('height', swH);
    sw.setAttribute('fill', SN_COLORES[i]);
    svg.appendChild(sw);
    const lb = sn_ns('text');
    lb.setAttribute('x', x0 + i * swW + swW / 2); lb.setAttribute('y', y + swH + (big ? 20 : S.n * 1.25));
    lb.setAttribute('text-anchor', 'middle');
    lb.setAttribute('font-family', SN_FONT);
    lb.style.fontSize = S.n + 'px'; lb.setAttribute('fill', SN_SOFT);
    lb.textContent = sn_t('c35-niv-' + nv);
    svg.appendChild(lb);
  });
}

// ---------------- tooltip ----------------
function sn_tooltip(ev, fila, col, celda, niv) {
  const tt = document.getElementById('tooltip35');
  if (!tt) return;
  const esPaises = state[35].vista === 'paises';
  const row = (k, v, fuerte) => '<div class="tt-row' + (fuerte ? ' tt-row-strong' : '') + '"><span>' + k + '</span><span style="white-space:nowrap">' + v + '</span></div>';
  let h = '<strong>' + fila.label + '</strong><div class="tt-sub" style="max-width:250px;white-space:normal">' + sn_t('c35-def-' + col.k) + '</div>';
  if (celda) {
    h += row(sn_t(esPaises ? 'c35-tt-valor' : 'c35-tt-' + sn_stat()), sn_fmt(celda.v, col, col.uni === '%' ? 1 : col.dec), true)
      + row(sn_t('c35-tt-nivel'), sn_t('c35-niv-' + SN_NIVELES[niv]));
    if (!esPaises) h += row(sn_t('c35-tt-n'), celda.n);
  } else {
    const d = (!esPaises && SN_REG[fila.id]) ? SN_REG[fila.id][col.k] : null;
    h += row(sn_t('c35-tt-valor'), sn_t('c35-nodata'), true);
    if (!esPaises) h += row(sn_t('c35-tt-n'), d ? d[1] : 0);
  }
  h += row(sn_t('c35-tt-anio'), col.periodo);
  tt.innerHTML = h;
  tt.style.display = 'block'; tt.style.opacity = '1';
  sn_posTooltip(ev);
}
function sn_posTooltip(ev) {
  const tt = document.getElementById('tooltip35');
  if (!tt || !tt.parentElement) return;
  const wrap = tt.parentElement.getBoundingClientRect();
  const cx = (typeof evClientX === 'function') ? evClientX(ev) : ev.clientX;
  const cy = (typeof evClientY === 'function') ? evClientY(ev) : ev.clientY;
  const x = cx - wrap.left, y = cy - wrap.top;
  let px = x + 14, py = y - tt.offsetHeight - 8;
  if (px + tt.offsetWidth > wrap.width) px = Math.max(0, x - tt.offsetWidth - 14);
  if (py < 0) py = y + 18;
  tt.style.left = px + 'px'; tt.style.top = py + 'px';
}
function sn_hideTooltip() { const tt = document.getElementById('tooltip35'); if (tt) tt.style.opacity = '0'; }

// ---------------- textos ----------------
function sn_updateTextos() {
  const bloque = document.querySelector('.chart-block[data-chart="35"]');
  if (!bloque) return;
  // El texto custom del editor manda: subtítulo y nota dinámicos solo si no se customizaron en ?nl=1.
  const ae = (window.AtlasEditor && window.AtlasEditor.getConfig) ? window.AtlasEditor.getConfig() : null;
  const aeLang = (ae && ae.lang) || sn_lang();
  const tx = (ae && ae.texts && ae.texts[aeLang]) || {};
  const esPaises = state[35].vista === 'paises';
  const sub = bloque.querySelector('.chart-subtitle');
  if (sub && !(tx.subtitle || '').trim()) sub.textContent = sn_t(esPaises ? 'c35-subtitle-paises' : sn_stat() === 'median' ? 'c35-subtitle-reg-median' : 'c35-subtitle-reg');
  if (!(tx.caption || '').trim()) {
    const nota = sn_t(esPaises ? 'c35-sources-paises' : 'c35-sources-reg');
    document.querySelectorAll('[data-i18n="c35-sources"]').forEach(el => { el.innerHTML = nota; });
  }
}

// ---------------- URL (todo o nada) ----------------
function sn_syncUrl() {
  if (typeof atlasSyncUrlTodoONada !== 'function') return;
  const s = state[35];
  atlasSyncUrlTodoONada(
    { vista: s.vista, estadistico: sn_stat() === 'median' ? 'mediana' : 'promedio', orden: s.orden + (s.ordenAsc ? '-asc' : ''), paises: s.selected.slice().sort().join('~') || '-' },
    { vista: 'regiones', estadistico: 'promedio', orden: SN_META.cols[0].k, paises: sn_defaultPaises().sort().join('~') });
}

// ---------------- controles ----------------
function sn_ordenarPor(col) {
  const s = state[35];
  if (s.orden === col) s.ordenAsc = !s.ordenAsc;
  else { s.orden = col; s.ordenAsc = false; }
  sn_hideTooltip();
  drawSintesis();
}
function sn_setVista(v) {
  const s = state[35];
  s.vista = v === 'paises' ? 'paises' : 'regiones';
  // El orden vuelve al de entrada: ordenar por una columna en regiones no significa lo mismo
  // que en países.
  s.orden = SN_META.cols[0].k;
  s.ordenAsc = false;
  const box = document.getElementById('sn-vista');
  if (box) box.querySelectorAll('button[data-vista]').forEach(b => {
    const on = b.getAttribute('data-vista') === s.vista;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  sn_syncPicker();
  sn_renderChips();
  sn_hideTooltip();
  drawSintesis();
}
function sn_setStat(v) {
  state[35].stat = v === 'median' ? 'median' : 'mean';
  document.querySelectorAll('#sn-stat button').forEach(b => {
    const on = b.dataset.stat === state[35].stat;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  sn_hideTooltip();
  drawSintesis();
}
function setupSintesisStat() {
  document.querySelectorAll('#sn-stat button').forEach(b => b.addEventListener('click', () => sn_setStat(b.dataset.stat)));
}
function setupSintesisVista() {
  const box = document.getElementById('sn-vista');
  if (!box) return;
  box.querySelectorAll('button[data-vista]').forEach(b => {
    b.addEventListener('click', () => sn_setVista(b.getAttribute('data-vista')));
  });
}
// El buscador y los chips son de la vista de países: en regiones las filas son las nueve regiones.
// Van dentro de #sn-paises, que también contiene el botón Limpiar que agrega lib/utils.js.
function sn_syncPicker() {
  const el = document.getElementById('sn-paises');
  if (el) el.style.display = state[35].vista === 'paises' ? '' : 'none';
  // El estadístico agrega países dentro de una región: en la vista de países no hay nada que agregar.
  const st = document.getElementById('sn-stat-group');
  if (st) st.style.display = state[35].vista === 'paises' ? 'none' : '';
}
function sn_toggle(iso) {
  const s = state[35], i = s.selected.indexOf(iso);
  if (i >= 0) s.selected.splice(i, 1); else if (SN_PAIS[iso]) s.selected.push(iso);
  sn_renderChips(); drawSintesis();
}
function sn_renderChips() {
  const cont = document.getElementById('sn-selected-chips');
  if (!cont) return;
  cont.innerHTML = '';
  (state[35].selected || []).forEach(iso => {
    const chip = document.createElement('span');
    chip.className = 'm-selected-chip';
    const reg = SN_REGION_DE[iso];
    chip.style.background = (typeof REGION_COLORS !== 'undefined' && REGION_COLORS[reg]) || '#8A8579';
    chip.appendChild(document.createTextNode(sn_paisLabel(iso)));
    const x = document.createElement('button');
    x.className = 'm-chip-x'; x.type = 'button'; x.innerHTML = '×';
    x.setAttribute('aria-label', sn_t('chip-remove'));
    x.addEventListener('click', () => sn_toggle(iso));
    chip.appendChild(x);
    cont.appendChild(chip);
  });
}
function setupSintesisBuscador() {
  const input = document.getElementById('sn-search');
  const res = document.getElementById('sn-search-results');
  if (!input || !res) return;
  let hits = [], activo = -1;
  const cerrar = () => { res.classList.remove('open'); res.innerHTML = ''; hits = []; activo = -1; };
  const elegir = (iso) => { if (state[35].selected.indexOf(iso) < 0) sn_toggle(iso); input.value = ''; cerrar(); };
  const render = () => {
    res.innerHTML = '';
    hits.forEach((iso, i) => {
      const d = document.createElement('div');
      d.className = 'm-search-result' + (i === activo ? ' m-active' : '') + (state[35].selected.indexOf(iso) >= 0 ? ' m-already' : '');
      d.setAttribute('data-k', iso);
      d.textContent = sn_paisLabel(iso);
      d.addEventListener('mousedown', (ev) => { ev.preventDefault(); elegir(iso); });
      res.appendChild(d);
    });
    res.classList.toggle('open', hits.length > 0);
  };
  input.addEventListener('input', () => {
    const q = sn_normalizar(input.value.trim());
    if (!q) return cerrar();
    hits = Object.keys(SN_PAIS)
      .filter(i => sn_normalizar(sn_paisLabel(i)).indexOf(q) >= 0)
      .sort((a, b) => sn_paisLabel(a).localeCompare(sn_paisLabel(b), sn_lang()))
      .slice(0, 8);
    activo = -1;
    render();
  });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && hits.length) { ev.preventDefault(); activo = (activo + 1) % hits.length; render(); }
    else if (ev.key === 'ArrowUp' && hits.length) { ev.preventDefault(); activo = (activo - 1 + hits.length) % hits.length; render(); }
    else if (ev.key === 'Enter' && hits.length) { ev.preventDefault(); elegir(hits[activo >= 0 ? activo : 0]); }
    else if (ev.key === 'Escape') { cerrar(); input.blur(); }
  });
  document.addEventListener('click', (e) => { if (!res.contains(e.target) && e.target !== input) cerrar(); });
}

// ---------------- CSV: todas las regiones y todos los países, en formato largo ----------------
function sn_csv() {
  const en = sn_lang() === 'en';
  const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const head = en
    ? ['type', 'code', 'name', 'region', 'indicator', 'indicator_description', 'value', 'position', 'countries_with_data', 'period', 'name_es']
    : ['tipo', 'codigo', 'nombre', 'region', 'indicador', 'indicador_descripcion', 'valor', 'posicion', 'paises_con_dato', 'periodo', 'nombre_en'];
  const lines = [head.map(q).join(',')];
  const otro = en ? 'es' : 'en';
  const regOtro = (r) => { const L = (typeof I18N !== 'undefined') ? I18N[otro] : null; return (L && L['reg.' + r]) || r; };
  const fr = SN_REGIONES.filter(r => SN_REG[r]).map(r => sn_filaRegion(r, 'mean'));
  const nr = sn_niveles(fr, false);
  fr.forEach(f => SN_META.cols.forEach(c => {
    const d = f.celdas[c.k];
    if (!d) return;
    lines.push([q(en ? 'region' : 'región'), q(SN_COD[f.id] || f.id), q(f.label), q(f.label), q(c.k), q(sn_t('c35-def-' + c.k)),
      d.v.toFixed(c.dec + 1), q(sn_t('c35-niv-' + SN_NIVELES[nr[sn_key(f.id, c.k)]])), d.n, q(c.periodo), q(regOtro(f.id))].join(','));
  }));
  const fp = Object.keys(SN_PAIS).sort((a, b) => sn_paisLabel(a).localeCompare(sn_paisLabel(b), sn_lang())).map(sn_filaPais);
  const np = sn_niveles(fp, true);
  fp.forEach(f => SN_META.cols.forEach(c => {
    const d = f.celdas[c.k];
    if (!d) return;
    lines.push([q(en ? 'country' : 'país'), q(f.id), q(f.label), q(sn_regLabel(SN_REGION_DE[f.id])), q(c.k), q(sn_t('c35-def-' + c.k)),
      d.v.toFixed(c.dec + 1), q(sn_t('c35-niv-' + SN_NIVELES[np[sn_key(f.id, c.k)]])), 1, q(c.periodo), q(sn_paisLabel(f.id, otro))].join(','));
  }));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
function setupSintesisCSV() {
  document.querySelectorAll('button.download[data-chart="35-csv"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([sn_csv()], { type: 'text/csv;charset=utf-8' }));
      a.download = sn_lang() === 'en' ? 'the-atlas-sociability-by-region.csv' : 'el-atlas-sociabilidad-por-region.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
    });
  });
}

// ---------------- init ----------------
function initSintesis() {
  if (!state[35]) {
    // Ordenada por la primera columna, de mayor a menor (como la tabla del N°4): cualquier
    // encabezado la reordena.
    state[35] = { vista: 'regiones', selected: sn_defaultPaises(), orden: SN_META.cols[0].k, ordenAsc: false };
  }
  setupSintesisVista();
  setupSintesisStat();
  setupSintesisBuscador();
  setupSintesisCSV();
  sn_renderChips();
  sn_syncPicker();

  window.__atlasSupportsFormats = true;
  window.__atlasRedraw = drawSintesis;
  window.onBeforePngExportGetSourceText = function (chartId) {
    return String(chartId) === '35' ? sn_t('c35-sources-png') : null;
  };
  window.onBeforePngExportGetSourceLayout = function (chartId) {
    return String(chartId) === '35' ? SN_SRC_LAYOUT : null;
  };
  window.onBeforePngExportGetSubtitle = function (chartId) {
    if (String(chartId) !== '35') return null;
    const ae = (window.AtlasEditor && window.AtlasEditor.getConfig) ? window.AtlasEditor.getConfig() : null;
    const aeLang = (ae && ae.lang) || sn_lang();
    if (ae && ae.texts && ae.texts[aeLang] && (ae.texts[aeLang].subtitle || '').trim()) return null;
    return sn_t(state[35].vista === 'paises' ? 'c35-subtitle-paises' : sn_stat() === 'median' ? 'c35-subtitle-reg-median' : 'c35-subtitle-png');
  };
  if (typeof setupMobileControlToggles === 'function') setupMobileControlToggles();
  if (!initSintesis._wired) {
    initSintesis._wired = true;
    window.addEventListener('atlas-editor-change', () => drawSintesis());
    document.addEventListener('click', (ev) => {
      const svg = document.getElementById('chart35');
      if (svg && !svg.contains(ev.target)) sn_hideTooltip();
    });
  }

  // Estado entrante: se aplica con los mismos handlers que usan los controles.
  const par = (k) => (typeof atlasUrlParam === 'function') ? atlasUrlParam(k) : null;
  const p = par('paises');
  if (p !== null && p !== '') {
    const pedidos = p === '-' ? [] : p.split('~').filter(i => SN_PAIS[i]);
    state[35].selected.slice().forEach(i => { if (pedidos.indexOf(i) < 0) sn_toggle(i); });
    pedidos.forEach(i => { if (state[35].selected.indexOf(i) < 0) sn_toggle(i); });
  }
  if (par('estadistico') === 'mediana') { const b = document.querySelector('#sn-stat button[data-stat="median"]'); if (b) b.click(); }
  if (par('vista') === 'paises') { const b = document.querySelector('#sn-vista button[data-vista="paises"]'); if (b) b.click(); }
  const o = par('orden');
  if (o) {
    const asc = /-asc$/.test(o), k = o.replace(/-asc$/, '');
    if (SN_META.cols.some(c => c.k === k)) {
      if (state[35].orden !== k) sn_ordenarPor(k);
      if (asc !== state[35].ordenAsc) sn_ordenarPor(k);
    }
  }
  sn_urlLista = true;
  drawSintesis();
}

function sn_onLangChange() { sn_renderChips(); drawSintesis(); }
