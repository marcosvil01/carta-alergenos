// Comportamiento de la carta en el navegador. Sin JavaScript la carta se lee entera igual.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const N = JSON.parse($('#nombres').textContent);
  const CLAVE = 'carta-alergenos:' + location.pathname;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(0.23,1,0.32,1)';
  const lista = (s) => (s ? s.split(' ') : []);
  const y = (xs, k) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ' + k + ' ' + xs[xs.length - 1]);
  const minus = (ids) => ids.map((x) => N[x].toLowerCase());

  // ---------- Filtro de alérgenos (panel bajo la barra, la carta sigue a la vista) ----------
  const boton = $('.btn-filtro');
  const cuenta = $('.cuenta', boton);
  const panel = $('#filtros');
  const resumen = $('#resumen');
  const chips = $$('.chip', panel);
  let sel = [];

  function abrirPanel(abrir) {
    panel.dataset.abierto = abrir;
    panel.inert = !abrir;
    boton.setAttribute('aria-expanded', abrir);
  }

  function aplicar() {
    let ocultos = 0;
    let avisos = 0;
    for (const p of $$('.plato')) {
      const malA = lista(p.dataset.a).filter((x) => sel.includes(x));
      const malT = lista(p.dataset.t).filter((x) => sel.includes(x));
      p.classList.toggle('oculto', malA.length > 0);
      if (malA.length) ocultos++;
      const ojo = !malA.length && malT.length > 0;
      p.classList.toggle('ojo', ojo);
      if (ojo) {
        avisos++;
        $('.aviso-txt', p).textContent = 'Ojo: puede contener trazas de ' + y(minus(malT), 'y');
      }
    }
    // Las secciones que se quedan sin platos desaparecen cuando acaba el pliegue.
    setTimeout(() => {
      for (const g of $$('.grupo-menu')) g.hidden = !$('.plato:not(.oculto)', g);
      for (const s of $$('section.sec')) {
        const vacia = !$('.plato:not(.oculto)', s);
        s.hidden = vacia;
        const a = $('nav.secciones a[href="#' + s.id + '"]');
        if (a) a.hidden = vacia;
      }
    }, quieto.matches ? 0 : 300);
    for (const c of chips) c.setAttribute('aria-pressed', sel.includes(c.dataset.id));
    if (String(sel.length) !== boton.dataset.n && sel.length && !quieto.matches) {
      cuenta.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1)' }], { duration: 180, easing: EASE });
    }
    boton.dataset.n = sel.length;
    cuenta.textContent = sel.length;
    boton.setAttribute('aria-label', sel.length ? 'Alérgenos: ' + sel.length + ' marcados' : 'Filtrar por alérgenos');
    resumen.hidden = !sel.length;
    $('.resumen-txt', resumen).textContent = sel.length
      ? 'Sin ' + y(minus(sel), 'ni') + ': ' + (ocultos ? 'ocultamos ' + ocultos + (ocultos === 1 ? ' plato' : ' platos') : 'no hay que ocultar nada')
        + (avisos ? '; ' + avisos + ' con posibles trazas' : '') + '.'
      : '';
    try { localStorage.setItem(CLAVE, JSON.stringify(sel)); } catch {}
  }

  boton.addEventListener('click', () => abrirPanel(panel.dataset.abierto !== 'true'));
  // Si sigues bajando por la carta, el panel se recoge solo para dejar sitio.
  let yAbierto = 0;
  boton.addEventListener('click', () => { yAbierto = scrollY; });
  addEventListener('scroll', () => {
    if (panel.dataset.abierto === 'true' && Math.abs(scrollY - yAbierto) > 240) abrirPanel(false);
  }, { passive: true });
  panel.addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (c) {
      const id = c.dataset.id;
      sel = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
      aplicar();
    }
    if (e.target.closest('.quitar')) { sel = []; aplicar(); }
    if (e.target.closest('.listo')) abrirPanel(false);
  });
  try { sel = JSON.parse(localStorage.getItem(CLAVE) || '[]').filter((x) => N[x]); } catch {}
  abrirPanel(false);
  boton.hidden = false;
  aplicar();

  // ---------- Sección activa en la barra ----------
  const nav = $('nav.secciones');
  const enlaces = new Map($$('a', nav).map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      for (const a of enlaces.values()) a.classList.remove('activa');
      const a = enlaces.get(e.target.id);
      if (a) {
        a.classList.add('activa');
        nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - 12, behavior: quieto.matches ? 'auto' : 'smooth' });
      }
    }
  }, { rootMargin: '-25% 0px -65% 0px' });
  $$('section.sec').forEach((s) => io.observe(s));

  // ---------- Ficha del plato: hoja que sube desde abajo, se cierra deslizando ----------
  const hoja = $('#ficha');
  const cont = $('.hoja-cont', hoja);
  let actual = null;
  // Al recargar con la ficha abierta, el estado sobrevive: limpiarlo para que cerrar no saque de la carta.
  if (history.state?.ficha) history.replaceState(null, '');

  const visibles = () => $$('.plato:not(.oculto)');

  function rellenar(li) {
    actual = li;
    const foto = li.dataset.foto;
    const copia = (sel2) => { const n = $(sel2, li); return n ? n.cloneNode(true).outerHTML : ''; };
    const nombre = $('h3, h4', li).textContent;
    // Solo se copian nodos de la propia página (ya escapados); el nombre y la foto van por el DOM.
    cont.innerHTML = '<div class="hoja-txt"><div class="fila"><h2 id="ficha-t"></h2>' + copia('.pre') + '</div>' +
      copia('.desc') + copia('.alg') + copia('.sin-alg') + copia('.trz') + copia('.aviso') + '</div>';
    $('#ficha-t', cont).textContent = nombre;
    if (foto) {
      const img = new Image();
      img.className = 'hoja-foto';
      img.src = foto;
      img.alt = 'Foto de ' + nombre;
      img.draggable = false; // si no, el navegador «arrastra la foto» y se come el gesto
      cont.prepend(img);
    }
    const v = visibles();
    const i = v.indexOf(li);
    $('.hoja-pos', hoja).textContent = i + 1 + ' de ' + v.length;
    $('.ant', hoja).disabled = i <= 0;
    $('.sig', hoja).disabled = i >= v.length - 1;
  }

  function abrir(li) {
    rellenar(li);
    hoja.scrollTop = 0;
    hoja.showModal();
    if (!history.state?.ficha) history.pushState({ ficha: 1 }, '');
  }

  let moviendo = false;
  function mover(paso) {
    const v = visibles();
    const sig = v[v.indexOf(actual) + paso];
    if (!sig || moviendo) return;
    if (quieto.matches) { rellenar(sig); return; }
    moviendo = true; // un deslizamiento cada vez: si no, los cambios se apilan
    const fuera = cont.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + -paso * 40 + '%)', opacity: 0 }], { duration: 150, easing: 'ease-in-out' });
    fuera.onfinish = () => {
      rellenar(sig);
      hoja.scrollTop = 0;
      const dentro = cont.animate([{ transform: 'translateX(' + paso * 40 + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: EASE });
      dentro.onfinish = dentro.oncancel = () => { moviendo = false; };
    };
    fuera.oncancel = () => { moviendo = false; };
  }

  $$('.abrir').forEach((b) => b.addEventListener('click', () => abrir(b.closest('.plato'))));
  $('.hoja-cerrar', hoja).addEventListener('click', () => hoja.close());
  $('.ant', hoja).addEventListener('click', () => mover(-1));
  $('.sig', hoja).addEventListener('click', () => mover(1));
  // Tras un arrastre el navegador manda un clic al diálogo: no es un toque en el fondo.
  let trasArrastre = false;
  hoja.addEventListener('click', (e) => {
    if (trasArrastre) { trasArrastre = false; return; }
    if (e.target === hoja) hoja.close();
  });
  hoja.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mover(1);
    if (e.key === 'ArrowLeft') mover(-1);
  });
  hoja.addEventListener('close', () => { if (history.state?.ficha) history.back(); });
  addEventListener('popstate', () => { if (hoja.open) hoja.close(); });

  // Arrastre: hacia abajo cierra, a los lados cambia de plato. Funciona con dedo y con ratón.
  let ini = null;
  hoja.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button')) return;
    trasArrastre = false;
    ini = { x: e.clientX, y: e.clientY, t: performance.now(), eje: null };
  });
  hoja.addEventListener('pointermove', (e) => {
    if (!ini) return;
    const dx = e.clientX - ini.x;
    const dy = e.clientY - ini.y;
    if (!ini.eje && Math.hypot(dx, dy) > 8) {
      ini.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : (dy > 0 && hoja.scrollTop <= 0 ? 'y' : 'scroll');
      if (ini.eje !== 'scroll') {
        try { hoja.setPointerCapture(e.pointerId); } catch {}
        hoja.classList.add('arrastrando');
      }
    }
    if (ini.eje === 'y') hoja.style.transform = 'translateY(' + Math.max(0, dy) + 'px)';
    if (ini.eje === 'x') cont.style.transform = 'translateX(' + dx * 0.6 + 'px)';
  });
  const soltar = (e) => {
    if (!ini) return;
    const dx = e.clientX - ini.x;
    const dy = e.clientY - ini.y;
    const rapido = Math.abs(ini.eje === 'y' ? dy : dx) / (performance.now() - ini.t) > 0.5;
    hoja.classList.remove('arrastrando');
    if (ini.eje === 'x' || ini.eje === 'y') trasArrastre = true;
    if (ini.eje === 'y') {
      hoja.style.transform = '';
      if (dy > 110 || (rapido && dy > 30)) hoja.close();
    }
    if (ini.eje === 'x') {
      cont.style.transform = '';
      if (Math.abs(dx) > 70 || (rapido && Math.abs(dx) > 25)) mover(dx < 0 ? 1 : -1);
    }
    ini = null;
  };
  hoja.addEventListener('pointerup', soltar);
  hoja.addEventListener('pointercancel', soltar);
})();
