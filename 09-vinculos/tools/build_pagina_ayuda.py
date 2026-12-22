# El Atlas · Vínculos — genera la página de ayudar y donar por región (chart 34, puntos.js / ay_draw)
# a partir de chart-libertad.html (misma estructura: buscador, chips, tooltip, CSV y PNG).
#
# Uso (desde la raíz del repo):  python 09-vinculos/tools/build_pagina_ayuda.py
import os
AQUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.dirname(AQUI)
h = open(os.path.join(DEST, 'chart-libertad.html'), encoding='utf-8').read()
e = open(os.path.join(DEST, 'chart-libertad-en.html'), encoding='utf-8').read()
T_ES, T_EN = '¿En qué regiones se ayuda más a un desconocido y en cuáles se dona más?', 'Where do people help strangers the most, and where do they donate the most?'
D_ES = 'Porcentaje que ayudó a un desconocido y porcentaje que donó dinero en el último mes, por región y por país. Datos de la Gallup World Poll, 147 países.'
D_EN = 'Share who helped a stranger and share who donated money in the past month, by region and by country. Data from the Gallup World Poll, 147 countries.'
A_ES, A_EN = 'Ayuda a desconocidos y donaciones de dinero, por región', 'Helping strangers and donating money, by region'
for a, b in [
        ('Where are people freer to choose their ties and their ways?', T_EN),
        ('¿Dónde hay más libertad para elegir vínculos y maneras de ser?', T_ES),
        ('Movilidad relacional en 39 países y flexibilidad de las normas sociales en 57, con los países latinoamericanos destacados. Datos de Thomson et al. (2018) y Eriksson et al. (2021).', D_ES),
        ('Movilidad relacional y flexibilidad de las normas sociales, por país', A_ES),
        ('chart-libertad', 'chart-ayudar-donar'),
        ('<!-- Motor: puntos.js (doble ranking de puntos, lb_draw), state[29]. -->', '<!-- Motor: puntos.js (ay_draw), state[34]. GENERADO por tools/build_pagina_ayuda.py. -->'),
        ('data-chart="29"', 'data-chart="34"'), ('n9-libertad', 'n9-ayudar-donar'), ('c29-title-neutral', 'c34-title-neutral'),
        ('c29-subtitle', 'c34-subtitle'), ('chart29', 'chart34'), ('tooltip29', 'tooltip34'),
        ('data-chart="29-csv"', 'data-chart="34-csv"'), ('data-png="29"', 'data-png="34"'),
        ('c29-sources', 'c34-sources'), ('c29-search-ph', 'c34-search-ph'), ('placeholder="Agregar país…"', 'placeholder="Agregar país o región…"'),
        ('<script src="./data-libertad.js?v=1"></script>', '<script src="./data-sintesis.js?v=2"></script>'),
        ("initPuntos('libertad')", "initPuntos('ayuda')")]:
    assert a in h, a
    h = h.replace(a, b)
open(os.path.join(DEST, 'chart-ayudar-donar.html'), 'w', encoding='utf-8', newline='\n').write(h)
for a, b in [('Where are people freer to choose their ties and their ways?', T_EN),
             ('Relational mobility in 39 countries and flexibility of social norms in 57, with Latin American countries highlighted. Data from Thomson et al. (2018) and Eriksson et al. (2021).', D_EN),
             ('Relational mobility and flexibility of social norms, by country', A_EN), ('chart-libertad', 'chart-ayudar-donar')]:
    assert a in e, a
    e = e.replace(a, b)
open(os.path.join(DEST, 'chart-ayudar-donar-en.html'), 'w', encoding='utf-8', newline='\n').write(e)
print('chart-ayudar-donar ok')
