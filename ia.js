/* MiCVGratis · Asistente de IA para mejorar y corregir el currículum.
   Pon aquí la dirección de tu Worker de Cloudflare: */
var IA_URL = 'https://micvgratis-ia.micvgratis.workers.dev/';

(function () {
  var CAMPOS = ['perfil', 'experiencia', 'educacion', 'habilidades', 'idiomas', 'formacionAdicional'];
  var css = document.createElement('style');
  css.textContent =
    '.ia-btn{margin-top:8px;background:linear-gradient(90deg,#7c3aed,#2563eb);color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:bold;cursor:pointer;font-size:14px}' +
    '.ia-btn:disabled{opacity:.6;cursor:wait}' +
    '.ia-caja{margin-top:10px;padding:12px;border:2px solid #7c3aed;border-radius:10px;background:#faf5ff}' +
    '.ia-caja b{color:#5b21b6}.ia-caja pre{white-space:pre-wrap;font-family:inherit;margin:8px 0;font-size:15px}' +
    '.ia-caja button{margin-right:8px;margin-top:4px;padding:8px 12px;border-radius:8px;border:0;cursor:pointer;font-weight:bold}' +
    '.ia-usar{background:#16a34a;color:#fff}.ia-no{background:#e5e7eb;color:#111}' +
    '.ia-error{color:#b91c1c;font-size:14px;margin-top:6px}' +
    '#ia-todo-box{margin:20px 0;padding:16px;border-radius:12px;background:#f5f3ff;border:1px solid #ddd6fe}' +
    '#ia-todo-box p{margin:6px 0;font-size:13px;color:#555}';
  document.head.appendChild(css);

  function idioma() { var s = document.getElementById('idioma-cv'); return s ? s.value : 'es'; }
  function puesto() { var p = document.getElementById('empleo-puesto'); return p ? p.value.trim() : ''; }

  function pedir(campo, texto) {
    return fetch(IA_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campo: campo, texto: texto, idioma: idioma(), puesto: puesto() })
    }).then(function (r) { return r.json().then(function (d) { d._estado = r.status; return d; }); });
  }

  function mensajeError(d) {
    if (d && d.error === 'ocupado') return 'La IA está muy solicitada ahora mismo. Espera un minuto y vuelve a intentarlo.';
    if (d && d.error === 'largo') return 'El texto es demasiado largo. Divídelo en partes más cortas.';
    if (d && d.error === 'vacio') return 'Escribe algo primero (aunque sea con faltas) y la IA lo mejorará.';
    return 'No se ha podido conectar con la IA. Inténtalo de nuevo en un momento.';
  }

  function mejorar(campo, boton) {
    var area = document.getElementById(campo);
    var grupo = area.parentNode;
    var viejo = grupo.querySelector('.ia-caja, .ia-error'); if (viejo) viejo.remove();
    var texto = area.value.trim();
    if (texto.length < 3) { mostrarError(grupo, mensajeError({ error: 'vacio' })); return Promise.resolve(); }
    boton.disabled = true; var t = boton.textContent; boton.textContent = '⏳ Mejorando...';
    return pedir(campo, texto).then(function (d) {
      if (!d.texto) { console.warn('IA:', d); mostrarError(grupo, mensajeError(d)); return; }
      var caja = document.createElement('div'); caja.className = 'ia-caja';
      caja.innerHTML = '<b>✨ Propuesta de la IA</b> <small>(revísala: la IA puede equivocarse)</small><pre></pre>';
      caja.querySelector('pre').textContent = d.texto;
      var usar = document.createElement('button'); usar.type = 'button'; usar.className = 'ia-usar'; usar.textContent = '✅ Usar este texto';
      var no = document.createElement('button'); no.type = 'button'; no.className = 'ia-no'; no.textContent = 'Descartar';
      usar.onclick = function () {
        area.value = d.texto;
        area.dispatchEvent(new Event('input', { bubbles: true })); // guarda el progreso
        caja.remove();
      };
      no.onclick = function () { caja.remove(); };
      caja.appendChild(usar); caja.appendChild(no);
      grupo.appendChild(caja);
    }).catch(function () { mostrarError(grupo, mensajeError()); })
      .then(function () { boton.disabled = false; boton.textContent = t; });
  }

  function mostrarError(grupo, msg) {
    var e = document.createElement('div'); e.className = 'ia-error'; e.textContent = msg; grupo.appendChild(e);
  }

  var botones = {};
  CAMPOS.forEach(function (c) {
    var area = document.getElementById(c);
    if (!area) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ia-btn'; b.textContent = '✨ Mejorar con IA';
    b.onclick = function () { mejorar(c, b); };
    area.insertAdjacentElement('afterend', b);
    botones[c] = b;
  });

  // Botón para revisar todo el CV de una vez
  var form = document.getElementById('cv-form');
  var perfil = document.getElementById('perfil');
  if (form && perfil) {
    var box = document.createElement('div'); box.id = 'ia-todo-box';
    box.innerHTML = '<button type="button" class="ia-btn" id="ia-todo">✨ Mejorar todo mi CV con IA</button>' +
      '<p>Escribe tus datos como te salgan, aunque tengan faltas. La IA corrige la ortografía y mejora la redacción, sin inventar nada. Tú decides qué propuestas usar.</p>' +
      '<p>🔒 Para mejorar el texto, se envía a la IA de Google (Gemini). No envíes datos sensibles como tu DNI. <a href="politica-privacidad.html#ia" target="_blank">Más información</a>.</p>';
    perfil.parentNode.insertAdjacentElement('beforebegin', box);
    var bt = box.querySelector('#ia-todo');
    bt.onclick = function () {
      var lista = CAMPOS.filter(function (c) { var a = document.getElementById(c); return a && a.value.trim().length >= 3; });
      if (!lista.length) { alert('Rellena primero algún apartado (perfil, experiencia, educación...).'); return; }
      bt.disabled = true; var t = bt.textContent; bt.textContent = '⏳ Mejorando tu CV...';
      lista.reduce(function (p, c) { return p.then(function () { return mejorar(c, botones[c]); }); }, Promise.resolve())
        .then(function () {
          bt.disabled = false; bt.textContent = t;
          var primera = document.querySelector('.ia-caja'); if (primera) primera.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    };
  }
})();
