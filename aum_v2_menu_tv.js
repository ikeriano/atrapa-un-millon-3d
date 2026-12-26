/* Atrapa un Millón v2.0 — Menú estilo ¡Ahora Caigo!, Opciones nuevas (🆕 INVENTADO)
   y Rotulación televisiva de Antena 3 (mosca animada regulable, hashtag, autopromo y rótulos) */
(function () {
  'use strict';

  const K_STYLE = 'aum_v2_a3_style';
  const K_SIZE  = 'aum_v2_a3_size';
  const K_HASH  = 'aum_v2_hashtag';
  const K_HASH_ON = 'aum_v2_hashtag_on';
  const K_PROMO_ON = 'aum_v2_promo_on';
  // Opciones nuevas INVENTADAS (todas APAGADAS por defecto)
  const K_TURBO  = 'aum_v2_opt_turbo';
  const K_DRAM   = 'aum_v2_opt_dramatic';
  const K_SHIELD = 'aum_v2_opt_shield';
  const K_FIREW  = 'aum_v2_opt_fireworks';

  function getA3Style() { return localStorage.getItem(K_STYLE) || 'blanca'; }
  function getA3Size() {
    const v = parseInt(localStorage.getItem(K_SIZE) || '100', 10);
    return isNaN(v) ? 100 : Math.max(50, Math.min(150, v));
  }
  function getHashtag() { return localStorage.getItem(K_HASH) || '#AtrapaUnMillon'; }
  function isHashOn() { return localStorage.getItem(K_HASH_ON) !== '0'; }
  function isPromoOn() { return localStorage.getItem(K_PROMO_ON) !== '0'; }

  // ===== 1. ROTULACIÓN TV ANTENA 3 (Mosca animada + Hashtag + Autopromo + Rótulos) =====
  let moscaEl, hashEl, promoEl, bannerEl, bannerTimer;

  function buildTvOverlay() {
    if (!document.getElementById('aumMoscaA3')) {
      moscaEl = document.createElement('div');
      moscaEl.id = 'aumMoscaA3';
      moscaEl.innerHTML =
        '<span class="a3-hd">HD</span>' +
        '<div class="a3-wrap">' +
          '<img class="a3-img" src="aps/logos/antena3_blanco_v2.png" alt="Antena 3">' +
          '<div class="a3-shine"></div>' +
          '<span class="a3-tp">TP</span>' +
        '</div>';
      document.body.appendChild(moscaEl);
    } else moscaEl = document.getElementById('aumMoscaA3');

    if (!document.getElementById('aumTvHashtag')) {
      hashEl = document.createElement('div');
      hashEl.id = 'aumTvHashtag';
      document.body.appendChild(hashEl);
    } else hashEl = document.getElementById('aumTvHashtag');

    if (!document.getElementById('aumTvPromo')) {
      promoEl = document.createElement('div');
      promoEl.id = 'aumTvPromo';
      promoEl.innerHTML = '<div class="p1">ATRAPA UN MILLÓN</div><div class="p2">PROGRAMA ESPECIAL · ANTENA 3</div>';
      document.body.appendChild(promoEl);
    } else promoEl = document.getElementById('aumTvPromo');

    if (!document.getElementById('aumTvBanner')) {
      bannerEl = document.createElement('div');
      bannerEl.id = 'aumTvBanner';
      document.body.appendChild(bannerEl);
    } else bannerEl = document.getElementById('aumTvBanner');

    applyTvSettings();

    // Ciclo de autopromo TV (alterna textos televisivos y se oculta si #topBtns está visible)
    const promos = [
      ['ATRAPA UN MILLÓN', 'EN DIRECTO · ANTENA 3'],
      ['1.000.000 € EN JUEGO', '8 PREGUNTAS · 4 TRAMPILLAS'],
      ['ATRAPA UN MILLÓN', '¡NO DEJES CAER EL DINERO!']
    ];
    let pIdx = 0;
    setInterval(() => {
      pIdx = (pIdx + 1) % promos.length;
      if (promoEl) {
        promoEl.querySelector('.p1').textContent = promos[pIdx][0];
        promoEl.querySelector('.p2').textContent = promos[pIdx][1];
      }
    }, 9000);

    // Evitar solape de autopromo con #topBtns durante la partida
    setInterval(() => {
      const tb = document.getElementById('topBtns');
      const tbVis = tb && !tb.classList.contains('hidden');
      if (promoEl) {
        if (!isPromoOn() || tbVis) promoEl.classList.add('hidden');
        else promoEl.classList.remove('hidden');
      }
    }, 300);
  }

  function applyTvSettings() {
    const st = getA3Style();
    const sz = getA3Size();
    if (moscaEl) {
      moscaEl.className = st === 'off' ? 'hidden' : ('st-' + st);
      // Tamaño proporcionado automático según dispositivo × ajuste del usuario
      const isSmallMobile = Math.min(window.innerWidth, window.innerHeight) <= 400;
      const autoFactor = isSmallMobile ? 0.84 : 1.0;
      moscaEl.style.setProperty('--a3-scale', String((sz / 100) * autoFactor));
      const hd = moscaEl.querySelector('.a3-hd');
      if (hd) hd.style.display = (st === 'origami' || st === 'clasica') ? 'inline-block' : 'none';
    }
    if (hashEl) {
      hashEl.textContent = getHashtag();
      hashEl.classList.toggle('hidden', !isHashOn());
    }
    if (promoEl) {
      promoEl.classList.toggle('hidden', !isPromoOn());
    }
  }

  function showTvBanner(text, ms) {
    if (!bannerEl) return;
    bannerEl.textContent = text;
    bannerEl.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => bannerEl.classList.remove('show'), ms || 3200);
  }

  window.addEventListener('resize', applyTvSettings);

  // ===== 2. MENÚ PRINCIPAL ESTILO ¡AHORA CAIGO! =====
  function buildAhoraCaigoMenu() {
    const menu = document.getElementById('menu');
    if (!menu || menu.dataset.v2Built === '1') return;
    menu.dataset.v2Built = '1';

    // Ocultar los contenedores viejos sin borrarlos (para mantener intactos los listeners de game.js)
    const oldBtns = menu.querySelector('.btns');
    const oldSpecs = menu.querySelector('.specials');
    const oldFoot = menu.querySelector('.menuFoot');
    const oldLogo = menu.querySelector(':scope > img.logo');
    const langBtn = document.getElementById('btnLang');
    if (oldBtns) oldBtns.classList.add('aum-legacy-hidden');
    if (oldSpecs) oldSpecs.classList.add('aum-legacy-hidden');
    if (oldFoot) oldFoot.classList.add('aum-legacy-hidden');

    // Columna izquierda: Logo oficial + badge EL JUEGO · 3D + versión + idioma
    const left = document.createElement('div');
    left.className = 'aum-menu-left';
    if (oldLogo) left.appendChild(oldLogo);
    const badge = document.createElement('div');
    badge.className = 'aum-badge-3d';
    badge.textContent = 'EL JUEGO · 3D';
    left.appendChild(badge);

    const lfoot = document.createElement('div');
    lfoot.className = 'aum-left-foot';
    const ver = document.createElement('span');
    ver.className = 'aum-ver-tag';
    ver.textContent = 'v2.1';
    lfoot.appendChild(ver);
    if (langBtn) lfoot.appendChild(langBtn);
    left.appendChild(lfoot);

    // Columna derecha: píldoras doradas y azules estilo ¡Ahora Caigo!
    const right = document.createElement('div');
    right.className = 'aum-menu-right';
    right.id = 'aumV2MenuList';

    function triggerOriginal(selector) {
      const el = menu.querySelector(selector);
      if (el) el.click();
    }

    function addPill({ id, icon, title, sub, blue, invented, onClick }) {
      const b = document.createElement('button');
      b.type = 'button';
      if (id) b.id = id;
      b.className = 'aum-pill' + (blue ? ' blue' : '');
      b.innerHTML =
        '<span class="ico">' + icon + '</span>' +
        '<span class="txt">' +
          '<span class="ttl">' + title + (invented ? ' <span class="aum-inv-badge">🆕 INVENTADO</span>' : '') + '</span>' +
          '<span class="sub">' + sub + '</span>' +
        '</span>';
      b.onclick = (e) => { e.stopPropagation(); onClick(e); };
      right.appendChild(b);
      return b;
    }

    // Botones dorados principales (como ¡Ahora Caigo!)
    addPill({
      id: 'v2BtnTv',
      icon: '💰',
      title: 'Programa de TV',
      sub: '8 preguntas · 1.000.000 € · Cabecera 3D y plató oficial',
      onClick: () => {
        showTvBanner('💰 PROGRAMA DE TV · 1.000.000 € EN JUEGO', 3400);
        triggerOriginal('.btns [data-mode="tv"]');
      }
    });

    addPill({
      id: 'v2BtnMini',
      icon: '⚡',
      title: 'Partida Rápida (Minijuego)',
      sub: 'Directo al grano sobre las 4 trampillas del millón',
      onClick: () => {
        showTvBanner('⚡ PARTIDA RÁPIDA · ATRAPA UN MILLÓN', 2800);
        triggerOriginal('.btns [data-mode="mini"]');
      }
    });

    addPill({
      id: 'v2BtnClasico',
      icon: '🕹️',
      title: 'Modo Clásico 2014',
      sub: 'Edición clásica arrastrando los fajos en español',
      onClick: () => {
        if (window.__clasicoAbrir) window.__clasicoAbrir();
        else triggerOriginal('#btnClasico');
      }
    });

    addPill({
      id: 'v2BtnHistoria',
      icon: '🏆',
      title: 'Modo Historia',
      sub: 'Supera programas, acumula récord y desbloquea retos',
      onClick: () => triggerOriginal('.btns [data-mode="historia"]')
    });

    addPill({
      id: 'v2BtnEntreno',
      icon: '🎯',
      title: 'Entrenamiento',
      sub: 'Practica preguntas sin perder dinero en las trampillas',
      onClick: () => triggerOriginal('.btns [data-mode="entreno"]')
    });

    // Botones azules secundarios (como ¡Ahora Caigo!)
    addPill({
      id: 'v2BtnCabecera',
      icon: '🎬',
      title: 'Probar Cabecera 3D',
      sub: 'Cabecera oficial plano a plano, logo 3D dorado y bajada del millón',
      blue: true,
      onClick: () => {
        if (window.__aumCabecera3D) window.__aumCabecera3D.play();
      }
    });

    addPill({
      id: 'v2BtnWalk',
      icon: '🚶',
      title: 'Pasear por el plató 3D',
      sub: 'Recorre las trampillas, el foso de cristal, guardias y ascensor',
      blue: true,
      onClick: () => triggerOriginal('.btns [data-mode="walk"]')
    });

    addPill({
      id: 'v2BtnCustom',
      icon: '⚙️',
      title: 'Opciones y Personalizar',
      sub: 'Logo Antena 3 regulable, hashtag, pareja, voces y opciones nuevas',
      blue: true,
      onClick: () => {
        triggerOriginal('#btnCustom');
        setTimeout(injectV2OptionsPanel, 60);
      }
    });

    // AntenaPlayStation integrado limpiamente en el menú (NUNCA flotando abajo)
    addPill({
      id: 'apsMenuBtn',
      icon: '📺',
      title: 'AntenaPlayStation',
      sub: 'Juegos, canales y extras televisivos integrados',
      blue: true,
      invented: true,
      onClick: () => {
        if (window.AntenaPS && window.AntenaPS.open) window.AntenaPS.open();
      }
    });

    // Fila compacta de los 4 Especiales TV (manteniendo todos los modos existentes)
    const spRow = document.createElement('div');
    spRow.className = 'aum-spec-row';
    [
      ['espTele', '📺 Especial TV'],
      ['espDiario', '🗞️ Especial Diario'],
      ['espAniv', '🎂 Aniversario'],
      ['espDos', '👥 Especial Dúo']
    ].forEach(([mode, label]) => {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'aum-spec-btn';
      sb.textContent = label;
      sb.onclick = (e) => {
        e.stopPropagation();
        showTvBanner(label.toUpperCase() + ' · ATRAPA UN MILLÓN', 3000);
        triggerOriginal('.spBtns [data-mode="' + mode + '"]');
      };
      spRow.appendChild(sb);
    });
    right.appendChild(spRow);

    // Oculta Modo Clásico si no existe clasico/index.html
    fetch('clasico/index.html', { method: 'HEAD' }).then(r => {
      if (!r.ok) {
        const bc = document.getElementById('v2BtnClasico');
        if (bc) bc.style.display = 'none';
      }
    }).catch(() => {});

    menu.appendChild(left);
    menu.appendChild(right);
  }

  // ===== 3. INYECCIÓN DE OPCIONES V2 EN EL PANEL DE PERSONALIZAR =====
  function injectV2OptionsPanel() {
    const ov = document.getElementById('overlay');
    if (!ov || ov.classList.contains('hidden')) return;
    const panel = ov.querySelector('.panel');
    if (!panel || panel.querySelector('.aum-v2-opts-box')) return;

    const box = document.createElement('div');
    box.className = 'aum-v2-opts-box';
    const curStyle = getA3Style();
    const curSize = getA3Size();

    box.innerHTML =
      '<h4>📺 Rotulación de Antena 3 y Cabecera 3D</h4>' +
      '<div class="aum-v2-row">' +
        '<span>Mosca de Antena 3</span>' +
        '<select id="v2A3Style">' +
          '<option value="blanca"' + (curStyle === 'blanca' ? ' selected' : '') + '>2017–2025 Blanca animada</option>' +
          '<option value="tricolor"' + (curStyle === 'tricolor' ? ' selected' : '') + '>2014 Tricolor con destello</option>' +
          '<option value="origami"' + (curStyle === 'origami' ? ' selected' : '') + '>2013–2014 Origami + HD</option>' +
          '<option value="clasica"' + (curStyle === 'clasica' ? ' selected' : '') + '>Clásica + HD</option>' +
          '<option value="off"' + (curStyle === 'off' ? ' selected' : '') + '>Oculta</option>' +
        '</select>' +
      '</div>' +
      '<div class="aum-v2-row">' +
        '<span>Tamaño del logo de Antena 3</span>' +
        '<div class="aum-v2-size-btns">' +
          '<button type="button" data-sz="75"' + (curSize <= 85 ? ' class="sel"' : '') + '>Pequeño</button>' +
          '<button type="button" data-sz="100"' + (curSize > 85 && curSize < 120 ? ' class="sel"' : '') + '>Normal</button>' +
          '<button type="button" data-sz="130"' + (curSize >= 120 ? ' class="sel"' : '') + '>Grande</button>' +
        '</div>' +
        '<div class="aum-v2-slider-row">' +
          '<input id="v2A3Slider" type="range" min="50" max="150" step="5" value="' + curSize + '">' +
          '<b id="v2A3Pct" style="min-width:44px;text-align:right;color:#ffd84a">' + curSize + ' %</b>' +
        '</div>' +
      '</div>' +
      '<div class="aum-v2-row">' +
        '<span>Hashtag TV</span>' +
        '<input id="v2HashInp" type="text" maxlength="24" value="' + getHashtag().replace(/"/g, '&quot;') + '" style="width:165px;padding:4px 8px;border-radius:8px;border:1.5px solid #ffd84a;background:#08164a;color:#fff;font-weight:700">' +
      '</div>' +
      '<div class="aum-v2-row">' +
        '<label class="aum-v2-chk"><input id="v2HashOn" type="checkbox"' + (isHashOn() ? ' checked' : '') + '> Mostrar hashtag y autopromo TV</label>' +
        '<button type="button" id="v2OptPlayCab" style="padding:6px 12px;border-radius:999px;border:1.5px solid #fff3b8;background:linear-gradient(#ffe066,#eb9c0c);color:#241400;font:900 12px Arial,sans-serif;cursor:pointer">▶ PROBAR CABECERA 3D</button>' +
      '</div>' +
      '<h4 style="margin-top:4px">✨ Opciones nuevas <span class="aum-inv-badge">🆕 INVENTADO</span></h4>' +
      '<label class="aum-v2-chk"><input id="v2OptTurbo" type="checkbox"' + (localStorage.getItem(K_TURBO) === '1' ? ' checked' : '') + '> ⚡ Modo Turbo (30 s en todas las rondas) <span class="aum-inv-badge">🆕 INVENTADO</span></label>' +
      '<label class="aum-v2-chk"><input id="v2OptDram" type="checkbox"' + (localStorage.getItem(K_DRAM) === '1' ? ' checked' : '') + '> 🔥 Doble Tensión (cámara dramática en trampillas) <span class="aum-inv-badge">🆕 INVENTADO</span></label>' +
      '<label class="aum-v2-chk"><input id="v2OptShield" type="checkbox"' + (localStorage.getItem(K_SHIELD) === '1' ? ' checked' : '') + '> 🛡️ Seguro de 25.000 € (salva 1 fajo en el primer fallo) <span class="aum-inv-badge">🆕 INVENTADO</span></label>' +
      '<label class="aum-v2-chk"><input id="v2OptFirew" type="checkbox"' + (localStorage.getItem(K_FIREW) === '1' ? ' checked' : '') + '> ✨ Confeti extra al salvar cada ronda <span class="aum-inv-badge">🆕 INVENTADO</span></label>';

    // Inserta antes de la botonera Guardar/Volver del panel
    const ovb = panel.querySelector('.ovb');
    if (ovb) panel.insertBefore(box, ovb);
    else panel.appendChild(box);

    // Eventos en vivo
    const styleSel = box.querySelector('#v2A3Style');
    const slider = box.querySelector('#v2A3Slider');
    const pct = box.querySelector('#v2A3Pct');
    const szBtns = box.querySelectorAll('.aum-v2-size-btns button');

    function setSize(v) {
      localStorage.setItem(K_SIZE, String(v));
      slider.value = String(v);
      pct.textContent = v + ' %';
      szBtns.forEach(b => b.classList.toggle('sel',
        (b.dataset.sz === '75' && v <= 85) ||
        (b.dataset.sz === '100' && v > 85 && v < 120) ||
        (b.dataset.sz === '130' && v >= 120)
      ));
      applyTvSettings();
    }

    styleSel.onchange = () => { localStorage.setItem(K_STYLE, styleSel.value); applyTvSettings(); };
    slider.oninput = () => setSize(parseInt(slider.value, 10));
    szBtns.forEach(b => { b.onclick = (e) => { e.stopPropagation(); setSize(parseInt(b.dataset.sz, 10)); }; });

    box.querySelector('#v2HashInp').oninput = (e) => {
      localStorage.setItem(K_HASH, e.target.value.trim() || '#AtrapaUnMillon');
      applyTvSettings();
    };
    box.querySelector('#v2HashOn').onchange = (e) => {
      const on = e.target.checked ? '1' : '0';
      localStorage.setItem(K_HASH_ON, on);
      localStorage.setItem(K_PROMO_ON, on);
      applyTvSettings();
    };
    box.querySelector('#v2OptPlayCab').onclick = (e) => {
      e.stopPropagation();
      if (window.__aumCabecera3D) window.__aumCabecera3D.play();
    };
    [
      ['#v2OptTurbo', K_TURBO],
      ['#v2OptDram', K_DRAM],
      ['#v2OptShield', K_SHIELD],
      ['#v2OptFirew', K_FIREW]
    ].forEach(([sel, key]) => {
      box.querySelector(sel).onchange = (e) => localStorage.setItem(key, e.target.checked ? '1' : '0');
    });
  }

  // Observador por si el usuario abre Personalizar por cualquier vía
  function watchOverlay() {
    const ov = document.getElementById('overlay');
    if (!ov) return;
    new MutationObserver(() => {
      if (!ov.classList.contains('hidden') && ov.querySelector('#cPair')) {
        injectV2OptionsPanel();
      }
    }).observe(ov, { childList: true, subtree: true, attributes: true });
  }

  // Cámara inicial más vistosa en el menú (mostrando plató 3D + foso + pantalla gigante)
  function boot() {
    buildTvOverlay();
    buildAhoraCaigoMenu();
    watchOverlay();
    window.__aumV2UI = { applyTvSettings, showTvBanner, injectV2OptionsPanel };
  }

  if (document.readyState === 'complete') setTimeout(boot, 180);
  else window.addEventListener('load', () => setTimeout(boot, 180));
})();
