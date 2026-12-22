// Prueba pedida por Daniel el 22-dic-2026: subtítulo del PNG en redonda (sin itálica).
window.__atlasPngSubtitleUpright = true;
// Strings del número sobre los vínculos (comidas compartidas) + helpers i18n.
// BASE_I18N (compartido entre números) viene de lib/i18n.js, cargado antes.
//
// Gráficos (id del <svg> chart<ID> y de data-png):
//   24 · comidas compartidas por semana, todos los países (marimekko) y ranking de la selección
//   25 · el mismo dato como mapa
// Las tres vistas viven en chart-comidas.html y comparten selección y medida (lib/grapher.js).
// Las claves c24-* y c25-* calcan las del graficador del World Risk Poll (04-intolerancia),
// porque los motores son los mismos. Las que cambian con la medida elegida (título del eje,
// de la leyenda del mapa y del valor del tooltip, y los subtítulos) las resuelve comidas-adapter.js.
//
// Criterio de textos (CLAUDE.md del repo): título = hallazgo solo en la vista de fábrica;
// subtítulo = qué se mide, unidad y período; el método va en la nota de la página.

const ES_N9_VINCULOS = true;  // sentinel para png-export (FILENAMES del número)

const ISSUE_I18N = {
  es: {
    'brand-topic': 'Vínculos',
    'page-title': 'La extraña forma latinoamericana de estar juntos',
    'page-lede': 'Compartimos más comidas, somos afectuosos y elegimos nuestros vínculos con libertad. Sin embargo, somos la región del mundo donde menos confiamos unos en otros. ¿De dónde viene esta paradoja?',
    'index-chart-word': 'Gráfico',
    'index-see': 'Ver gráfico →', 'index-charts-label': 'Gráficos interactivos',
    'c9comidas-card': '¿En qué países se come más acompañado?',
    'c9libertad-card': '¿Dónde hay más libertad para elegir vínculos y maneras de ser?',
    'c9expresion-card': '¿En qué países se expresan más las emociones?',
    'c9respeto-card': '¿En qué regiones la gente se siente tratada con más respeto?',
    'c9confianza-card': '¿Cuánto confiamos en cada grupo de personas según el ingreso del país?',
    'c9ayudar-card': '¿En qué regiones se ayuda más a un desconocido y en cuáles se dona más?',
    'c9solidaridad-card': '¿Hace falta confiar para ayudar?',
    'c9sintesis-card': '¿En qué se parece y en qué se distingue la vida social de cada región?',
    'ctrl-select': 'Seleccionar',
    'ctrl-show-method': 'Ver metodología y fuentes',
    'chip-remove': 'Quitar',
    'g-tabs-aria': 'Ver como',
    'g-view-todos': 'Todos los países',
    'g-view-mapa': 'Mapa',
    'g-view-ranking': 'Ranking',

    'cm-var-comidas': 'Almuerzos y cenas',
    'cm-var-almuerzos': 'Almuerzos',
    'cm-var-cenas': 'Cenas',
    'cm-eje-comidas': 'Comidas compartidas por semana',
    'cm-eje-almuerzos': 'Almuerzos compartidos por semana',
    'cm-eje-cenas': 'Cenas compartidas por semana',
    'cm-ley-comidas': 'Comidas por semana',
    'cm-ley-almuerzos': 'Almuerzos por semana',
    'cm-ley-cenas': 'Cenas por semana',
    'cm-tt-comidas': 'Almuerzos y cenas',
    'cm-agg-mean': 'promedio',
    'cm-agg-median': 'mediana',
    'cm-agg-n': 'países',
    'cm-tt-almuerzos': 'Almuerzos',
    'cm-tt-cenas': 'Cenas',
    'cm-sources-png': 'Datos: World Happiness Report 2025 (Gallup World Poll 2022-2023).',
    'cm-sub-png-comidas': 'Almuerzos y cenas compartidos con conocidos por semana, 2022-2023.',
    'cm-sub-png-almuerzos': 'Almuerzos compartidos con conocidos por semana, 2022-2023.',
    'cm-sub-png-cenas': 'Cenas compartidas con conocidos por semana, 2022-2023.',

    'c24-title': 'América Latina es la región donde más comidas se comparten',
    'c24-cat-label': 'Comida',
    'c24-refs-label': 'Referencias',
    'c24-ref-median': 'Línea de referencia',
    'c24-ref-table': 'Tabla regional',
    'c24-stat-label': 'Estadístico',
    'c24-stat-median': 'Mediana',
    'c24-stat-mean': 'Promedio',
    'c24-median-lbl': 'Mediana mundial',
    'c24-mean-lbl': 'Promedio mundial',
    'c24-avg-table-title': 'Promedio por región',
    'c24-median-table-title': 'Mediana por región',
    'c24-wave-label': 'Período',
    'c24-search-ph': 'Agregar país…',
    'c24-pick-hint-all': 'Los países elegidos se etiquetan en el gráfico.',
    'c24-pick-hint-sel': 'Los elegidos son las barras del gráfico.',
    'c24-tt-rank': 'Puesto mundial',
    'c24-rank-tpl': '{R}° de {N}',
    'c24-sources': 'Datos: World Happiness Report 2025 (capítulo 3), sobre la base de la Gallup World Poll 2022-2023, 141 países. La encuesta pregunta en cuántos de los últimos siete días la persona almorzó y en cuántos cenó con alguien conocido, así que cada comida va de 0 a 7 y la suma de 0 a 14. La línea de referencia y la tabla regional son promedios o medianas simples de los países, sin ponderar por población. Regiones de El Atlas.',

    'c25-legend-nodata': 'Sin dato',
    'c25-tt-year': 'Período',
    'c25-tt-nodata': 'Sin dato',
    'c25-tt-trend': 'Trayectoria',
    'c25-sources': 'Datos: World Happiness Report 2025 (capítulo 3), sobre la base de la Gallup World Poll 2022-2023, 141 países. La encuesta pregunta en cuántos de los últimos siete días la persona almorzó y en cuántos cenó con alguien conocido, así que cada comida va de 0 a 7 y la suma de 0 a 14. Los cortes de color reparten a los países en seis grupos de igual tamaño.'
  },
  en: {
    'brand-topic': 'Social ties',
    'page-title': 'Latin America’s Social Paradox',
    'page-lede': 'No region in the world shares more meals than Latin America. Yet none has lower levels of trust in neighbors. What explains this paradox?',
    'index-chart-word': 'Chart',
    'index-see': 'See chart →', 'index-charts-label': 'Interactive charts',
    'c9comidas-card': 'Where do people share the most meals?',
    'c9libertad-card': 'Where are people freer to choose their ties and their ways?',
    'c9expresion-card': 'Where are emotions expressed most often?',
    'c9respeto-card': 'Where do people feel most respected?',
    'c9confianza-card': 'How much do we trust each group of people, by country income?',
    'c9ayudar-card': 'Where do people help strangers the most, and where do they donate the most?',
    'c9solidaridad-card': 'Do you need trust to help others?',
    'c9sintesis-card': 'How does social life differ from one region to another?',
    'ctrl-select': 'Select',
    'ctrl-show-method': 'See methodology and sources',
    'chip-remove': 'Remove',
    'g-tabs-aria': 'View as',
    'g-view-todos': 'All countries',
    'g-view-mapa': 'Map',
    'g-view-ranking': 'Ranking',

    'cm-var-comidas': 'Lunches and dinners',
    'cm-var-almuerzos': 'Lunches',
    'cm-var-cenas': 'Dinners',
    'cm-eje-comidas': 'Shared meals per week',
    'cm-eje-almuerzos': 'Shared lunches per week',
    'cm-eje-cenas': 'Shared dinners per week',
    'cm-ley-comidas': 'Meals per week',
    'cm-ley-almuerzos': 'Lunches per week',
    'cm-ley-cenas': 'Dinners per week',
    'cm-tt-comidas': 'Lunches and dinners',
    'cm-agg-mean': 'average',
    'cm-agg-median': 'median',
    'cm-agg-n': 'countries',
    'cm-tt-almuerzos': 'Lunches',
    'cm-tt-cenas': 'Dinners',
    'cm-sources-png': 'Data: World Happiness Report 2025 (Gallup World Poll 2022-2023).',
    'cm-sub-png-comidas': 'Lunches and dinners shared with people they know, per week, 2022-2023.',
    'cm-sub-png-almuerzos': 'Lunches shared with people they know, per week, 2022-2023.',
    'cm-sub-png-cenas': 'Dinners shared with people they know, per week, 2022-2023.',

    'c24-title': 'Latin America is the region where people share the most meals',
    'c24-cat-label': 'Meal',
    'c24-refs-label': 'Reference lines',
    'c24-ref-median': 'Reference line',
    'c24-ref-table': 'Regional table',
    'c24-stat-label': 'Statistic',
    'c24-stat-median': 'Median',
    'c24-stat-mean': 'Mean',
    'c24-median-lbl': 'World median',
    'c24-mean-lbl': 'World average',
    'c24-avg-table-title': 'Regional average',
    'c24-median-table-title': 'Regional median',
    'c24-wave-label': 'Period',
    'c24-search-ph': 'Add a country…',
    'c24-pick-hint-all': 'Selected countries are labelled on the chart.',
    'c24-pick-hint-sel': 'Selected countries are the bars of the chart.',
    'c24-tt-rank': 'World rank',
    'c24-rank-tpl': '#{R} of {N}',
    'c24-sources': 'Data: World Happiness Report 2025 (chapter 3), based on the Gallup World Poll 2022-2023, 141 countries. The survey asks on how many of the past seven days the respondent ate lunch, and on how many dinner, with someone they know, so each meal ranges from 0 to 7 and the sum from 0 to 14. The reference line and the regional table are simple averages or medians across countries, not weighted by population. Regions as defined by The Atlas.',

    'c25-legend-nodata': 'No data',
    'c25-tt-year': 'Period',
    'c25-tt-nodata': 'No data',
    'c25-tt-trend': 'Trend',
    'c25-sources': 'Data: World Happiness Report 2025 (chapter 3), based on the Gallup World Poll 2022-2023, 141 countries. The survey asks on how many of the past seven days the respondent ate lunch, and on how many dinner, with someone they know, so each meal ranges from 0 to 7 and the sum from 0 to 14. Color breaks split the countries into six groups of equal size.'
  }
};

// Merge shared base (lib/i18n.js) with issue overrides.
const I18N = {
  es: { ...(typeof BASE_I18N !== 'undefined' ? BASE_I18N.es : {}), ...ISSUE_I18N.es },
  en: { ...(typeof BASE_I18N !== 'undefined' ? BASE_I18N.en : {}), ...ISSUE_I18N.en }
};

let LANG = 'es';
const t = (key) => (I18N[LANG] && I18N[LANG][key]) || key;

// state global, indexado por chart
const state = {};

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (I18N[LANG][key]) el.innerHTML = I18N[LANG][key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (I18N[LANG][key]) el.placeholder = I18N[LANG][key];
  });
  document.querySelectorAll('[data-i18n-href]').forEach(el => {
    const key = el.dataset.i18nHref;
    if (I18N[LANG][key]) el.setAttribute('href', I18N[LANG][key]);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.dataset.i18nAria;
    if (I18N[LANG][key]) el.setAttribute('aria-label', I18N[LANG][key]);
  });
}

// Resolver idioma (igual que los números anteriores): ?lang=en|es en la URL
// tiene prioridad; si no, lo último elegido (localStorage), pero solo al
// navegar dentro del sitio. Quien llega de afuera con la URL pelada abre en
// castellano. Por file:// no hay referrer, así que ahí se mantiene la preferencia.
(function initLang() {
  let stored = null;
  try { stored = localStorage.getItem('atlas-lang'); } catch (_) {}
  const urlLang = new URLSearchParams(location.search).get('lang');
  let internal = location.protocol === 'file:';
  try { internal = internal || new URL(document.referrer).origin === location.origin; } catch (_) {}
  if (urlLang === 'en' || urlLang === 'es') {
    LANG = urlLang;
    try { localStorage.setItem('atlas-lang', LANG); } catch (_) {}
  } else if (!internal) {
    try { localStorage.setItem('atlas-lang', LANG); } catch (_) {}
  } else if (stored === 'en' || stored === 'es') {
    LANG = stored;
  }
  document.documentElement.lang = LANG;
})();

function setupLangToggle(onLangChange) {
  document.querySelectorAll('.lang-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
      LANG = btn.dataset.lang;
      try { localStorage.setItem('atlas-lang', LANG); } catch (_) {}
      document.documentElement.lang = LANG;
      document.querySelectorAll('.lang-toggle button').forEach(b => b.classList.toggle('active', b.dataset.lang === LANG));
      applyI18n();
      if (onLangChange) onLangChange();
    });
  });
  document.querySelectorAll('.lang-toggle button').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === LANG);
  });
}
