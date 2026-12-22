# El Atlas · Vínculos — genera chart-sintesis.html (tabla síntesis, chart 35, sintesis.js) y su
# landing en inglés a partir de chart-libertad.html: se queda con la cabecera, los estilos, el pie
# y la lista de scripts de la casa, y cambia el bloque del gráfico por el de la tabla (el de
# 04-intolerancia/chart-perfil.html, de donde sale el motor).
#
# Uso (desde la raíz del repo):  python 09-vinculos/tools/build_pagina_sintesis.py
import os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.dirname(AQUI)
h = open(os.path.join(DEST, 'chart-libertad.html'), encoding='utf-8').read()
e = open(os.path.join(DEST, 'chart-libertad-en.html'), encoding='utf-8').read()

T_ES, T_EN = '¿En qué se parece y en qué se distingue la vida social de cada región?', 'How does social life differ from one region to another?'
D_ES = ('Ocho indicadores de la vida social en una tabla, por región y por país: comidas compartidas, libertad para elegir vínculos, '
        'normas sociales, expresión de emociones, trato respetuoso, confianza, ayuda a desconocidos y donaciones.')
D_EN = ('Eight indicators of social life in one table, by region and by country: shared meals, freedom to choose relationships, '
        'social norms, expression of emotions, respect, trust, helping strangers and donations.')
A_ES, A_EN = 'Tabla con ocho indicadores de la vida social, por región', 'Table with eight indicators of social life, by region'


def todo(s, a, b, n=None):
    assert a in s, a[:80]
    if n is not None:
        assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)


def meta(s, prop, nuevo):
    pat = re.compile(r'(<meta (?:name|property)="%s" content=")[^"]*(")' % re.escape(prop))
    assert pat.search(s), prop
    return pat.sub(lambda m: m.group(1) + nuevo + m.group(2), s)


m = re.search(r'<title data-title-en="([^"]*) — The Atlas">([^<]*) — El Atlas</title>', h)
assert m
h = h.replace(m.group(1), T_EN).replace(m.group(2), T_ES)
for prop in ('og:description', 'twitter:description'):
    h = meta(h, prop, D_ES)
h = meta(h, 'og:image:alt', A_ES)
h = todo(h, 'chart-libertad', 'chart-sintesis')

# Estilos del selector Regiones / Países (los del original) y de la ayuda debajo de la tabla.
CSS = '''  .toggle { display: inline-flex; border: 1px solid var(--rule); border-radius: 15px; overflow: hidden; background: var(--bg); }
  .toggle button { font-family: var(--sans); font-size: 12px; font-weight: 600; padding: 6px 13px; background: var(--bg); color: var(--ink-soft); border: none; cursor: pointer; white-space: nowrap; transition: background 0.12s ease, color 0.12s ease; }
  .toggle button + button { border-left: 1px solid var(--rule); }
  .toggle button.active { background: var(--accent); color: #fff; }
  .sn-hint { font-family: var(--sans); font-size: 11.5px; color: var(--ink-muted); margin: 2px 0 0; }
</style>'''
if '.toggle button.active' not in h:
    h = todo(h, '</style>', CSS, 1)
else:
    h = todo(h, '</style>', '  .sn-hint { font-family: var(--sans); font-size: 11.5px; color: var(--ink-muted); margin: 2px 0 0; }\n</style>', 1)

ini = h.index('  <!-- Motor: puntos.js')
fin = h.index('</section>', ini) + len('</section>')
BLOQUE = '''  <!-- Motor: sintesis.js (clon de 04-intolerancia/perfil-tabla.js), state[35].
       GENERADO por tools/build_pagina_sintesis.py. -->
  <section class="chart-block" data-chart="35" data-editor-id="n9-sintesis">
    <h2 class="chart-title" data-i18n="c35-title-neutral"></h2>
    <p class="chart-subtitle" data-i18n="c35-subtitle-reg"></p>
    <div class="m-controls">
      <div class="m-ctrl-group">
        <span class="m-ctrl-label" data-i18n="c35-view-label">Comparar</span>
        <div class="toggle" id="sn-vista">
          <button type="button" data-vista="regiones" class="active" aria-pressed="true" data-i18n="c35-view-reg">Regiones</button>
          <button type="button" data-vista="paises" aria-pressed="false" data-i18n="c35-view-paises">Países</button>
        </div>
      </div>
      <div class="m-ctrl-group" id="sn-stat-group">
        <span class="m-ctrl-label" data-i18n="c35-stat-label">Estadístico</span>
        <div class="toggle" id="sn-stat">
          <button type="button" data-stat="mean" class="active" aria-pressed="true" data-i18n="c35-stat-mean">Promedio</button>
          <button type="button" data-stat="median" aria-pressed="false" data-i18n="c35-stat-median">Mediana</button>
        </div>
      </div>
    </div>
    <div id="sn-paises" style="display:none">
      <div class="m-controls" id="sn-picker">
        <div class="m-ctrl-group">
          <span class="m-ctrl-label" data-i18n="ctrl-select">Seleccionar</span>
          <div class="m-search-wrap">
            <input type="text" id="sn-search" class="m-search-input" data-i18n-placeholder="c35-search-ph" placeholder="Agregar país…" autocomplete="off">
            <div id="sn-search-results" class="m-search-results"></div>
          </div>
          <span class="pt-picker-hint" data-i18n="c35-pick-hint">Cada país elegido es una fila de la tabla.</span>
        </div>
      </div>
      <div class="m-selected-chips" id="sn-selected-chips"></div>
    </div>
    <div class="chart-svg-wrap">
      <svg id="chart35" viewBox="0 0 1100 520" preserveAspectRatio="xMidYMid meet"></svg>
      <div class="tooltip" id="tooltip35"></div>
    </div>
    <p class="sn-hint" data-i18n="c35-sort-hint">Tocá el nombre de un indicador para ordenar por esa columna.</p>
  </section>'''
h = h[:ini] + BLOQUE + h[fin:]
h = todo(h, 'data-chart="29-csv"', 'data-chart="35-csv"', 1)
h = todo(h, 'data-png="29"', 'data-png="35"', 1)
h = todo(h, 'c29-sources', 'c35-sources', 2)

h, n = re.subn(r'<script src="\./i18n-puntos\.js\?v=\d+"></script>', '<script src="./i18n-sintesis.js?v=5"></script>', h)
assert n == 1
h, n = re.subn(r'<script src="\./data-libertad\.js\?v=\d+"></script>', '<script src="./data-sintesis.js?v=2"></script>', h)
assert n == 1
h, n = re.subn(r'<script src="\./puntos\.js\?v=\d+"></script>', '<script src="./sintesis.js?v=6"></script>', h)
assert n == 1
h = todo(h, '''  applyI18n();
  initPuntos('libertad');
  setupLangToggle(function () { pt_onLangChange(); });''',
         '''  applyI18n();
  initSintesis();
  setupLangToggle(function () { sn_onLangChange(); });''', 1)
open(os.path.join(DEST, 'chart-sintesis.html'), 'w', encoding='utf-8', newline='\n').write(h)

m = re.search(r'<title>([^<]*) — The Atlas</title>', e)
assert m
e = e.replace(m.group(1), T_EN)
for prop in ('description', 'og:description', 'twitter:description'):
    e = meta(e, prop, D_EN)
e = meta(e, 'og:image:alt', A_EN)
e = todo(e, 'chart-libertad', 'chart-sintesis')
open(os.path.join(DEST, 'chart-sintesis-en.html'), 'w', encoding='utf-8', newline='\n').write(e)
print('chart-sintesis ok')
