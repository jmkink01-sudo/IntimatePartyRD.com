/* Contador propio de visitas y pasos (función `medir` de la base). Suma totales por día.
   Nunca envía nombre, teléfono, correo, código de reserva ni montos. Si falla, la página sigue igual.
   Para contar un toque: data-medir="tocar_reservar" en el enlace o botón. */
(function () {
  var SB_URL = 'https://uglefysrfokuojicvlte.supabase.co', SB_KEY = 'sb_publishable_1D8ya1WsNAEzkIqJrdNXCQ_AIagbGYD';
  function origen() {
    try {
      var g = sessionStorage.getItem('medir:origen');
      if (g) return g;
      var o = (new URLSearchParams(location.search).get('utm_source') || '').trim().toLowerCase().slice(0, 40);
      if (!/^[a-z0-9_.\-]+$/.test(o)) {
        o = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '').slice(0, 40) : '';
        if (!o || o === location.hostname.replace(/^www\./, '')) o = 'directo';
      }
      sessionStorage.setItem('medir:origen', o);
      return o;
    } catch (e) { return 'directo'; }
  }
  function medir(evento) {
    try {
      if (navigator.webdriver) return;
      fetch(SB_URL + '/rest/v1/rpc/medir', {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: SB_KEY },
        body: JSON.stringify({ p_sitio: 'party', p_evento: evento, p_ruta: location.pathname.slice(0, 80), p_origen: origen() })
      }).catch(function () {});
    } catch (e) { /* contar nunca rompe la página */ }
  }
  window.medirIntimate = medir;
  var vista = false;
  try { vista = !!sessionStorage.getItem('medir:party:visita'); sessionStorage.setItem('medir:party:visita', '1'); } catch (e) { /* sin memoria: se cuenta igual */ }
  if (!vista) medir('visita');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-medir]');
    if (a) medir(a.getAttribute('data-medir'));
  });
})();
