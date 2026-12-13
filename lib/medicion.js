// =============================================================
//  El Atlas — medición del sitio de gráficos (GoatCounter, sin cookies)
// =============================================================
// Cuenta qué páginas se abren, desde dónde llegan los lectores y qué hacen
// (usar el gráfico, bajar el CSV o el PNG, ir a la nota, ir a suscribirse).
// No usa cookies ni identifica a nadie.
//
// Lo cargan lib/atlas-nav.js (todos los números), index.html y
// brasil-2026/index.html, con un parámetro diario: editar este archivo no exige
// subir ningún ?v=. Un gráfico nuevo queda medido con solo tener su nav.js.
//
// Qué se ve en el panel (las rutas se filtran por texto):
//   /es/08-turquia/chart-pib         visitas a la página, en el idioma leído
//   uso/es/08-turquia/chart-pib      tocó el gráfico o sus controles
//   csv/…  png/…                     descargas
//   nota/…                           fue a la nota
//   suscribirse/…                    fue a la página de suscripción
//   newsletter/…                     fue a otra página del newsletter
//
// Solo mide en el sitio publicado: ni file://, ni localhost, ni el editor
// (?nl=1), ni los iframes de galeria.html. Para que no cuente tus propias
// visitas, abrí una vez en cada navegador cualquier gráfico con
// #toggle-goatcounter al final de la dirección.
(function () {
  const CODIGO = 'elatlas';   // el panel está en https://elatlas.goatcounter.com. Vacío = no mide nada.
  const SITIO = 'dschteingart.github.io', BASE = '/el-atlas-charts/';

  // Las landings …-en.html redirigen al gráfico, y en ese salto el navegador
  // pierde de dónde venía el lector. Por eso lo pasan en ?via=. Se lee y se
  // borra enseguida de la barra, se mida o no, para que no viaje en los links.
  const params = new URLSearchParams(location.search);
  const via = params.get('via') || '';
  if (params.has('via')) {
    try {
      const u = new URL(location.href);
      u.searchParams.delete('via');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }

  if (!CODIGO || location.hostname !== SITIO || window.top !== window.self || params.has('nl')) return;
  if (window.__atlasMedicion) return;
  window.__atlasMedicion = true;

  // 08-turquia/chart-pib-en.html → 08-turquia/chart-pib · 08-turquia/index-en.html → 08-turquia/
  function pagina(pathname) {
    const p = pathname.replace(BASE, '').replace(/^\//, '')
      .replace(/\.html$/, '').replace(/-en$/, '').replace(/(^|\/)index$/, '$1');
    // El especial de Brasil es una sola página: el gráfico va en el #.
    return p === 'brasil-2026/' ? p + location.hash.slice(1).split('?')[0] : p;
  }
  function idioma() {
    const l = (typeof LANG !== 'undefined' && LANG) ? LANG : document.documentElement.getAttribute('lang');
    return l === 'en' ? 'en' : 'es';
  }
  const ruta = () => idioma() + '/' + pagina(location.pathname);
  function titulo() {
    const el = document.querySelector('title');
    return (el && (idioma() === 'en' ? el.dataset.titleEn : el.dataset.titleEs)) || document.title;
  }
  function origen() {
    if (/^(https?|android-app):\/\/[\w.-]+$/.test(via)) return via + '/';
    const r = document.referrer;
    if (r.indexOf(location.origin + BASE) !== 0) return r;
    // La misma página como origen es el salto de su landing: el dato no está.
    return pagina(new URL(r).pathname) === pagina(location.pathname) ? '' : 'Otra página de los gráficos';
  }

  // Lo que pasa antes de que termine de cargar el contador espera en la cola.
  let cola = [];
  function contar(datos) {
    if (cola) cola.push(datos); else window.goatcounter.count(datos);
  }
  let vista = null;
  function contarVisita() {
    const p = pagina(location.pathname);
    if (p === vista) return;
    const primera = vista === null;
    vista = p;
    contar({ path: '/' + ruta(), title: titulo(), referrer: primera ? origen() : 'Otra página de los gráficos' });
  }
  function accion(tipo) {
    contar({ path: tipo + '/' + ruta(), title: titulo(), referrer: '', event: true });
  }

  let usado = null;
  function uso(el) {
    if (usado === vista || !el.closest('.chart-block, #escenario')) return;
    usado = vista;
    accion('uso');
  }
  function alClic(e) {
    const el = e.target;
    if (!el || !el.closest || (e.type === 'auxclick' && e.button !== 1)) return;
    if (el.closest('[data-i18n="footer-download"], [data-dl="csv"]')) return accion('csv');
    if (el.closest('[data-i18n="footer-download-png"], [data-dl="png"]')) return accion('png');
    const a = el.closest('a[href]');
    if (a && /\.substack\.com$/.test(a.hostname)) {
      accion(/^\/subscribe/.test(a.pathname) ? 'suscribirse' : /^\/p\//.test(a.pathname) ? 'nota' : 'newsletter');
    }
  }
  document.addEventListener('click', alClic, true);
  document.addEventListener('auxclick', alClic, true);
  // El uso va por pointerup y no por click: en el celular los gráficos se quedan
  // con el toque y el click no llega. Al deslizar la página no hay pointerup.
  ['pointerup', 'input'].forEach(t => document.addEventListener(t, e => {
    if (e.target && e.target.closest) uso(e.target);
  }, true));

  // En el especial de Brasil se pasa de un gráfico a otro sin cargar otra página.
  if (pagina(location.pathname).indexOf('brasil-2026/') === 0) {
    const revisar = () => setTimeout(contarVisita, 400);
    ['click', 'keyup', 'touchend', 'hashchange'].forEach(t => window.addEventListener(t, revisar, true));
  }

  // Una pestaña abierta de fondo cuenta recién cuando se la mira.
  function empezar() {
    if (document.visibilityState === 'visible') return contarVisita();
    document.addEventListener('visibilitychange', function f() {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', f);
      contarVisita();
    });
  }
  empezar();

  // Versión fija con su huella: si el archivo cambiara, el navegador no lo corre.
  // Si un bloqueador de anuncios lo frena, la página sigue igual y no se cuenta.
  window.goatcounter = { no_onload: true, endpoint: 'https://' + CODIGO + '.goatcounter.com/count' };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.v5.js';
  s.integrity = 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';
  s.crossOrigin = 'anonymous';
  s.onload = function () {
    // De la dirección solo se manda la campaña (utm_*). El estado del gráfico se
    // queda acá: además, GoatCounter leería un ?ref= de los nuestros como origen.
    const armar = window.goatcounter.get_data;
    window.goatcounter.get_data = function (v) {
      const d = armar(v), q = new URLSearchParams();
      params.forEach((valor, k) => { if (k.indexOf('utm_') === 0) q.set(k, valor); });
      d.q = q.toString() ? '?' + q : '';
      return d;
    };
    const pendientes = cola; cola = null;
    pendientes.forEach(contar);
  };
  document.head.appendChild(s);
})();
