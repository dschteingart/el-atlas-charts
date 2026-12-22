// =============================================================
//  El Atlas · Vínculos — adaptador del trato respetuoso para los motores vd_*
// =============================================================
// La página chart-respeto.html reusa los motores de la de comidas compartidas: el ranking y el
// marimekko son comidas-rank.js y el mapa es 04-intolerancia/vdem-mapa.js. Este archivo les sirve
// la misma API (vd_*, cm_*, CM_*) sobre data-respeto.js: una sola medida, el porcentaje que dice
// haber sido tratado con respeto todo el día anterior (Gallup World Poll 2025), y un solo año.
// Los textos propios de la página están en i18n-respeto.js, que pisa las claves c24-*, c25-* y cm-*.

const CM_PAGE = { id: 'respeto', cat: 'respeto' };   // id: prefijo del nombre de los PNG (lib/png-export.js)
const CM_PERIODO = '2025';
const CM_ANIO = 2025;

// Config del motor de mapa compartido. Va ANTES de cargar vdem-mapa.js.
const VM_PAGE = { n: 25, defaultCat: 'respeto', notaPng: false };

const VD_VARS = [
  { k: 'respeto', col: 1,
    es: 'Porcentaje de personas que afirma haber sido tratada con respeto durante todo el día anterior',
    en: 'Share of people who say they were treated with respect all day yesterday' }
];
const VD_REGION = CM_REGION;
const VD_SERIES = { respeto: {} };
const CM_BY_ISO = {};
CM_ROWS.forEach(function (r) {
  CM_BY_ISO[r[0]] = r;
  VD_SERIES.respeto[r[0]] = [CM_ANIO, [r[1]]];
});

function cm_lang() { return (typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'es'; }
function cm_t(k) { return (typeof t === 'function') ? t(k) : k; }

function vd_scaleOf() { return 1; }
function vd_peorEsMas() { return true; }   // más = más oscuro en el mapa y más a la izquierda en el marimekko
function vd_varMetaOf() { return VD_VARS[0]; }
function vd_varLabelOf() { return VD_VARS[0][cm_lang()]; }
function vd_years() { return [CM_ANIO]; }
function vd_yearList() { return [{ w: CM_ANIO, label: CM_PERIODO }]; }
function vd_paises() { return CM_ROWS.map(function (r) { return r[0]; }); }
function vd_at(serie, year) {
  if (!serie || year !== serie[0]) return null;
  return serie[1][0];
}
// Foto: [[iso, valor, período, n(null), puesto], ...] de mayor a menor. Los empates comparten
// puesto (hay muchos: el dato publicado es un porcentaje entero).
function vd_foto() {
  if (vd_foto._c) return vd_foto._c;
  const rows = CM_ROWS.map(function (r) { return [r[0], r[1], CM_PERIODO, null, 0]; });
  rows.sort(function (a, b) { return (b[1] - a[1]) || String(a[0]).localeCompare(String(b[0])); });
  rows.forEach(function (r, i) { r[4] = (i > 0 && rows[i - 1][1] === r[1]) ? rows[i - 1][4] : i + 1; });
  vd_foto._c = rows;
  return rows;
}
function vd_rango() { return [0, 100]; }
function vd_fmtVal(v, dec) {
  const d = (dec == null) ? 0 : dec;
  return ((typeof fmt === 'function') ? fmt(v, d) : Number(v).toFixed(d).replace('.', ',')) + '%';
}
function vd_dec() { return 0; }
function vd_decEje() { return 0; }
function vd_fillVarSelect(id, current) {
  const sel = document.getElementById(id);
  if (!sel) return;
  sel.innerHTML = '';
  VD_VARS.forEach(function (v) {
    const o = document.createElement('option');
    o.value = v.k; o.selected = (v.k === current);
    o.setAttribute('data-i18n', 'cm-var-' + v.k);
    o.textContent = cm_t('cm-var-' + v.k);
    sel.appendChild(o);
  });
}

// ---------------------------------------------------------------------------
//  Selección por defecto
// ---------------------------------------------------------------------------
// Marimekko: los 17 latinoamericanos con dato, los extremos del mundo y once países de referencia.
// En el celular 31 etiquetas rotadas no entran sin pisarse, así que ahí abre con 14.
const CM_SEL_NOTA = ['CRI', 'PRY', 'SLV', 'COL', 'HND', 'PAN', 'URY', 'ARG', 'BRA', 'ECU', 'PER', 'CHL', 'GTM', 'MEX', 'VEN', 'DOM', 'BOL',
  'VNM', 'ETH', 'LAO', 'USA', 'ESP', 'ITA', 'GBR', 'DEU', 'FRA', 'SWE', 'IND', 'JPN', 'CHN', 'KOR'];
const CM_SEL_CELU = ['CRI', 'PRY', 'COL', 'ARG', 'BRA', 'MEX', 'CHL', 'USA', 'ESP', 'DEU', 'IND', 'JPN', 'CHN', 'ETH'];
const CM_ES_CELU = (typeof isMobileViewport === 'function')
  ? isMobileViewport() : (window.innerWidth || document.documentElement.clientWidth) < 768;
const CM_DEFAULT_SEL = CM_ES_CELU ? CM_SEL_CELU : CM_SEL_NOTA;

// ---------------------------------------------------------------------------
//  Agregados: una barra por región (promedio o mediana simple de sus países, con al menos dos) y
//  una del mundo. Códigos propios, con X adelante. Son la vista por defecto de la página
//  ("Regiones") y solo existen en las barras: el marimekko y el mapa los ignoran.
// ---------------------------------------------------------------------------
const CM_REG_COD = {
  'Latin America': 'XLA', 'Caribbean': 'XCA', 'North America, Australia & New Zealand': 'XNA', 'Western Europe': 'XWE',
  'Eastern Europe & Central Asia': 'XEE', 'East Asia': 'XEA', 'Southeast Asia': 'XSE', 'South Asia': 'XSA',
  'Middle East & North Africa': 'XME', 'Sub-Saharan Africa': 'XSS'
};
const CM_AGG = [];
((typeof REGION_ORDER !== 'undefined') ? REGION_ORDER : Object.keys(CM_REG_COD)).forEach(function (reg) {
  const isos = CM_ROWS.map(function (r) { return r[0]; }).filter(function (i) { return CM_REGION[i] === reg; });
  if (isos.length < 2 || !CM_REG_COD[reg]) return;
  CM_AGG.push({ k: CM_REG_COD[reg], reg: reg, latam: reg === 'Latin America',
    color: (typeof REGION_COLORS !== 'undefined' && REGION_COLORS[reg]) || '#8A8579',
    isos: function () { return isos; } });
});
CM_AGG.push({ k: 'XWD', es: 'Mundo', en: 'World', color: '#3A3530',
  isos: function () { return CM_ROWS.map(function (r) { return r[0]; }); } });
const CM_AGG_BY = {};
CM_AGG.forEach(function (a) { CM_AGG_BY[a.k] = a; });
// Vista de entrada: las regiones. El mundo no va como barra porque ya es la línea de referencia
// (se puede sumar con el buscador).
const CM_SEL_REGIONES = CM_AGG.filter(function (a) { return a.reg; }).map(function (a) { return a.k; });
function cm_esAgg(k) { return !!CM_AGG_BY[k]; }
function cm_aggValor(k, cat, fn) {
  const a = CM_AGG_BY[k];
  if (!a) return null;
  return fn(a.isos().map(function (i) { return CM_BY_ISO[i][1]; }));
}
function cm_aggNombre(k, esPromedio) {
  const a = CM_AGG_BY[k];
  // Sin el sufijo "(promedio)": acá todas las barras de entrada son regiones y el estadístico
  // elegido está a la vista en el control de arriba.
  return a.reg ? cm_t('reg.' + a.reg) : a[cm_lang()];
}
function cm_aggN(k) { return CM_AGG_BY[k].isos().length; }
function cm_ttRowsAgg(k, cat, fn) {
  return '<div class="tt-row tt-row-strong"><span>' + cm_t('cm-tt-respeto') + '</span><span>' + vd_fmtVal(cm_aggValor(k, cat, fn), 1) + '</span></div>';
}
function cm_ttRows(iso) {
  const r = CM_BY_ISO[iso];
  if (!r) return '';
  return '<div class="tt-row tt-row-strong"><span>' + cm_t('cm-tt-respeto') + '</span><span>' + vd_fmtVal(r[1], 0) + '</span></div>';
}

// ---------------------------------------------------------------------------
//  Nota y subtítulo del PNG, para todas las vistas desde un solo lugar
// ---------------------------------------------------------------------------
window.onBeforePngExportGetSourceText = function (chartId) {
  const c = String(chartId);
  return (c === '24' || c === '25') ? cm_t('cm-sources-png') : null;
};
window.onBeforePngExportGetSubtitle = function (chartId) {
  const c = String(chartId);
  return (c === '24' || c === '25') ? cm_t('cm-sub-png-respeto') : null;
};
window.onBeforePngExportGetSourceLayout = function (chartId) {
  const c = String(chartId);
  return (c === '24' || c === '25') ? { ratio: 0.82, escala: 0.89 } : null;
};

// ---------------------------------------------------------------------------
//  CSV — uno solo para toda la página
// ---------------------------------------------------------------------------
function cm_csv() {
  const L = cm_lang();
  const q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
  const nombre = function (iso, lang) {
    return (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[iso]) ? (COUNTRY_NAMES[iso][lang] || COUNTRY_NAMES[iso].en || iso) : iso;
  };
  const head = (L === 'en')
    ? ['iso3', 'country', 'country_es', 'region', 'treated_with_respect_pct', 'world_rank', 'year', 'source']
    : ['iso3', 'pais', 'pais_en', 'region', 'tratado_con_respeto_pct', 'puesto_mundial', 'anio', 'fuente'];
  const lines = [head.map(q).join(',')];
  vd_foto().forEach(function (f) {
    lines.push([q(f[0]), q(nombre(f[0], L)), q(nombre(f[0], L === 'en' ? 'es' : 'en')), q(cm_t('reg.' + CM_REGION[f[0]])),
      f[1], f[4], q(CM_PERIODO), q('Gallup World Poll 2025')].join(','));
  });
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
document.addEventListener('click', function (ev) {
  const btn = ev.target && ev.target.closest && ev.target.closest('#g-panel-comp button[data-png]');
  if (!btn || typeof state === 'undefined' || !state[24]) return;
  const s = state[24];
  window.__atlasDefaultPngFormat = (s.view === 'sel' && (s.selected || []).length > 22) ? 'mobile' : null;
}, true);

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('button.download[data-chart="cm-csv"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const blob = new Blob([cm_csv()], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = cm_lang() === 'en' ? 'the-atlas-treated-with-respect.csv' : 'el-atlas-trato-respetuoso.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
    });
  });
});
