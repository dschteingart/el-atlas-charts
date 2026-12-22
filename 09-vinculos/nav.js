// =============================================================
//  El Atlas · Vínculos — qué gráficos recorre la navegación de este número
// =============================================================
// La navegación (flechas, contador, CTA de suscripción y el renglón "De la
// nota") la dibuja lib/atlas-nav.js; acá solo va el orden del índice.
window.ATLAS_NAV = {
  charts: [
    // Los ocho de la nota, en su orden.
    'chart-comidas.html',
    'chart-libertad.html',
    'chart-expresion-ranking.html',
    'chart-respeto.html',
    'chart-confianza-panel.html',
    'chart-ayudar-donar.html',
    'chart-solidaridad.html',
    'chart-sintesis.html'
  ]
};
(function () {
  // El motor vive en lib/atlas-nav.js: al editarlo, subir su ?v= acá (y el ?v=
  // de este nav.js en los HTML de la carpeta).
  var s = document.createElement('script');
  s.src = '../lib/atlas-nav.js?v=3';
  document.body.appendChild(s);
})();
