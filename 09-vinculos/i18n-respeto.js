// El Atlas · Vínculos — textos de chart-respeto.html. La página reusa los motores de la de comidas
// compartidas, que leen las claves c24-*, c25-* y cm-*: acá se pisan con los textos del trato
// respetuoso. Se carga DESPUÉS de i18n-issue.js.
(function () {
  const T = {
    es: {
      'g-view-regiones': 'Regiones',
      'cm-var-respeto': 'Trato respetuoso',
      'cm-tt-respeto': 'Tratado con respeto',
      'cm-sources-png': 'Datos: Gallup World Poll 2025.',
      'cm-sub-png-respeto': 'Porcentaje de personas que afirma haber sido tratada con respeto durante todo el día anterior, 2025.',
      'c24-title': '¿Cuán bien tratados nos sentimos?',
      'c24-title-neutral': '¿Cuán bien tratados nos sentimos?',
      'c24-subtitle-tpl': '{CAT}, {PERIODO}.',
      'c24-axis-x': '% que dice haber sido tratado con respeto',
      'c24-axis-mk': '% que dice haber sido tratado con respeto',
      'c24-search-ph': 'Agregar país o región…',
      'c24-sources': 'Datos: Gallup World Poll 2025 (interactivo Global Emotions), 139 países. La encuesta pregunta a cada persona si el día anterior fue tratada con respeto durante todo el día y acá se muestra el porcentaje que respondió que sí. El valor de cada región, la línea de referencia y la tabla regional son promedios o medianas simples de países, sin ponderar por población; se muestran las regiones con al menos dos países.',
      'c25-title': '¿Cuán bien tratados nos sentimos?',
      'c25-title-neutral': '¿Cuán bien tratados nos sentimos?',
      'c25-subtitle-tpl': '{CAT}, {PERIODO}.',
      'c25-legend-title': '% tratado con respeto',
      'c25-tt-value': 'Tratado con respeto',
      'c25-sources': 'Datos: Gallup World Poll 2025 (interactivo Global Emotions), 139 países. La encuesta pregunta a cada persona si el día anterior fue tratada con respeto durante todo el día y acá se muestra el porcentaje que respondió que sí. Los cortes de color reparten a los países en seis grupos de igual tamaño.'
    },
    en: {
      'g-view-regiones': 'Regions',
      'cm-var-respeto': 'Treated with respect',
      'cm-tt-respeto': 'Treated with respect',
      'cm-sources-png': 'Data: Gallup World Poll 2025.',
      'cm-sub-png-respeto': 'Share of people who say they were treated with respect all day yesterday, 2025.',
      'c24-title': 'Do we feel treated with respect?',
      'c24-title-neutral': 'Do we feel treated with respect?',
      'c24-subtitle-tpl': '{CAT}, {PERIODO}.',
      'c24-axis-x': '% who say they were treated with respect',
      'c24-axis-mk': '% who say they were treated with respect',
      'c24-search-ph': 'Add a country or region…',
      'c24-sources': 'Data: Gallup World Poll 2025 (Global Emotions interactive), 139 countries. The survey asks respondents whether they were treated with respect all day yesterday; the chart shows the share who said yes. Regional values, the reference line and the regional table are simple averages or medians of countries, not weighted by population; regions with at least two countries are shown.',
      'c25-title': 'Do we feel treated with respect?',
      'c25-title-neutral': 'Do we feel treated with respect?',
      'c25-subtitle-tpl': '{CAT}, {PERIODO}.',
      'c25-legend-title': '% treated with respect',
      'c25-tt-value': 'Treated with respect',
      'c25-sources': 'Data: Gallup World Poll 2025 (Global Emotions interactive), 139 countries. The survey asks respondents whether they were treated with respect all day yesterday; the chart shows the share who said yes. Color breaks split countries into six groups of equal size.'
    }
  };
  if (typeof I18N === 'undefined') return;
  ['es', 'en'].forEach(function (L) { Object.keys(T[L]).forEach(function (k) { I18N[L][k] = T[L][k]; }); });
})();
