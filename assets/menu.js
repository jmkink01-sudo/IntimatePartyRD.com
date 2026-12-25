(function () {
  var lista = document.getElementById('enlaces'), boton = document.getElementById('menu');
  if (!lista || !boton) return;
  function poner(abierto) {
    lista.classList.toggle('abierto', abierto);
    document.body.classList.toggle('menu-abierto', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  }
  boton.addEventListener('click', function () { poner(!lista.classList.contains('abierto')); });
  lista.addEventListener('click', function (e) { if (e.target.closest('a')) poner(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lista.classList.contains('abierto')) { poner(false); boton.focus(); } });
  matchMedia('(min-width: 900px)').addEventListener('change', function () { poner(false); });
})();
