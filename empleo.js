/* MiCVGratis · Buscador de ofertas de empleo reales.
   Abre las búsquedas de InfoJobs, LinkedIn e Indeed con el puesto y la ciudad ya puestos.
   No copia ofertas: lleva al usuario a cada portal, donde están las ofertas publicadas ahora. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var puesto = $('empleo-puesto'), ciudad = $('empleo-ciudad');
  if (!puesto || !ciudad) return;

  // Provincias cuyo nombre coincide con el que usa InfoJobs en sus direcciones
  var PROVINCIAS = ['madrid', 'barcelona', 'valencia', 'sevilla', 'malaga', 'zaragoza', 'murcia', 'alicante', 'cadiz',
    'granada', 'cordoba', 'toledo', 'valladolid', 'salamanca', 'burgos', 'leon', 'almeria', 'huelva', 'jaen', 'badajoz',
    'caceres', 'albacete', 'ciudad-real', 'cuenca', 'guadalajara', 'segovia', 'soria', 'avila', 'palencia', 'zamora',
    'teruel', 'huesca', 'lleida', 'girona', 'tarragona', 'castellon', 'lugo', 'ourense', 'pontevedra'];

  function slug(t) {
    return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function enc(t) { return encodeURIComponent(t.trim()); }

  function actualizar() {
    var p = puesto.value.trim(), c = ciudad.value.trim();
    var listo = p.length > 1;
    var info, lin, ind;
    if (PROVINCIAS.indexOf(slug(c)) >= 0) {
      info = 'https://www.infojobs.net/ofertas-trabajo/' + slug(c) + '/' + slug(p);
    } else {
      info = 'https://www.infojobs.net/jobsearch/search-results/list.xhtml?keyword=' + enc(c ? p + ' ' + c : p);
    }
    lin = 'https://www.linkedin.com/jobs/search/?keywords=' + enc(p) + '&location=' + enc(c ? c + ', España' : 'España');
    ind = 'https://es.indeed.com/jobs?q=' + enc(p) + (c ? '&l=' + enc(c) : '');
    [['btn-infojobs', info], ['btn-linkedin', lin], ['btn-indeed', ind]].forEach(function (b) {
      var a = $(b[0]);
      a.href = listo ? b[1] : '#buscar-empleo';
      a.setAttribute('aria-disabled', listo ? 'false' : 'true');
    });
    $('empleo-aviso').style.display = listo ? 'none' : 'block';
  }

  // Si la persona ya ha escrito su ciudad en el currículum, la usamos
  var ciudadCV = $('ciudad');
  function copiarCiudad() { if (ciudadCV && ciudadCV.value && !ciudad.dataset.editada) { ciudad.value = ciudadCV.value; actualizar(); } }
  if (ciudadCV) { ciudadCV.addEventListener('input', copiarCiudad); copiarCiudad(); }
  ciudad.addEventListener('input', function () { ciudad.dataset.editada = '1'; actualizar(); });
  puesto.addEventListener('input', actualizar);

  document.querySelectorAll('.empleo-botones a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); puesto.focus(); }
    });
  });
  actualizar();
})();
