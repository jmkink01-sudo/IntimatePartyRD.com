/* Portada: próxima noche y precios, leídos de las mismas tablas que usa /eventos y el checkout.
   Aquí no se escribe ninguna fecha ni precio a mano. Si la consulta falla, queda el texto fijo del HTML. */
(function () {
  var SB_URL = 'https://uglefysrfokuojicvlte.supabase.co';
  var SB_KEY = 'sb_publishable_1D8ya1WsNAEzkIqJrdNXCQ_AIagbGYD';
  var LOC = '1b90e5b1-d2e5-4f03-93e5-b8e6eab67604';
  var WA = 'https://wa.me/18495680402?text=Hola%2C%20quiero%20saber%20cu%C3%A1ndo%20es%20la%20pr%C3%B3xima%20noche%20de%20Intimate';
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function fecha(ev) {
    return new Date(ev.fecha + 'T00:00:00').toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  }
  function hora(ev) {
    if (!ev.hora) return '';
    var p = ev.hora.split(':'), h = parseInt(p[0], 10);
    return ' · ' + ((h % 12) || 12) + ':' + p[1] + ' ' + (h >= 12 ? 'PM' : 'AM');
  }
  function tipo(ev) {
    if (ev.solo_asistentes) return 'Solo para quienes ya asistieron';
    if (ev.registro_gratis) return 'Abierto a todos · nada explícito';
    return 'Reserva en línea';
  }
  function sinFecha() {
    $('hero-proxima').textContent = 'Estamos preparando la próxima noche.';
    var b = $('hero-cta'); b.textContent = 'Avísenme por WhatsApp'; b.href = WA; b.target = '_blank'; b.rel = 'noopener noreferrer';
    var c = $('proximas-cta'); c.textContent = 'Avísenme por WhatsApp'; c.href = WA; c.target = '_blank'; c.rel = 'noopener noreferrer';
    $('proximas').replaceChildren(el('p', 'evento-desc', 'Todavía no hay fecha publicada. Escríbenos y te avisamos primero.'));
  }
  function pintar(evs) {
    if (!evs.length) return sinFecha();
    var p = evs[0];
    var h = $('hero-proxima');
    h.replaceChildren(el('span', 'hp-label', 'Próxima noche'), el('strong', '', fecha(p)), el('span', '', p.titulo + ' · ' + tipo(p).toLowerCase()));
    var lista = $('proximas'); lista.replaceChildren();
    evs.slice(0, 3).forEach(function (ev) {
      var fila = el('div', 'noche');
      fila.appendChild(el('h3', 'noche-titulo', ev.titulo));
      fila.appendChild(el('p', 'noche-fecha', fecha(ev) + hora(ev)));
      fila.appendChild(el('p', 'noche-tipo', tipo(ev)));
      lista.appendChild(fila);
    });
    var social = evs.filter(function (e) { return e.registro_gratis; })[0];
    if (social && $('precio-social')) {
      var h1 = (social.evento_taquillas || []).filter(function (t) { return t.activo && Number(t.precio) > 0; })[0];
      if (h1) $('precio-social').textContent = 'En el Social del ' + fecha(social) + ': parejas y mujeres no pagan; el hombre solo paga RD$' + Number(h1.precio).toLocaleString('en-US') + ' en línea.';
    }
  }
  var hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santo_Domingo' });
  fetch(SB_URL + '/rest/v1/eventos?select=titulo,fecha,hora,registro_gratis,solo_asistentes,evento_taquillas(precio,activo)' +
    '&activo=eq.true&fecha=gte.' + hoy + '&location_id=eq.' + LOC +
    '&or=(solo_invitacion.eq.false,registro_gratis.eq.true)&order=fecha.asc,hora.asc', { headers: { apikey: SB_KEY } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(pintar)
    .catch(function () { /* se queda el texto fijo con el enlace a /eventos */ });
})();
