// =============================================================
//  El Atlas · Vínculos — adaptador de las comidas compartidas para los motores vd_*
// =============================================================
// La página reusa los motores del graficador del N°4: el mapa es el MISMO
// 04-intolerancia/vdem-mapa.js (parametrizado con VM_PAGE, abajo) y el ranking
// es comidas-rank.js, clon de wrp-rank.js. Este archivo les sirve la API vd_*
// sobre data-comidas.js: tres medidas (almuerzos + cenas, almuerzos, cenas) y un
// solo período, 2022-2023, que los motores ven como el "año" 2023.

const CM_PERIODO = '2022-2023';
const CM_ANIO = 2023;

// Config del motor de mapa compartido. Va ANTES de cargar vdem-mapa.js.
const VM_PAGE = {
  n: 25,                       // state[25], chart25, tooltip25, claves c25-*
  defaultCat: 'comidas',
  notaPng: false               // la nota "Datos" del PNG la pone ESTE archivo, para todas las vistas
};

// `es`/`en` es la frase que entra en el subtítulo; el rótulo corto del selector
// y los de ejes y leyenda viven en i18n-comidas.js (cm-var-*, cm-eje-*, cm-ley-*).
const VD_VARS = [
  { k: 'comidas', col: 1,
    es: 'Almuerzos y cenas compartidos con alguien conocido en la última semana, promedio por persona',
    en: 'Lunches and dinners eaten with someone they know in the past week, average per person' },
  { k: 'almuerzos', col: 2,
    es: 'Almuerzos compartidos con alguien conocido en la última semana, promedio por persona',
    en: 'Lunches eaten with someone they know in the past week, average per person' },
  { k: 'cenas', col: 3,
    es: 'Cenas compartidas con alguien conocido en la última semana, promedio por persona',
    en: 'Dinners eaten with someone they know in the past week, average per person' }
];
const VD_REGION = CM_REGION;
// Formato comprimido que esperan los motores: [primerAnio, [valores...]].
const VD_SERIES = { comidas: {}, almuerzos: {}, cenas: {} };
const CM_BY_ISO = {};
CM_ROWS.forEach(function (r) {
  CM_BY_ISO[r[0]] = r;
  VD_VARS.forEach(function (v) { VD_SERIES[v.k][r[0]] = [CM_ANIO, [r[v.col]]]; });
});

function cm_lang() { return (typeof LANG !== 'undefined' && LANG === 'en') ? 'en' : 'es'; }
function cm_t(k) { return (typeof t === 'function') ? t(k) : k; }

function vd_scaleOf() { return 1; }
// "Más = más oscuro" en el mapa y "más a la izquierda" en el marimekko: el
// orden de mayor a menor, como la figura del World Happiness Report.
function vd_peorEsMas() { return true; }
function vd_varMetaOf(k) { return VD_VARS.find(function (v) { return v.k === k; }) || VD_VARS[0]; }
function vd_varLabelOf(k) { const m = vd_varMetaOf(k); return m[cm_lang()]; }
function vd_years() { return [CM_ANIO]; }
function vd_yearList() { return [{ w: CM_ANIO, label: CM_PERIODO }]; }
function vd_paises() { return CM_ROWS.map(function (r) { return r[0]; }); }
function vd_at(serie, year) {
  if (!serie || year !== serie[0]) return null;
  return serie[1][0];
}
// Foto: [[iso, valor, período, n(null), puesto], ...] de mayor a menor;
// puesto 1 = el país donde más se comparte.
function vd_foto(k) {
  if (!vd_foto._c) vd_foto._c = {};
  if (vd_foto._c[k]) return vd_foto._c[k];
  const col = vd_varMetaOf(k).col;
  const rows = CM_ROWS.map(function (r) { return [r[0], r[col], CM_PERIODO, null, 0]; });
  rows.sort(function (a, b) { return (b[1] - a[1]) || String(a[0]).localeCompare(String(b[0])); });
  rows.forEach(function (r, i) { r[4] = i + 1; });
  vd_foto._c[k] = rows;
  return rows;
}
// El rango de la escala: cada comida va de 0 a 7 y la suma de 0 a 14.
function vd_rango(k) { return k === 'comidas' ? [0, 14] : [0, 7]; }
function vd_fmtVal(v, dec) {
  const d = (dec == null) ? 1 : dec;
  return (typeof fmt === 'function') ? fmt(v, d) : Number(v).toFixed(d).replace('.', ',');
}
function vd_dec() { return 1; }
function vd_decEje() { return 1; }   // cortes de la leyenda del mapa
function vd_fillVarSelect(id, current) {
  const sel = document.getElementById(id);
  if (!sel) return;
  sel.innerHTML = '';
  VD_VARS.forEach(function (v) {
    const o = document.createElement('option');
    o.value = v.k; o.selected = (v.k === current);
    o.setAttribute('data-i18n', 'cm-var-' + v.k);   // applyI18n lo retraduce al cambiar de idioma
    o.textContent = cm_t('cm-var-' + v.k);
    sel.appendChild(o);
  });
}

// ---------------------------------------------------------------------------
//  Textos que dependen de la medida elegida
// ---------------------------------------------------------------------------
// Los motores piden el título del eje, el de la leyenda del mapa y el rótulo
// del valor en el tooltip con una clave fija (c24-axis-x, c25-legend-title…),
// pero acá cambian con la medida: no es lo mismo "comidas" que "cenas". Esas
// claves se resuelven al momento de leerlas, según la medida de cada vista.
(function () {
  if (typeof I18N === 'undefined') return;
  const catDe = function (n) { return (typeof state !== 'undefined' && state[n] && state[n].cat) || 'comidas'; };
  // Los subtítulos también: llevan la medida y el período ya resueltos, así el
  // texto nunca queda como plantilla cruda mientras el motor todavía no dibujó
  // (el mapa espera a que baje la geometría).
  const sub = function (n) { return function (L) { return vd_varMetaOf(catDe(n))[L] + ', ' + CM_PERIODO + '.'; }; };
  const dinamicas = {
    'c24-subtitle-tpl': sub(24),
    'c25-subtitle-tpl': sub(25),
    // Título neutral: nombra la medida que se está viendo ("Cenas compartidas por semana").
    'c24-title-neutral': function (L) { return I18N[L]['cm-eje-' + catDe(24)]; },
    'c25-title-neutral': function (L) { return I18N[L]['cm-eje-' + catDe(25)]; },
    'c25-title':         function (L) { return I18N[L]['cm-eje-' + catDe(25)]; },
    'c24-axis-x':       function (L) { return I18N[L]['cm-eje-' + catDe(24)]; },
    'c24-axis-mk':      function (L) { return I18N[L]['cm-eje-' + catDe(24)]; },
    'c25-legend-title': function (L) { return I18N[L]['cm-ley-' + catDe(25)]; },
    'c25-tt-value':     function (L) { return I18N[L]['cm-ley-' + catDe(25)]; }
  };
  ['es', 'en'].forEach(function (L) {
    Object.keys(dinamicas).forEach(function (k) {
      Object.defineProperty(I18N[L], k, { enumerable: true, configurable: true, get: function () { return dinamicas[k](L); } });
    });
  });
})();

// Filas del tooltip del ranking y del marimekko: almuerzos, cenas y la suma,
// con la medida activa resaltada.
// ---------------------------------------------------------------------------
//  Selección por defecto (los chips = las etiquetas del marimekko = las barras
//  del Ranking). La lista es la de la nota (22-dic, pedido de Daniel: 24 países, sin Islandia, Suecia, Bolivia, Rep. Dominicana, Panamá, El Salvador, Honduras ni Puerto Rico): once latinoamericanos, los dos
//  extremos y once países de referencia. En el celular tantas etiquetas rotadas no
//  entran en el ancho del marimekko sin pisarse, así que ahí abre con 14.
// ---------------------------------------------------------------------------
const CM_SEL_NOTA = ['PRY', 'ECU', 'COL', 'URY', 'MEX', 'PER', 'BRA', 'ARG', 'CRI', 'VEN', 'CHL', 'GTM', 'NIC', 'SEN', 'EST', 'ESP', 'ITA', 'GBR', 'USA', 'IND', 'DEU', 'JPN', 'KOR', 'FRA'];
const CM_SEL_CELU = ['SEN', 'PRY', 'COL', 'MEX', 'BRA', 'ARG', 'CHL', 'ESP', 'USA', 'DEU', 'FRA', 'IND', 'JPN', 'EST'];
const CM_ES_CELU = (typeof isMobileViewport === 'function')
  ? isMobileViewport() : (window.innerWidth || document.documentElement.clientWidth) < 768;
const CM_DEFAULT_SEL = CM_ES_CELU ? CM_SEL_CELU : CM_SEL_NOTA;

// ---------------------------------------------------------------------------
//  Agregados: promedios (o medianas) simples de países que el Ranking puede
//  mostrar como una barra más. Códigos propios, con X adelante (no son ISO).
//  Solo existen en la vista de barras: el marimekko y el mapa los ignoran.
// ---------------------------------------------------------------------------
const CM_AGG = [
  { k: 'XLA', es: 'América Latina', en: 'Latin America', color: '#8B4220', latam: true,
    isos: function () { return CM_ROWS.map(function (r) { return r[0]; }).filter(function (i) { return CM_REGION[i] === 'Latin America'; }); } },
  { k: 'XNO', es: 'Países nórdicos', en: 'Nordic countries', color: '#2F4352',
    isos: function () { return ['DNK', 'FIN', 'ISL', 'NOR', 'SWE'].filter(function (i) { return CM_BY_ISO[i]; }); } },
  { k: 'XWD', es: 'Mundo', en: 'World', color: '#3A3530',
    isos: function () { return CM_ROWS.map(function (r) { return r[0]; }); } }
];
const CM_AGG_BY = {};
CM_AGG.forEach(function (a) { CM_AGG_BY[a.k] = a; });
function cm_esAgg(k) { return !!CM_AGG_BY[k]; }
// `fn` resume una lista de valores (promedio o mediana, según el botón de la página).
function cm_aggValor(k, cat, fn) {
  const a = CM_AGG_BY[k], v = VD_VARS.find(function (x) { return x.k === cat; }) || VD_VARS[0];
  if (!a) return null;
  return fn(a.isos().map(function (i) { return CM_BY_ISO[i][v.col]; }));
}
function cm_aggNombre(k, esPromedio) {
  const a = CM_AGG_BY[k];
  return a[cm_lang()] + ' (' + cm_t(esPromedio ? 'cm-agg-mean' : 'cm-agg-median') + ')';
}
function cm_aggN(k) { return CM_AGG_BY[k].isos().length; }
function cm_ttRowsAgg(k, cat, fn) {
  return VD_VARS.slice(1).concat(VD_VARS.slice(0, 1)).map(function (v) {
    const fuerte = (v.k === cat) ? ' tt-row-strong' : '';
    return '<div class="tt-row' + fuerte + '"><span>' + cm_t('cm-tt-' + v.k) + '</span><span>' + vd_fmtVal(cm_aggValor(k, v.k, fn), 1) + '</span></div>';
  }).join('');
}

function cm_ttRows(iso, cat) {
  const r = CM_BY_ISO[iso];
  if (!r) return '';
  return VD_VARS.slice(1).concat(VD_VARS.slice(0, 1)).map(function (v) {
    const fuerte = (v.k === cat) ? ' tt-row-strong' : '';
    return '<div class="tt-row' + fuerte + '"><span>' + cm_t('cm-tt-' + v.k) + '</span><span>' + vd_fmtVal(r[v.col], 1) + '</span></div>';
  }).join('');
}

// ---------------------------------------------------------------------------
//  Nota del PNG — para todas las vistas, desde un solo lugar
// ---------------------------------------------------------------------------
// onBeforePngExportGetSourceText es UN global y las vistas viven en la misma
// página (ver el mismo comentario en 04-intolerancia/wrp-adapter.js).
window.onBeforePngExportGetSourceText = function (chartId) {
  const c = String(chartId);
  return (c === '24' || c === '25') ? cm_t('cm-sources-png') : null;
};
// Subtítulo del PNG: versión corta, de un renglón. En la página el subtítulo puede
// decir "promedio por persona"; en el PNG cada renglón sale del alto del gráfico.
window.onBeforePngExportGetSubtitle = function (chartId) {
  const c = String(chartId);
  if (c !== '24' && c !== '25') return null;
  const cat = (typeof state !== 'undefined' && state[c] && state[c].cat) || 'comidas';
  return cm_t('cm-sub-png-' + cat);
};
window.onBeforePngExportGetSourceLayout = function (chartId) {
  const c = String(chartId);
  return (c === '24' || c === '25') ? { ratio: 0.82, escala: 0.89 } : null;
};

// ---------------------------------------------------------------------------
//  CSV — uno solo para toda la página, con las tres medidas
// ---------------------------------------------------------------------------
// Estilo OWID: primera fila de encabezados en el idioma de la página, BOM,
// campos citados, nombre del país en los dos idiomas y archivo propio por idioma.
function cm_csv() {
  const L = cm_lang();
  const q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
  const nombre = function (iso, lang) {
    return (typeof COUNTRY_NAMES !== 'undefined' && COUNTRY_NAMES[iso]) ? (COUNTRY_NAMES[iso][lang] || COUNTRY_NAMES[iso].en || iso) : iso;
  };
  const head = (L === 'en')
    ? ['iso3', 'country', 'country_es', 'region', 'shared_lunches_per_week', 'shared_dinners_per_week', 'shared_meals_per_week', 'world_rank', 'period', 'source']
    : ['iso3', 'pais', 'pais_en', 'region', 'almuerzos_compartidos_por_semana', 'cenas_compartidas_por_semana', 'comidas_compartidas_por_semana', 'puesto_mundial', 'periodo', 'fuente'];
  const fuente = 'World Happiness Report 2025 (Gallup World Poll)';
  const lines = [head.map(q).join(',')];
  vd_foto('comidas').forEach(function (f) {
    const r = CM_BY_ISO[f[0]];
    lines.push([q(r[0]), q(nombre(r[0], L)), q(nombre(r[0], L === 'en' ? 'es' : 'en')), q(cm_t('reg.' + CM_REGION[r[0]])),
      r[2], r[3], r[1], f[4], q(CM_PERIODO), q(fuente)].join(','));
  });
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
// PNG del Ranking: con muchas barras el cuadrado las deja ilegibles en el celular;
// pasa solo al formato vertical (1000×1500). Se decide en el click, antes de que
// png-export lea el formato por defecto.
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
      a.download = cm_lang() === 'en' ? 'the-atlas-shared-meals.csv' : 'el-atlas-comidas-compartidas.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
    });
  });
});
