/* Noches de Intimate, leídas de las mismas tablas que usa la página de reserva (inicio y /eventos).
   Aquí no se escribe ninguna fecha ni precio a mano. Si la consulta falla, queda el texto fijo del HTML. */
(function () {
  var SB_URL = 'https://uglefysrfokuojicvlte.supabase.co', SB_KEY = 'sb_publishable_1D8ya1WsNAEzkIqJrdNXCQ_AIagbGYD';
  var LOC = '1b90e5b1-d2e5-4f03-93e5-b8e6eab67604';
  var RESERVA = 'https://elclandestinord.com/eventos/', DM = 'https://ig.me/m/intimateparty.rd', AQUI = 'https://www.intimatepartyrd.com/eventos';
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function fecha(ev) { return new Date(ev.fecha + 'T00:00:00').toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''); }
  function hora(ev) {
    if (!ev.hora) return '';
    var p = ev.hora.split(':'), h = parseInt(p[0], 10);
    return ' ·\u00a0' + ((h % 12) || 12) + ':' + p[1] + '\u00a0' + (h >= 12 ? 'PM' : 'AM');
  }
  function rd(n) { return 'RD$' + Number(n).toLocaleString('en-US'); }
  // Taquillas de RD$0 (voluntariado) no se anuncian. El nombre sale como en la tienda, con lo que incluye.
  function taquillas(ev) {
    return (ev.evento_taquillas || []).filter(function (t) { return t.activo && Number(t.precio) > 0; })
      .sort(function (a, b) { return a.orden - b.orden; })
      .map(function (t) { return [t.nombre.replace(' (hombre y mujer)', ''), rd(t.precio), /^pareja/i.test(t.nombre)]; });
  }
  function precios(ev) {
    var t = taquillas(ev);
    if (ev.registro_gratis) return [['Parejas y mujeres', 'No pagan']].concat(t);
    return t.sort(function (a, b) { return b[2] - a[2]; }); // las parejas primero
  }
  function tipo(ev) {
    if (ev.solo_asistentes) return 'Evento explícito. Solo para quienes ya asistieron';
    if (ev.registro_gratis) return 'Abierto a todos. Nada explícito, sin juegos';
    return 'Con reserva en línea';
  }
  function boton(ev) { return ev.solo_asistentes ? 'Ya asistí: ver entradas' : ev.registro_gratis ? 'Reservar mi lugar' : 'Comprar entrada'; }
  function enlace(ev) { return RESERVA + encodeURIComponent(ev.slug || ev.id) + '?utm_source=intimate&utm_medium=web'; }
  function irA(ev, clase, texto) { var a = el('a', clase, texto); a.href = enlace(ev); a.setAttribute('data-medir', 'tocar_reservar'); return a; }
  function porInstagram(texto, clase) { var a = el('a', clase || 'btn', texto); a.href = DM; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }

  // Descripción de la base -> títulos, párrafos y viñetas, tal cual los escribió el admin.
  function detalles(texto) {
    var caja = el('div'), ul = null, lineas = texto.split('\n');
    lineas.forEach(function (cruda, i) {
      var l = cruda.trim();
      if (!l) { ul = null; return; }
      if (l.charAt(0) === '•') { if (!ul) { ul = el('ul'); caja.appendChild(ul); } ul.appendChild(el('li', '', l.replace(/^•\s*/, ''))); return; }
      ul = null;
      var sig = lineas[i + 1];
      caja.appendChild(el(l.length < 40 && !/[.:]$/.test(l) && sig && sig.trim().charAt(0) === '•' ? 'h4' : 'p', '', l));
    });
    return caja;
  }
  function flyer(ev, primera) {
    if (!ev.imagen_url) return null;
    var img = el('img', 'flyer');
    img.onerror = function () { this.onerror = null; this.src = ev.imagen_url; };
    img.alt = 'Flyer de ' + ev.titulo; img.width = 240; img.height = 300; img.decoding = 'async';
    // El primero de /eventos es lo que se ve al entrar: se pide ya. Los demás, al acercarse.
    if (primera) img.setAttribute('fetchpriority', 'high'); else img.loading = 'lazy';
    // El original pesa más de 1 MB: se pide reducido al mismo almacenamiento.
    img.src = ev.imagen_url.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/') + (ev.imagen_url.indexOf('?') < 0 ? '?' : '&') + 'width=480&height=600&quality=75';
    return img;
  }
  function compartir(ev) {
    var b = el('button', 'btn borde', 'Compartir'), texto = ev.titulo + ' · ' + fecha(ev) + hora(ev) + ' · Santiago. Con reserva.';
    b.type = 'button'; b.setAttribute('data-medir', 'compartir');
    b.addEventListener('click', function () {
      if (navigator.share) { navigator.share({ title: ev.titulo, text: texto, url: AQUI }).catch(function () {}); return; }
      window.open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + AQUI), '_blank', 'noopener');
    });
    return b;
  }
  function tarjeta(ev, completa, primera) {
    var c = el('article', 'noche'), img = flyer(ev, primera), cab = el('div'), resto = el('div', 'resto');
    if (img) c.appendChild(img);
    cab.appendChild(el('h3', '', ev.titulo));
    cab.appendChild(el('p', 'fecha', fecha(ev) + hora(ev)));
    cab.appendChild(el('p', 'tipo', tipo(ev)));
    c.appendChild(cab);
    var lista = el('ul', 'precios');
    precios(ev).forEach(function (p) { var li = el('li'); li.appendChild(el('span', '', p[0])); li.appendChild(el('span', '', p[1])); lista.appendChild(li); });
    if (lista.children.length) resto.appendChild(lista);
    if (completa) {
      // Qué se puede decir en público: la misma regla de lib/eventosPublico.ts en el sistema de reservas.
      // Explícito: sin descripción (ahí va el lugar). Social: sin nombrar el local ni pisos.
      if (ev.solo_asistentes) resto.appendChild(el('p', '', 'Se abre con tu primera asistencia a un Intimate Social o a un Intimate. Los detalles se ven desde tu cuenta.'));
      if (ev.registro_gratis) resto.appendChild(el('p', '', 'Una noche para conversar y conocer gente. En pareja se hace un solo registro; quien viene por su cuenta usa su propio WhatsApp.'));
    }
    // Solo con lo que se sabe: el nombre de la entrada ya lo dice y qué es lo confirmó el organizador.
    if (taquillas(ev).some(function (t) { return /motor bunny/i.test(t[0]); })) resto.appendChild(el('p', '', 'Motor Bunny es un estimulador de placer femenino: las entradas que dicen «1 ticket Motor Bunny» lo incluyen esa noche.'));
    resto.appendChild(sistema());
    var fila = el('div', 'fila-btn');
    fila.appendChild(irA(ev, 'btn' + (ev.solo_asistentes ? ' borde' : ''), boton(ev)));
    if (completa && !ev.solo_asistentes) fila.appendChild(compartir(ev));
    resto.appendChild(fila);
    if (completa && !ev.solo_asistentes) {
      var parrafos = (ev.descripcion || '').split('\n\n').filter(function (p) { return p && !/clandestino|\bpisos?\b/i.test(p); }).join('\n\n').replace(/política del bar/gi, 'política de la casa');
      if (parrafos) {
        var d = el('details', 'reglas-noche'), s = el('summary', '', 'Reglas y detalles');
        s.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>');
        d.appendChild(s); d.appendChild(detalles(parrafos)); resto.appendChild(d);
      }
    }
    c.appendChild(resto);
    return c;
  }
  // Se dice antes del botón: la dirección cambia al reservar.
  function sistema() { return el('p', 'sistema', 'La reserva se completa en nuestro sistema de reservas: verás otra dirección web.'); }
  function aviso(texto) {
    var v = el('div', 'vacio'), f = el('div', 'fila-btn');
    v.appendChild(el('p', '', texto)); f.appendChild(porInstagram('Preguntar por Instagram')); v.appendChild(f);
    return v;
  }
  function portada(evs) {
    var h = $('proxima');
    if (!h) return;
    var p = evs[0];
    if (!p) {
      h.replaceChildren(el('p', 'rotulo', 'Próxima noche'), el('p', 'fecha', 'Todavía sin fecha'), el('p', '', 'Las fechas salen aquí y en @intimateparty.rd.'), porInstagram('Preguntar por Instagram'));
      return;
    }
    var pr = p.registro_gratis ? 'Parejas y mujeres no pagan.' : p.solo_asistentes ? 'Solo para quienes ya asistieron.' : '';
    h.replaceChildren(el('p', 'rotulo', 'Próxima noche: ' + p.titulo), el('p', 'fecha', fecha(p) + hora(p)), el('p', '', 'Santiago, con reserva. ' + pr), sistema(), irA(p, 'btn', boton(p)), el('p', 'seguro', 'Sin fotos de asistentes. Cómo llegar se da en privado.'));
  }
  function social(evs) {
    var s = evs.filter(function (e) { return e.registro_gratis; })[0], h = s && taquillas(s)[0];
    if (h && $('hombre-solo')) $('hombre-solo').textContent = 'Paga ' + h[1] + ' en línea al reservar el Social; en la puerta no se cobra. Si el cupo está lleno, entras a la lista de espera.';
  }
  // Las mismas noches, como eventos para Google: fecha, ciudad y precios de la base. Nunca el lugar.
  function paraGoogle(evs) {
    var lista = evs.map(function (ev) {
      var oferta = function (nombre, precio) { return { '@type': 'Offer', name: nombre, price: precio, priceCurrency: 'DOP', url: RESERVA + encodeURIComponent(ev.slug || ev.id), availability: 'https://schema.org/InStock' }; };
      var ofertas = (ev.registro_gratis ? [oferta('Parejas y mujeres, con registro', 0)] : []).concat((ev.evento_taquillas || [])
        .filter(function (t) { return t.activo && Number(t.precio) > 0; }).map(function (t) { return oferta(t.nombre.split(' + ')[0], Number(t.precio)); }));
      var d = { '@context': 'https://schema.org', '@type': 'Event', name: ev.titulo,
        startDate: ev.fecha + (ev.hora ? 'T' + ev.hora.slice(0, 5) + ':00-04:00' : ''),
        eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        description: tipo(ev) + '. Solo mayores de 18 años, con reserva.', typicalAgeRange: '18+',
        organizer: { '@type': 'Organization', name: 'Intimate Party RD', url: 'https://www.intimatepartyrd.com' },
        location: { '@type': 'Place', name: 'Lugar privado: se da al confirmar', address: { '@type': 'PostalAddress', addressLocality: 'Santiago de los Caballeros', addressCountry: 'DO' } } };
      if (ev.imagen_url) d.image = [ev.imagen_url];
      if (ofertas.length) d.offers = ofertas;
      return d;
    });
    if (!lista.length) return;
    var s = el('script', '', JSON.stringify(lista));
    s.type = 'application/ld+json';
    // /eventos trae una copia escrita en el HTML (para quien no corre JavaScript): aquí se cambia por la del día.
    s.id = 'ld-noches';
    var fija = $('ld-noches'); if (fija) fija.remove();
    document.head.appendChild(s);
  }
  function pintar(evs) {
    portada(evs); social(evs); paraGoogle(evs);
    var g = $('noches'); if (!g) return;
    g.removeAttribute('aria-busy');
    if (!evs.length) { g.replaceChildren(aviso('Todavía no hay una fecha publicada. Las próximas noches salen aquí y en Instagram.')); return; }
    g.replaceChildren.apply(g, evs.map(function (e, i) { var completa = g.hasAttribute('data-completa'); return tarjeta(e, completa, completa && i === 0); }));
  }
  var hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santo_Domingo' });
  // Quien ya entró hoy ve al instante las noches de su última visita; la consulta de abajo las refresca.
  var GUARDADO = 'intimate:noches', pintado = null;
  try {
    var g0 = JSON.parse(localStorage.getItem(GUARDADO) || 'null');
    var vigentes = g0 && Date.now() - g0.t < 864e5 ? g0.evs.filter(function (e) { return e.fecha >= hoy; }) : [];
    if (vigentes.length) { pintar(vigentes); pintado = JSON.stringify(vigentes); }
  } catch (e) { pintado = null; }
  fetch(SB_URL + '/rest/v1/eventos?select=id,titulo,descripcion,fecha,hora,imagen_url,slug,registro_gratis,solo_asistentes,evento_taquillas(nombre,precio,orden,activo)' +
    '&activo=eq.true&fecha=gte.' + hoy + '&location_id=eq.' + LOC +
    '&or=(solo_invitacion.eq.false,registro_gratis.eq.true)&order=fecha.asc,hora.asc', { headers: { apikey: SB_KEY } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (evs) {
      var texto = JSON.stringify(evs);
      if (texto !== pintado) pintar(evs);
      try { localStorage.setItem(GUARDADO, JSON.stringify({ t: Date.now(), evs: evs })); } catch (e) { /* sin memoria: la próxima vez se espera la consulta */ }
    })
    .catch(function () { if (pintado) return; var g = $('noches'); if (g) { g.removeAttribute('aria-busy'); g.replaceChildren(aviso('No pudimos cargar las fechas. Recarga la página o escríbenos y te las pasamos.')); } });
})();
