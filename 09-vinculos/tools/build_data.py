# El Atlas · Vínculos — arma data-comidas.js desde la tabla del World Happiness Report 2025.
#
# Fuente: World Happiness Report 2025, capítulo 3 ("Sharing meals with others"), apéndice,
# tabla A2: almuerzos y cenas compartidos en los últimos siete días, promedio por país,
# Gallup World Poll 2022-2023. La tabla se transcribió a data/whr2025_comidas_compartidas.csv.
# Chipre del Norte queda afuera (sin código ISO ni polígono en el mapa).
#
# Regiones: las diez del Atlas (lib/regions.js), con la misma asignación de países que el
# N°4 (04-intolerancia/data-vdem.js). Puerto Rico no está en ese archivo y va con América
# Latina, como en los números 5 en adelante.
#
# Uso (desde la raíz del repo):  python 09-vinculos/tools/build_data.py
import csv, json, os, re

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
SRC = os.path.join(AQUI, '..', 'data', 'whr2025_comidas_compartidas.csv')
OUT = os.path.join(AQUI, '..', 'data-comidas.js')

tx = open(os.path.join(RAIZ, '04-intolerancia', 'data-vdem.js'), encoding='utf-8').read()
REG = json.loads(re.search(r'const VD_REGION = (\{.*?\});', tx, re.S).group(1))
REG.setdefault('PRI', 'Latin America')   # decisión del 20-12-2026: Puerto Rico va con América Latina en toda la nota (19 países)

rows, region = [], {}
for r in csv.DictReader(open(SRC, encoding='utf-8')):
    iso = r['iso3'].strip()
    if not iso:
        continue
    if iso not in REG:
        raise SystemExit('Sin región del Atlas: ' + iso)
    rows.append([iso, float(r['comidas_compartidas']), float(r['almuerzos']), float(r['cenas'])])
    region[iso] = REG[iso]
rows.sort(key=lambda x: (-x[1], x[0]))

with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// El Atlas · Vínculos — comidas compartidas por semana. GENERADO por tools/build_data.py\n')
    f.write('// (fuente: data/whr2025_comidas_compartidas.csv; World Happiness Report 2025, cap. 3,\n')
    f.write('// tabla A2 del apéndice; Gallup World Poll 2022-2023). No editar a mano.\n')
    f.write('// CM_ROWS = [[iso3, almuerzos + cenas, almuerzos, cenas], ...] de mayor a menor.\n')
    f.write('// CM_REGION = región del Atlas de cada país (lib/regions.js).\n')
    f.write('const CM_ROWS = ' + json.dumps(rows, separators=(',', ':')) + ';\n')
    f.write('const CM_REGION = ' + json.dumps(region, separators=(',', ':'), ensure_ascii=False) + ';\n')
print(len(rows), 'países →', os.path.normpath(OUT))
