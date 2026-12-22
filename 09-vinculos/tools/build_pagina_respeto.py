# El Atlas · Vínculos — genera chart-respeto.html (y su landing en inglés) a partir de chart-comidas.html.
# La página reusa los motores de comidas (comidas-rank.js y 04-intolerancia/vdem-mapa.js) con otro
# adaptador (respeto-adapter.js), otros textos (i18n-respeto.js) y otra vista de entrada: Regiones.
#
# Uso (desde la raíz del repo):  python 09-vinculos/tools/build_pagina_respeto.py
import os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.dirname(AQUI)
h = open(os.path.join(DEST, 'chart-comidas.html'), encoding='utf-8').read()
e = open(os.path.join(DEST, 'chart-comidas-en.html'), encoding='utf-8').read()
T_ES, T_EN = '¿En qué regiones la gente se siente tratada con más respeto?', 'Where do people feel most respected?'
D_ES = 'Porcentaje que dice haber sido tratado con respeto durante todo el día anterior en 139 países, por región, país por país y como mapa. Datos de la Gallup World Poll 2025.'
D_EN = 'Share who say they were treated with respect all day yesterday in 139 countries, by region, country by country and as a map. Data from the Gallup World Poll 2025.'
A_ES, A_EN = 'Porcentaje que dice haber sido tratado con respeto, por región', 'Share who say they were treated with respect, by region'

def todo(s, a, b, n=None):
    assert a in s, a[:80]
    if n is not None:
        assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)

def meta(s, prop, nuevo):
    """Cambia el content de un <meta> (name o property) sin depender del texto anterior."""
    pat = re.compile(r'(<meta (?:name|property)="%s" content=")[^"]*(")' % re.escape(prop))
    assert pat.search(s), prop
    return pat.sub(lambda m: m.group(1) + nuevo + m.group(2), s)

# --- título de la solapa y tarjetas ---
m = re.search(r'<title data-title-en="([^"]*) — The Atlas">([^<]*) — El Atlas</title>', h)
assert m
h = h.replace(m.group(1), T_EN).replace(m.group(2), T_ES)
for prop in ('og:description', 'twitter:description'):
    h = meta(h, prop, D_ES)
h = meta(h, 'og:image:alt', A_ES)
h = todo(h, 'chart-comidas', 'chart-respeto')
h = todo(h, 'n9-comidas', 'n9-respeto')
# --- pestañas: Regiones (entrada), Todos los países, Mapa ---
h = todo(h, '''    <button data-gview="todos" class="active" data-i18n="g-view-todos">Todos los países</button>
    <button data-gview="mapa" data-i18n="g-view-mapa">Mapa</button>
    <button data-gview="ranking" data-i18n="g-view-ranking">Ranking</button>''',
         '''    <button data-gview="regiones" class="active" data-i18n="g-view-regiones">Regiones</button>
    <button data-gview="todos" data-i18n="g-view-todos">Todos los países</button>
    <button data-gview="mapa" data-i18n="g-view-mapa">Mapa</button>''', 1)
# Textos de respaldo (los pisa applyI18n al cargar)
h = todo(h, '>Comidas compartidas por semana</h2>', '>¿Cuán bien tratados nos sentimos?</h2>', 2)
h = todo(h, '>Almuerzos y cenas compartidos con alguien conocido en la última semana, promedio por persona, 2022-2023.</p>',
         '>Porcentaje de personas que afirma haber sido tratada con respeto durante todo el día anterior, 2025.</p>', 2)
# Hay una sola medida: el selector queda en el DOM (el motor lo llena y lo escucha) pero no se muestra.
h = todo(h, '''        <div class="m-ctrl-group">
          <span class="m-ctrl-label" data-i18n="c24-cat-label">Comida</span>''',
         '''        <div class="m-ctrl-group" style="display:none">
          <span class="m-ctrl-label" data-i18n="c24-cat-label">Comida</span>''', 2)
h = todo(h, 'placeholder="Agregar país…"', 'placeholder="Agregar país o región…"', 1)
h, n = re.subn(r'(<script src="\./i18n-issue\.js\?v=\d+"></script>)', r'\1\n<script src="./i18n-respeto.js?v=3"></script>', h)
assert n == 1
h, n = re.subn(r'<script src="\./data-comidas\.js\?v=\d+"></script>', '<script src="./data-respeto.js?v=1"></script>', h)
assert n == 1
h, n = re.subn(r'<script src="\./comidas-adapter\.js\?v=\d+"></script>', '<script src="./respeto-adapter.js?v=1"></script>', h)
assert n == 1
# En Regiones cada barra lleva el nombre de su región: la leyenda de colores sobra.
h = todo(h, '''      if (state[24]) state[24].view = view;
''', '''      if (state[24]) state[24].view = view;
      var leg = document.getElementById('vr-legend');
      if (leg) leg.style.display = (view === 'sel') ? 'none' : '';
''', 1)
ini = h.index('  initGrapher({'); fin = h.index('  applyI18n();', ini)
h = h[:ini] + '''  initGrapher({
    defaultView: 'regiones',
    // Selección de las vistas de países (las etiquetas del marimekko). Tiene que coincidir con
    // VR_DEFAULT_SELECTED de comidas-rank.js: las dos salen de CM_DEFAULT_SEL
    // (respeto-adapter.js), que en el celular es una lista más corta.
    defaultSelection: CM_DEFAULT_SEL.slice(),
    views: [
      // Vista de entrada: una barra por región (promedio simple de sus países) y una del mundo.
      // Es el motor de barras del Ranking de comidas; el buscador suma países o saca regiones.
      { id: 'regiones', panelId: 'g-panel-comp', chartN: 24, catSel: 'vr-cat-select', selKind: 'multi',
        init: initVdemRank, redrawFull: cmVista('sel'), defaultSelection: CM_SEL_REGIONES.slice() },
      // Mismo panel y mismo motor (sameAs): el marimekko con todos los países.
      { id: 'todos', panelId: 'g-panel-comp', chartN: 24, catSel: 'vr-cat-select', selKind: 'multi',
        sameAs: 'regiones', init: function () {}, redrawFull: cmVista('all') },
      { id: 'mapa', panelId: 'g-panel-mapa', chartN: 25, catSel: 'vm-cat-select', selKind: 'none',
        init: initVdemMapa, redrawFull: function () { drawVdemMapa(); } }
    ]
  });
''' + h[fin:]
h = todo(h, '<!-- ===== Panel: TODOS LOS PAÍSES (marimekko) y RANKING (barras de la selección) =====',
         '<!-- GENERADO por tools/build_pagina_respeto.py a partir de chart-comidas.html.\n       ===== Panel: REGIONES (barras) y TODOS LOS PAÍSES (marimekko) =====', 1)
open(os.path.join(DEST, 'chart-respeto.html'), 'w', encoding='utf-8', newline='\n').write(h)

# --- landing en inglés ---
m = re.search(r'<title>([^<]*) — The Atlas</title>', e)
assert m
e = e.replace(m.group(1), T_EN)
for prop in ('description', 'og:description', 'twitter:description'):
    e = meta(e, prop, D_EN)
e = meta(e, 'og:image:alt', A_EN)
e = todo(e, 'chart-comidas', 'chart-respeto')
open(os.path.join(DEST, 'chart-respeto-en.html'), 'w', encoding='utf-8', newline='\n').write(e)
print('chart-respeto ok')
