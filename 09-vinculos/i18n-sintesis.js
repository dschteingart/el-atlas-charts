// El Atlas · Vínculos — textos de chart-sintesis.html (chart 35, sintesis.js).
// Se carga DESPUÉS de i18n-issue.js, que declara I18N.
(function () {
  const T = {
    es: {
      'c35-title':            'Las distintas formas de estar juntos',
      'c35-title-neutral':    'El perfil de la sociabilidad en cada región',
      'c35-title-neutral-paises': 'El perfil de la sociabilidad en cada país',
      'c35-subtitle-reg':     'Ocho dimensiones de la sociabilidad, promedio de los países relevados en cada región, 2014-2025.',
      'c35-subtitle-paises':  'Ocho indicadores de la vida social, por país. Datos de 2014 a 2025.',
      'c35-subtitle-png':     'Ocho dimensiones de la sociabilidad, promedio de los países relevados en cada región, 2014-2025.',

      'c35-view-label':   'Comparar',
      'c35-view-reg':     'Regiones',
      'c35-view-paises':  'Países',
      'c35-stat-label': 'Estadístico',
      'c35-stat-mean': 'Promedio',
      'c35-stat-median': 'Mediana',
      'c35-tt-mean': 'Promedio',
      'c35-tt-median': 'Mediana',
      'c35-subtitle-reg-median': 'Ocho dimensiones de la sociabilidad, mediana de los países relevados en cada región, 2014-2025.',
      'c35-search-ph':    'Agregar país…',
      'c35-pick-hint':    'Cada país elegido es una fila de la tabla.',
      'c35-sort-hint':    'Tocá el nombre de un indicador para ordenar por esa columna.',
      'c35-vacio':        'Agregá países con el buscador.',

      'c35-col-comidas':      'Comidas compartidas',
      'c35-col-movilidad':    'Libertad de vínculos',
      'c35-col-flexibilidad': 'Flexibilidad de las normas',
      'c35-col-expresion':    'Expresión de emociones positivas',
      'c35-col-respeto':      'Trato respetuoso',
      'c35-col-confianza':    'Confianza en los vecinos',
      'c35-col-ayudo':        'Ayuda a desconocidos',
      'c35-col-dono':         'Donaciones de dinero',

      // Encabezados cortos para el celular.
      'c35-colm-comidas':      'Comidas compartidas',
      'c35-colm-movilidad':    'Libertad de vínculos',
      'c35-colm-flexibilidad': 'Flexibilidad de normas',
      'c35-colm-expresion':    'Emociones positivas',
      'c35-colm-respeto':      'Trato respetuoso',
      'c35-colm-confianza':    'Confianza en vecinos',
      'c35-colm-ayudo':        'Ayuda a desconocidos',
      'c35-colm-dono':         'Donaciones',

      'c35-def-comidas':      'Almuerzos y cenas compartidos con alguien conocido por semana, de 0 a 14.',
      'c35-def-movilidad':    'Índice de movilidad relacional, que mide cuánta libertad hay para elegir y cambiar amistades, parejas y grupos. Más alto es más libertad.',
      'c35-def-flexibilidad': 'Flexibilidad de las normas sociales, que mide cuánto margen hay para comportarse de distintas maneras. El cero es el promedio de 57 países.',
      'c35-def-expresion':    'Frecuencia con que las personas dicen expresar emociones positivas, de 1 (nunca) a 9 (todo el tiempo).',
      'c35-def-respeto':      'Porcentaje que dice haber sido tratado con respeto durante todo el día anterior.',
      'c35-def-confianza':    'Porcentaje que confía plenamente o algo en sus vecinos.',
      'c35-def-ayudo':        'Porcentaje que dice haber ayudado a un desconocido en el último mes.',
      'c35-def-dono':         'Porcentaje que dice haber donado dinero a una organización en el último mes.',

      'c35-legend-reg':     'Posición entre las regiones',
      'c35-legend-paises':  'Posición entre los países del mundo',
      'c35-niv-bajo':       'bajo',
      'c35-niv-mediobajo':  'medio-bajo',
      'c35-niv-medio':      'medio',
      'c35-niv-medioalto':  'medio-alto',
      'c35-niv-alto':       'alto',
      'c35-nodata':         'sin dato',

      'c35-tt-valor': 'Valor',
      'c35-tt-nivel': 'Posición',
      'c35-tt-n':     'Países con dato',
      'c35-tt-anio':  'Período',

      'c35-sources-reg':     'Nota: comidas compartidas por semana; libertad de vínculos y flexibilidad de las normas medidas mediante índices (a mayor valor, mayor libertad); expresión de emociones positivas en una escala de 1 a 9; restantes indicadores expresados en porcentajes. Los colores indican la posición relativa de cada región en cada indicador. La cobertura de países varía según el indicador.<br>Fuente: elaboración propia sobre la base del World Happiness Report, Gallup, Thomson et al. (2018), Eriksson et al. (2021), Yeung et al. (2026) y la Integrated Values Survey.',
      'c35-sources-paises':  '<strong>Qué mide cada columna.</strong> <em>Comidas compartidas</em>: almuerzos y cenas compartidos por semana, de 0 a 14 (World Happiness Report 2025, 141 países). <em>Libertad de vínculos</em>: índice de movilidad relacional de Thomson et al. (2018), 39 países. <em>Flexibilidad de las normas</em>: índice de rigidez de las normas de Eriksson et al. (2021) con el signo invertido, 57 países. <em>Expresión de emociones positivas</em>: frecuencia con que se expresan emociones positivas, de 1 a 9 (Yeung et al., 2026, 48 países, muestras de estudiantes en su mayoría). <em>Trato respetuoso</em>: porcentaje tratado con respeto todo el día anterior (Gallup, 2025, 139 países). <em>Confianza en los vecinos</em>: porcentaje que confía en sus vecinos (Encuesta Mundial de Valores y Estudio Europeo de Valores, 2017-2023, 92 países). <em>Ayuda a desconocidos</em> y <em>Donaciones de dinero</em>: porcentaje que lo hizo en el último mes (Gallup, 2022-2025, 147 países). <strong>Cómo leer la tabla.</strong> El color indica en qué quinto de los países con dato cae cada valor, de modo que la posición de un país no cambia según con cuáles se lo compare.',
      'c35-sources-png':     'Nota: comidas compartidas por semana; libertad de vínculos y flexibilidad de las normas medidas mediante índices (a mayor valor, mayor libertad); expresión de emociones positivas en una escala de 1 a 9; restantes indicadores expresados en porcentajes. Los colores indican la posición relativa de cada región en cada indicador. La cobertura de países varía según el indicador. Fuente: elaboración propia sobre la base del World Happiness Report, Gallup, Thomson et al. (2018), Eriksson et al. (2021), Yeung et al. (2026) y la Integrated Values Survey.'
    },
    en: {
      'c35-title':            'The different ways of being together',
      'c35-title-neutral':    'The sociability profile of each region',
      'c35-title-neutral-paises': 'The sociability profile of each country',
      'c35-subtitle-reg':     'Eight dimensions of sociability, average of the countries surveyed in each region, 2014-2025.',
      'c35-subtitle-paises':  'Eight indicators of social life, by country. Data from 2014 to 2025.',
      'c35-subtitle-png':     'Eight dimensions of sociability, average of the countries surveyed in each region, 2014-2025.',

      'c35-view-label':   'Compare',
      'c35-view-reg':     'Regions',
      'c35-view-paises':  'Countries',
      'c35-stat-label': 'Statistic',
      'c35-stat-mean': 'Average',
      'c35-stat-median': 'Median',
      'c35-tt-mean': 'Average',
      'c35-tt-median': 'Median',
      'c35-subtitle-reg-median': 'Eight dimensions of sociability, median of the countries surveyed in each region, 2014-2025.',
      'c35-search-ph':    'Add country…',
      'c35-pick-hint':    'Each selected country is a row of the table.',
      'c35-sort-hint':    'Tap an indicator name to sort by that column.',
      'c35-vacio':        'Add countries with the search box.',

      'c35-col-comidas':      'Shared meals',
      'c35-col-movilidad':    'Freedom of ties',
      'c35-col-flexibilidad': 'Flexibility of norms',
      'c35-col-expresion':    'Expression of positive emotions',
      'c35-col-respeto':      'Respectful treatment',
      'c35-col-confianza':    'Trust in neighbors',
      'c35-col-ayudo':        'Helping strangers',
      'c35-col-dono':         'Donations of money',

      'c35-colm-comidas':      'Shared meals',
      'c35-colm-movilidad':    'Freedom of ties',
      'c35-colm-flexibilidad': 'Flexible norms',
      'c35-colm-expresion':    'Positive emotions',
      'c35-colm-respeto':      'Respectful treatment',
      'c35-colm-confianza':    'Trust in neighbors',
      'c35-colm-ayudo':        'Helping strangers',
      'c35-colm-dono':         'Donations',

      'c35-def-comidas':      'Lunches and dinners shared with someone you know per week, from 0 to 14.',
      'c35-def-movilidad':    'Relational mobility index: how much freedom people have to choose and change friends, partners and groups. Higher means more freedom.',
      'c35-def-flexibilidad': 'Looseness of social norms: how much room there is to behave in different ways. Zero is the average of 57 countries.',
      'c35-def-expresion':    'How often people say they express positive emotions, from 1 (never) to 9 (all the time).',
      'c35-def-respeto':      'Share who say they were treated with respect all day yesterday.',
      'c35-def-confianza':    'Share who trust their neighbors completely or somewhat.',
      'c35-def-ayudo':        'Share who say they helped a stranger in the past month.',
      'c35-def-dono':         'Share who say they donated money to a charity in the past month.',

      'c35-legend-reg':     'Position among regions',
      'c35-legend-paises':  'Position among the countries of the world',
      'c35-niv-bajo':       'low',
      'c35-niv-mediobajo':  'medium-low',
      'c35-niv-medio':      'medium',
      'c35-niv-medioalto':  'medium-high',
      'c35-niv-alto':       'high',
      'c35-nodata':         'no data',

      'c35-tt-valor': 'Value',
      'c35-tt-nivel': 'Position',
      'c35-tt-n':     'Countries with data',
      'c35-tt-anio':  'Period',

      'c35-sources-reg':     'Note: shared meals per week; freedom of ties and flexibility of norms measured with indices (higher values mean more freedom); expression of positive emotions on a scale from 1 to 9; other indicators in percentages. Colors show the relative position of each region on each indicator. Country coverage varies by indicator.<br>Source: author’s calculations based on the World Happiness Report, Gallup, Thomson et al. (2018), Eriksson et al. (2021), Yeung et al. (2026) and the Integrated Values Survey.',
      'c35-sources-paises':  '<strong>What each column measures.</strong> <em>Shared meals</em>: lunches and dinners shared per week, from 0 to 14 (World Happiness Report 2025, 141 countries). <em>Freedom of ties</em>: relational mobility index from Thomson et al. (2018), 39 countries. <em>Flexibility of norms</em>: tightness of social norms from Eriksson et al. (2021) with the sign reversed, 57 countries. <em>Expression of positive emotions</em>: how often positive emotions are expressed, from 1 to 9 (Yeung et al., 2026, 48 countries, mostly student samples). <em>Respectful treatment</em>: share treated with respect all day yesterday (Gallup, 2025, 139 countries). <em>Trust in neighbors</em>: share who trust their neighbors (World Values Survey and European Values Study, 2017-2023, 92 countries). <em>Helping strangers</em> and <em>Donations of money</em>: share who did so in the past month (Gallup, 2022-2025, 147 countries). <strong>How to read the table.</strong> Color shows which fifth of the countries with data each value falls in, so a country keeps its position whatever others it is compared with.',
      'c35-sources-png':     'Note: shared meals per week; freedom of ties and flexibility of norms measured with indices (higher values mean more freedom); expression of positive emotions on a scale from 1 to 9; other indicators in percentages. Colors show the relative position of each region on each indicator. Country coverage varies by indicator. Source: author’s calculations based on the World Happiness Report, Gallup, Thomson et al. (2018), Eriksson et al. (2021), Yeung et al. (2026) and the Integrated Values Survey.'
    }
  };
  if (typeof I18N === 'undefined') return;
  ['es', 'en'].forEach(function (L) { Object.keys(T[L]).forEach(function (k) { I18N[L][k] = T[L][k]; }); });
})();
