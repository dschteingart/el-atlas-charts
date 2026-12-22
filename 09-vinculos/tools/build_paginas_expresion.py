# El Atlas · Vínculos — genera las dos páginas de expresión emocional (charts 30 y 31, puntos.js / ex_draw)
# a partir de chart-libertad.html (misma estructura: buscador, chips, tooltip, CSV y PNG).
#
# Uso (desde la raíz del repo):  python 09-vinculos/tools/build_paginas_expresion.py
import os
AQUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.dirname(AQUI)
base = open(os.path.join(DEST, 'chart-libertad.html'), encoding='utf-8').read()
base_en = open(os.path.join(DEST, 'chart-libertad-en.html'), encoding='utf-8').read()
PAG = [
    dict(slug='chart-expresion', id='30', ed='n9-expresion', init='expresion', otra='chart-expresion-residuos',
         t_es='¿Los latinoamericanos expresamos más las emociones o las sentimos más?', t_en='Do Latin Americans express emotions more, or feel them more?',
         d_es='Frecuencia con que se sienten y se expresan emociones positivas y negativas en 48 países, con América Latina destacada. Datos de Krys et al. (2022) y Yeung et al. (2026).',
         d_en='How often positive and negative emotions are felt and expressed in 48 countries, with Latin America highlighted. Data from Krys et al. (2022) and Yeung et al. (2026).',
         alt_es='Frecuencia con que se sienten y se expresan las emociones, por país', alt_en='How often emotions are felt and expressed, by country',
         link_es='Ver cuánto expresa cada país respecto de lo esperable →'),
    dict(slug='chart-expresion-residuos', id='31', ed='n9-expresion-residuos', init='residuos', otra='chart-expresion',
         t_es='¿Qué países expresan más emociones de las que cabría esperar?', t_en='Which countries express more emotion than expected?',
         d_es='Expresión de emociones por encima o por debajo de lo esperable según la frecuencia con que se sienten, en 48 países. Datos de Krys et al. (2022) y Yeung et al. (2026).',
         d_en='Emotional expression above or below what is expected given how often emotions are felt, in 48 countries. Data from Krys et al. (2022) and Yeung et al. (2026).',
         alt_es='Expresión de emociones respecto de lo esperable, por país', alt_en='Emotional expression versus expected, by country',
         link_es='Ver la frecuencia con que cada país siente y expresa →'),
    dict(slug='chart-expresion-ranking', id='32', ed='n9-expresion-ranking', init='ranking', otra='chart-expresion',
         t_es='¿En qué países se expresan más las emociones?', t_en='Where are emotions expressed most often?',
         d_es='Frecuencia con que se expresan las emociones positivas, las negativas y todas juntas en países seleccionados, con América Latina destacada. Datos de Krys et al. (2022) y Yeung et al. (2026).',
         d_en='How often positive, negative and all emotions are expressed in selected countries, with Latin America highlighted. Data from Krys et al. (2022) and Yeung et al. (2026).',
         alt_es='Frecuencia con que se expresan las emociones, por país', alt_en='How often emotions are expressed, by country',
         link_es='Ver también la frecuencia con que cada país dice sentirlas →'),
]
SELECTOR = '''    <div class="m-controls">
      <div class="m-ctrl-group">
        <span class="m-ctrl-label" data-i18n="c30-val-label">Emociones</span>
        <div class="toggle" id="ex-val">
          <button type="button" data-val="pos" class="active" aria-pressed="true" data-i18n="c30-val-pos">Positivas</button>
          <button type="button" data-val="neg" aria-pressed="false" data-i18n="c30-val-neg">Negativas</button>
          <button type="button" data-val="tot" aria-pressed="false" data-i18n="c30-val-tot">Totales</button>
        </div>
      </div>
    </div>
'''
SCRIPT = '''<script>
  // El enlace a la otra vista conserva el idioma en que se está leyendo.
  document.querySelectorAll('.vn-alt a').forEach(function (a) {
    a.addEventListener('click', function () { if (typeof LANG !== 'undefined' && LANG === 'en') a.setAttribute('href', a.getAttribute('data-href') + '?lang=en'); });
  });
</script>
'''
def uno(h, a, b):
    assert h.count(a) == 1, (h.count(a), a[:60])
    return h.replace(a, b)
for P in PAG:
    h = base
    for a, b in [
            ('Where are people freer to choose their ties and their ways?', P['t_en']),
            ('¿Dónde hay más libertad para elegir vínculos y maneras de ser?', P['t_es']),
            ('Movilidad relacional en 39 países y flexibilidad de las normas sociales en 57, con los países latinoamericanos destacados. Datos de Thomson et al. (2018) y Eriksson et al. (2021).', P['d_es']),
            ('Movilidad relacional y flexibilidad de las normas sociales, por país', P['alt_es']),
            ('chart-libertad', P['slug']),
            ('<!-- Motor: puntos.js (doble ranking de puntos, lb_draw), state[29]. -->', '<!-- Motor: puntos.js (ex_draw), state[%s]. GENERADO por tools/build_paginas_expresion.py. -->' % P['id']),
            ('data-chart="29"', 'data-chart="%s"' % P['id']), ('n9-libertad', P['ed']), ('c29-title-neutral', 'c%s-title-neutral' % P['id']),
            ('c29-subtitle', 'c%s-sub-pos' % P['id']), ('chart29', 'chart' + P['id']), ('tooltip29', 'tooltip' + P['id']),
            ('data-chart="29-csv"', 'data-chart="%s-csv"' % P['id']), ('data-png="29"', 'data-png="%s"' % P['id']),
            ('c29-sources', 'c%s-sources' % P['id']), ('./data-libertad.js?v=1', './data-expresion.js?v=2'), ("initPuntos('libertad')", "initPuntos('%s')" % P['init'])]:
        assert a in h, (P['slug'], a)
        h = h.replace(a, b)
    picker = '    <div class="m-controls" id="pt-country-picker">'
    h = uno(h, picker, SELECTOR + picker)
    hint = '        <span id="pt-picker-hint" class="pt-picker-hint"></span>'
    h = uno(h, hint, hint + '\n        <button type="button" class="atlas-clear-btn" id="ex-todos" data-i18n="c30-todos">Ver los 48 países</button>')
    h = uno(h, '  <div class="footer">', '  <p class="vn-alt"><a href="./%s.html" data-href="./%s.html" data-i18n="c%s-alt">%s</a></p>\n\n  <div class="footer">' % (P['otra'], P['otra'], P['id'], P['link_es']))
    h = uno(h, '</body>', SCRIPT + '</body>')
    open(os.path.join(DEST, P['slug'] + '.html'), 'w', encoding='utf-8', newline='\n').write(h)
    e = base_en
    for a, b in [('Where are people freer to choose their ties and their ways?', P['t_en']),
                 ('Relational mobility in 39 countries and flexibility of social norms in 57, with Latin American countries highlighted. Data from Thomson et al. (2018) and Eriksson et al. (2021).', P['d_en']),
                 ('Relational mobility and flexibility of social norms, by country', P['alt_en']), ('chart-libertad', P['slug'])]:
        assert a in e, a
        e = e.replace(a, b)
    open(os.path.join(DEST, P['slug'] + '-en.html'), 'w', encoding='utf-8', newline='\n').write(e)
    print(P['slug'], 'ok')
