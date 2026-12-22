// =============================================================
//  El Atlas · Vínculos — puntos.js: gráfico de puntos por filas
// =============================================================
// Un punto por serie en cada fila, sobre un eje de 0 a 100%. Con dos series es
// un dumbbell (segmento entre los dos puntos y valor rotulado a cada lado); con
// más, un gráfico de puntos de Cleveland (los valores aparecen al resaltar una
// serie). Parte del dumbbell publicado en 05-pantheon/genero.js y suma lo que
// piden los interactivos de la casa: buscador + chips, resaltado por serie,
// tooltip, vista compartible en la URL, CSV y PNG por lib/png-export.js.
//
// Dos páginas lo usan, cada una con su configuración (al final del archivo):
//   27 · chart-circulos.html     círculos de confianza (data-circulos.js)
//   28 · chart-solidaridad.html  conductas solidarias según la confianza
//                                percibida (data-solidaridad.js)
//   29 · chart-libertad.html     doble ranking de puntos: movilidad relacional
//                                y flexibilidad de las normas (data-libertad.js).
//                                Tiene su propio dibujo (lb_draw): una fila por
//                                país y dos paneles, cada uno con sus países.
//   30 · chart-expresion.html    frecuencia con que se sienten y se expresan emociones (ex_draw, dumbbell)
//   31 · chart-expresion-residuos.html  expresión respecto de lo esperable (ex_draw, ranking de residuos)
//                                ambas con data-expresion.js
// La página llama initPuntos('circulos' | 'solidaridad' | 'libertad' | 'expresion' | 'residuos').
//
// Colores y fuentes LITERALES en todo lo que se dibuja en el SVG: el PNG se
// rasteriza sin la hoja de estilos cuando la página se abre por file://.

const PT_NS = 'http://www.w3.org/2000/svg';
const pt_el = (tag) => document.createElementNS(PT_NS, tag);
const PT_FONT = '"Source Sans 3", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const PT_INK = '#3A3530';
const PT_INK_SOFT = '#5A5346';
const PT_AXIS = '#7A6E62';
const PT_GRID = '#ECE7D8';
const PT_BG = '#FAF8F3';
const PT_SEG = '#C9C2B2';

let PT = null;            // configuración activa
let pt_urlLista = false;  // la URL no se toca hasta haber leído el estado entrante
let pt_emphK = null;

// ---------------- helpers ----------------
function pt_lang() { return (typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'es'; }
function pt_T(k) { return (typeof t === 'function') ? t(k) : k; }
function pt_isMobile() {
  return (typeof isMobileViewport === 'function') ? isMobileViewport() : (window.innerWidth || 1024) < 768;
}
function pt_name(iso) {
  const lang = pt_lang();
  if (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[iso]) return COUNTRY_NAMES[iso][lang] || COUNTRY_NAMES[iso].en || iso;
  return iso;
}
function pt_num(v, dec) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  return Number(v).toLocaleString(pt_lang() === 'en' ? 'en-US' : 'es-AR',
    { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
}
function pt_pct(v, dec) { return pt_num(v, dec) + '%'; }
function pt_signed(v, dec) {
  const r = Number(Number(v).toFixed(dec || 0));
  return (r > 0 ? '+' : r < 0 ? '\u2212' : '') + pt_num(Math.abs(r), dec);
}
function pt_measure(text, size, weight) {
  if (!pt_measure._c) pt_measure._c = document.createElement('canvas').getContext('2d');
  pt_measure._c.font = (weight || 400) + ' ' + size + 'px "Source Sans 3", system-ui, sans-serif';
  return pt_measure._c.measureText(text).width;
}
function pt_normalize(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function pt_regionColor(region) {
  return (typeof REGION_COLORS !== 'undefined' && REGION_COLORS[region]) || '#8A8579';
}
function pt_text(parent, str, x, y, o) {
  const e = pt_el('text');
  e.setAttribute('x', x); e.setAttribute('y', y);
  if (o.anchor) e.setAttribute('text-anchor', o.anchor);
  e.style.fontSize = o.size + 'px';
  e.style.fontFamily = PT_FONT;
  e.style.fontWeight = String(o.weight || 400);
  e.style.fill = o.fill || PT_INK;
  if (o.halo) {
    e.style.paintOrder = 'stroke';
    e.style.stroke = PT_BG;
    e.style.strokeWidth = o.halo + 'px';
    e.style.strokeLinejoin = 'round';
  }
  e.style.pointerEvents = 'none';
  e.textContent = str;
  parent.appendChild(e);
  return e;
}
// Marcador de la serie. La forma distingue a dos series del mismo color (dos
// países de una misma región): círculo, rombo, cuadrado, triángulo.
function pt_mark(shape, cx, cy, r, fill, ring) {
  let e;
  if (!shape) {
    e = pt_el('circle'); e.setAttribute('cx', cx); e.setAttribute('cy', cy); e.setAttribute('r', r);
  } else {
    e = pt_el('path');
    let d;
    if (shape === 1) { const s = r * 1.28; d = `M${cx} ${cy - s}L${cx + s} ${cy}L${cx} ${cy + s}L${cx - s} ${cy}Z`; }
    else if (shape === 2) { const s = r * 0.9; d = `M${cx - s} ${cy - s}H${cx + s}V${cy + s}H${cx - s}Z`; }
    else { const s = r * 1.2; d = `M${cx} ${cy - s}L${cx + s} ${cy + s * 0.8}L${cx - s} ${cy + s * 0.8}Z`; }
    e.setAttribute('d', d);
  }
  e.setAttribute('fill', fill);
  e.style.stroke = PT_BG;
  e.style.strokeWidth = (ring || 2) + 'px';
  return e;
}
// Parte un rótulo en renglones que no superen maxW (corte por palabras).
function pt_wrap(text, size, weight, maxW) {
  if (pt_measure(text, size, weight) <= maxW) return [text];
  const words = text.split(' '); const lines = []; let cur = '';
  words.forEach(w => {
    const tryL = cur ? cur + ' ' + w : w;
    if (cur && pt_measure(tryL, size, weight) > maxW) { lines.push(cur); cur = w; } else cur = tryL;
  });
  if (cur) lines.push(cur);
  // Dos renglones: se elige el corte más parejo, para no dejar una palabra suelta abajo.
  if (lines.length === 2) {
    let best = null;
    for (let k = 1; k < words.length; k++) {
      const a = words.slice(0, k).join(' '), b = words.slice(k).join(' ');
      const m = Math.max(pt_measure(a, size, weight), pt_measure(b, size, weight));
      if (m <= maxW && (!best || m < best.m)) best = { m, ls: [a, b] };
    }
    if (best) return best.ls;
  }
  return lines;
}

// Tamaños por modo. 'png' y 'mob' van sobredimensionados: el PNG y la vista en
// el celular se leen a un tercio del ancho del viewBox.
function pt_sizes(mode) {
  if (mode === 'png') return { lbl: 26, val: 25, tick: 22, leg: 25, col: 22, r: 13, ring: 3, seg: 4, rowH: 0, legRowH: 44, padTop: 16, legGap: 22, valGap: 10, lblPad: 22, axisGap: 14, hit: 10 };
  if (mode === 'mob') return { lbl: 34, val: 32, tick: 28, leg: 31, col: 28, r: 17, ring: 3, seg: 5, rowH: 0, legRowH: 54, padTop: 14, legGap: 26, valGap: 12, lblPad: 0, axisGap: 16, hit: 16 };
  return { lbl: 14, val: 13, tick: 12, leg: 13, col: 12, r: 7.5, ring: 2, seg: 2, rowH: 54, legRowH: 24, padTop: 12, legGap: 14, valGap: 6, lblPad: 14, axisGap: 8, hit: 7 };
}

// Alto del viewBox para el PNG. lib/png-export.js encaja el SVG en lo que queda del lienzo después
// del título, el subtítulo y la fuente; si la proporción del viewBox no coincide con ese hueco, el
// gráfico sale más angosto que el lienzo. Acá se estima ese hueco con las mismas medidas del export
// (título 52/64, subtítulo 32/42, fuente 18/24, firma 34) para que el gráfico ocupe todo el ancho,
// tenga el título uno o dos renglones.
const PT_SRC_LAYOUT = { ratio: 0.82, escala: 0.89 };   // como comidas: la fuente entra en un renglón al lado de la firma
function pt_pngVbH(fmt, W) {
  const F = (typeof PNG_FORMATS !== 'undefined') ? PNG_FORMATS[fmt] : null;
  if (!F) return 910;
  if (fmt !== 'square' && fmt !== 'newsletter' && fmt !== 'mobile') return F.vbH;
  const fallback = fmt === 'square' ? 910 : fmt === 'newsletter' ? 860 : F.vbH;
  try {
    const padX = fmt === 'square' ? 42 : 32;
    const innerW = F.nominalW - 2 * padX;
    const ctx = document.createElement('canvas').getContext('2d');
    const lines = (text, font, maxW) => {
      if (!text) return 0;
      ctx.font = font;
      let n = 1, cur = '';
      String(text).split(/\s+/).forEach(w => {
        const t = cur ? cur + ' ' + w : w;
        if (cur && ctx.measureText(t).width > maxW) { n++; cur = w; } else cur = t;
      });
      return n;
    };
    const block = document.querySelector('.chart-block[data-chart="' + PT.id + '"]');
    const h2 = block ? block.querySelector('.chart-title') : null;
    const tl = lines(h2 ? h2.textContent.trim() : '', '700 52px "Source Serif 4", Georgia, serif', innerW);
    const sl = lines(PT.pngSubtitle ? PT.pngSubtitle() : '', (window.__atlasPngSubtitleUpright ? '400' : 'italic') + ' 32px "Source Serif 4", Georgia, serif', innerW);
    const at = document.querySelector('.footer a.attribution');
    // La firma va en dos renglones (El Atlas / Daniel Schteingart) y la fuente usa la caja y la
    // escala de PT_SRC_LAYOUT, las mismas que se le pasan al export.
    let attribW = 0;
    if (at) {
      const partes = at.textContent.split('·').map(x => x.trim()).filter(Boolean);
      ctx.font = '700 34px "Source Sans 3", -apple-system, sans-serif';
      attribW = ctx.measureText(partes[0] || '').width;
      ctx.font = '600 27px "Source Sans 3", -apple-system, sans-serif';
      attribW = Math.max(attribW, ctx.measureText(partes.slice(1).join(' · ')).width);
    }
    const srcSize = Math.round(18 * PT_SRC_LAYOUT.escala), srcLineH = Math.round(24 * PT_SRC_LAYOUT.escala);
    const srcMax = Math.min(innerW * PT_SRC_LAYOUT.ratio, innerW - attribW - 30);
    const nl = lines(PT.pngSource ? PT.pngSource() : '', '400 ' + srcSize + 'px "Source Sans 3", -apple-system, sans-serif', srcMax);
    const above = 36 + tl * 64 + (sl ? 6 + sl * 42 : 0) + (fmt === 'mobile' ? 12 : 28);
    const below = 32 + (nl ? (nl - 1) * srcLineH + 39 : 39) + 24;
    const availH = F.nominalH - above - below;
    const vbH = Math.round(W * availH / innerW);
    return (vbH > 420 && vbH < 1500) ? vbH : fallback;
  } catch (e) { return fallback; }
}

// ---------------- dibujo ----------------
function drawPuntos() {
  if (!PT) return;
  const svg = document.getElementById('chart' + PT.id);
  if (!svg) return;
  svg.innerHTML = '';
  pt_hideTip();
  pt_emphK = null;
  if (PT.draw) { PT.draw(svg); return; }   // páginas con dibujo propio (el doble ranking)

  const fmt = (typeof getActivePngFormat === 'function') ? getActivePngFormat() : null;
  const mode = fmt ? 'png' : (pt_isMobile() ? 'mob' : 'desk');
  const isPng = !!fmt;
  const S = pt_sizes(mode);
  const labelsTop = mode === 'mob';
  const W = (fmt && typeof PNG_FORMATS !== 'undefined' && PNG_FORMATS[fmt]) ? PNG_FORMATS[fmt].vbW : 1100;
  if (typeof applyFormatWrapper === 'function') applyFormatWrapper(svg, fmt);

  const rows = PT.rows();
  const series = PT.series();
  const dec = PT.dec || 0;
  const dumbbell = series.length === 2;
  // Columnas de la derecha: una o varias (rightCol puede devolver un objeto o una lista).
  const cols = PT.rightCol ? [].concat(PT.rightCol()) : [];
  const col = cols.length ? cols[0] : null;

  // Leyenda (arriba): marcador + nombre, en los renglones que hagan falta.
  const padX = mode === 'desk' ? 16 : 24;
  const legGapTxt = S.r * 0.9, legGapItem = S.leg * 1.5;
  const legItems = series.map(s => ({ s, w: S.r * 2 + legGapTxt + pt_measure(s.name, S.leg, 600) }));
  const legRows = []; let curRow = [], curW = 0;
  legItems.forEach(it => {
    const add = (curRow.length ? legGapItem : 0) + it.w;
    if (curRow.length && curW + add > W - padX * 2) { legRows.push({ items: curRow, w: curW }); curRow = []; curW = 0; }
    curW += (curRow.length ? legGapItem : 0) + it.w; curRow.push(it);
  });
  if (curRow.length) legRows.push({ items: curRow, w: curW });
  const legH = legRows.length * S.legRowH;

  // Columna de la derecha (opcional): un valor por fila, con encabezado.
  let colW = 0, headLines = 0;
  cols.forEach(c => {
    const lim = mode === 'desk' ? 150 : mode === 'png' ? W * 0.16 : W * 0.24;
    // Con más de una columna el encabezado siempre se parte por palabra, para que entren.
    c.head = (cols.length > 1 || pt_measure(c.title, S.col, 600) > lim) ? c.title.split(' ') : [c.title];
    c.w = Math.max.apply(null, c.head.map(h => pt_measure(h, S.col, 600))
      .concat(c.values.map(v => pt_measure(v, S.val, 700)))) + (mode === 'desk' ? 22 : 34);
    colW += c.w; headLines = Math.max(headLines, c.head.length);
  });
  const headH = col ? headLines * S.col * 1.18 + (mode === 'desk' ? 8 : 14) : 0;

  // Rótulos de fila: a la izquierda (hasta dos renglones) o, en el celular, arriba de cada fila.
  let left, lblLines;
  if (labelsTop) {
    left = padX; lblLines = rows.map(r => [r.label]);
  } else {
    const maxW = W * (mode === 'png' ? 0.27 : 0.25);
    lblLines = rows.map(r => pt_wrap(r.label, S.lbl, 600, maxW));
    let widest = 0;
    lblLines.forEach(ls => ls.forEach(l => { widest = Math.max(widest, pt_measure(l, S.lbl, 600)); }));
    left = padX + widest + S.lblPad;
  }
  const valRoom = dumbbell || !isPng ? pt_measure(pt_pct(100, dec), S.val, 600) + S.r + S.valGap + 8 : S.r + 12;
  const right = valRoom + colW + (col ? 0 : padX * 0.5);
  let plotW = W - left - right;
  if (isPng && (dumbbell || series.length === 1)) {
    // En el PNG no hace falta reservar lugar para un «100%» que no está: el eje llega hasta donde
    // lo deja el rótulo del valor más alto de cada fila (va a la derecha de su punto).
    const edge = W - colW - (col ? 18 : padX * 0.5);
    plotW = edge - left - S.r - 6;
    rows.forEach((r, i) => {
      const vs = series.map(s => s.vals[i]).filter(v => v !== null && v !== undefined && !isNaN(v));
      if (!vs.length) return;
      const hi = Math.max.apply(null, vs);
      const need = S.r + S.valGap + pt_measure(pt_pct(hi, dec), S.val, 600) + 6;
      if (hi > 0) plotW = Math.min(plotW, (edge - left - need) / (hi / 100));
    });
    plotW = Math.min(plotW, edge - left - pt_measure(pt_pct(100, 0), S.tick, 400) / 2 - 2);
  }
  const top = S.padTop + legH + (legH ? S.legGap : 0) + headH;
  const axisH = S.tick + S.axisGap * 2;

  let H, rowH;
  if (isPng) {
    H = pt_pngVbH(fmt, W);
    rowH = (H - top - axisH) / Math.max(1, rows.length);
  } else {
    rowH = labelsTop ? (S.lbl + 22 + S.r * 2 + 44) : (PT.rowH || S.rowH);
    H = top + rowH * rows.length + axisH;
  }
  const plotH = rowH * rows.length;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.round(H));

  const xS = (v) => left + (Math.max(0, Math.min(100, v)) / 100) * plotW;
  const cyOf = (i) => labelsTop ? top + i * rowH + S.lbl + 22 + S.r : top + i * rowH + rowH / 2;

  // Grilla vertical y ticks
  [0, 20, 40, 60, 80, 100].forEach(v => {
    const x = xS(v);
    const gl = pt_el('line');
    gl.setAttribute('x1', x); gl.setAttribute('x2', x); gl.setAttribute('y1', top); gl.setAttribute('y2', top + plotH);
    gl.style.stroke = PT_GRID; gl.style.strokeWidth = (mode === 'desk' ? 1 : 1.6) + 'px';
    svg.appendChild(gl);
    pt_text(svg, pt_pct(v, 0), x, top + plotH + S.axisGap + S.tick * 0.8, { anchor: 'middle', size: S.tick, fill: PT_AXIS });
  });

  // Rótulos de fila
  rows.forEach((r, i) => {
    if (labelsTop) {
      pt_text(svg, r.label, left, top + i * rowH + S.lbl, { size: S.lbl, weight: 600, fill: PT_INK });
    } else {
      const ls = lblLines[i], lh = S.lbl * 1.16;
      const y0 = cyOf(i) - ((ls.length - 1) * lh) / 2 + S.lbl * 0.34;
      ls.forEach((l, j) => pt_text(svg, l, left - S.lblPad, y0 + j * lh, { anchor: 'end', size: S.lbl, weight: 600, fill: PT_INK }));
    }
  });

  // Columna de la derecha
  if (col) {
    let xr = W - (mode === 'desk' ? 10 : 16);
    for (let q = cols.length - 1; q >= 0; q--) {
      const c = cols[q];
      c.head.forEach((h, j) => pt_text(svg, h, xr, top - headH + S.col * (1 + (j + headLines - c.head.length) * 1.18) - (mode === 'desk' ? 2 : 4),
        { anchor: 'end', size: S.col, weight: 600, fill: PT_AXIS }));
      c.values.forEach((v, i) => pt_text(svg, v, xr, cyOf(i) + S.val * 0.34, { anchor: 'end', size: S.val, weight: c.weight || 700, fill: c.fill || PT_INK }));
      xr -= c.w;
    }
  }

  // Segmentos: une las dos series (dumbbell) o marca el rango de la fila.
  const gSeg = pt_el('g'); svg.appendChild(gSeg);
  rows.forEach((r, i) => {
    const vs = series.map(s => s.vals[i]).filter(v => v !== null && v !== undefined && !isNaN(v));
    if (vs.length < 2) return;
    const ln = pt_el('line');
    ln.setAttribute('x1', xS(Math.min.apply(null, vs))); ln.setAttribute('x2', xS(Math.max.apply(null, vs)));
    ln.setAttribute('y1', cyOf(i)); ln.setAttribute('y2', cyOf(i));
    ln.style.stroke = PT_SEG; ln.style.strokeWidth = (dumbbell ? S.seg : Math.max(1, S.seg * 0.5)) + 'px';
    ln.style.strokeLinecap = 'round';
    gSeg.appendChild(ln);
  });

  // Series: un grupo por serie, con sus puntos y sus rótulos de valor.
  const groups = {};
  // Se apilan al revés: la primera serie (la protagonista) queda arriba cuando dos puntos se pisan.
  // Los países que eligió el lector (z = 1) van por encima de los promedios.
  series.slice().reverse().sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(s => {
    const g = pt_el('g'); g.setAttribute('data-serie', s.k); g.style.transition = 'opacity 0.15s ease';
    svg.appendChild(g); groups[s.k] = g;
  });
  rows.forEach((r, i) => {
    const cy = cyOf(i);
    const pres = series.map(s => ({ s, v: s.vals[i] })).filter(d => d.v !== null && d.v !== undefined && !isNaN(d.v));
    pres.forEach(d => {
      const g = groups[d.s.k], cx = xS(d.v);
      const m = pt_mark(d.s.shape, cx, cy, S.r, d.s.color, S.ring);
      g.appendChild(m);
      if (!isPng) {
        const hit = pt_el('circle');
        hit.setAttribute('cx', cx); hit.setAttribute('cy', cy); hit.setAttribute('r', S.r + S.hit);
        hit.setAttribute('fill', 'transparent'); hit.style.cursor = 'pointer';
        hit.addEventListener('mouseenter', (ev) => { pt_emph(d.s.k); pt_showTip(ev, d.s, r, i); });
        hit.addEventListener('mousemove', (ev) => pt_posTip(ev));
        hit.addEventListener('mouseleave', () => { pt_emph(null); pt_hideTip(); });
        hit.addEventListener('click', (ev) => { pt_emph(d.s.k); pt_showTip(ev, d.s, r, i); ev.stopPropagation(); });
        g.appendChild(hit);
      }
    });
    if (dumbbell && pres.length === 2) {
      // Valores a los costados: el menor a su izquierda, el mayor a su derecha.
      const lo = pres[0].v <= pres[1].v ? pres[0] : pres[1];
      const hi = lo === pres[0] ? pres[1] : pres[0];
      const loTxt = pt_pct(lo.v, dec), loW = pt_measure(loTxt, S.val, 600);
      const loX = xS(lo.v) - S.r - S.valGap;
      if (loX - loW < left + 2) {
        pt_text(groups[lo.s.k], loTxt, xS(lo.v), cy - S.r - S.valGap, { anchor: 'middle', size: S.val, weight: 600, fill: PT_INK_SOFT, halo: 3 });
      } else {
        pt_text(groups[lo.s.k], loTxt, loX, cy + S.val * 0.34, { anchor: 'end', size: S.val, weight: 600, fill: PT_INK_SOFT, halo: 3 });
      }
      pt_text(groups[hi.s.k], pt_pct(hi.v, dec), xS(hi.v) + S.r + S.valGap, cy + S.val * 0.34, { anchor: 'start', size: S.val, weight: 600, fill: PT_INK_SOFT, halo: 3 });
    } else if (pres.length === 1 && series.length === 1) {
      pt_text(groups[pres[0].s.k], pt_pct(pres[0].v, dec), xS(pres[0].v) + S.r + S.valGap, cy + S.val * 0.34, { anchor: 'start', size: S.val, weight: 600, fill: PT_INK_SOFT, halo: 3 });
    } else if (!isPng) {
      // Más de dos series: el valor aparece arriba del punto al resaltar la serie.
      pres.forEach(d => {
        const e = pt_text(groups[d.s.k], pt_pct(d.v, dec), xS(d.v), cy - S.r - (mode === 'desk' ? 5 : 9), { anchor: 'middle', size: S.val, weight: 700, fill: PT_INK, halo: mode === 'desk' ? 4 : 6 });
        e.setAttribute('data-hval', '1'); e.style.display = 'none';
      });
    }
  });

  // Leyenda
  const gLeg = pt_el('g'); svg.appendChild(gLeg);
  legRows.forEach((lr, ri) => {
    let x = (W - lr.w) / 2;
    const y = S.padTop + ri * S.legRowH + S.legRowH / 2;
    lr.items.forEach(it => {
      const g = pt_el('g'); g.setAttribute('data-leg', it.s.k); g.style.transition = 'opacity 0.15s ease';
      g.appendChild(pt_mark(it.s.shape, x + S.r, y, S.r * 0.92, it.s.color, 0.01));
      pt_text(g, it.s.name, x + S.r * 2 + legGapTxt, y + S.leg * 0.34, { size: S.leg, weight: 600, fill: PT_INK });
      if (!isPng) {
        const hit = pt_el('rect');
        hit.setAttribute('x', x - 4); hit.setAttribute('y', y - S.legRowH / 2); hit.setAttribute('width', it.w + 8); hit.setAttribute('height', S.legRowH);
        hit.setAttribute('fill', 'transparent'); hit.style.cursor = 'pointer';
        hit.addEventListener('mouseenter', () => pt_emph(it.s.k));
        hit.addEventListener('mouseleave', () => pt_emph(null));
        hit.addEventListener('click', (ev) => { pt_emph(it.s.k); ev.stopPropagation(); });
        g.appendChild(hit);
      }
      gLeg.appendChild(g);
      x += it.w + legGapItem;
    });
  });

  if (PT.afterDraw) PT.afterDraw(isPng);
  if (!isPng && pt_urlLista && PT.syncUrl) PT.syncUrl();
}

// Resalta una serie (puntos, valores y entrada de la leyenda) y atenúa el resto.
function pt_emph(k) {
  pt_emphK = k;
  const svg = PT && document.getElementById('chart' + PT.id);
  if (!svg) return;
  svg.querySelectorAll('g[data-serie]').forEach(g => {
    const on = !k || g.getAttribute('data-serie') === k;
    g.style.opacity = on ? '1' : '0.2';
    g.querySelectorAll('text[data-hval]').forEach(tx => { tx.style.display = (k && on) ? '' : 'none'; });
  });
  svg.querySelectorAll('g[data-leg]').forEach(g => {
    g.style.opacity = (!k || g.getAttribute('data-leg') === k) ? '1' : '0.3';
  });
}

// ---------------- tooltip ----------------
function pt_tip() { return PT ? document.getElementById('tooltip' + PT.id) : null; }
function pt_showTip(ev, serie, row, i) {
  const tip = pt_tip(); if (!tip) return;
  tip.innerHTML = PT.tooltip(serie, row, i);
  tip.style.display = 'block'; tip.style.opacity = '1';
  pt_posTip(ev);
}
function pt_posTip(ev) {
  const tip = pt_tip(); if (!tip || tip.style.display === 'none') return;
  const wrap = tip.parentNode.getBoundingClientRect();
  const cxp = (typeof evClientX === 'function') ? evClientX(ev) : ev.clientX;
  const cyp = (typeof evClientY === 'function') ? evClientY(ev) : ev.clientY;
  const x = cxp - wrap.left, y = cyp - wrap.top;
  const tw = tip.offsetWidth || 200, th = tip.offsetHeight || 60;
  let lft = x + 14; if (lft + tw > wrap.width - 2) lft = Math.max(2, x - tw - 14);
  let tp = y + 14; if (tp + th > wrap.height - 2) tp = Math.max(2, y - th - 12);
  tip.style.left = lft + 'px'; tip.style.top = tp + 'px';
}
function pt_hideTip() {
  const tip = pt_tip(); if (!tip) return;
  tip.style.opacity = '0'; tip.style.display = 'none';
}
// Estadístico de los agregados (regiones, mundo): promedio o mediana simple de países. Lo eligen
// los botones #pt-stat, que solo se muestran en las páginas cuya configuración declara usaStat.
function pt_stat() { const s = PT && state[PT.id]; return (s && s.stat === 'median') ? 'median' : 'mean'; }
function pt_statK(base) { return base + (pt_stat() === 'median' ? '-median' : '-mean'); }
function pt_statUrl() { return pt_stat() === 'median' ? 'mediana' : 'promedio'; }
function pt_agg(vals) {
  const v = vals.filter(x => x !== null && x !== undefined && !isNaN(x));
  if (!v.length) return null;
  if (pt_stat() === 'median') { const o = v.slice().sort((a, b) => a - b), m = Math.floor(o.length / 2); return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; }
  return v.reduce((a, b) => a + b, 0) / v.length;
}
function pt_setStat(v) {
  state[PT.id].stat = v === 'median' ? 'median' : 'mean';
  document.querySelectorAll('#pt-stat button').forEach(b => {
    const on = b.dataset.stat === state[PT.id].stat;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (PT.onStat) PT.onStat();
  drawPuntos();
}
function pt_setupStat() {
  const g = document.getElementById('pt-stat-group');
  if (!g || !PT.usaStat) return;
  g.style.display = '';
  g.querySelectorAll('#pt-stat button').forEach(b => b.addEventListener('click', () => pt_setStat(b.dataset.stat)));
  // Estado entrante: se aplica con el botón real.
  if (typeof atlasUrlParam === 'function' && atlasUrlParam('estadistico') === 'mediana') {
    const b = g.querySelector('#pt-stat button[data-stat="median"]'); if (b) b.click();
  }
}
function pt_dot(color) {
  return '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + color + ';margin-right:6px;box-shadow:0 0 0 1.5px rgba(250,248,243,0.75);"></span>';
}

// ---------------- CSV ----------------
function pt_downloadCsv(filename, header, rows) {
  const cell = (v) => (v === null || v === undefined) ? '' : '"' + String(v).replace(/"/g, '""') + '"';
  const csv = [header].concat(rows).map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}

// =============================================================
//  27 · Círculos de confianza
// =============================================================
const CI_DEFAULT_SEL = ['XLA', 'XRM'];
const CI_NORDICOS = ['DNK', 'FIN', 'ISL', 'NOR', 'SWE'];
const CI_REG_COD = {
  'Caribbean': 'XCA', 'North America, Australia & New Zealand': 'XNA', 'Western Europe': 'XWE',
  'Eastern Europe & Central Asia': 'XEE', 'East Asia': 'XEA', 'Southeast Asia': 'XSE', 'South Asia': 'XSA',
  'Middle East & North Africa': 'XME', 'Sub-Saharan Africa': 'XSS'
};
let ci_aggCache = null;
// Agregados: promedio simple de los países con dato. XLA es además la región América Latina.
function ci_aggs() {
  if (ci_aggCache) return ci_aggCache;
  const isos = Object.keys(CI_PAISES);
  const reg = (i) => CI_REGION[i] || '';
  const out = [
    { k: 'XLA', nameKey: 'reg.Latin America', color: '#BE5D32', isos: isos.filter(i => reg(i) === 'Latin America') },
    { k: 'XRM', nameKey: 'c27-agg-resto', color: '#3A3530', isos: isos.filter(i => reg(i) !== 'Latin America') },
    { k: 'XNO', nameKey: 'c27-agg-nordicos', color: '#2F4352', isos: isos.filter(i => CI_NORDICOS.indexOf(i) >= 0) }
  ];
  const orden = (typeof REGION_ORDER !== 'undefined') ? REGION_ORDER : Object.keys(CI_REG_COD);
  orden.forEach(r => {
    if (!CI_REG_COD[r]) return;
    const l = isos.filter(i => reg(i) === r);
    if (l.length) out.push({ k: CI_REG_COD[r], nameKey: 'reg.' + r, color: pt_regionColor(r), isos: l });
  });
  out.forEach(a => {
    a.vals = CI_CIRCULOS.map((c, j) => a.isos.reduce((s, i) => s + CI_PAISES[i][j], 0) / a.isos.length);
  });
  ci_aggCache = out;
  return out;
}
function ci_agg(k) { return ci_aggs().find(a => a.k === k) || null; }
function ci_valido(k) { return !!ci_agg(k) || !!CI_PAISES[k]; }
function ci_nombre(k) { const a = ci_agg(k); return a ? pt_T(a.nameKey) : pt_name(k); }
function ci_color(k) { const a = ci_agg(k); return a ? a.color : pt_regionColor(CI_REGION[k]); }
// Orden de las series (y de los chips): agregados primero, después países por nombre.
function ci_orden(sel) {
  const ag = ci_aggs().map(a => a.k).filter(k => sel.indexOf(k) >= 0);
  const ps = sel.filter(k => !ci_agg(k)).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang()));
  return ag.concat(ps);
}
function ci_series() {
  const usados = {};
  return ci_orden(state[27].selected).map(k => {
    const a = ci_agg(k), color = ci_color(k);
    const shape = (usados[color] || 0) % 4; usados[color] = (usados[color] || 0) + 1;
    return {
      k, name: ci_nombre(k), color, shape,
      vals: a ? a.vals : CI_PAISES[k].slice(0, CI_CIRCULOS.length),
      agg: a, z: a ? 0 : 1
    };
  });
}
function ci_esDefault() {
  const s = state[27].selected;
  return s.length === CI_DEFAULT_SEL.length && CI_DEFAULT_SEL.every(k => s.indexOf(k) >= 0);
}
function ci_toggle(k) {
  const s = state[27].selected, i = s.indexOf(k);
  if (i >= 0) s.splice(i, 1); else if (ci_valido(k)) s.push(k);
  ci_renderChips(); drawPuntos();
}
function ci_renderChips() {
  const cont = document.getElementById('pt-selected-chips');
  if (!cont) return;
  cont.innerHTML = '';
  ci_orden(state[27].selected).forEach(k => {
    const chip = document.createElement('span');
    chip.className = 'm-selected-chip';
    chip.style.background = ci_color(k);
    chip.appendChild(document.createTextNode(ci_nombre(k)));
    const x = document.createElement('button');
    x.className = 'm-chip-x'; x.innerHTML = '×';
    x.setAttribute('aria-label', pt_T('chip-remove'));
    x.addEventListener('click', () => ci_toggle(k));
    chip.appendChild(x);
    cont.appendChild(chip);
  });
  const hint = document.getElementById('pt-picker-hint');
  if (hint) hint.textContent = state[27].selected.length ? '' : pt_T('c27-pick-hint');
}
function ci_buscables() {
  return ci_aggs().map(a => ({ k: a.k, name: pt_T(a.nameKey), agg: true }))
    .concat(Object.keys(CI_PAISES).map(i => ({ k: i, name: pt_name(i) }))
      .sort((a, b) => a.name.localeCompare(b.name, pt_lang())));
}
function ci_setupSearch() {
  const input = document.getElementById('pt-search');
  const results = document.getElementById('pt-search-results');
  if (!input || !results) return;
  let matches = [], active = -1;
  const find = (q) => {
    if (!q) return [];
    const qn = pt_normalize(q);
    return ci_buscables().filter(c => pt_normalize(c.name).includes(qn)).slice(0, 8);
  };
  const elegir = (k) => { ci_toggle(k); input.value = ''; matches = []; results.innerHTML = ''; results.classList.remove('open'); };
  const render = () => {
    if (!matches.length) { results.innerHTML = ''; results.classList.remove('open'); return; }
    results.innerHTML = matches.map((c, i) => {
      const cls = 'm-search-result' + (i === active ? ' m-active' : '') + (state[27].selected.indexOf(c.k) >= 0 ? ' m-already' : '');
      return '<div class="' + cls + '" data-k="' + c.k + '">' + c.name + '</div>';
    }).join('');
    results.classList.add('open');
    results.querySelectorAll('.m-search-result[data-k]').forEach(el => {
      el.addEventListener('mousedown', (ev) => { ev.preventDefault(); elegir(el.dataset.k); });
    });
  };
  input.addEventListener('input', (e) => { matches = find(e.target.value); active = -1; render(); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && matches.length) { ev.preventDefault(); active = (active + 1) % matches.length; render(); }
    else if (ev.key === 'ArrowUp' && matches.length) { ev.preventDefault(); active = (active - 1 + matches.length) % matches.length; render(); }
    else if (ev.key === 'Enter' && matches.length) { ev.preventDefault(); elegir(matches[active >= 0 ? active : 0].k); }
    else if (ev.key === 'Escape') { results.classList.remove('open'); input.blur(); }
  });
  document.addEventListener('click', (ev) => {
    if (!input.contains(ev.target) && !results.contains(ev.target)) results.classList.remove('open');
  });
}
function ci_tooltip(serie, row, i) {
  const v = serie.vals[i];
  let sub;
  if (serie.agg) sub = serie.agg.isos.length + ' ' + pt_T('c27-tt-paises');
  else {
    const p = CI_PAISES[serie.k];
    sub = pt_T('reg.' + CI_REGION[serie.k]) + ' · ' + pt_T('c27-tt-encuesta').replace('{Y}', p[7]).replace('{N}', pt_num(p[8], 0));
  }
  return '<strong>' + serie.name + '</strong>'
    + '<div class="tt-sub">' + sub + '</div>'
    + '<div class="tt-row"><span>' + row.label + '</span><span>' + pt_pct(v, 1) + '</span></div>';
}
function ci_csv() {
  const en = pt_lang() === 'en';
  const header = (en
    ? ['iso3', 'country', 'region', 'survey_year', 'sample_size']
    : ['iso3', 'pais', 'region', 'anio_encuesta', 'casos'])
    .concat(CI_CIRCULOS.map(c => (en ? 'trusts_pct: ' + c.en : 'confia_pct: ' + c.es)))
    .concat([en ? 'most_people_can_be_trusted_pct' : 'se_puede_confiar_en_la_mayoria_pct', en ? 'country_es' : 'pais_en']);
  const rows = Object.keys(CI_PAISES)
    .sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang()))
    .map(i => {
      const p = CI_PAISES[i];
      const otro = (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[i]) ? COUNTRY_NAMES[i][en ? 'es' : 'en'] : i;
      return [i, pt_name(i), pt_T('reg.' + CI_REGION[i]), p[7], p[8]].concat(p.slice(0, 7)).concat([otro]);
    });
  pt_downloadCsv(en ? 'the-atlas-circles-of-trust.csv' : 'el-atlas-circulos-de-confianza.csv', header, rows);
}
const PT_CIRCULOS = {
  id: 27, dec: 0, rowH: 54,
  rows: () => CI_CIRCULOS.map(c => ({ k: c.k, label: c[pt_lang()] })),
  series: ci_series,
  tooltip: ci_tooltip,
  afterDraw: (isPng) => {
    if (typeof atlasSetHeading === 'function') atlasSetHeading(27, ci_esDefault(), { title: 'c27-title', titleNeutral: 'c27-title-neutral' });
  },
  syncUrl: () => {
    if (typeof atlasSyncUrlTodoONada !== 'function') return;
    atlasSyncUrlTodoONada({ paises: ci_orden(state[27].selected).join('~') || '-' }, { paises: CI_DEFAULT_SEL.join('~') });
  },
  init: () => {
    state[27] = { selected: CI_DEFAULT_SEL.slice() };
    ci_setupSearch();
    // Estado entrante: se aplica con el mismo handler que usan el buscador y los chips.
    const p = (typeof atlasUrlParam === 'function') ? atlasUrlParam('paises') : null;
    if (p !== null && p !== '') {
      const pedidos = p === '-' ? [] : p.split('~').filter(ci_valido);
      state[27].selected.slice().forEach(k => { if (pedidos.indexOf(k) < 0) ci_toggle(k); });
      pedidos.forEach(k => { if (state[27].selected.indexOf(k) < 0) ci_toggle(k); });
    }
    ci_renderChips();
  },
  onLang: () => { ci_renderChips(); },
  csv: ci_csv,
  pngSubtitle: () => pt_T('c27-sub-png'),
  pngSource: () => pt_T('c27-sources-png')
};

// =============================================================
//  28 · Conductas solidarias según la confianza percibida
// =============================================================
const SO_DEFAULT = 'PROM';
const SO_COL_SI = '#2F4352';
const SO_COL_NO = '#8A8579';
function so_dato(k) {
  const p = state[28].pais;
  return p === SO_DEFAULT ? SO_PROMEDIO[k] : (SO_PAISES[p] && SO_PAISES[p][k]) || null;
}
// Diferencia observada: la de los dos valores que se muestran (ya redondeados), para que la resta coincida a la vista.
function so_obs(d) { return Math.round((d[0] - d[1]) * 10) / 10; }
function so_series() {
  const v = (j) => SO_CONDUCTAS.map(c => { const d = so_dato(c.k); return d ? d[j] : null; });
  return [
    { k: 'si', name: pt_T('c28-serie-si'), color: SO_COL_SI, shape: 0, vals: v(0) },
    { k: 'no', name: pt_T('c28-serie-no'), color: SO_COL_NO, shape: 0, vals: v(1) }
  ];
}
function so_tooltip(serie, row, i) {
  const k = SO_CONDUCTAS[i].k, d = so_dato(k);
  const prom = state[28].pais === SO_DEFAULT;
  const M = Object.keys(SO_PAISES).length;
  const sub = prom
    ? pt_T('c28-tt-prom').replace('{M}', M)
    : pt_name(state[28].pais) + ' · ' + pt_T('c28-tt-n').replace('{N}', pt_num(d[4], 0));
  const pos = prom
    ? '<div class="tt-row"><span>' + pt_T('c28-tt-pos') + '</span><span>' + pt_T('c28-tt-de').replace('{K}', d[3]).replace('{M}', M) + '</span></div>'
    : '';
  return '<strong>' + row.label + '</strong>'
    + '<div class="tt-sub">' + sub + '</div>'
    + '<div class="tt-row"><span>' + pt_dot(SO_COL_SI) + pt_T('c28-serie-si') + '</span><span>' + pt_pct(d[0], 1) + '</span></div>'
    + '<div class="tt-row"><span>' + pt_dot(SO_COL_NO) + pt_T('c28-serie-no') + '</span><span>' + pt_pct(d[1], 1) + '</span></div>'
    ;
}
function so_fillSelect() {
  const sel = document.getElementById('pt-pais-select');
  if (!sel) return;
  const isos = Object.keys(SO_PAISES).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang()));
  sel.innerHTML = '<option value="' + SO_DEFAULT + '">' + pt_T('c28-opt-prom').replace('{M}', isos.length) + '</option>'
    + isos.map(i => '<option value="' + i + '">' + pt_name(i) + '</option>').join('');
  sel.value = state[28].pais;
  sel.setAttribute('aria-label', pt_T('c28-pais-label'));
}
function so_csv() {
  const en = pt_lang() === 'en';
  const header = en
    ? ['iso3', 'country', 'behavior_key', 'behavior', 'pct_think_all_or_most_trust', 'pct_think_some_few_or_none', 'observed_difference_pts', 'adjusted_difference_pts', 'standard_error', 'n', 'country_es', 'behavior_es']
    : ['iso3', 'pais', 'conducta_clave', 'conducta', 'pct_creen_todos_o_mayoria_confian', 'pct_creen_algunos_pocos_o_nadie', 'diferencia_observada_pts', 'diferencia_ajustada_pts', 'error_estandar', 'n', 'pais_en', 'conducta_en'];
  const rows = [];
  SO_CONDUCTAS.forEach(c => {
    const d = SO_PROMEDIO[c.k];
    rows.push(['', pt_T('c28-opt-prom').replace('{M}', Object.keys(SO_PAISES).length), c.k, c[pt_lang()], d[0], d[1], so_obs(d), d[2], '', d[4],
      en ? 'Promedio de 23 países' : 'Average of 23 countries', c[en ? 'es' : 'en']]);
  });
  Object.keys(SO_PAISES).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang())).forEach(i => {
    SO_CONDUCTAS.forEach(c => {
      const d = SO_PAISES[i][c.k];
      const otro = (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[i]) ? COUNTRY_NAMES[i][en ? 'es' : 'en'] : i;
      rows.push([i, pt_name(i), c.k, c[pt_lang()], d[0], d[1], so_obs(d), d[2], d[3], d[4], otro, c[en ? 'es' : 'en']]);
    });
  });
  pt_downloadCsv(en ? 'the-atlas-solidarity-and-trust.csv' : 'el-atlas-solidaridad-y-confianza.csv', header, rows);
}
const PT_SOLIDARIDAD = {
  id: 28, dec: 1, rowH: 64,
  rows: () => SO_CONDUCTAS.map(c => ({ k: c.k, label: c[pt_lang()] })),
  series: so_series,
  tooltip: so_tooltip,
  afterDraw: () => {
    if (typeof atlasSetHeading === 'function') atlasSetHeading(28, state[28].pais === SO_DEFAULT, { title: 'c28-title', titleNeutral: 'c28-title-neutral' });
    const sub = document.querySelector('.chart-block[data-chart="28"] .chart-subtitle');
    if (sub) sub.textContent = state[28].pais === SO_DEFAULT ? pt_T('c28-subtitle') : pt_name(state[28].pais) + '. ' + pt_T('c28-sub-png');
  },
  syncUrl: () => {
    if (typeof atlasSyncUrlTodoONada !== 'function') return;
    atlasSyncUrlTodoONada({ pais: state[28].pais }, { pais: SO_DEFAULT });
  },
  init: () => {
    state[28] = { pais: SO_DEFAULT };
    so_fillSelect();
    const sel = document.getElementById('pt-pais-select');
    if (sel) {
      sel.addEventListener('change', () => {
        state[28].pais = (sel.value === SO_DEFAULT || SO_PAISES[sel.value]) ? sel.value : SO_DEFAULT;
        drawPuntos();
      });
      // Estado entrante: se aplica moviendo el selector real.
      const p = (typeof atlasUrlParam === 'function') ? atlasUrlParam('pais') : null;
      if (p && SO_PAISES[p]) { sel.value = p; sel.dispatchEvent(new Event('change')); }
    }
  },
  onLang: () => { so_fillSelect(); },
  csv: so_csv,
  // Con un país elegido el título es neutro: el PNG tiene que decir de qué país es.
  pngSubtitle: () => state[28].pais === SO_DEFAULT ? pt_T('c28-subtitle') : pt_name(state[28].pais) + '. ' + pt_T('c28-sub-png'),
  pngSource: () => pt_T(state[28].pais === SO_DEFAULT ? 'c28-sources-png-prom' : 'c28-sources-png')
};

// =============================================================
//  29 · La libertad de estar juntos: doble ranking de puntos
// =============================================================
// Dos paneles lado a lado (uno debajo del otro en el celular), cada uno con su propio universo
// de países: movilidad relacional (Thomson et al. 2018, 39) y flexibilidad de las normas, que es
// la escala de rigidez de Eriksson et al. (2021, 57) con el orden invertido. La selección es una
// sola: cada país elegido aparece en los paneles donde tiene dato. La posición del punto es el
// valor del índice dentro del rango de TODOS los países del estudio, y el puesto también.
const LB_DEFAULT = ['MEX', 'PRI', 'VEN', 'BRA', 'COL', 'CHL', 'ARG', 'PER', 'ECU', 'FRA', 'NLD', 'USA', 'SWE', 'ESP', 'GBR', 'DEU',
  'KOR', 'TUR', 'MAR', 'EGY', 'MYS', 'HUN', 'JPN', 'GHA', 'CHN', 'IND'];
// Malasia entra por el panel de movilidad relacional, donde el texto de la nota la nombra como
// extremo junto con Japón (pedido de Daniel, 22-dic-2026, en lugar de Taiwán). En la selección de
// fábrica no se dibuja en el panel de normas, que ya tiene sus 20 países; si el lector cambia la
// selección vuelve la regla general (cada país aparece donde tiene dato).
const LB_DEFAULT_SOLO = { MYS: 'mov' };
const LB_LATAM = 'Latin America';
const LB_COL_LA = '#BE5D32', LB_TXT_LA = '#8B3F1E', LB_COL_RESTO = '#A39C8E', LB_TRACK = '#E6E0D0', LB_MEDIA = '#8A7F70';
let lb_cache = null;
function lb_paneles() {
  if (lb_cache) return lb_cache;
  const arma = (k, filas, val) => {
    const vs = filas.map(val);
    const lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs), pad = (hi - lo) * 0.04;
    const por = {};
    filas.forEach((f, i) => { por[f[0]] = { iso: f[0], v: val(f), raw: f[1], puesto: i + 1, anio: f[2], n: f[3] }; });
    return { k: k, n: filas.length, lo: lo - pad, hi: hi + pad, vs: vs, por: por };
  };
  lb_cache = [arma('mov', LB_MOVILIDAD, f => f[1]), arma('flex', LB_RIGIDEZ, f => -f[1])];
  return lb_cache;
}
function lb_valido(iso) { return lb_paneles().some(p => !!p.por[iso]); }
function lb_esLatam(iso) { return LB_REGION[iso] === LB_LATAM; }
function lb_orden(sel) {
  return sel.slice().sort((a, b) => (lb_esLatam(b) - lb_esLatam(a)) || pt_name(a).localeCompare(pt_name(b), pt_lang()));
}
function lb_esDefault() {
  const s = state[29].selected;
  return pt_stat() === 'mean' && s.length === LB_DEFAULT.length && LB_DEFAULT.every(k => s.indexOf(k) >= 0);
}
function lb_toggle(k) {
  const s = state[29].selected, i = s.indexOf(k);
  if (i >= 0) s.splice(i, 1); else if (lb_valido(k)) s.push(k);
  lb_renderChips(); drawPuntos();
}
function lb_renderChips() {
  const cont = document.getElementById('pt-selected-chips');
  if (!cont) return;
  cont.innerHTML = '';
  lb_orden(state[29].selected).forEach(k => {
    const chip = document.createElement('span');
    chip.className = 'm-selected-chip';
    chip.style.background = lb_esLatam(k) ? LB_COL_LA : '#8A8579';
    chip.appendChild(document.createTextNode(pt_name(k)));
    const x = document.createElement('button');
    x.className = 'm-chip-x'; x.innerHTML = '×';
    x.setAttribute('aria-label', pt_T('chip-remove'));
    x.addEventListener('click', () => lb_toggle(k));
    chip.appendChild(x);
    cont.appendChild(chip);
  });
  const hint = document.getElementById('pt-picker-hint');
  if (hint) hint.textContent = state[29].selected.length ? '' : pt_T('c29-pick-hint');
}
function lb_setupSearch() {
  const input = document.getElementById('pt-search');
  const results = document.getElementById('pt-search-results');
  if (!input || !results) return;
  let matches = [], active = -1;
  const find = (q) => {
    if (!q) return [];
    const qn = pt_normalize(q);
    return Object.keys(LB_REGION).map(i => ({ k: i, name: pt_name(i) }))
      .filter(c => pt_normalize(c.name).includes(qn))
      .sort((a, b) => a.name.localeCompare(b.name, pt_lang())).slice(0, 8);
  };
  const elegir = (k) => { lb_toggle(k); input.value = ''; matches = []; results.innerHTML = ''; results.classList.remove('open'); };
  const render = () => {
    if (!matches.length) { results.innerHTML = ''; results.classList.remove('open'); return; }
    results.innerHTML = matches.map((c, i) => {
      const cls = 'm-search-result' + (i === active ? ' m-active' : '') + (state[29].selected.indexOf(c.k) >= 0 ? ' m-already' : '');
      return '<div class="' + cls + '" data-k="' + c.k + '">' + c.name + '</div>';
    }).join('');
    results.classList.add('open');
    results.querySelectorAll('.m-search-result[data-k]').forEach(el => {
      el.addEventListener('mousedown', (ev) => { ev.preventDefault(); elegir(el.dataset.k); });
    });
  };
  input.addEventListener('input', (e) => { matches = find(e.target.value); active = -1; render(); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && matches.length) { ev.preventDefault(); active = (active + 1) % matches.length; render(); }
    else if (ev.key === 'ArrowUp' && matches.length) { ev.preventDefault(); active = (active - 1 + matches.length) % matches.length; render(); }
    else if (ev.key === 'Enter' && matches.length) { ev.preventDefault(); elegir(matches[active >= 0 ? active : 0].k); }
    else if (ev.key === 'Escape') { results.classList.remove('open'); input.blur(); }
  });
  document.addEventListener('click', (ev) => {
    if (!input.contains(ev.target) && !results.contains(ev.target)) results.classList.remove('open');
  });
}
function lb_tooltip(iso) {
  const P = lb_paneles(), m = P[0].por[iso], f = P[1].por[iso];
  const de = (r, p) => pt_T('c29-tt-puesto').replace('{P}', r.puesto).replace('{N}', p.n);
  let h = '<strong>' + pt_name(iso) + '</strong><div class="tt-sub">' + pt_T('reg.' + LB_REGION[iso]) + '</div>';
  if (m) h += '<div class="tt-row"><span>' + pt_T('c29-tt-mov') + '</span><span style="white-space:nowrap">' + pt_signed(m.raw, 2) + ' · ' + de(m, P[0]) + '</span></div>'
    + '<div class="tt-sub">' + pt_T('c27-tt-encuesta').replace('{Y}', m.anio).replace('{N}', pt_num(m.n, 0)) + '</div>';
  if (f) h += '<div class="tt-row"><span>' + pt_T('c29-tt-rig') + '</span><span style="white-space:nowrap">' + pt_num(f.raw, 2) + ' · ' + de(f, P[1]) + '</span></div>';
  return h;
}
function lb_csv() {
  const en = pt_lang() === 'en', P = lb_paneles();
  const header = en
    ? ['iso3', 'country', 'region', 'relational_mobility_latent_mean', 'relational_mobility_rank_of_39', 'relational_mobility_survey_year', 'relational_mobility_sample_size', 'norm_tightness_scale', 'norm_looseness_rank_of_57', 'country_es']
    : ['iso3', 'pais', 'region', 'movilidad_relacional_media_latente', 'movilidad_relacional_puesto_de_39', 'movilidad_relacional_anio_encuesta', 'movilidad_relacional_casos', 'rigidez_de_las_normas_escala', 'flexibilidad_de_las_normas_puesto_de_57', 'pais_en'];
  const rows = Object.keys(LB_REGION).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang())).map(i => {
    const m = P[0].por[i], f = P[1].por[i];
    const otro = (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[i]) ? COUNTRY_NAMES[i][en ? 'es' : 'en'] : i;
    return [i, pt_name(i), pt_T('reg.' + LB_REGION[i]), m ? m.raw : null, m ? m.puesto : null, m ? m.anio : null, m ? m.n : null, f ? f.raw : null, f ? f.puesto : null, otro];
  });
  pt_downloadCsv(en ? 'the-atlas-relational-mobility-and-norm-flexibility.csv' : 'el-atlas-movilidad-relacional-y-flexibilidad-de-las-normas.csv', header, rows);
}
function lb_sizes(mode) {
  if (mode === 'png') return { lbl: 23, val: 22, col: 19, head: 27, sub: 22, leg: 22, r: 10, ring: 2.5, trk: 3, rowH: 0, rowMax: 46, legRowH: 40, padTop: 10, legGap: 18, headGap: 12, lblPad: 14, rankGap: 14, padBot: 6, panelGap: 0 };
  if (mode === 'mob') return { lbl: 32, val: 30, col: 26, head: 38, sub: 30, leg: 29, r: 15, ring: 3, trk: 4, rowH: 62, rowMax: 62, legRowH: 52, padTop: 12, legGap: 26, headGap: 16, lblPad: 18, rankGap: 18, padBot: 10, panelGap: 56 };
  return { lbl: 13, val: 12.5, col: 11, head: 15, sub: 12.5, leg: 12.5, r: 6, ring: 1.8, trk: 2, rowH: 25, rowMax: 25, legRowH: 24, padTop: 8, legGap: 12, headGap: 8, lblPad: 12, rankGap: 10, padBot: 8, panelGap: 0 };
}
function lb_draw(svg) {
  const fmt = (typeof getActivePngFormat === 'function') ? getActivePngFormat() : null;
  const mode = fmt ? 'png' : (pt_isMobile() ? 'mob' : 'desk');
  const isPng = !!fmt;
  const S = lb_sizes(mode);
  const W = (fmt && typeof PNG_FORMATS !== 'undefined' && PNG_FORMATS[fmt]) ? PNG_FORMATS[fmt].vbW : 1100;
  if (typeof applyFormatWrapper === 'function') applyFormatWrapper(svg, fmt);
  const apilado = mode === 'mob';
  const sel = state[29].selected;
  const selDeFabrica = sel.length === LB_DEFAULT.length && LB_DEFAULT.every(k => sel.indexOf(k) >= 0);
  const Q = lb_paneles().map(p => ({ p: p, rows: sel.filter(i => p.por[i] && !(selDeFabrica && LB_DEFAULT_SOLO[i] && LB_DEFAULT_SOLO[i] !== p.k)).map(i => p.por[i]).sort((a, b) => a.puesto - b.puesto) }));
  const padX = mode === 'desk' ? 10 : 8, gap = apilado ? 0 : (mode === 'desk' ? 70 : 46);
  const panelW = apilado ? W - padX * 2 : (W - padX * 2 - gap) / 2;

  // Leyenda: los dos colores y la línea del promedio.
  const legIt = [{ dot: LB_COL_LA, t: pt_T('c29-leg-la') }, { dot: LB_COL_RESTO, t: pt_T('c29-leg-resto') }, { dash: true, t: pt_T(pt_statK('pt-ref')) }];
  const swW = (it) => it.dash ? S.leg * 1.5 : S.r * 2;
  legIt.forEach(it => { it.w = swW(it) + S.r * 0.9 + pt_measure(it.t, S.leg, 600); });
  const legGapItem = S.leg * 1.5, legRows = []; let cur = [], curW = 0;
  legIt.forEach(it => {
    const add = (cur.length ? legGapItem : 0) + it.w;
    if (cur.length && curW + add > W - padX * 2) { legRows.push({ items: cur, w: curW }); cur = []; curW = 0; }
    curW += (cur.length ? legGapItem : 0) + it.w; cur.push(it);
  });
  if (cur.length) legRows.push({ items: cur, w: curW });
  const top0 = S.padTop + legRows.length * S.legRowH + S.legGap;

  // Columnas: nombres (un ancho común a los dos paneles, para que queden alineados) y puesto.
  let lblW = 0;
  Q.forEach(q => q.rows.forEach(r => { lblW = Math.max(lblW, pt_measure(pt_name(r.iso), S.lbl, 700)); }));
  lblW += S.lblPad;
  const rankW = pt_measure('00', S.val, 600) + S.rankGap;
  Q.forEach(q => {
    q.tl = pt_wrap(pt_T('c29-p-' + q.p.k), S.head, 700, panelW);
    q.sl = pt_wrap(pt_T('c29-p-' + q.p.k + '-sub'), S.sub, 400, panelW);
    q.headH = q.tl.length * S.head * 1.2 + q.sl.length * S.sub * 1.3 + S.headGap + S.col * 1.6;
  });
  const headH = Math.max(Q[0].headH, Q[1].headH);
  const maxRows = Math.max(1, Q[0].rows.length, Q[1].rows.length);
  let rowH, H;
  if (isPng) {
    H = pt_pngVbH(fmt, W);
    rowH = Math.min(S.rowMax, (H - top0 - headH - S.padBot) / maxRows);
  } else if (apilado) {
    rowH = S.rowH;
    H = top0 + Q.reduce((a, q) => a + q.headH + Math.max(1, q.rows.length) * rowH, 0) + S.panelGap + S.padBot;
  } else {
    rowH = S.rowH;
    H = top0 + headH + maxRows * rowH + S.padBot;
  }
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.round(H));

  // Leyenda
  legRows.forEach((lr, ri) => {
    let x = (W - lr.w) / 2;
    const y = S.padTop + ri * S.legRowH + S.legRowH / 2;
    lr.items.forEach(it => {
      if (it.dash) {
        const ln = pt_el('line');
        ln.setAttribute('x1', x + swW(it) / 2); ln.setAttribute('x2', x + swW(it) / 2);
        ln.setAttribute('y1', y - S.leg * 0.62); ln.setAttribute('y2', y + S.leg * 0.62);
        ln.style.stroke = LB_MEDIA; ln.style.strokeWidth = (mode === 'desk' ? 1.3 : 2.2) + 'px';
        ln.style.strokeDasharray = mode === 'desk' ? '2 3' : '3 6'; ln.style.strokeLinecap = 'round';
        svg.appendChild(ln);
      } else {
        svg.appendChild(pt_mark(0, x + S.r, y, S.r * 0.92, it.dot, 0.01));
      }
      pt_text(svg, it.t, x + swW(it) + S.r * 0.9, y + S.leg * 0.34, { size: S.leg, weight: 600, fill: PT_INK });
      x += it.w + legGapItem;
    });
  });

  let py = top0;
  Q.forEach((q, pi) => {
    const px = apilado ? padX : padX + pi * (panelW + gap);
    const hH = apilado ? q.headH : headH;
    let y = py + S.head * 0.86;
    q.tl.forEach(l => { pt_text(svg, l, px, y, { size: S.head, weight: 700, fill: PT_INK }); y += S.head * 1.2; });
    y += S.sub * 0.1;
    q.sl.forEach(l => { pt_text(svg, l, px, y, { size: S.sub, fill: PT_AXIS }); y += S.sub * 1.3; });
    const rowsTop = py + hH;
    if (q.rows.length) pt_text(svg, pt_T('c29-col'), px + panelW, rowsTop - S.col * 0.55, { anchor: 'end', size: S.col, weight: 600, fill: PT_AXIS });
    const tx0 = px + lblW + S.r, tx1 = px + panelW - rankW - S.r;
    const xS = (v) => tx0 + ((v - q.p.lo) / (q.p.hi - q.p.lo)) * (tx1 - tx0);
    if (q.rows.length) {
      // Sentido del eje: hacia la derecha hay más libertad en los dos paneles.
      const mas = pt_T('c29-mas') + ' \u2192', menos = '\u2190 ' + pt_T('c29-menos');
      const xFin = px + panelW - pt_measure(pt_T('c29-col'), S.col, 600) - S.col * 1.3, xIni = tx0 - S.r;
      pt_text(svg, mas, xFin, rowsTop - S.col * 0.55, { anchor: 'end', size: S.col, weight: 600, fill: PT_AXIS });
      if (xIni + pt_measure(menos, S.col, 600) + S.col * 1.5 < xFin - pt_measure(mas, S.col, 600))
        pt_text(svg, menos, xIni, rowsTop - S.col * 0.55, { size: S.col, weight: 600, fill: PT_AXIS });
    }

    const gTrk = pt_el('g'); svg.appendChild(gTrk);
    q.rows.forEach((r, i) => {
      const cy = rowsTop + i * rowH + rowH / 2;
      const tr = pt_el('line');
      tr.setAttribute('x1', tx0 - S.r); tr.setAttribute('x2', tx1 + S.r); tr.setAttribute('y1', cy); tr.setAttribute('y2', cy);
      tr.style.stroke = LB_TRACK; tr.style.strokeWidth = S.trk + 'px'; tr.style.strokeLinecap = 'round';
      gTrk.appendChild(tr);
    });
    if (q.rows.length) {
      const ml = pt_el('line'), mx = xS(pt_agg(q.p.vs));
      ml.setAttribute('x1', mx); ml.setAttribute('x2', mx);
      ml.setAttribute('y1', rowsTop + 2); ml.setAttribute('y2', rowsTop + q.rows.length * rowH - 2);
      ml.style.stroke = LB_MEDIA; ml.style.strokeWidth = (mode === 'desk' ? 1.3 : 2.2) + 'px';
      ml.style.strokeDasharray = mode === 'desk' ? '2 4' : '3 7'; ml.style.strokeLinecap = 'round';
      ml.setAttribute('data-lb-media', q.p.k);
      svg.appendChild(ml);
    } else {
      pt_text(svg, pt_T('c29-vacio'), px, rowsTop + rowH * 0.7, { size: S.lbl, fill: PT_AXIS });
    }
    q.rows.forEach((r, i) => {
      const cy = rowsTop + i * rowH + rowH / 2, la = lb_esLatam(r.iso);
      const g = pt_el('g'); g.setAttribute('data-serie', r.iso); g.setAttribute('data-lb-panel', q.p.k); g.style.transition = 'opacity 0.15s ease';
      pt_text(g, pt_name(r.iso), px + lblW - S.lblPad, cy + S.lbl * 0.34, { anchor: 'end', size: S.lbl, weight: la ? 700 : 500, fill: la ? LB_TXT_LA : PT_INK_SOFT });
      g.appendChild(pt_mark(0, xS(r.v), cy, S.r, la ? LB_COL_LA : LB_COL_RESTO, S.ring));
      pt_text(g, String(r.puesto), px + panelW, cy + S.val * 0.34, { anchor: 'end', size: S.val, weight: 600, fill: la ? LB_TXT_LA : PT_AXIS });
      if (!isPng) {
        const hit = pt_el('rect');
        hit.setAttribute('x', px); hit.setAttribute('y', cy - rowH / 2); hit.setAttribute('width', panelW); hit.setAttribute('height', rowH);
        hit.setAttribute('fill', 'transparent'); hit.style.cursor = 'pointer';
        hit.addEventListener('mouseenter', (ev) => { pt_emph(r.iso); pt_showTip(ev, r.iso); });
        hit.addEventListener('mousemove', (ev) => pt_posTip(ev));
        hit.addEventListener('mouseleave', () => { pt_emph(null); pt_hideTip(); });
        hit.addEventListener('click', (ev) => { pt_emph(r.iso); pt_showTip(ev, r.iso); ev.stopPropagation(); });
        g.appendChild(hit);
      }
      svg.appendChild(g);
    });
    if (apilado) py = rowsTop + Math.max(1, q.rows.length) * rowH + S.panelGap;
  });

  if (PT.afterDraw) PT.afterDraw(isPng);
  if (!isPng && pt_urlLista && PT.syncUrl) PT.syncUrl();
}
const PT_LIBERTAD = {
  id: 29,
  draw: lb_draw,
  tooltip: lb_tooltip,
  afterDraw: () => {
    if (typeof atlasSetHeading === 'function') atlasSetHeading(29, lb_esDefault(), { title: 'c29-title', titleNeutral: 'c29-title-neutral' });
  },
  syncUrl: () => {
    if (typeof atlasSyncUrlTodoONada !== 'function') return;
    atlasSyncUrlTodoONada({ estadistico: pt_statUrl(), paises: state[29].selected.slice().sort().join('~') || '-' }, { estadistico: 'promedio', paises: LB_DEFAULT.slice().sort().join('~') });
  },
  usaStat: true,
  init: () => {
    state[29] = { selected: LB_DEFAULT.slice() };
    lb_setupSearch();
    // Estado entrante: se aplica con el mismo handler que usan el buscador y los chips.
    const p = (typeof atlasUrlParam === 'function') ? atlasUrlParam('paises') : null;
    if (p !== null && p !== '') {
      const pedidos = p === '-' ? [] : p.split('~').filter(lb_valido);
      state[29].selected.slice().forEach(k => { if (pedidos.indexOf(k) < 0) lb_toggle(k); });
      pedidos.forEach(k => { if (state[29].selected.indexOf(k) < 0) lb_toggle(k); });
    }
    lb_renderChips();
  },
  onLang: () => { lb_renderChips(); },
  csv: lb_csv,
  pngSubtitle: () => pt_T('c29-subtitle'),
  pngSource: () => pt_T('c29-sources-png')
};

// =============================================================
//  30 · Sentir y expresar emociones (dumbbell)
//  31 · Expresión respecto de lo esperable (ranking de residuos)
// =============================================================
// Krys et al. (2022): frecuencia con que se sienten y se expresan 16 emociones positivas y 14
// negativas, de 1 (nunca) a 9 (todo el tiempo), en 48 países. Las dos páginas comparten datos,
// selección de países y selector de emociones; cambia el dibujo. El residuo es la distancia a la
// recta expresa = a + b × siente ajustada entre los 48 países (viene calculado en data-expresion.js).
const EX_DEFAULT = ['ARG', 'BRA', 'CHL', 'COL', 'MEX', 'GTM', 'SLV', 'USA', 'GBR', 'DEU', 'FRA', 'ITA', 'POL', 'RUS', 'TUR', 'JPN', 'CHN', 'KOR', 'GHA', 'ISL'];
function ex_st() { return state[PT.id]; }
// Columna inicial de cada grupo de emociones en EX_PAISES: positivas, negativas y todas (las 30 juntas).
const EX_OFF = { pos: 0, neg: 3, tot: 8 };
const EX_URL = { pos: 'positivas', neg: 'negativas', tot: 'totales' };
function ex_res() { return PT.vista === 'residuo'; }
function ex_rank() { return PT.vista === 'ranking'; }
// Agregados (solo en el ranking): 'AL' = América Latina, 'MU' = los 48 países del estudio. Son filas y chips como
// cualquier país, y su valor es el promedio o la mediana de sus países según el selector.
const EX_AGG = { AL: 'c32-agg-la', MU: 'c32-agg-mu' };
function ex_esAgg(k) { return !!EX_AGG[k]; }
function ex_valido(k) { return !!EX_PAISES[k] || (ex_rank() && ex_esAgg(k)); }
function ex_nombre(k) { return ex_esAgg(k) ? pt_T(pt_statK(EX_AGG[k])) : pt_name(k); }
function ex_miembros(k) { return Object.keys(EX_PAISES).filter(i => k !== 'AL' || EX_REGION[i] === LB_LATAM); }
function ex_esLatam(iso) { return iso === 'AL' || EX_REGION[iso] === LB_LATAM; }
function ex_v(iso) {
  const o = EX_OFF[ex_st().val] || 0;
  if (ex_esAgg(iso)) {
    const m = ex_miembros(iso), pr = (j) => pt_agg(m.map(i => EX_PAISES[i][j]));
    return { iso: iso, agg: true, n: m.length, siente: pr(o), expresa: pr(o + 1), resid: pr(o + 2), dif: Number((pr(o + 1) - pr(o)).toFixed(2)) };
  }
  const q = EX_PAISES[iso];
  return { iso: iso, siente: q[o], expresa: q[o + 1], resid: q[o + 2], dif: Number((q[o + 1] - q[o]).toFixed(2)) };
}
function ex_orden(sel) {
  return sel.slice().sort((a, b) => (ex_esAgg(a) - ex_esAgg(b)) || (ex_esLatam(b) - ex_esLatam(a)) || ex_nombre(a).localeCompare(ex_nombre(b), pt_lang()));
}
function ex_esDefault() {
  const s = ex_st().selected;
  return ex_st().val === 'pos' && pt_stat() === 'mean' && s.length === PT.def.length && PT.def.every(k => s.indexOf(k) >= 0);
}
function ex_toggle(k) {
  const s = ex_st().selected, i = s.indexOf(k);
  if (i >= 0) s.splice(i, 1); else if (ex_valido(k)) s.push(k);
  ex_renderChips(); drawPuntos();
}
function ex_setVal(v) {
  ex_st().val = EX_OFF[v] != null ? v : 'pos';
  document.querySelectorAll('#ex-val button').forEach(b => {
    const on = b.dataset.val === ex_st().val;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  drawPuntos();
}
function ex_renderChips() {
  const cont = document.getElementById('pt-selected-chips');
  if (!cont) return;
  cont.innerHTML = '';
  ex_orden(ex_st().selected).forEach(k => {
    const chip = document.createElement('span');
    chip.className = 'm-selected-chip';
    chip.style.background = ex_esLatam(k) ? LB_COL_LA : '#8A8579';
    chip.appendChild(document.createTextNode(ex_nombre(k)));
    const x = document.createElement('button');
    x.className = 'm-chip-x'; x.innerHTML = '×';
    x.setAttribute('aria-label', pt_T('chip-remove'));
    x.addEventListener('click', () => ex_toggle(k));
    chip.appendChild(x);
    cont.appendChild(chip);
  });
  const hint = document.getElementById('pt-picker-hint');
  if (hint) hint.textContent = ex_st().selected.length ? '' : pt_T('c29-pick-hint');
  const todos = document.getElementById('ex-todos');
  if (todos) todos.style.display = Object.keys(EX_PAISES).every(k => ex_st().selected.indexOf(k) >= 0) ? 'none' : '';
}
function ex_setupSearch() {
  const input = document.getElementById('pt-search');
  const results = document.getElementById('pt-search-results');
  if (!input || !results) return;
  let matches = [], active = -1;
  const find = (q) => {
    if (!q) return [];
    const qn = pt_normalize(q);
    return Object.keys(EX_PAISES).concat(ex_rank() ? Object.keys(EX_AGG) : []).map(i => ({ k: i, name: ex_nombre(i) }))
      .filter(c => pt_normalize(c.name).includes(qn))
      .sort((a, b) => a.name.localeCompare(b.name, pt_lang())).slice(0, 8);
  };
  const elegir = (k) => { ex_toggle(k); input.value = ''; matches = []; results.innerHTML = ''; results.classList.remove('open'); };
  const render = () => {
    if (!matches.length) { results.innerHTML = ''; results.classList.remove('open'); return; }
    results.innerHTML = matches.map((c, i) => {
      const cls = 'm-search-result' + (i === active ? ' m-active' : '') + (ex_st().selected.indexOf(c.k) >= 0 ? ' m-already' : '');
      return '<div class="' + cls + '" data-k="' + c.k + '">' + c.name + '</div>';
    }).join('');
    results.classList.add('open');
    results.querySelectorAll('.m-search-result[data-k]').forEach(el => {
      el.addEventListener('mousedown', (ev) => { ev.preventDefault(); elegir(el.dataset.k); });
    });
  };
  input.addEventListener('input', (e) => { matches = find(e.target.value); active = -1; render(); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && matches.length) { ev.preventDefault(); active = (active + 1) % matches.length; render(); }
    else if (ev.key === 'ArrowUp' && matches.length) { ev.preventDefault(); active = (active - 1 + matches.length) % matches.length; render(); }
    else if (ev.key === 'Enter' && matches.length) { ev.preventDefault(); elegir(matches[active >= 0 ? active : 0].k); }
    else if (ev.key === 'Escape') { results.classList.remove('open'); input.blur(); }
  });
  document.addEventListener('click', (ev) => {
    if (!input.contains(ev.target) && !results.contains(ev.target)) results.classList.remove('open');
  });
}
function ex_tooltip(iso) {
  const r = ex_v(iso), q = EX_PAISES[iso], valK = 'c30-val-' + ex_st().val;
  if (r.agg) {
    const f = (k, v) => '<div class="tt-row"><span>' + pt_T(k) + '</span><span style="white-space:nowrap">' + v + '</span></div>';
    return '<strong>' + ex_nombre(iso) + '</strong><div class="tt-sub">' + pt_T(pt_statK('c32-tt-agg')).replace('{N}', r.n) + ' · ' + pt_T(valK) + '</div>'
      + f('c30-tt-expresa', pt_num(r.expresa, 2)) + f('c30-tt-siente', pt_num(r.siente, 2));
  }
  const todos = Object.keys(EX_PAISES).map(ex_v).sort((a, b) => b.resid - a.resid);
  const puesto = todos.findIndex(x => x.iso === iso) + 1;
  const fila = (k, v) => '<div class="tt-row"><span>' + pt_T(k) + '</span><span style="white-space:nowrap">' + v + '</span></div>';
  return '<strong>' + pt_name(iso) + '</strong><div class="tt-sub">' + pt_T('reg.' + EX_REGION[iso]) + ' · ' + pt_T(valK) + '</div>'
    + fila('c30-tt-siente', pt_num(r.siente, 2)) + fila('c30-tt-expresa', pt_num(r.expresa, 2)) + fila('c30-col', pt_signed(r.dif, 2))
    + fila('c30-tt-resid', pt_signed(r.resid, 2) + ' · ' + pt_T('c29-tt-puesto').replace('{P}', puesto).replace('{N}', todos.length))
    + '<div class="tt-sub">' + pt_T('c30-tt-muestra').replace('{N}', pt_num(q[6], 0)).replace('{P}', q[7]) + '</div>';
}
function ex_csv() {
  const en = pt_lang() === 'en';
  const header = en
    ? ['iso3', 'country', 'region', 'positive_felt', 'positive_expressed', 'positive_difference', 'positive_vs_expected', 'negative_felt', 'negative_expressed', 'negative_difference', 'negative_vs_expected', 'all_felt', 'all_expressed', 'all_difference', 'all_vs_expected', 'respondents', 'students_pct', 'country_es']
    : ['iso3', 'pais', 'region', 'positivas_siente', 'positivas_expresa', 'positivas_diferencia', 'positivas_respecto_de_lo_esperable', 'negativas_siente', 'negativas_expresa', 'negativas_diferencia', 'negativas_respecto_de_lo_esperable', 'todas_siente', 'todas_expresa', 'todas_diferencia', 'todas_respecto_de_lo_esperable', 'casos', 'estudiantes_pct', 'pais_en'];
  const rows = Object.keys(EX_PAISES).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang())).map(i => {
    const q = EX_PAISES[i];
    const otro = (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[i]) ? COUNTRY_NAMES[i][en ? 'es' : 'en'] : i;
    return [i, pt_name(i), pt_T('reg.' + EX_REGION[i]), q[0], q[1], (q[1] - q[0]).toFixed(2), q[2], q[3], q[4], (q[4] - q[3]).toFixed(2), q[5], q[8], q[9], (q[9] - q[8]).toFixed(2), q[10], q[6], q[7], otro];
  });
  const base = ex_res() ? ['el-atlas-expresion-emocional-respecto-de-lo-esperable', 'the-atlas-emotional-expression-vs-expected'] : ex_rank() ? ['el-atlas-expresion-de-emociones-por-pais', 'the-atlas-expression-of-emotions-by-country'] : ['el-atlas-sentir-y-expresar-emociones', 'the-atlas-feeling-and-expressing-emotions'];
  pt_downloadCsv(base[en ? 1 : 0] + '.csv', header, rows);
}
function ex_sizes(mode) {
  if (mode === 'png') return { lbl: 24, val: 23, col: 20, tick: 20, leg: 22, r: 10, ring: 2.5, holo: 3.5, trk: 2, bar: 5, rowH: 0, rowMax: 44, legRowH: 40, padTop: 10, legGap: 16, headGap: 12, lblPad: 16, valGap: 16, padBot: 6 };
  if (mode === 'mob') return { lbl: 32, val: 30, col: 26, tick: 25, leg: 29, r: 15, ring: 3, holo: 5, trk: 3, bar: 7, rowH: 62, rowMax: 62, legRowH: 52, padTop: 12, legGap: 24, headGap: 16, lblPad: 18, valGap: 20, padBot: 10 };
  return { lbl: 13, val: 12.5, col: 11, tick: 11.5, leg: 12.5, r: 6, ring: 1.8, holo: 2.2, trk: 1.2, bar: 3, rowH: 25, rowMax: 25, legRowH: 24, padTop: 8, legGap: 12, headGap: 8, lblPad: 12, valGap: 12, padBot: 8 };
}
function ex_draw(svg) {
  const fmt = (typeof getActivePngFormat === 'function') ? getActivePngFormat() : null;
  const mode = fmt ? 'png' : (pt_isMobile() ? 'mob' : 'desk');
  const isPng = !!fmt;
  const S = ex_sizes(mode);
  const W = (fmt && typeof PNG_FORMATS !== 'undefined' && PNG_FORMATS[fmt]) ? PNG_FORMATS[fmt].vbW : 1100;
  if (typeof applyFormatWrapper === 'function') applyFormatWrapper(svg, fmt);
  const st = ex_st(), res = ex_res(), rank = ex_rank(), neg = st.val === 'neg', tot = st.val === 'tot';
  const rows = st.selected.filter(ex_valido).map(ex_v).sort((a, b) => res ? (b.resid - a.resid) : (b.expresa - a.expresa));
  const padX = mode === 'desk' ? 10 : 8;

  // Leyenda
  const legIt = ((res || rank) ? [] : [{ k: 'hueco', t: pt_T('c30-leg-siente') }, { k: 'lleno', t: pt_T('c30-leg-expresa') }])
    .concat([{ k: 'la', t: pt_T('c29-leg-la') }, { k: 'resto', t: pt_T('c29-leg-resto') }])
    .concat((rank && rows.some(r => r.agg)) ? [{ k: 'hueco', t: pt_T(pt_statK('pt-stat')) }] : []);
  legIt.forEach(it => { it.w = S.r * 2 + S.r * 0.9 + pt_measure(it.t, S.leg, 600); });
  const legGapItem = S.leg * 1.5, legRows = []; let cur = [], curW = 0;
  legIt.forEach(it => {
    const add = (cur.length ? legGapItem : 0) + it.w;
    if (cur.length && curW + add > W - padX * 2) { legRows.push({ items: cur, w: curW }); cur = []; curW = 0; }
    curW += (cur.length ? legGapItem : 0) + it.w; cur.push(it);
  });
  if (cur.length) legRows.push({ items: cur, w: curW });
  const top0 = S.padTop + legRows.length * S.legRowH + S.legGap;

  // Columnas y eje
  let lblW = 0;
  rows.forEach(r => { lblW = Math.max(lblW, pt_measure(ex_nombre(r.iso), S.lbl, 700)); });
  lblW += S.lblPad;
  const colHead = pt_T(res ? 'c31-col' : rank ? 'c32-col' : 'c30-col');
  const colLines = pt_wrap(colHead, S.col, 600, pt_measure('+0,000', S.val, 600) * 1.9);
  const valW = Math.max(pt_measure('+0,00', S.val, 600), Math.max.apply(null, colLines.map(l => pt_measure(l, S.col, 600)))) + S.valGap;
  const x0 = padX + lblW + S.r, x1 = W - padX - valW - S.r;
  const dom = res ? [-0.43, 0.43] : (neg ? [2.6, 5.35] : tot ? [3.4, 5.75] : [3.9, 6.6]);
  const ticks = res ? [-0.4, -0.2, 0, 0.2, 0.4] : (neg ? [3, 4, 5] : tot ? [4, 5] : [4, 5, 6]);
  const xS = (v) => x0 + ((v - dom[0]) / (dom[1] - dom[0])) * (x1 - x0);
  const tickW = (xS(ticks[1]) - xS(ticks[0])) - S.tick;
  const tl = ticks.map(v => res ? [v === 0 ? '0' : pt_signed(v, 1)] : [String(v)].concat(pt_wrap(pt_T('c30-ancla-' + v), S.tick, 400, tickW)));
  const tickLines = Math.max.apply(null, tl.map(a => a.length));
  const dirH = res ? S.tick * 1.5 : 0;
  const headH = Math.max(dirH + tickLines * S.tick * 1.22, colLines.length * S.col * 1.2) + S.headGap;
  const nRows = Math.max(1, rows.length);
  let rowH, H;
  if (isPng) {
    H = pt_pngVbH(fmt, W);
    rowH = Math.min(S.rowMax, (H - top0 - headH - S.padBot) / nRows);
  } else {
    rowH = S.rowH;
    H = top0 + headH + nRows * rowH + S.padBot;
  }
  // Con muchos países en el PNG las filas se angostan: el texto y los puntos acompañan.
  const k = Math.min(1, rowH / (S.lbl * 1.12));
  const fLbl = S.lbl * k, fVal = S.val * k, rad = Math.max(S.r * 0.5, S.r * Math.min(1, rowH / (S.r * 2.5)));
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.round(H));

  legRows.forEach((lr, ri) => {
    let x = (W - lr.w) / 2;
    const y = S.padTop + ri * S.legRowH + S.legRowH / 2;
    lr.items.forEach(it => {
      if (it.k === 'hueco') {
        const c = pt_el('circle'); c.setAttribute('cx', x + S.r); c.setAttribute('cy', y); c.setAttribute('r', S.r * 0.8);
        c.setAttribute('fill', PT_BG); c.style.stroke = PT_INK_SOFT; c.style.strokeWidth = S.holo + 'px';
        svg.appendChild(c);
      } else {
        svg.appendChild(pt_mark(0, x + S.r, y, S.r * 0.92, it.k === 'la' ? LB_COL_LA : it.k === 'resto' ? LB_COL_RESTO : PT_INK_SOFT, 0.01));
      }
      pt_text(svg, it.t, x + S.r * 2.9, y + S.leg * 0.34, { size: S.leg, weight: 600, fill: PT_INK });
      x += it.w + legGapItem;
    });
  });

  const rowsTop = top0 + headH, rowsBot = rowsTop + nRows * rowH;
  // Encabezado del eje: en el dumbbell, el número de la escala y lo que significa.
  if (res) {
    pt_text(svg, '\u2190 ' + pt_T('c31-menos'), x0 - S.r, top0 + S.tick * 0.9, { size: S.tick, weight: 600, fill: PT_AXIS });
    pt_text(svg, pt_T('c31-mas') + ' \u2192', x1 + S.r, top0 + S.tick * 0.9, { anchor: 'end', size: S.tick, weight: 600, fill: PT_AXIS });
  }
  ticks.forEach((v, i) => {
    const x = xS(v), cero = res && v === 0;
    const gl = pt_el('line');
    gl.setAttribute('x1', x); gl.setAttribute('x2', x); gl.setAttribute('y1', rowsTop); gl.setAttribute('y2', rowsBot);
    gl.style.stroke = cero ? LB_MEDIA : PT_GRID; gl.style.strokeWidth = (cero ? (mode === 'desk' ? 1.2 : 2) : (mode === 'desk' ? 1 : 2)) + 'px';
    svg.appendChild(gl);
    const yBase = rowsTop - S.headGap - (tl[i].length - 1) * S.tick * 1.22 - S.tick * 0.15;
    tl[i].forEach((l, j) => {
      pt_text(svg, l, x, yBase + j * S.tick * 1.22, { anchor: 'middle', size: S.tick, weight: (j === 0 && !res) ? 700 : 400, fill: j === 0 ? PT_INK_SOFT : PT_AXIS });
    });
  });
  if (rows.length) colLines.forEach((l, j) => {
    pt_text(svg, l, W - padX, rowsTop - S.headGap - (colLines.length - 1 - j) * S.col * 1.2 - S.col * 0.15, { anchor: 'end', size: S.col, weight: 600, fill: PT_AXIS });
  });
  if (!rows.length) pt_text(svg, pt_T('c29-pick-hint'), padX, rowsTop + rowH * 0.7, { size: S.lbl, fill: PT_AXIS });

  rows.forEach((r, i) => {
    const cy = rowsTop + i * rowH + rowH / 2, la = ex_esLatam(r.iso), col = la ? LB_COL_LA : LB_COL_RESTO;
    const g = pt_el('g'); g.setAttribute('data-serie', r.iso); g.style.transition = 'opacity 0.15s ease';
    pt_text(g, ex_nombre(r.iso), padX + lblW - S.lblPad, cy + fLbl * 0.34, { anchor: 'end', size: fLbl, weight: (la || r.agg) ? 700 : 500, fill: la ? LB_TXT_LA : PT_INK_SOFT });
    const seg = pt_el('line');
    seg.setAttribute('y1', cy); seg.setAttribute('y2', cy);
    seg.style.strokeLinecap = 'round'; seg.style.strokeWidth = S.bar + 'px';
    if (res) {
      seg.setAttribute('x1', xS(0)); seg.setAttribute('x2', xS(r.resid)); seg.style.stroke = col; seg.style.strokeOpacity = '0.45';
      g.appendChild(seg);
      g.appendChild(pt_mark(0, xS(r.resid), cy, rad, col, S.ring));
    } else if (rank) {
      // Un punto por país sobre un riel claro; los promedios van con el punto hueco.
      seg.setAttribute('x1', x0 - S.r); seg.setAttribute('x2', x1 + S.r); seg.style.stroke = LB_TRACK; seg.style.strokeWidth = S.trk + 'px';
      g.appendChild(seg);
      if (r.agg) {
        const c = pt_el('circle'); c.setAttribute('cx', xS(r.expresa)); c.setAttribute('cy', cy); c.setAttribute('r', rad * 0.85);
        c.setAttribute('fill', PT_BG); c.style.stroke = col; c.style.strokeWidth = (S.holo * 1.25) + 'px';
        g.appendChild(c);
      } else g.appendChild(pt_mark(0, xS(r.expresa), cy, rad, col, S.ring));
    } else {
      seg.setAttribute('x1', xS(r.siente)); seg.setAttribute('x2', xS(r.expresa)); seg.style.stroke = col; seg.style.strokeOpacity = '0.45';
      g.appendChild(seg);
      const c = pt_el('circle'); c.setAttribute('cx', xS(r.siente)); c.setAttribute('cy', cy); c.setAttribute('r', rad * 0.82);
      c.setAttribute('fill', PT_BG); c.style.stroke = col; c.style.strokeWidth = S.holo + 'px'; c.setAttribute('data-ex', 'siente');
      g.appendChild(c);
      const e = pt_mark(0, xS(r.expresa), cy, rad, col, S.ring); e.setAttribute('data-ex', 'expresa');
      g.appendChild(e);
    }
    pt_text(g, rank ? pt_num(r.expresa, 2) : pt_signed(res ? r.resid : r.dif, 2), W - padX, cy + fVal * 0.34, { anchor: 'end', size: fVal, weight: 600, fill: la ? LB_TXT_LA : PT_AXIS });
    if (!isPng) {
      const hit = pt_el('rect');
      hit.setAttribute('x', padX); hit.setAttribute('y', cy - rowH / 2); hit.setAttribute('width', W - padX * 2); hit.setAttribute('height', rowH);
      hit.setAttribute('fill', 'transparent'); hit.style.cursor = 'pointer';
      hit.addEventListener('mouseenter', (ev) => { pt_emph(r.iso); pt_showTip(ev, r.iso); });
      hit.addEventListener('mousemove', (ev) => pt_posTip(ev));
      hit.addEventListener('mouseleave', () => { pt_emph(null); pt_hideTip(); });
      hit.addEventListener('click', (ev) => { pt_emph(r.iso); pt_showTip(ev, r.iso); ev.stopPropagation(); });
      g.appendChild(hit);
    }
    svg.appendChild(g);
  });

  if (PT.afterDraw) PT.afterDraw(isPng);
  if (!isPng && pt_urlLista && PT.syncUrl) PT.syncUrl();
}
function ex_config(id, vista, def) {
  const pre = 'c' + id + '-';
  const sub = () => pre + 'sub-' + state[id].val;
  return {
    id: id, vista: vista, def: def,
    draw: ex_draw,
    tooltip: ex_tooltip,
    afterDraw: () => {
      if (typeof atlasSetHeading === 'function') atlasSetHeading(id, ex_esDefault(), { title: pre + 'title', titleNeutral: pre + 'title-neutral', subtitle: sub(), subtitleNeutral: sub() });
    },
    syncUrl: () => {
      if (typeof atlasSyncUrlTodoONada !== 'function') return;
      atlasSyncUrlTodoONada({ emociones: EX_URL[state[id].val], estadistico: pt_statUrl(), paises: state[id].selected.slice().sort().join('~') || '-' },
        { emociones: 'positivas', estadistico: 'promedio', paises: def.slice().sort().join('~') });
    },
    usaStat: vista === 'ranking',
    onStat: () => { ex_renderChips(); },
    init: () => {
      state[id] = { selected: def.slice(), val: 'pos' };
      ex_setupSearch();
      document.querySelectorAll('#ex-val button').forEach(b => b.addEventListener('click', () => ex_setVal(b.dataset.val)));
      const todos = document.getElementById('ex-todos');
      if (todos) todos.addEventListener('click', () => {
        Object.keys(EX_PAISES).forEach(k => { if (state[id].selected.indexOf(k) < 0) state[id].selected.push(k); });
        ex_renderChips(); drawPuntos();
      });
      // Estado entrante: se aplica con los mismos controles que usa el lector.
      const par = (k) => (typeof atlasUrlParam === 'function') ? atlasUrlParam(k) : null;
      const pedida = Object.keys(EX_URL).find(k => EX_URL[k] === par('emociones'));
      if (pedida && pedida !== 'pos') { const b = document.querySelector('#ex-val button[data-val="' + pedida + '"]'); if (b) b.click(); }
      const p = par('paises');
      if (p !== null && p !== '') {
        const pedidos = p === '-' ? [] : p.split('~').filter(ex_valido);
        state[id].selected.slice().forEach(k => { if (pedidos.indexOf(k) < 0) ex_toggle(k); });
        pedidos.forEach(k => { if (state[id].selected.indexOf(k) < 0) ex_toggle(k); });
      }
      ex_renderChips();
    },
    onLang: () => { ex_renderChips(); },
    csv: ex_csv,
    pngSubtitle: () => pt_T(sub()),
    pngSource: () => pt_T(pre + 'sources-png')
  };
}
const PT_EXPRESION = (typeof EX_PAISES !== 'undefined') ? ex_config(30, 'brecha', EX_DEFAULT) : null;
const PT_RESIDUOS = (typeof EX_PAISES !== 'undefined') ? ex_config(31, 'residuo', EX_DEFAULT) : null;
// 32 · Ranking simple de expresión: los siete latinoamericanos, países de referencia y los dos promedios.
// Suecia e India no están en la encuesta: en su lugar van Noruega y Pakistán. Ghana y el Reino Unido son los extremos de los 48 países.
const EX_RANK_DEFAULT = ['ARG', 'BRA', 'CHL', 'COL', 'MEX', 'GTM', 'SLV', 'USA', 'JPN', 'CHN', 'DEU', 'NOR', 'PAK', 'GHA', 'GBR', 'AL', 'MU'];
const PT_RANKING = (typeof EX_PAISES !== 'undefined') ? ex_config(32, 'ranking', EX_RANK_DEFAULT) : null;

// =============================================================
//  33 · Confianza en cada grupo e ingreso: panel de cuatro dispersiones
//  Datos: data-circulos.js (CI_PAISES, CI_CIRCULOS, CI_REGION) y data-pib.js (CP_PIB).
//  Eje horizontal: PIB per cápita en logaritmo. Eje vertical: % que confía, de 0 a 100 en los cuatro.
//  El hover resalta al mismo país en los cuatro paneles; los países elegidos llevan su nombre.
//  CP_IDX elige y ordena los grupos de CI_CIRCULOS que se muestran: familia, vecinos, conocidos y
//  gente que se ve por primera vez, que son los cuatro de la nota (el CSV trae los seis).
// =============================================================
const CP_DEFAULT = ['ARG', 'BRA', 'MEX'];
const CP_FIT = '#5A5346';
const CP_IDX = [2, 1, 5, 6];
// Cuarto país con nombre, uno distinto por panel y solo en la vista de fábrica: el primero de la
// lista (rotada según el panel) cuya etiqueta entra sin pisar a las otras.
const CP_ROTA = ['URY', 'CHL', 'COL', 'PER'];
const CP_ROTA_RESERVA = ['ECU', 'GTM', 'BOL', 'NIC'];   // si ninguno de los cuatro entra en un panel
function cp_st() { return state[33]; }
function cp_paises() { return Object.keys(CI_PAISES).filter(i => CP_PIB[i] != null); }
function cp_esLatam(i) { return CI_REGION[i] === LB_LATAM; }
function cp_orden(sel) { return sel.slice().sort((a, b) => (cp_esLatam(b) - cp_esLatam(a)) || pt_name(a).localeCompare(pt_name(b), pt_lang())); }
function cp_esDefault() { const s = cp_st().selected; return s.length === CP_DEFAULT.length && CP_DEFAULT.every(k => s.indexOf(k) >= 0); }
function cp_circ(j) { if (j === 6) return pt_T('c33-p-mayoria'); const c = CI_CIRCULOS[j]; return pt_lang() === 'en' ? c.en : c.es; }
function cp_usd(v) { return 'US$ ' + pt_num(v, 0); }
function cp_toggle(k) {
  const s = cp_st().selected, i = s.indexOf(k);
  if (i >= 0) s.splice(i, 1); else if (CP_PIB[k] != null && CI_PAISES[k]) s.push(k);
  cp_renderChips(); drawPuntos();
}
function cp_renderChips() {
  const cont = document.getElementById('pt-selected-chips');
  if (!cont) return;
  cont.innerHTML = '';
  cp_orden(cp_st().selected).forEach(k => {
    const chip = document.createElement('span');
    chip.className = 'm-selected-chip';
    chip.style.background = cp_esLatam(k) ? LB_COL_LA : '#8A8579';
    chip.appendChild(document.createTextNode(pt_name(k)));
    const x = document.createElement('button');
    x.className = 'm-chip-x'; x.innerHTML = '×';
    x.setAttribute('aria-label', pt_T('chip-remove'));
    x.addEventListener('click', () => cp_toggle(k));
    chip.appendChild(x);
    cont.appendChild(chip);
  });
  const hint = document.getElementById('pt-picker-hint');
  if (hint) hint.textContent = cp_st().selected.length ? '' : pt_T('c33-pick-hint');
}
function cp_setupSearch() {
  const input = document.getElementById('pt-search');
  const results = document.getElementById('pt-search-results');
  if (!input || !results) return;
  let matches = [], active = -1;
  const find = (q) => {
    if (!q) return [];
    const qn = pt_normalize(q);
    return cp_paises().map(i => ({ k: i, name: pt_name(i) }))
      .filter(c => pt_normalize(c.name).includes(qn))
      .sort((a, b) => a.name.localeCompare(b.name, pt_lang())).slice(0, 8);
  };
  const elegir = (k) => { cp_toggle(k); input.value = ''; matches = []; results.innerHTML = ''; results.classList.remove('open'); };
  const render = () => {
    if (!matches.length) { results.innerHTML = ''; results.classList.remove('open'); return; }
    results.innerHTML = matches.map((c, i) => {
      const cls = 'm-search-result' + (i === active ? ' m-active' : '') + (cp_st().selected.indexOf(c.k) >= 0 ? ' m-already' : '');
      return '<div class="' + cls + '" data-k="' + c.k + '">' + c.name + '</div>';
    }).join('');
    results.classList.add('open');
    results.querySelectorAll('.m-search-result[data-k]').forEach(el => {
      el.addEventListener('mousedown', (ev) => { ev.preventDefault(); elegir(el.dataset.k); });
    });
  };
  input.addEventListener('input', (e) => { matches = find(e.target.value); active = -1; render(); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && matches.length) { ev.preventDefault(); active = (active + 1) % matches.length; render(); }
    else if (ev.key === 'ArrowUp' && matches.length) { ev.preventDefault(); active = (active - 1 + matches.length) % matches.length; render(); }
    else if (ev.key === 'Enter' && matches.length) { ev.preventDefault(); elegir(matches[active >= 0 ? active : 0].k); }
    else if (ev.key === 'Escape') { results.classList.remove('open'); input.blur(); }
  });
  document.addEventListener('click', (ev) => {
    if (!input.contains(ev.target) && !results.contains(ev.target)) results.classList.remove('open');
  });
}
// Recta de cada panel: mínimos cuadrados de la confianza sobre el logaritmo del PIB, con todos los países.
function cp_fit(j) {
  const P = cp_paises(), n = P.length; let sx = 0, sy = 0, sxx = 0, sxy = 0;
  P.forEach(i => { const x = Math.log10(CP_PIB[i]), y = CI_PAISES[i][j]; sx += x; sy += y; sxx += x * x; sxy += x * y; });
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return { a: (sy - b * sx) / n, b: b };
}
function cp_tooltip(iso) {
  const q = CI_PAISES[iso];
  const fila = (k, v) => '<div class="tt-row"><span>' + k + '</span><span style="white-space:nowrap">' + v + '</span></div>';
  return '<strong>' + pt_name(iso) + '</strong><div class="tt-sub">' + pt_T('reg.' + CI_REGION[iso]) + ' · ' + q[7] + '</div>'
    + CP_IDX.map(j => fila(cp_circ(j), pt_pct(q[j], 0))).join('')
    + '<div class="tt-sub" style="margin-top:4px">' + pt_T('c33-tt-pib') + ' ' + cp_usd(CP_PIB[iso]) + '</div>';
}
function cp_csv() {
  const en = pt_lang() === 'en';
  const header = (en ? ['iso3', 'country', 'region', 'gdp_per_capita_ppp'] : ['iso3', 'pais', 'region', 'pib_per_capita_ppa'])
    .concat(CI_CIRCULOS.map(c => (en ? 'trusts_' : 'confia_') + c.k))
    .concat(en ? ['most_people_can_be_trusted', 'survey_year', 'respondents', 'country_es'] : ['se_puede_confiar_en_la_mayoria', 'anio_encuesta', 'casos', 'pais_en']);
  const rows = Object.keys(CI_PAISES).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang())).map(i => {
    const q = CI_PAISES[i];
    const otro = (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[i]) ? COUNTRY_NAMES[i][en ? 'es' : 'en'] : i;
    return [i, pt_name(i), pt_T('reg.' + CI_REGION[i]), CP_PIB[i] != null ? CP_PIB[i] : ''].concat(q.slice(0, 9)).concat([otro]);
  });
  pt_downloadCsv((en ? 'the-atlas-trust-by-group-and-income' : 'el-atlas-confianza-por-grupo-e-ingreso') + '.csv', header, rows);
}
function cp_sizes(mode) {
  if (mode === 'png') return { cols: 2, head: 25, tick: 20, lbl: 22, leg: 22, xt: 21, r: 7, rLa: 8.6, ring: 1.6, fit: 2.4, halo: 5, legRowH: 40, padTop: 8, legGap: 14, headGap: 10, plotH: 0, xH: 30, xtH: 36, rowGap: 22, colGap: 30, yW: 62, padBot: 4, hit: 0 };
  if (mode === 'mob') return { cols: 2, head: 28, tick: 23, lbl: 25, leg: 29, xt: 25, r: 8, rLa: 10, ring: 2, fit: 3, halo: 6, legRowH: 52, padTop: 12, legGap: 18, headGap: 12, plotH: 400, xH: 36, xtH: 46, rowGap: 30, colGap: 34, yW: 76, padBot: 8, hit: 20 };
  return { cols: 2, head: 14, tick: 11, lbl: 12, leg: 12.5, xt: 12, r: 4.2, rLa: 5.2, ring: 1, fit: 1.3, halo: 3, legRowH: 24, padTop: 8, legGap: 10, headGap: 6, plotH: 235, xH: 18, xtH: 24, rowGap: 20, colGap: 28, yW: 40, padBot: 6, hit: 9 };
}
function cp_draw(svg) {
  const fmt = (typeof getActivePngFormat === 'function') ? getActivePngFormat() : null;
  const mode = fmt ? 'png' : (pt_isMobile() ? 'mob' : 'desk');
  const isPng = !!fmt;
  const S = cp_sizes(mode);
  const W = (fmt && typeof PNG_FORMATS !== 'undefined' && PNG_FORMATS[fmt]) ? PNG_FORMATS[fmt].vbW : 1100;
  if (typeof applyFormatWrapper === 'function') applyFormatWrapper(svg, fmt);
  const st = cp_st(), padX = mode === 'desk' ? 10 : 8;
  const P = cp_paises(), nP = CP_IDX.length, cols = S.cols, nRows = Math.ceil(nP / cols);

  // Leyenda
  const legIt = [{ k: 'la', t: pt_T('c29-leg-la') }, { k: 'resto', t: pt_T('c29-leg-resto') }, { k: 'fit', t: pt_T('c33-leg-fit') }];
  legIt.forEach(it => { it.w = (it.k === 'fit' ? S.rLa * 4.2 : S.rLa * 2) + S.rLa * 0.9 + pt_measure(it.t, S.leg, 600); });
  const legGapItem = S.leg * 1.5, legRows = []; let cur = [], curW = 0;
  legIt.forEach(it => {
    const add = (cur.length ? legGapItem : 0) + it.w;
    if (cur.length && curW + add > W - padX * 2) { legRows.push({ items: cur, w: curW }); cur = []; curW = 0; }
    curW += (cur.length ? legGapItem : 0) + it.w; cur.push(it);
  });
  if (cur.length) legRows.push({ items: cur, w: curW });
  const top0 = S.padTop + legRows.length * S.legRowH + S.legGap;

  // Grilla de paneles
  const padR = pt_measure('$128k', S.tick, 400) / 2;   // la última marca del eje no se corta contra el borde
  const panelW = (W - padX * 2 - padR - S.yW - (cols - 1) * S.colGap) / cols;
  const heads = CP_IDX.map(j => pt_wrap(cp_circ(j), S.head, 700, panelW));
  const headH = Math.max.apply(null, heads.map(h => h.length)) * S.head * 1.18 + S.headGap;
  let plotH, H;
  const fijo = top0 + nRows * headH + (nRows - 1) * S.rowGap + S.xH + S.xtH + S.padBot;
  if (isPng) { H = pt_pngVbH(fmt, W); plotH = (H - fijo) / nRows; }
  else { plotH = S.plotH; H = fijo + nRows * plotH; }
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.round(H));

  legRows.forEach((lr, ri) => {
    let x = (W - lr.w) / 2;
    const y = S.padTop + ri * S.legRowH + S.legRowH / 2;
    lr.items.forEach(it => {
      let tx;
      if (it.k === 'fit') {
        const l = pt_el('line'); l.setAttribute('x1', x); l.setAttribute('x2', x + S.rLa * 4.2); l.setAttribute('y1', y); l.setAttribute('y2', y);
        l.style.stroke = CP_FIT; l.style.strokeWidth = S.fit + 'px'; svg.appendChild(l);
        tx = x + S.rLa * 5.1;
      } else {
        svg.appendChild(pt_mark(0, x + S.rLa, y, S.rLa * 0.95, it.k === 'la' ? LB_COL_LA : LB_COL_RESTO, 0.01));
        tx = x + S.rLa * 2.9;
      }
      pt_text(svg, it.t, tx, y + S.leg * 0.34, { size: S.leg, weight: 600, fill: PT_INK });
      x += it.w + legGapItem;
    });
  });

  // Escalas: PIB en logaritmo, con marcas en base 2; confianza de 0 a 100 en todos los paneles.
  const lx = P.map(i => Math.log10(CP_PIB[i]));
  const xLo = Math.min.apply(null, lx) - 0.06, xHi = Math.max.apply(null, lx) + 0.06;
  const xTicks = [2000, 8000, 32000, 128000].filter(v => Math.log10(v) >= xLo && Math.log10(v) <= xHi);
  const yTicks = [0, 25, 50, 75, 100];
  const sel = st.selected.filter(k => CP_PIB[k] != null && CI_PAISES[k]);
  const arriba = (i) => (sel.indexOf(i) >= 0 ? 2 : (cp_esDefault() && (CP_ROTA.indexOf(i) >= 0 || CP_ROTA_RESERVA.indexOf(i) >= 0)) ? 1 : 0);
  const orden = P.slice().sort((a, b) => (arriba(a) - arriba(b)) || (cp_esLatam(a) - cp_esLatam(b)));

  CP_IDX.forEach((j, pi) => {
    const col = pi % cols, row = Math.floor(pi / cols);
    const px0 = padX + S.yW + col * (panelW + S.colGap), px1 = px0 + panelW;
    const hy = top0 + row * (headH + plotH + S.rowGap);
    const py0 = hy + headH, py1 = py0 + plotH;
    const xS = (v) => px0 + ((Math.log10(v) - xLo) / (xHi - xLo)) * panelW;
    const yS = (v) => py1 - (v / 100) * plotH;
    heads[pi].forEach((l, li) => pt_text(svg, l, px0, hy + S.head * 0.9 + li * S.head * 1.18, { size: S.head, weight: 700, fill: PT_INK }));
    yTicks.forEach(v => {
      const gl = pt_el('line');
      gl.setAttribute('x1', px0); gl.setAttribute('x2', px1); gl.setAttribute('y1', yS(v)); gl.setAttribute('y2', yS(v));
      gl.style.stroke = v === 0 ? PT_SEG : PT_GRID; gl.style.strokeWidth = (mode === 'desk' ? 1 : 2) + 'px';
      svg.appendChild(gl);
      if (col === 0 && v % 50 === 0) pt_text(svg, pt_pct(v, 0), px0 - S.tick * 0.5, yS(v) + S.tick * 0.34, { anchor: 'end', size: S.tick, fill: PT_AXIS });
    });
    xTicks.forEach(v => {
      const gl = pt_el('line');
      gl.setAttribute('x1', xS(v)); gl.setAttribute('x2', xS(v)); gl.setAttribute('y1', py0); gl.setAttribute('y2', py1);
      gl.style.stroke = PT_GRID; gl.style.strokeWidth = (mode === 'desk' ? 1 : 2) + 'px';
      svg.appendChild(gl);
      if (row === nRows - 1) pt_text(svg, '$' + pt_num(v / 1000, 0) + 'k', xS(v), py1 + S.tick * 1.25, { anchor: 'middle', size: S.tick, fill: PT_AXIS });
    });
    // Recta de ajuste, recortada al panel
    const f = cp_fit(j);
    let a0 = Math.min.apply(null, lx), a1 = Math.max.apply(null, lx);
    const yA = (x) => f.a + f.b * x;
    if (f.b !== 0) {
      const xa = (0 - f.a) / f.b, xb = (100 - f.a) / f.b;
      a0 = Math.max(a0, Math.min(xa, xb)); a1 = Math.min(a1, Math.max(xa, xb));
    }
    if (a1 > a0) {
      const fl = pt_el('line');
      fl.setAttribute('x1', xS(Math.pow(10, a0))); fl.setAttribute('y1', yS(yA(a0))); fl.setAttribute('x2', xS(Math.pow(10, a1))); fl.setAttribute('y2', yS(yA(a1)));
      fl.style.stroke = CP_FIT; fl.style.strokeWidth = S.fit + 'px'; fl.style.strokeLinecap = 'round'; fl.style.pointerEvents = 'none';
      svg.appendChild(fl);
    }
    // Nombres de los países elegidos: a la derecha, a la izquierda, arriba o abajo del punto, sin pisarse.
    const puestos = sel.map(k => ({ x0: xS(CP_PIB[k]) - S.rLa, x1: xS(CP_PIB[k]) + S.rLa, y0: yS(CI_PAISES[k][j]) - S.rLa, y1: yS(CI_PAISES[k][j]) + S.rLa, k: k }));
    const lugar = {};
    sel.forEach(k => {
      const x = xS(CP_PIB[k]), y = yS(CI_PAISES[k][j]), w = pt_measure(pt_name(k), S.lbl, 700), h = S.lbl, gap = S.rLa + S.lbl * 0.35;
      const cand = [{ x: x + gap, y: y + h * 0.34, a: 'start' }, { x: x - gap, y: y + h * 0.34, a: 'end' }, { x: x, y: y - gap - h * 0.1, a: 'middle' }, { x: x, y: y + gap + h * 0.75, a: 'middle' }];
      const caja = (cd) => { const bx = cd.a === 'start' ? cd.x : cd.a === 'end' ? cd.x - w : cd.x - w / 2; return { x0: bx, x1: bx + w, y0: cd.y - h * 0.85, y1: cd.y + h * 0.25 }; };
      const choca = (b) => puestos.some(o => o.k !== k && !(b.x1 < o.x0 || b.x0 > o.x1 || b.y1 < o.y0 || b.y0 > o.y1));
      const fuera = (b) => b.x0 < px0 - S.yW * 0.3 || b.x1 > px1 + S.colGap * 0.4 || b.y0 < py0 - headH * 0.2 || b.y1 > py1 + S.xH * 0.3;
      let el = cand.find(cd => { const b = caja(cd); return !fuera(b) && !choca(b); }) || cand.find(cd => !fuera(caja(cd))) || cand[0];
      const b = caja(el); b.k = k + '#'; puestos.push(b); lugar[k] = el;
    });
    let extra = null;
    if (cp_esDefault()) {
      const cola = CP_ROTA.map((_, q) => CP_ROTA[(pi + q) % CP_ROTA.length]).concat(CP_ROTA_RESERVA);
      for (let q = 0; q < cola.length && !extra; q++) {
        const k = cola[q];
        if (sel.indexOf(k) >= 0 || CP_PIB[k] == null || !CI_PAISES[k]) continue;
        const x = xS(CP_PIB[k]), y = yS(CI_PAISES[k][j]), w = pt_measure(pt_name(k), S.lbl, 700), h = S.lbl, gap = S.rLa + S.lbl * 0.35;
        const pto = { x0: x - S.rLa, x1: x + S.rLa, y0: y - S.rLa, y1: y + S.rLa };
        const libre = (b) => !(b.x0 < px0 - S.yW * 0.3 || b.x1 > px1 + S.colGap * 0.4 || b.y0 < py0 - headH * 0.2 || b.y1 > py1 + S.xH * 0.3)
          && !puestos.some(o => !(b.x1 < o.x0 - 2 || b.x0 > o.x1 + 2 || b.y1 < o.y0 - 2 || b.y0 > o.y1 + 2));
        if (!libre(pto)) continue;
        const cand = [{ x: x + gap, y: y + h * 0.34, a: 'start' }, { x: x - gap, y: y + h * 0.34, a: 'end' }, { x: x, y: y - gap - h * 0.1, a: 'middle' }, { x: x, y: y + gap + h * 0.75, a: 'middle' }];
        const caja = (cd) => { const bx = cd.a === 'start' ? cd.x : cd.a === 'end' ? cd.x - w : cd.x - w / 2; return { x0: bx, x1: bx + w, y0: cd.y - h * 0.85, y1: cd.y + h * 0.25 }; };
        const el = cand.find(cd => libre(caja(cd)));
        if (el) { extra = k; lugar[k] = el; }
      }
    }
    orden.forEach(i => {
      const v = CI_PAISES[i][j], x = xS(CP_PIB[i]), y = yS(v), la = cp_esLatam(i), on = sel.indexOf(i) >= 0 || i === extra;
      const g = pt_el('g'); g.setAttribute('data-serie', i); g.style.transition = 'opacity 0.12s ease';
      const d = pt_el('circle'); d.setAttribute('cx', x); d.setAttribute('cy', y); d.setAttribute('r', la ? S.rLa : S.r);
      d.setAttribute('fill', la ? LB_COL_LA : LB_COL_RESTO);
      d.style.fillOpacity = (la || on) ? '1' : '0.78';
      d.style.stroke = on ? PT_INK : PT_BG; d.style.strokeWidth = (on ? S.ring * 1.5 : S.ring) + 'px';
      g.appendChild(d);
      if (on) pt_text(g, pt_name(i), lugar[i].x, lugar[i].y, { anchor: lugar[i].a, size: S.lbl, weight: 700, fill: la ? LB_TXT_LA : PT_INK, halo: S.halo });
      if (!isPng) {
        const hv = pt_text(g, pt_pct(v, 0), x, y - (la ? S.rLa : S.r) - S.lbl * 0.45, { anchor: 'middle', size: S.lbl, weight: 700, fill: la ? LB_TXT_LA : PT_INK, halo: S.halo });
        hv.setAttribute('data-hval', '1'); hv.style.display = 'none';
        const hit = pt_el('circle'); hit.setAttribute('cx', x); hit.setAttribute('cy', y); hit.setAttribute('r', S.hit);
        hit.setAttribute('fill', 'transparent'); hit.style.cursor = 'pointer';
        hit.addEventListener('mouseenter', (ev) => { pt_emph(i); pt_showTip(ev, i); });
        hit.addEventListener('mousemove', (ev) => pt_posTip(ev));
        hit.addEventListener('mouseleave', () => { pt_emph(null); pt_hideTip(); });
        hit.addEventListener('click', (ev) => {
          ev.stopPropagation();
          // Con mouse, el clic suma o saca al país de la selección; en pantallas táctiles solo muestra el dato.
          if (typeof HAS_HOVER === 'undefined' || HAS_HOVER) { cp_toggle(i); return; }
          pt_emph(i); pt_showTip(ev, i);
        });
        g.appendChild(hit);
      }
      svg.appendChild(g);
    });
  });
  // Título del eje horizontal, uno para todo el panel
  const plotX0 = padX + S.yW, plotX1 = W - padX - padR;
  pt_text(svg, pt_T('c33-eje-x'), (plotX0 + plotX1) / 2, H - S.padBot - S.xt * 0.3, { anchor: 'middle', size: S.xt, weight: 600, fill: PT_INK_SOFT });

  if (PT.afterDraw) PT.afterDraw(isPng);
  if (!isPng && pt_urlLista && PT.syncUrl) PT.syncUrl();
}
const PT_PANEL = (typeof CP_PIB !== 'undefined' && typeof CI_PAISES !== 'undefined') ? {
  id: 33,
  draw: cp_draw,
  tooltip: cp_tooltip,
  afterDraw: () => {
    if (typeof atlasSetHeading === 'function') atlasSetHeading(33, cp_esDefault(), { title: 'c33-title', titleNeutral: 'c33-title-neutral' });
  },
  syncUrl: () => {
    if (typeof atlasSyncUrlTodoONada !== 'function') return;
    atlasSyncUrlTodoONada({ paises: state[33].selected.slice().sort().join('~') || '-' }, { paises: CP_DEFAULT.slice().sort().join('~') });
  },
  init: () => {
    state[33] = { selected: CP_DEFAULT.slice() };
    cp_setupSearch();
    // Estado entrante: se aplica con el mismo handler que usan el buscador y los chips.
    const p = (typeof atlasUrlParam === 'function') ? atlasUrlParam('paises') : null;
    if (p !== null && p !== '') {
      const pedidos = p === '-' ? [] : p.split('~').filter(k => CP_PIB[k] != null && !!CI_PAISES[k]);
      state[33].selected.slice().forEach(k => { if (pedidos.indexOf(k) < 0) cp_toggle(k); });
      pedidos.forEach(k => { if (state[33].selected.indexOf(k) < 0) cp_toggle(k); });
    }
    cp_renderChips();
  },
  onLang: () => { cp_renderChips(); },
  csv: cp_csv,
  pngSubtitle: () => pt_T('c33-subtitle'),
  pngSource: () => pt_T('c33-sources-png')
} : null;

// =============================================================
//  34 · Ayudar a un desconocido y donar dinero: barras por región, en dos paneles
//  Datos: data-sintesis.js (SN_META, SN_REG, SN_PAIS, SN_REGION_DE).
//  Cada panel ordena sus barras de mayor a menor. Las filas son regiones (promedio simple de sus
//  países, con al menos dos; o la mediana, según el selector) y los países que el lector sume con el
//  buscador. La línea punteada es el promedio (o la mediana) de todos los países. El CSV trae promedios.
// =============================================================
const AY_COLS = ['ayudo', 'dono'];
const AY_COD = Object.assign({ 'Latin America': 'XLA' }, CI_REG_COD);
const AY_REG = {};
Object.keys(AY_COD).forEach(r => { AY_REG[AY_COD[r]] = r; });
function ay_regDato(r) {
  const d = (typeof SN_REG !== 'undefined') ? SN_REG[r] : null;
  return (d && d.ayudo && d.dono && d.ayudo[1] >= 2 && d.dono[1] >= 2) ? d : null;
}
function ay_default() {
  const orden = (typeof REGION_ORDER !== 'undefined') ? REGION_ORDER : Object.keys(AY_COD);
  return orden.filter(r => AY_COD[r] && ay_regDato(r)).map(r => AY_COD[r]);
}
function ay_esReg(k) { return !!AY_REG[k]; }
function ay_valido(k) { return ay_esReg(k) ? !!ay_regDato(AY_REG[k]) : !!(SN_PAIS[k] && SN_PAIS[k].ayudo != null && SN_PAIS[k].dono != null); }
function ay_nombre(k) { return ay_esReg(k) ? pt_T('reg.' + AY_REG[k]) : pt_name(k); }
function ay_region(k) { return ay_esReg(k) ? AY_REG[k] : SN_REGION_DE[k]; }
function ay_vals(c, r) { return Object.keys(SN_PAIS).filter(i => SN_PAIS[i][c] != null && (!r || SN_REGION_DE[i] === r)).map(i => SN_PAIS[i][c]); }
// Con promedio se usan los valores que vienen calculados (SN_REG, SN_META.mundo); la mediana se saca acá.
function ay_v(k, c) { return !ay_esReg(k) ? SN_PAIS[k][c] : pt_stat() === 'median' ? pt_agg(ay_vals(c, AY_REG[k])) : SN_REG[AY_REG[k]][c][0]; }
function ay_ref(c) { return pt_stat() === 'median' ? pt_agg(ay_vals(c, null)) : ay_meta(c).mundo; }
function ay_meta(c) { return SN_META.cols.find(x => x.k === c); }
function ay_txtColor(k) {
  const r = ay_region(k);
  return (typeof REGION_LABEL_COLORS !== 'undefined' && REGION_LABEL_COLORS[r]) || PT_INK_SOFT;
}
function ay_orden(sel) {
  const regs = ay_default().filter(k => sel.indexOf(k) >= 0);
  const ps = sel.filter(k => !ay_esReg(k)).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang()));
  return regs.concat(ps);
}
function ay_esDefault() {
  const s = state[34].selected, d = ay_default();
  return pt_stat() === 'mean' && s.length === d.length && d.every(k => s.indexOf(k) >= 0);
}
function ay_toggle(k) {
  const s = state[34].selected, i = s.indexOf(k);
  if (i >= 0) s.splice(i, 1); else if (ay_valido(k)) s.push(k);
  ay_renderChips(); drawPuntos();
}
function ay_renderChips() {
  const cont = document.getElementById('pt-selected-chips');
  if (!cont) return;
  cont.innerHTML = '';
  ay_orden(state[34].selected).forEach(k => {
    const chip = document.createElement('span');
    chip.className = 'm-selected-chip';
    chip.style.background = pt_regionColor(ay_region(k));
    chip.appendChild(document.createTextNode(ay_nombre(k)));
    const x = document.createElement('button');
    x.className = 'm-chip-x'; x.innerHTML = '×';
    x.setAttribute('aria-label', pt_T('chip-remove'));
    x.addEventListener('click', () => ay_toggle(k));
    chip.appendChild(x);
    cont.appendChild(chip);
  });
  const hint = document.getElementById('pt-picker-hint');
  if (hint) hint.textContent = state[34].selected.length ? '' : pt_T('c34-pick-hint');
}
function ay_setupSearch() {
  const input = document.getElementById('pt-search');
  const results = document.getElementById('pt-search-results');
  if (!input || !results) return;
  let matches = [], active = -1;
  const find = (q) => {
    if (!q) return [];
    const qn = pt_normalize(q);
    return Object.keys(AY_REG).concat(Object.keys(SN_PAIS)).filter(ay_valido).map(i => ({ k: i, name: ay_nombre(i), reg: ay_esReg(i) }))
      .filter(c => pt_normalize(c.name).includes(qn))
      .sort((a, b) => (b.reg - a.reg) || a.name.localeCompare(b.name, pt_lang())).slice(0, 8);
  };
  const elegir = (k) => { ay_toggle(k); input.value = ''; matches = []; results.innerHTML = ''; results.classList.remove('open'); };
  const render = () => {
    if (!matches.length) { results.innerHTML = ''; results.classList.remove('open'); return; }
    results.innerHTML = matches.map((c, i) => {
      const cls = 'm-search-result' + (i === active ? ' m-active' : '') + (state[34].selected.indexOf(c.k) >= 0 ? ' m-already' : '');
      return '<div class="' + cls + '" data-k="' + c.k + '">' + c.name + '</div>';
    }).join('');
    results.classList.add('open');
    results.querySelectorAll('.m-search-result[data-k]').forEach(el => {
      el.addEventListener('mousedown', (ev) => { ev.preventDefault(); elegir(el.dataset.k); });
    });
  };
  input.addEventListener('input', (e) => { matches = find(e.target.value); active = -1; render(); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && matches.length) { ev.preventDefault(); active = (active + 1) % matches.length; render(); }
    else if (ev.key === 'ArrowUp' && matches.length) { ev.preventDefault(); active = (active - 1 + matches.length) % matches.length; render(); }
    else if (ev.key === 'Enter' && matches.length) { ev.preventDefault(); elegir(matches[active >= 0 ? active : 0].k); }
    else if (ev.key === 'Escape') { results.classList.remove('open'); input.blur(); }
  });
  document.addEventListener('click', (ev) => {
    if (!input.contains(ev.target) && !results.contains(ev.target)) results.classList.remove('open');
  });
}
function ay_tooltip(k) {
  const sub = ay_esReg(k) ? pt_T(pt_statK('c32-tt-agg')).replace('{N}', SN_REG[AY_REG[k]].ayudo[1]) : pt_T('reg.' + SN_REGION_DE[k]);
  return '<strong>' + ay_nombre(k) + '</strong><div class="tt-sub">' + sub + '</div>'
    + AY_COLS.map(c => '<div class="tt-row"><span>' + pt_T('c34-p-' + c) + '</span><span style="white-space:nowrap">' + pt_pct(ay_v(k, c), 1) + '</span></div>').join('')
    + '<div class="tt-sub" style="margin-top:4px">' + pt_T(pt_statK('pt-ref')) + ' · ' + AY_COLS.map(c => pt_pct(ay_ref(c), 0)).join(' · ') + '</div>';
}
function ay_csv() {
  const en = pt_lang() === 'en';
  const header = en ? ['type', 'code', 'name', 'region', 'helped_a_stranger_pct', 'donated_money_pct', 'countries', 'name_es']
    : ['tipo', 'codigo', 'nombre', 'region', 'ayudo_a_un_desconocido_pct', 'dono_dinero_pct', 'paises', 'nombre_en'];
  const otroIdioma = (k) => {
    if (ay_esReg(k)) { const L = (typeof I18N !== 'undefined') ? I18N[en ? 'es' : 'en'] : null; return (L && L['reg.' + AY_REG[k]]) || AY_REG[k]; }
    return (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[k]) ? COUNTRY_NAMES[k][en ? 'es' : 'en'] : k;
  };
  const regs = Object.keys(AY_REG).filter(ay_valido).sort((a, b) => ay_v(b, 'ayudo') - ay_v(a, 'ayudo'));
  const ps = Object.keys(SN_PAIS).filter(ay_valido).sort((a, b) => pt_name(a).localeCompare(pt_name(b), pt_lang()));
  const rows = regs.map(k => [en ? 'region' : 'región', k, ay_nombre(k), ay_nombre(k), SN_REG[AY_REG[k]].ayudo[0].toFixed(1), SN_REG[AY_REG[k]].dono[0].toFixed(1), SN_REG[AY_REG[k]].ayudo[1], otroIdioma(k)])
    .concat(ps.map(k => [en ? 'country' : 'país', k, pt_name(k), pt_T('reg.' + SN_REGION_DE[k]), ay_v(k, 'ayudo').toFixed(1), ay_v(k, 'dono').toFixed(1), 1, otroIdioma(k)]));
  pt_downloadCsv((en ? 'the-atlas-helping-and-donating-by-region' : 'el-atlas-ayudar-y-donar-por-region') + '.csv', header, rows);
}
function ay_sizes(mode) {
  if (mode === 'png') return { lbl: 21, val: 23, head: 27, ref: 19, rowH: 0, rowMax: 72, barK: 0.58, rx: 4, padTop: 10, headGap: 12, lblPad: 14, valGap: 10, padBot: 6, panelGap: 0, ln: 2.2 };
  if (mode === 'mob') return { lbl: 30, val: 30, head: 38, ref: 26, rowH: 76, rowMax: 76, barK: 0.58, rx: 5, padTop: 12, headGap: 16, lblPad: 18, valGap: 14, padBot: 10, panelGap: 56, ln: 2.6 };
  return { lbl: 13, val: 13, head: 15, ref: 11.5, rowH: 31, rowMax: 31, barK: 0.62, rx: 3, padTop: 8, headGap: 8, lblPad: 12, valGap: 7, padBot: 8, panelGap: 0, ln: 1.3 };
}
function ay_draw(svg) {
  const fmt = (typeof getActivePngFormat === 'function') ? getActivePngFormat() : null;
  const mode = fmt ? 'png' : (pt_isMobile() ? 'mob' : 'desk');
  const isPng = !!fmt;
  const S = ay_sizes(mode);
  const W = (fmt && typeof PNG_FORMATS !== 'undefined' && PNG_FORMATS[fmt]) ? PNG_FORMATS[fmt].vbW : 1100;
  if (typeof applyFormatWrapper === 'function') applyFormatWrapper(svg, fmt);
  const apilado = mode === 'mob';
  const sel = state[34].selected.filter(ay_valido);
  const padX = mode === 'desk' ? 10 : 8, gap = apilado ? 0 : (mode === 'desk' ? 64 : 44);
  const panelW = apilado ? W - padX * 2 : (W - padX * 2 - gap) / 2;
  const Q = AY_COLS.map(c => ({ c: c, m: ay_meta(c), rows: sel.slice().sort((a, b) => (ay_v(b, c) - ay_v(a, c)) || ay_nombre(a).localeCompare(ay_nombre(b), pt_lang())) }));

  // Nombres: hasta dos renglones, con un ancho común a los dos paneles.
  const maxLbl = panelW * (apilado ? 0.44 : 0.4);
  const lineas = {}; let lblW = 0;
  sel.forEach(k => {
    lineas[k] = pt_wrap(ay_nombre(k), S.lbl, 700, maxLbl);
    lineas[k].forEach(l => { lblW = Math.max(lblW, pt_measure(l, S.lbl, 700)); });
  });
  lblW += S.lblPad;
  const valW = pt_measure(pt_pct(100, 0), S.val, 700) + S.valGap;
  // Escala común a los dos paneles, de cero al múltiplo de diez que contiene al mayor valor.
  let xMax = 10;
  Q.forEach(q => { q.rows.forEach(k => { xMax = Math.max(xMax, ay_v(k, q.c)); }); xMax = Math.max(xMax, ay_ref(q.c)); });
  xMax = Math.ceil(xMax / 10) * 10;
  Q.forEach(q => {
    q.tl = pt_wrap(pt_T('c34-p-' + q.c), S.head, 700, panelW);
    q.headH = q.tl.length * S.head * 1.2 + S.headGap + S.ref * 1.7;
  });
  const headH = Math.max(Q[0].headH, Q[1].headH);
  const nRows = Math.max(1, sel.length);
  let rowH, H;
  if (isPng) {
    H = pt_pngVbH(fmt, W);
    rowH = Math.min(S.rowMax, (H - S.padTop - headH - S.padBot) / nRows);
  } else if (apilado) {
    rowH = S.rowH;
    H = S.padTop + Q.reduce((a, q) => a + q.headH + nRows * rowH, 0) + S.panelGap + S.padBot;
  } else {
    rowH = S.rowH;
    H = S.padTop + headH + nRows * rowH + S.padBot;
  }
  // Con muchas filas en el PNG, el texto acompaña al alto de la fila (los nombres pueden ir en dos renglones).
  const kf = Math.min(1, rowH / (S.lbl * 2.5));
  const fLbl = S.lbl * kf, fVal = S.val * Math.min(1, rowH / (S.val * 1.3));
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.round(H));

  let py = S.padTop;
  Q.forEach((q, pi) => {
    const px = apilado ? padX : padX + pi * (panelW + gap);
    const hH = apilado ? q.headH : headH;
    let y = py + S.head * 0.86;
    q.tl.forEach(l => { pt_text(svg, l, px, y, { size: S.head, weight: 700, fill: PT_INK }); y += S.head * 1.2; });
    const rowsTop = py + hH;
    const tx0 = px + lblW, tx1 = px + panelW - valW;
    const xS = (v) => tx0 + (v / xMax) * (tx1 - tx0);
    if (!sel.length) pt_text(svg, pt_T('c34-pick-hint'), px, rowsTop + rowH * 0.7, { size: S.lbl, fill: PT_AXIS });
    const valores = [];

    q.rows.forEach((k, i) => {
      const cy = rowsTop + i * rowH + rowH / 2, v = ay_v(k, q.c), reg = ay_esReg(k), la = ay_region(k) === LB_LATAM;
      const g = pt_el('g'); g.setAttribute('data-serie', k); g.setAttribute('data-ay-panel', q.c); g.style.transition = 'opacity 0.15s ease';
      const ls = lineas[k], y0 = cy - (ls.length - 1) * fLbl * 0.58;
      ls.forEach((l, j) => pt_text(g, l, px + lblW - S.lblPad, y0 + j * fLbl * 1.16 + fLbl * 0.34, { anchor: 'end', size: fLbl, weight: reg ? 700 : 500, fill: ay_txtColor(k) }));
      const bh = rowH * S.barK, x1 = Math.max(tx0 + 1, xS(v)), r = Math.min(S.rx, (x1 - tx0) / 2, bh / 2);
      const b = pt_el('path');
      b.setAttribute('d', 'M' + tx0 + ' ' + (cy - bh / 2) + 'H' + (x1 - r) + 'Q' + x1 + ' ' + (cy - bh / 2) + ' ' + x1 + ' ' + (cy - bh / 2 + r)
        + 'V' + (cy + bh / 2 - r) + 'Q' + x1 + ' ' + (cy + bh / 2) + ' ' + (x1 - r) + ' ' + (cy + bh / 2) + 'H' + tx0 + 'Z');
      b.setAttribute('fill', pt_regionColor(ay_region(k)));
      b.style.fillOpacity = reg ? '1' : '0.6';
      g.appendChild(b);
      // El valor va en un grupo aparte, que se agrega después de la línea de referencia: así su halo la tapa.
      const gv = pt_el('g'); gv.setAttribute('data-serie', k); gv.style.transition = 'opacity 0.15s ease'; gv.style.pointerEvents = 'none';
      pt_text(gv, pt_pct(v, 0), x1 + S.valGap * 0.8, cy + fVal * 0.34, { size: fVal, weight: (la && reg) ? 700 : 600, fill: ay_txtColor(k), halo: mode === 'desk' ? 3.5 : 6 });
      valores.push(gv);
      if (!isPng) {
        const hit = pt_el('rect');
        hit.setAttribute('x', px); hit.setAttribute('y', cy - rowH / 2); hit.setAttribute('width', panelW); hit.setAttribute('height', rowH);
        hit.setAttribute('fill', 'transparent'); hit.style.cursor = 'pointer';
        hit.addEventListener('mouseenter', (ev) => { pt_emph(k); pt_showTip(ev, k); });
        hit.addEventListener('mousemove', (ev) => pt_posTip(ev));
        hit.addEventListener('mouseleave', () => { pt_emph(null); pt_hideTip(); });
        hit.addEventListener('click', (ev) => { pt_emph(k); pt_showTip(ev, k); ev.stopPropagation(); });
        g.appendChild(hit);
      }
      svg.appendChild(g);
    });
    if (sel.length) {
      // Línea de referencia, con su rótulo apoyado arriba (se corre para no salirse del panel).
      const mx = xS(ay_ref(q.c)), txt = pt_T(pt_statK('pt-ref')) + ' ' + pt_pct(ay_ref(q.c), 0), tw = pt_measure(txt, S.ref, 600);
      const ml = pt_el('line');
      ml.setAttribute('x1', mx); ml.setAttribute('x2', mx); ml.setAttribute('y1', rowsTop - S.ref * 0.35); ml.setAttribute('y2', rowsTop + q.rows.length * rowH);
      ml.style.stroke = PT_INK; ml.style.strokeOpacity = '0.55'; ml.style.strokeWidth = S.ln + 'px';
      ml.style.strokeDasharray = mode === 'desk' ? '2 4' : '3 7'; ml.style.strokeLinecap = 'round'; ml.style.pointerEvents = 'none';
      ml.setAttribute('data-ay-media', q.c);
      svg.appendChild(ml);
      const cx = Math.max(px + tw / 2, Math.min(px + panelW - tw / 2, mx));
      pt_text(svg, txt, cx, rowsTop - S.ref * 0.75, { anchor: 'middle', size: S.ref, weight: 600, fill: PT_AXIS });
    }
    valores.forEach(gv => svg.appendChild(gv));
    if (apilado) py = rowsTop + nRows * rowH + S.panelGap;
  });

  if (PT.afterDraw) PT.afterDraw(isPng);
  if (!isPng && pt_urlLista && PT.syncUrl) PT.syncUrl();
}
const PT_AYUDA = (typeof SN_PAIS !== 'undefined') ? {
  id: 34,
  draw: ay_draw,
  tooltip: ay_tooltip,
  afterDraw: () => {
    if (typeof atlasSetHeading === 'function') atlasSetHeading(34, ay_esDefault(), { title: 'c34-title', titleNeutral: 'c34-title-neutral' });
  },
  syncUrl: () => {
    if (typeof atlasSyncUrlTodoONada !== 'function') return;
    atlasSyncUrlTodoONada({ estadistico: pt_statUrl(), paises: state[34].selected.slice().sort().join('~') || '-' }, { estadistico: 'promedio', paises: ay_default().sort().join('~') });
  },
  usaStat: true,
  init: () => {
    state[34] = { selected: ay_default() };
    ay_setupSearch();
    // Estado entrante: se aplica con el mismo handler que usan el buscador y los chips.
    const p = (typeof atlasUrlParam === 'function') ? atlasUrlParam('paises') : null;
    if (p !== null && p !== '') {
      const pedidos = p === '-' ? [] : p.split('~').filter(ay_valido);
      state[34].selected.slice().forEach(k => { if (pedidos.indexOf(k) < 0) ay_toggle(k); });
      pedidos.forEach(k => { if (state[34].selected.indexOf(k) < 0) ay_toggle(k); });
    }
    ay_renderChips();
  },
  onLang: () => { ay_renderChips(); },
  csv: ay_csv,
  pngSubtitle: () => pt_T('c34-subtitle'),
  pngSource: () => pt_T('c34-sources-png')
} : null;

// =============================================================
//  Arranque
// =============================================================
function initPuntos(cual) {
  PT = cual === 'solidaridad' ? PT_SOLIDARIDAD : cual === 'libertad' ? PT_LIBERTAD : cual === 'expresion' ? PT_EXPRESION : cual === 'residuos' ? PT_RESIDUOS : cual === 'ranking' ? PT_RANKING : cual === 'panel' ? PT_PANEL : cual === 'ayuda' ? PT_AYUDA : PT_CIRCULOS;
  if (PT.init) PT.init();
  pt_setupStat();
  pt_urlLista = true;
  drawPuntos();

  // Tap o clic afuera de un punto: se va el resaltado (el tooltip lo cierra lib/utils.js).
  document.addEventListener('click', () => { if (pt_emphK) { pt_emph(null); pt_hideTip(); } });
  document.addEventListener('touchstart', () => { if (pt_emphK) pt_emph(null); }, true);

  const csvBtn = document.querySelector('button.download[data-chart="' + PT.id + '-csv"]');
  if (csvBtn) csvBtn.addEventListener('click', () => PT.csv());
}
function pt_onLangChange() {
  if (!PT) return;
  if (PT.onLang) PT.onLang();
  drawPuntos();
}

// Contrato del exportador de PNG (lib/png-export.js).
window.__atlasSupportsFormats = true;
window.__atlasDefaultPngFormat = 'square';
window.__atlasRedraw = drawPuntos;
window.onBeforePngExportGetSubtitle = function (chartId) {
  return (PT && String(chartId) === String(PT.id) && PT.pngSubtitle) ? PT.pngSubtitle() : null;
};
window.onBeforePngExportGetSourceText = function (chartId) {
  return (PT && String(chartId) === String(PT.id) && PT.pngSource) ? PT.pngSource() : null;
};
window.onBeforePngExportGetSourceLayout = function (chartId) {
  return (PT && String(chartId) === String(PT.id)) ? PT_SRC_LAYOUT : null;
};
