/* Atrapa un Millón v2.0 — Cabecera 3D Oficial plano a plano + Logo 3D Dorado
   Fiel al storyboard oficial (/workspace/aum-work/ref/storyboard_aum.md):
   0.0–3.2 s : Nave oscura B/N cámara de seguridad, tubos fluorescentes y furgón blindado 3D
   3.2–6.2 s : Maletín metálico 3D abriéndose con fajos de 25.000 € (B/N alto contraste) + destello
   6.2–10.2 s: Transición neón 3D a color (aros cian/magenta/morado, rueda acorazada, letras volando)
   10.2–14.2 s: Logo 3D dorado metálico «ATRAPA UN MILLÓN» sobre maletín transparente lleno de euros
   14.2–19.8 s: Entrada al plató 3D azul con bajada del ascensor transparente de 1.000.000 € hasta la mesa */
(function () {
  'use strict';

  const STUDIO_START = 13.8;
  const TOTAL_DUR = 23.0;

  function makeFajoTexture(T, bn) {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = bn ? '#8b8b8b' : '#c84b2e';
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = bn ? '#333' : '#7a2210';
    c.lineWidth = 6;
    c.strokeRect(4, 4, 248, 120);
    // Banda blanca central con 25.000 €
    c.fillStyle = '#f6f4ec';
    c.fillRect(76, 0, 104, 128);
    c.fillStyle = '#181818';
    c.font = '900 26px Arial Black, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('25.000€', 128, 64);
    const tex = new T.CanvasTexture(cv);
    tex.needsUpdate = true;
    return tex;
  }

  function makeGoldLogoCanvas(line1, line2) {
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 512;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 1024, 512);

    const draw3D = (txt, x, y, font, depth) => {
      c.font = font;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let d = depth; d >= 1; d--) {
        c.fillStyle = d === depth ? '#241200' : (d > depth * 0.45 ? '#6e3e05' : '#b87812');
        c.fillText(txt, x + d * 1.1, y + d * 1.5);
      }
      const g = c.createLinearGradient(0, y - 90, 0, y + 90);
      g.addColorStop(0, '#fffef6');
      g.addColorStop(0.38, '#fff2c2');
      g.addColorStop(0.5, '#f2b82e');
      g.addColorStop(0.82, '#ffe078');
      g.addColorStop(1, '#b87408');
      c.fillStyle = g;
      c.fillText(txt, x, y);
      c.lineWidth = 6;
      c.strokeStyle = '#5c3202';
      c.strokeText(txt, x, y);
    };

    if (line1) draw3D(line1, 512, 165, '900 124px "Arial Black", Impact, sans-serif', 11);
    if (line2) {
      draw3D(line2, 512, 345, '900 202px "Arial Black", Impact, sans-serif', 15);
      // Aro metálico dorado en la Ó
      c.strokeStyle = 'rgba(255,230,140,0.9)';
      c.lineWidth = 8;
      c.beginPath();
      c.arc(722, 342, 66, 0, Math.PI * 2);
      c.stroke();
    }
    return cv;
  }

  function createCabeceraEngine() {
    const T = window.__T;
    if (!T) return null;

    let wrap = document.getElementById('aumCab3D');
    if (wrap) wrap.remove();
    wrap = document.createElement('div');
    wrap.id = 'aumCab3D';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99980;background:#000;overflow:hidden;display:none';
    wrap.innerHTML =
      '<canvas id="aumCabCanvas" style="width:100%;height:100%;display:block"></canvas>' +
      '<div id="aumCabCctv" style="position:absolute;inset:0;pointer-events:none;display:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 4px)">' +
        '<div style="position:absolute;left:18px;top:14px;color:#fff;font:700 13px monospace;letter-spacing:1.5px;text-shadow:0 1px 4px #000"><span style="color:#ff2a2a">● REC</span> CAM-04 · CÁMARA ACORAZADA</div>' +
        '<div style="position:absolute;right:18px;top:14px;color:#ddd;font:700 13px monospace;text-shadow:0 1px 4px #000">1.000.000 € · SEGURIDAD MÁX.</div>' +
      '</div>' +
      '<div id="aumCabFlash" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .12s"></div>' +
      '<button id="aumCabSkip" type="button" style="position:absolute;left:16px;bottom:16px;z-index:5;padding:9px 18px;border-radius:999px;border:2px solid #ffe078;background:rgba(6,16,56,.82);color:#fff;font:900 14px Arial,sans-serif;cursor:pointer;letter-spacing:.5px">⏭ Saltar</button>';
    document.body.appendChild(wrap);

    const canvas = wrap.querySelector('#aumCabCanvas');
    const cctvEl = wrap.querySelector('#aumCabCctv');
    const flashEl = wrap.querySelector('#aumCabFlash');
    const skipBtn = wrap.querySelector('#aumCabSkip');

    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    const camera = new T.PerspectiveCamera(52, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 120);

    function resize() {
      const w = window.innerWidth, h = Math.max(1, window.innerHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    // ===== ESCENA 1 (0–6.2s): B/N Nave + Furgón blindado + Maletín de 25.000 € =====
    const sc1 = new T.Scene();
    sc1.background = new T.Color(0x050505);
    sc1.fog = new T.Fog(0x050505, 10, 32);
    sc1.add(new T.AmbientLight(0xd8d8d8, 0.7));
    const s1Key = new T.DirectionalLight(0xffffff, 1.6);
    s1Key.position.set(4, 10, 6);
    sc1.add(s1Key);

    // Suelo de nave oscura
    const gFloor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshStandardMaterial({ color: 0x161616, roughness: 0.35, metalness: 0.4 }));
    gFloor.rotation.x = -Math.PI / 2;
    sc1.add(gFloor);

    // Filas de tubos fluorescentes en el techo (plano_01..03)
    const tubeMat = new T.MeshBasicMaterial({ color: 0xffffff });
    for (let rz = -12; rz <= 8; rz += 3.2) {
      for (let rx = -6; rx <= 6; rx += 4) {
        const tube = new T.Mesh(new T.BoxGeometry(1.7, 0.08, 0.14), tubeMat);
        tube.position.set(rx, 5.8, rz);
        sc1.add(tube);
      }
    }

    // Furgón blindado blanco 3D (B/N)
    const van = new T.Group();
    const vanWhite = new T.MeshStandardMaterial({ color: 0xe6e6e6, roughness: 0.35, metalness: 0.25 });
    const vanDark = new T.MeshStandardMaterial({ color: 0x181818, roughness: 0.5 });
    const vanBody = new T.Mesh(new T.BoxGeometry(2.3, 1.9, 4.8), vanWhite);
    vanBody.position.set(0, 1.35, 0);
    van.add(vanBody);
    const vanCab = new T.Mesh(new T.BoxGeometry(2.15, 1.35, 1.6), vanWhite);
    vanCab.position.set(0, 1.05, 2.95);
    van.add(vanCab);
    const vanWind = new T.Mesh(new T.BoxGeometry(1.9, 0.65, 0.1), vanDark);
    vanWind.position.set(0, 1.38, 3.74);
    vanWind.rotation.x = -0.22;
    van.add(vanWind);
    [-1.12, 1.12].forEach(wx => {
      [-1.5, 2.3].forEach(wz => {
        const w = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.32, 16), vanDark);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.46, wz);
        van.add(w);
      });
    });
    // Faros encendidos
    [-0.72, 0.72].forEach(hx => {
      const hl = new T.Mesh(new T.BoxGeometry(0.35, 0.2, 0.08), tubeMat);
      hl.position.set(hx, 0.85, 3.76);
      van.add(hl);
    });
    van.position.set(0.8, 0, -1.5);
    van.rotation.y = -0.45;
    sc1.add(van);

    // Maletín metálico 3D abriéndose con 12 fajos de 25.000 € (plano_04..05, B/N)
    const caseGrp = new T.Group();
    caseGrp.position.set(0, 1.1, 14);
    const caseMetal = new T.MeshStandardMaterial({ color: 0xc8c8c8, metalness: 0.85, roughness: 0.25 });
    const caseBase = new T.Mesh(new T.BoxGeometry(2.6, 0.38, 1.85), caseMetal);
    caseGrp.add(caseBase);
    const lidPivot = new T.Group();
    lidPivot.position.set(0, 0.19, -0.92);
    const caseLid = new T.Mesh(new T.BoxGeometry(2.6, 0.18, 1.85), caseMetal);
    caseLid.position.set(0, 0.09, 0.92);
    lidPivot.add(caseLid);
    caseGrp.add(lidPivot);

    const bnFajoTex = makeFajoTexture(T, true);
    const bnFajoMat = new T.MeshStandardMaterial({ map: bnFajoTex, roughness: 0.4 });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const st = new T.Mesh(new T.BoxGeometry(0.54, 0.22, 0.48), bnFajoMat);
        st.position.set(-0.86 + c * 0.57, 0.24, -0.52 + r * 0.52);
        caseGrp.add(st);
      }
    }
    // Rejas de cámara acorazada detrás
    for (let bx = -3; bx <= 3; bx += 0.65) {
      const bar = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 6, 8), caseMetal);
      bar.position.set(bx, 2.2, 11.2);
      sc1.add(bar);
    }
    sc1.add(caseGrp);

    // ===== ESCENA 2 (6.2–10.2s): Transición Neón 3D Geométrica (plano_19..21) =====
    const sc2 = new T.Scene();
    sc2.background = new T.Color(0x050214);
    sc2.add(new T.AmbientLight(0xffffff, 1.1));

    const neonRoot = new T.Group();
    sc2.add(neonRoot);
    const neonColors = [0x00e5ff, 0xff18c8, 0x7b38ff, 0x00b8ff, 0xff40a8];
    const neonRings = [];
    for (let i = 0; i < 6; i++) {
      const r = 1.6 + i * 0.62;
      const arc = new T.Mesh(
        new T.TorusGeometry(r, 0.075, 10, 64, Math.PI * (1.2 + (i % 2) * 0.45)),
        new T.MeshBasicMaterial({ color: neonColors[i % neonColors.length] })
      );
      arc.position.z = -i * 0.35;
      neonRoot.add(arc);
      neonRings.push(arc);
    }
    // Radios de rueda acorazada de neón magenta
    const spokes = new T.Group();
    for (let k = 0; k < 4; k++) {
      const sp = new T.Mesh(new T.BoxGeometry(0.22, 5.4, 0.14), new T.MeshBasicMaterial({ color: 0xff28d0 }));
      sp.rotation.z = (k * Math.PI) / 4;
      spokes.add(sp);
    }
    spokes.position.z = -1.4; neonRoot.add(spokes);

    // Maletín transparente lleno de fajos de color en el centro del vórtice
    const colFajoTex = makeFajoTexture(T, false);
    const colFajoMat = new T.MeshStandardMaterial({ map: colFajoTex, roughness: 0.4 });
    const vortexCase = new T.Group();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const st = new T.Mesh(new T.BoxGeometry(0.38, 0.18, 0.28), colFajoMat);
        st.position.set(-0.62 + c * 0.41, -0.34 + r * 0.34, 0);
        vortexCase.add(st);
      }
    }
    const vcBox = new T.Mesh(new T.BoxGeometry(1.82, 1.15, 0.42), new T.MeshBasicMaterial(Object.assign({ wireframe: true }, { color: 0xffe488 })));
    vortexCase.add(vcBox);
    neonRoot.add(vortexCase);

    // Letras 3D volando en el vórtice
    const logoTexV = new T.CanvasTexture(makeGoldLogoCanvas('ATRAPA UN', 'MILLÓN'));
    const logoPlaneV = new T.Mesh(
      new T.PlaneGeometry(5.6, 2.8),
      new T.MeshBasicMaterial({ map: logoTexV, transparent: true })
    );
    logoPlaneV.position.z = 1.2;
    neonRoot.add(logoPlaneV);

    // ===== ESCENA 3 (10.2–14.2s): Logo 3D Dorado Metálico sobre Maletín Transparente (plano_22..24) =====
    const sc3 = new T.Scene();
    sc3.background = new T.Color(0xeaf2fc);
    sc3.add(new T.AmbientLight(0xffffff, 1.0));
    const s3Key = new T.DirectionalLight(0xfff6dc, 1.8);
    s3Key.position.set(4, 6, 8);
    sc3.add(s3Key);
    const s3Rim = new T.DirectionalLight(0x88c8ff, 1.1);
    s3Rim.position.set(-5, -3, 5);
    sc3.add(s3Rim);

    const logoHero = new T.Group();
    sc3.add(logoHero);

    // Placa/maletín acrílico transparente con marco dorado y 24 fajos de 25.000 € reales en 3D
    const frameMat = new T.MeshStandardMaterial({ color: 0xd8b24c, metalness: 0.85, roughness: 0.22 });
    const glassMat = new T.MeshStandardMaterial({ color: 0xdaf0ff, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.2 });
    const backPlate = new T.Mesh(new T.BoxGeometry(5.2, 3.05, 0.56), glassMat);
    logoHero.add(backPlate);

    // Marco metálico dorado biselado del maletín
    const fTop = new T.Mesh(new T.BoxGeometry(5.32, 0.14, 0.62), frameMat); fTop.position.y = 1.54; logoHero.add(fTop);
    const fBot = new T.Mesh(new T.BoxGeometry(5.32, 0.14, 0.62), frameMat); fBot.position.y = -1.54; logoHero.add(fBot);
    const fL = new T.Mesh(new T.BoxGeometry(0.14, 3.2, 0.62), frameMat); fL.position.x = -2.62; logoHero.add(fL);
    const fR = new T.Mesh(new T.BoxGeometry(0.14, 3.2, 0.62), frameMat); fR.position.x = 2.62; logoHero.add(fR);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const st = new T.Mesh(new T.BoxGeometry(0.74, 0.62, 0.36), colFajoMat);
        st.position.set(-1.98 + c * 0.79, -1.04 + r * 0.69, -0.02);
        logoHero.add(st);
      }
    }

    // Logo 3D dorado metálico en relieve multi-capa (extrusión real visible al orbitar la cámara)
    const goldTex = new T.CanvasTexture(makeGoldLogoCanvas('ATRAPA UN', 'MILLÓN'));
    for (let layer = 0; layer < 8; layer++) {
      const m = new T.Mesh(
        new T.PlaneGeometry(5.6, 2.8),
        new T.MeshBasicMaterial({
          map: goldTex,
          transparent: true,
          color: layer === 7 ? 0xffffff : (layer > 3 ? 0xc89220 : 0x6c4206)
        })
      );
      m.position.z = 0.34 + layer * 0.045;
      logoHero.add(m);
    }

    // Destello dorado que cruza el logo
    const glint = new T.Mesh(
      new T.PlaneGeometry(0.28, 3.5),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, blending: T.AdditiveBlending })
    );
    glint.rotation.z = -0.35;
    glint.position.z = 0.78;
    logoHero.add(glint);

    // ===== TRAMO FINAL (13.8–23.0s): BARRIDO REAL EN EL PLATÓ 3D EN VIVO DEL JUEGO =====
    let studioEntered = false;
    let savedMenuHidden = true;
    let savedOverlayHidden = true;
    let savedCamMode = null;

    function lerp(a, b, t) { return a + (b - a) * t; }
    function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
    function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

    function setLiveStudioCam(pos, look) {
      const A = window.__aum;
      if (!A) return;
      if (A.cam) {
        A.cam.mode = 'show';
        if (A.cam.pos) A.cam.pos.set(pos[0], pos[1], pos[2]);
        if (A.cam.tPos) A.cam.tPos.set(pos[0], pos[1], pos[2]);
        if (A.cam.look) A.cam.look.set(look[0], look[1], look[2]);
        if (A.cam.tLook) A.cam.tLook.set(look[0], look[1], look[2]);
      }
      if (A.camera) {
        A.camera.position.set(pos[0], pos[1], pos[2]);
        A.camera.lookAt(look[0], look[1], look[2]);
      }
    }

    function enterLiveStudio(p) {
      const A = window.__aum;
      if (!studioEntered) {
        studioEntered = true;
        if (window.__aumV2Plato && window.__aumV2Plato.dropElevator) {
          window.__aumV2Plato.dropElevator();
        }
        if (A && A.host && A.host.userData) A.host.userData.mood = 'point';
        if (A && A.pair && A.pair[0] && A.pair[0].userData) A.pair[0].userData.mood = 'cheer';
        if (A && A.pair && A.pair[1] && A.pair[1].userData) A.pair[1].userData.mood = 'idle';
        if (A && A.scr) { A.scr.mode = 'logo'; if (A.drawScreen) A.drawScreen(); }
      }
      // Transparencia total del overlay para enseñar el plató 3D REAL del juego
      wrap.style.background = 'transparent';
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';

      // Barrido de grúa televisivo en 3 tramos sobre el plató 3D real del juego
      let pos, look;
      if (p < 0.30) {
        // Tramo A: Ascensor transparente real bajando el 1.000.000 € hacia la mesa
        const q = smooth(p / 0.30);
        pos  = lerp3([-5.8, 5.1, 6.2], [-2.6, 1.75, 11.4], q);
        look = lerp3([-4.2, 3.3, 0.7], [-0.4, 0.85, -1.0], q);
      } else if (p < 0.72) {
        // Tramo B: Gran plano grúa frontal del plató de 2 niveles (pantallón, 4 trampillas, foso cristal, 2 guardias, escaleras neón)
        const q = smooth((p - 0.30) / 0.42);
        if (q < 0.5) {
          const r = smooth(q * 2);
          pos  = lerp3([-2.6, 1.75, 11.4], [0.0, 0.72, 13.8], r);
          look = lerp3([-0.4, 0.85, -1.0], [0.0, 0.55, -1.6], r);
        } else {
          const r = smooth((q - 0.5) * 2);
          pos  = lerp3([0.0, 0.72, 13.8], [3.8, 2.35, 10.2], r);
          look = lerp3([0.0, 0.55, -1.6], [0.0, 1.25, -1.2], r);
        }
      } else {
        // Tramo C: Acercamiento hacia el presentador y la pareja concursante reales en el plató
        const q = smooth((p - 0.72) / 0.28);
        pos  = lerp3([3.8, 2.35, 10.2], [0.15, 1.85, 4.35], q);
        look = lerp3([0.0, 1.25, -1.2], [0.0, 1.32, -0.45], q);
      }
      setLiveStudioCam(pos, look);
    }

    function renderAt(t) {
      flashEl.style.opacity = '0';
      cctvEl.style.display = t < 6.2 ? 'block' : 'none';

      if (t < STUDIO_START) {
        wrap.style.background = '#000';
        canvas.style.opacity = '1';
      }

      if (t < 3.2) {
        // Plano 1: Nave oscura B/N + furgón blindado
        const p = t / 3.2;
        camera.position.set(-4.2 + p * 2.2, 4.6 - p * 1.1, 6.2 - p * 2.1);
        camera.lookAt(0.6, 1.3, -1.2);
        van.position.z = -2.2 + p * 1.4;
        renderer.render(sc1, camera);
      } else if (t < 6.2) {
        // Plano 2: Maletín metálico abriéndose con fajos de 25.000 €
        const p = (t - 3.2) / 3.0;
        lidPivot.rotation.x = -Math.min(1, p * 1.35) * 1.65;
        camera.position.set(1.6 - p * 1.4, 3.0 - p * 0.6, 16.4 - p * 1.1);
        camera.lookAt(0, 1.25, 14.0);
        if (p > 0.85) flashEl.style.opacity = String((p - 0.85) / 0.15);
        renderer.render(sc1, camera);
      } else if (t < 10.0) {
        // Plano 3: Transición neón 3D geométrica (a color)
        const p = (t - 6.2) / 3.8;
        if (p < 0.08) flashEl.style.opacity = String(1 - p / 0.08);
        neonRings.forEach((r, idx) => { r.rotation.z = t * (idx % 2 ? 1.8 : -1.5) + idx; });
        spokes.rotation.z = -t * 1.2;
        vortexCase.rotation.y = p * Math.PI * 2.2;
        vortexCase.rotation.x = Math.sin(p * Math.PI) * 0.35;
        const sc = 0.35 + Math.min(1, p * 1.3) * 0.85;
        logoPlaneV.scale.setScalar(sc);
        logoPlaneV.position.z = -2.5 + p * 4.2;
        camera.position.set(Math.sin(p * 3) * 0.8, Math.cos(p * 2) * 0.4, 7.2 - p * 2.2);
        camera.lookAt(0, 0, 0);
        renderer.render(sc2, camera);
      } else if (t < STUDIO_START) {
        // Plano 4: Logo 3D dorado metálico sobre maletín transparente lleno de euros
        const p = (t - 10.0) / (STUDIO_START - 10.0);
        const ang = -0.42 + p * 0.84;
        logoHero.rotation.y = ang * 0.55;
        logoHero.rotation.x = -0.16 + p * 0.18;
        glint.position.x = -4.2 + p * 8.4;
        camera.position.set(Math.sin(ang) * 1.6, 0.4 - p * 0.2, 7.4 - p * 1.5);
        camera.lookAt(0, 0, 0);
        if (p > 0.90) flashEl.style.opacity = String((p - 0.90) / 0.10);
        renderer.render(sc3, camera);
      } else {
        // Plano 5: Barrido REAL dentro del propio plató 3D en vivo del juego
        const p = Math.min(1, (t - STUDIO_START) / (TOTAL_DUR - STUDIO_START));
        if (p < 0.06) flashEl.style.opacity = String(1 - p / 0.06);
        enterLiveStudio(p);
      }
    }

    let running = false;
    let rafId = 0;
    let startMs = 0;
    let resolver = null;
    let cabAudio = null;

    function hideUiForCabecera() {
      const m = document.getElementById('menu');
      const o = document.getElementById('overlay');
      savedMenuHidden = !m || m.classList.contains('hidden');
      savedOverlayHidden = !o || o.classList.contains('hidden');
      if (m) m.classList.add('hidden');
      if (o) o.classList.add('hidden');
      if (window.__aum && window.__aum.cam) savedCamMode = window.__aum.cam.mode;
    }

    function restoreUiAfterCabecera() {
      const m = document.getElementById('menu');
      const o = document.getElementById('overlay');
      if (m && !savedMenuHidden) m.classList.remove('hidden');
      if (o && !savedOverlayHidden) o.classList.remove('hidden');
      if (window.__aum && window.__aum.cam && savedCamMode) {
        window.__aum.cam.mode = savedCamMode;
      }
      if (window.__aum && window.__aum.host && window.__aum.host.userData) window.__aum.host.userData.mood = 'idle';
      if (window.__aum && window.__aum.pair) {
        window.__aum.pair.forEach(p => { if (p && p.userData) p.userData.mood = 'idle'; });
      }
    }

    function stop() {
      if (!running) return;
      running = false;
      studioEntered = false;
      cancelAnimationFrame(rafId);
      wrap.style.display = 'none';
      wrap.style.background = '#000';
      canvas.style.opacity = '1';
      if (cabAudio) {
        try { cabAudio.pause(); cabAudio.currentTime = 0; } catch (e) {}
      }
      restoreUiAfterCabecera();
      if (resolver) { const r = resolver; resolver = null; r(); }
    }

    skipBtn.onclick = (e) => { e.stopPropagation(); stop(); };

    function play(opts) {
      opts = opts || {};
      if (running) stop();
      running = true;
      studioEntered = false;
      hideUiForCabecera();
      wrap.style.display = 'block';
      wrap.style.background = '#000';
      canvas.style.opacity = '1';
      resize();
      startMs = performance.now();

      // Audio oficial abertura.mp3 (respetando mute)
      if (!opts.silent && !(window.__audio && window.__audio.muted)) {
        try {
          if (window.__audio && window.__audio.stopAll) window.__audio.stopAll();
          cabAudio = new Audio('assets/snd/abertura.mp3');
          cabAudio.volume = 0.85;
          cabAudio.play().catch(() => {});
        } catch (e) {}
      }

      return new Promise((resolve) => {
        resolver = resolve;
        function loop(now) {
          if (!running) return;
          const elapsed = (now - startMs) / 1000;
          if (elapsed >= TOTAL_DUR) {
            stop();
            return;
          }
          renderAt(elapsed);
          rafId = requestAnimationFrame(loop);
        }
        rafId = requestAnimationFrame(loop);
      });
    }

    function seek(sec) {
      if (sec >= STUDIO_START) {
        const m = document.getElementById('menu');
        const o = document.getElementById('overlay');
        if (m) m.classList.add('hidden');
        if (o) o.classList.add('hidden');
      }
      wrap.style.display = 'block';
      resize();
      renderAt(Math.max(0, Math.min(TOTAL_DUR - 0.05, sec)));
    }

    return { play, stop, seek, get running() { return running; }, duration: TOTAL_DUR, studioStart: STUDIO_START };
  }

  function boot() {
    if (!window.__T || !window.__aum) {
      setTimeout(boot, 160);
      return;
    }
    if (window.__aumCabecera3D) return;
    const eng = createCabeceraEngine();
    if (!eng) return;
    window.__aumCabecera3D = eng;

    // Enlazamos con openingTitles del juego (salvo si el usuario desactiva cabecera en Opciones)
    const origOpen = window.__aum.openingTitles;
    window.__aum.openingTitles = async function (n, e) {
      if (window.__mcSust) return;
      if (localStorage.getItem('aum_v2_no_intro') === '1') {
        return origOpen ? origOpen.apply(this, arguments) : undefined;
      }
      await eng.play();
    };
  }

  if (document.readyState === 'complete') setTimeout(boot, 300);
  else window.addEventListener('load', () => setTimeout(boot, 300));
})();
