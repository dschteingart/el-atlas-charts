# El Atlas · Vínculos — genera la página del panel de confianza e ingreso (chart 33, puntos.js / cp_draw)
# a partir de chart-libertad.html (misma estructura: buscador, chips, tooltip, CSV y PNG).
#
# Uso (desde la raíz del repo):  python 09-vinculos/tools/build_pagina_panel.py
import os
AQUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.dirname(AQUI)
h = open(os.path.join(DEST, 'chart-libertad.html'), encoding='utf-8').read()
e = open(os.path.join(DEST, 'chart-libertad-en.html'), encoding='utf-8').read()
T_ES, T_EN = '¿Cuánto confiamos en cada grupo de personas según el ingreso del país?', 'How much do we trust each group of people, by country income?'
D_ES = 'Confianza en los vecinos, los conocidos, los desconocidos y la mayoría de las personas según el PIB per cápita de 91 países, con América Latina destacada. Datos de la Encuesta Mundial de Valores y el Estudio Europeo de Valores.'
D_EN = 'Trust in neighbors, acquaintances, strangers and most people by GDP per capita in 91 countries, with Latin America highlighted. Data from the World Values Survey and the European Values Study.'
A_ES, A_EN = 'Confianza en cuatro grupos de personas y PIB per cápita, por país', 'Trust in four groups of people and GDP per capita, by country'
for a, b in [
        ('Where are people freer to choose their ties and their ways?', T_EN),
        ('¿Dónde hay más libertad para elegir vínculos y maneras de ser?', T_ES),
        ('Movilidad relacional en 39 países y flexibilidad de las normas sociales en 57, con los países latinoamericanos destacados. Datos de Thomson et al. (2018) y Eriksson et al. (2021).', D_ES),
        ('Movilidad relacional y flexibilidad de las normas sociales, por país', A_ES),
        ('chart-libertad', 'chart-confianza-panel'),
        ('<!-- Motor: puntos.js (doble ranking de puntos, lb_draw), state[29]. -->', '<!-- Motor: puntos.js (cp_draw), state[33]. GENERADO por tools/build_pagina_panel.py. -->'),
        ('data-chart="29"', 'data-chart="33"'), ('n9-libertad', 'n9-confianza-panel'), ('c29-title-neutral', 'c33-title-neutral'),
        ('c29-subtitle', 'c33-subtitle'), ('chart29', 'chart33'), ('tooltip29', 'tooltip33'),
        ('data-chart="29-csv"', 'data-chart="33-csv"'), ('data-png="29"', 'data-png="33"'),
        ('c29-sources', 'c33-sources'),
        ('<script src="./data-libertad.js?v=1"></script>', '<script src="./data-circulos.js?v=2"></script>\n<script src="./data-pib.js?v=1"></script>'),
        ("initPuntos('libertad')", "initPuntos('panel')")]:
    assert a in h, a
    h = h.replace(a, b)
open(os.path.join(DEST, 'chart-confianza-panel.html'), 'w', encoding='utf-8', newline='\n').write(h)
for a, b in [('Where are people freer to choose their ties and their ways?', T_EN),
             ('Relational mobility in 39 countries and flexibility of social norms in 57, with Latin American countries highlighted. Data from Thomson et al. (2018) and Eriksson et al. (2021).', D_EN),
             ('Relational mobility and flexibility of social norms, by country', A_EN), ('chart-libertad', 'chart-confianza-panel')]:
    assert a in e, a
    e = e.replace(a, b)
open(os.path.join(DEST, 'chart-confianza-panel-en.html'), 'w', encoding='utf-8', newline='\n').write(e)
print('chart-confianza-panel ok')
