/* Atrapa un Millón v2.0 — Plató 3D Oficial Antena 3
   Fiel a la foto y vídeo oficiales:
   - Pantalla central gigante trapezoidal con marco LED azul/morado y logo dorado oficial
   - Mesa semicircular elevada sobre suelo de cristal con 4 trampillas azul luminoso
   - Nivel inferior bajo el cristal: embudo/foso de cristal iluminado con base blanca brillante,
     dos guardias de seguridad de traje negro y escaleras iluminadas en neón azul/magenta
   - Ascensor transparente del millón a la izquierda bajando el cubo de fajos de 25.000 €
   - Gradas en semicírculo con barandillas blancas curvas, aros luminosos en techo y haces de luz */
(function () {
  'use strict';

  function boot() {
    const T = window.__T;
    const A = window.__aum;
    if (!T || !A || !A.S || !A.S.scene) {
      setTimeout(boot, 120);
      return;
    }
    if (window.__aumV2Plato) return;

    const S = A.S;
    const scene = S.scene;
    const V2 = {
      group: new T.Group(),
      elevatorCar: null,
      elevatorY: 4.8,
      elevatorTargetY: 1.35,
      elevatorPhase: 0,
      guards: [],
      beams: [],
      neonStrips: [],
      ceilRings: [],
      funnelGlow: null,
      trapGlows: [],
      setElevator(y) { this.elevatorTargetY = y; },
      dropElevator() { this.elevatorY = 6.2; this.elevatorTargetY = 1.35; }
    };
    V2.group.name = 'AUM_V2_PLATO';
    scene.add(V2.group);

    // 1. Atmósfera e iluminación televisiva azul profundo (en lugar de casi negro)
    scene.background = new T.Color(0x060f30);
    if (scene.fog) {
      scene.fog.color.setHex(0x060f30);
      scene.fog.near = 26;
      scene.fog.far = 58;
    }
    const hemiV2 = new T.HemisphereLight(0x88c8ff, 0x26145a, 1.15);
    V2.group.add(hemiV2);
    const fillFront = new T.DirectionalLight(0xcfe8ff, 0.95);
    fillFront.position.set(-4, 7, 10);
    V2.group.add(fillFront);
    const rimMagenta = new T.PointLight(0xc838ff, 22, 24, 1.4);
    rimMagenta.position.set(0, 7.5, -5.5);
    V2.group.add(rimMagenta);
    const pitWhite = new T.PointLight(0xd8f4ff, 52, 20, 1.1);
    pitWhite.position.set(0, -2.5, 2.6);
    V2.group.add(pitWhite);
    const guardLight = new T.DirectionalLight(0xc8e4ff, 1.3);
    guardLight.position.set(0, -1.0, 9.5);
    V2.group.add(guardLight);

    // 2. Suelo de cristal del plató superior + bordes neón azul eléctrico
    if (S.reflector) S.reflector.visible = false;
    if (S.floor && S.floor.material) {
      S.floor.material.color.setHex(0x0d1c48);
      S.floor.material.transparent = true;
      S.floor.material.opacity = 0.30;
      S.floor.material.depthWrite = false;
      S.floor.material.needsUpdate = true;
    }
    if (S.floorLines && S.floorLines.material) S.floorLines.material.color.setHex(0x38c8ff);
    if (S.ring2 && S.ring2.material) S.ring2.material.color.setHex(0xe8f6ff);
    if (S.edgeMat) S.edgeMat.color.setHex(0x28c8ff);

    // Anillo exterior luminoso azul-cian en el borde de la plataforma elevada
    const deckRimMat = new T.MeshBasicMaterial({ color: 0x26b8ff });
    const deckRim1 = new T.Mesh(new T.TorusGeometry(4.42, 0.045, 8, 96), deckRimMat);
    deckRim1.rotation.x = Math.PI / 2;
    deckRim1.position.y = 0.03;
    V2.group.add(deckRim1);

    const deckRim2 = new T.Mesh(new T.TorusGeometry(7.22, 0.055, 8, 96), new T.MeshBasicMaterial({ color: 0x8050ff }));
    deckRim2.rotation.x = Math.PI / 2;
    deckRim2.position.y = 0.04;
    V2.group.add(deckRim2);

    // Panel de cristal circular translucido sobre el foso central para dejar ver el nivel inferior
    const glassDeck = new T.Mesh(
      new T.RingGeometry(1.55, 4.35, 64),
      new T.MeshBasicMaterial({ color: 0x60c8ff, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })
    );
    glassDeck.rotation.x = -Math.PI / 2;
    glassDeck.position.y = -0.02;
    V2.group.add(glassDeck);

    // 3. Las 4 trampillas azul luminoso (igual que el vídeo oficial)
    if (S.doors && S.doors.length) {
      S.doors.forEach((d, idx) => {
        if (d.mat) {
          d.mat.color.setHex(0x2ad4ff);
          if (d.mat.emissive) {
            d.mat.emissive.setHex(0x00a8ff);
            d.mat.emissiveIntensity = 1.15;
          }
          d.mat.needsUpdate = true;
        }
        // Marco luminoso azul-blanco alrededor de cada trampilla
        const border = new T.Mesh(
          new T.BoxGeometry(0.96, 0.055, 0.96),
          new T.MeshBasicMaterial({ color: 0x7ae8ff, wireframe: false, transparent: true, opacity: 0.35 })
        );
        border.position.set(0, 0.015, 0.45);
        d.pivot.add(border);
        V2.trapGlows.push({ door: d, border, idx });
      });
    }

    // 4. NIVEL INFERIOR BAJO EL SUELO DE CRISTAL (fiel a foto_plato_oficial_aum.jpg)
    const pitY = S.pitY || -4.2;

    // Base circular blanca muy luminosa en el fondo del foso
    const pitWhiteFloor = new T.Mesh(
      new T.CircleGeometry(3.6, 48),
      new T.MeshBasicMaterial({ color: 0xdff4ff })
    );
    pitWhiteFloor.rotation.x = -Math.PI / 2;
    pitWhiteFloor.position.set(0, pitY + 0.03, 0.6);
    V2.group.add(pitWhiteFloor);

    // Anillo azul neón rodeando la base blanca del foso
    const pitFloorRing = new T.Mesh(
      new T.TorusGeometry(3.62, 0.07, 8, 64),
      new T.MeshBasicMaterial({ color: 0x2a88ff })
    );
    pitFloorRing.rotation.x = Math.PI / 2;
    pitFloorRing.position.set(0, pitY + 0.06, 0.6);
    V2.group.add(pitFloorRing);

    // Pedestal central octagonal blanco brillante donde cae el dinero
    const chuteBase = new T.Mesh(
      new T.CylinderGeometry(0.72, 0.82, 0.42, 8),
      new T.MeshBasicMaterial({ color: 0xffffff })
    );
    chuteBase.position.set(0, pitY + 0.22, 0.8);
    V2.group.add(chuteBase);
    V2.funnelGlow = chuteBase;

    // Embudo / tolva de cristal facetado iluminado desde la mesa hasta la base blanca
    const funnelGlass = new T.Mesh(
      new T.CylinderGeometry(2.15, 0.72, 3.1, 8, 1, true),
      new T.MeshBasicMaterial({
        color: 0x8ad8ff,
        transparent: true,
        opacity: 0.26,
        side: T.DoubleSide,
        depthWrite: false
      })
    );
    funnelGlass.position.set(0, pitY + 1.98, 0.8);
    V2.group.add(funnelGlass);

    // Aristas brillantes del embudo de cristal (efecto cristal real de la foto)
    const funnelEdges = new T.Mesh(new T.CylinderGeometry(2.15, 0.72, 3.1, 8, 1, true), new T.MeshBasicMaterial(Object.assign({ wireframe: true }, { color: 0xd0f4ff, transparent: true, opacity: 0.85 })));
    funnelEdges.position.copy(funnelGlass.position);
    V2.group.add(funnelEdges);

    // Dos aros horizontales de cristal en el embudo
    [pitY + 3.45, pitY + 2.35].forEach((yy, k) => {
      const r = k === 0 ? 2.15 : 1.6;
      const ring = new T.Mesh(
        new T.TorusGeometry(r, 0.035, 8, 8),
        new T.MeshBasicMaterial({ color: 0xb8ecff })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, yy, 0.8);
      V2.group.add(ring);
    });

    // 4 columnas metálicas cromadas sosteniendo la plataforma elevada sobre el foso
    const colMat = new T.MeshStandardMaterial({ color: 0x9ab8e8, metalness: 0.8, roughness: 0.22 });
    [[-2.4, 2.3], [2.4, 2.3], [-2.8, -0.6], [2.8, -0.6]].forEach(([cx, cz]) => {
      const col = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, Math.abs(pitY), 12), colMat);
      col.position.set(cx, pitY / 2, cz);
      V2.group.add(col);
      // Tira azul LED en cada columna
      const strip = new T.Mesh(new T.BoxGeometry(0.05, Math.abs(pitY) - 0.3, 0.05), new T.MeshBasicMaterial({ color: 0x3898ff }));
      strip.position.set(cx, pitY / 2, cz + 0.1);
      V2.group.add(strip);
    });

    // Dos guardias de seguridad de traje negro flanqueando el foso (exactamente como la foto)
    function makeSecurityGuard(side) {
      const g = new T.Group();
      const suitMat = new T.MeshStandardMaterial({ color: 0x10131c, roughness: 0.65, metalness: 0.1 });
      const shirtMat = new T.MeshStandardMaterial({ color: 0xe8eef8, roughness: 0.5 });
      const skinMat = new T.MeshStandardMaterial({ color: 0xe0b594, roughness: 0.55 });
      const hairMat = new T.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.8 });
      const shoeMat = new T.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.4 });

      // Piernas
      [-0.12, 0.12].forEach(lx => {
        const leg = new T.Mesh(new T.CylinderGeometry(0.085, 0.072, 0.82, 10), suitMat);
        leg.position.set(lx, 0.44, 0);
        g.add(leg);
        const shoe = new T.Mesh(new T.BoxGeometry(0.12, 0.08, 0.24), shoeMat);
        shoe.position.set(lx, 0.04, 0.04);
        g.add(shoe);
      });
      // Torso ancho de traje negro
      const torso = new T.Mesh(new T.BoxGeometry(0.46, 0.62, 0.24), suitMat);
      torso.position.set(0, 1.15, 0);
      g.add(torso);
      // Camisa blanca en V y corbata negra
      const shirt = new T.Mesh(new T.BoxGeometry(0.14, 0.24, 0.25), shirtMat);
      shirt.position.set(0, 1.32, 0.01);
      g.add(shirt);
      const tie = new T.Mesh(new T.BoxGeometry(0.045, 0.26, 0.26), suitMat);
      tie.position.set(0, 1.28, 0.015);
      g.add(tie);
      // Brazos cruzados / manos delante en postura de seguridad
      [-1, 1].forEach(s => {
        const upper = new T.Mesh(new T.CylinderGeometry(0.068, 0.058, 0.36, 8), suitMat);
        upper.position.set(s * 0.28, 1.24, 0.03);
        upper.rotation.z = s * 0.18;
        upper.rotation.x = -0.25;
        g.add(upper);
        const fore = new T.Mesh(new T.CylinderGeometry(0.055, 0.048, 0.34, 8), suitMat);
        fore.position.set(s * 0.16, 1.0, 0.16);
        fore.rotation.z = -s * 0.85;
        fore.rotation.x = -0.5;
        g.add(fore);
      });
      const hands = new T.Mesh(new T.SphereGeometry(0.065, 8, 8), skinMat);
      hands.scale.set(1.4, 0.8, 1);
      hands.position.set(0, 0.94, 0.21);
      g.add(hands);

      // Cabeza + pinganillo
      const headGroup = new T.Group();
      headGroup.position.set(0, 1.62, 0);
      const neck = new T.Mesh(new T.CylinderGeometry(0.065, 0.075, 0.12, 8), skinMat);
      neck.position.y = -0.1;
      headGroup.add(neck);
      const head = new T.Mesh(new T.SphereGeometry(0.135, 14, 12), skinMat);
      head.scale.set(0.92, 1.08, 0.96);
      headGroup.add(head);
      const hair = new T.Mesh(new T.SphereGeometry(0.138, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
      hair.position.y = 0.025;
      headGroup.add(hair);
      // Gafas/ojos serios + pinganillo plateado
      [-0.045, 0.045].forEach(ex => {
        const eye = new T.Mesh(new T.SphereGeometry(0.015, 6, 6), suitMat);
        eye.position.set(ex, 0.01, 0.125);
        headGroup.add(eye);
      });
      const earpiece = new T.Mesh(new T.BoxGeometry(0.02, 0.06, 0.02), new T.MeshBasicMaterial({ color: 0x80d0ff }));
      earpiece.position.set(side * 0.13, -0.02, 0.01);
      headGroup.add(earpiece);

      g.add(headGroup);
      g.userData.head = headGroup;
      g.userData.phase = side > 0 ? 1.5 : 0;
      g.position.set(side * 3.1, pitY, 3.6);
      g.rotation.y = -side * 0.22;
      g.scale.setScalar(1.06);
      return g;
    }

    const guardL = makeSecurityGuard(-1);
    const guardR = makeSecurityGuard(1);
    V2.group.add(guardL, guardR);
    V2.guards.push(guardL, guardR);

    // Escaleras iluminadas en neón azul y magenta a ambos lados del nivel inferior y fondo
    const blueLedMat = new T.MeshBasicMaterial({ color: 0x2a78ff });
    const magLedMat = new T.MeshBasicMaterial({ color: 0xd828ff });
    const stepBodyMat = new T.MeshStandardMaterial({ color: 0x10183a, roughness: 0.55 });
    for (let side of [-1, 1]) {
      for (let st = 0; st < 11; st++) {
        const yy = pitY + 0.28 + st * 0.34;
        const xx = side * (4.15 + st * 0.22);
        const zz = 1.6 - st * 0.28;
        const step = new T.Mesh(new T.BoxGeometry(1.7, 0.14, 0.42), stepBodyMat);
        step.position.set(xx, yy, zz);
        step.rotation.y = -side * 0.32;
        V2.group.add(step);
        const led = new T.Mesh(new T.BoxGeometry(1.72, 0.045, 0.04), st % 2 === 0 ? blueLedMat : magLedMat);
        led.position.set(xx, yy + 0.04, zz + 0.21);
        led.rotation.y = -side * 0.32;
        V2.group.add(led);
        V2.neonStrips.push(led);
      }
      // Tiras LED horizontales azul/morado tras la mesa (fondo de la foto)
      for (let row = 0; row < 8; row++) {
        const yy = 0.25 + row * 0.32;
        const arc = new T.Mesh(
          new T.TorusGeometry(8.2, 0.032, 6, 32, 0.9),
          row % 2 === 0 ? blueLedMat : magLedMat
        );
        arc.rotation.x = Math.PI / 2;
        arc.rotation.z = side < 0 ? -Math.PI * 0.85 : -Math.PI * 0.15 - 0.9;
        arc.position.y = yy;
        V2.group.add(arc);
      }
    }

    // 5. ASCENSOR TRANSPARENTE DEL MILLÓN (a la izquierda de la mesa, como en plano_24..33)
    const elevGroup = new T.Group();
    elevGroup.position.set(-4.95, 0, 0.65);
    V2.group.add(elevGroup);

    // Raíles verticales metálicos + tiras LED cian
    const railMat = new T.MeshStandardMaterial({ color: 0xb8d0ee, metalness: 0.85, roughness: 0.2 });
    [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]].forEach(([rx, rz]) => {
      const rail = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 9.8, 8), railMat);
      rail.position.set(rx, 4.8, rz);
      elevGroup.add(rail);
    });
    [-0.78, 0.78].forEach(rx => {
      const led = new T.Mesh(new T.BoxGeometry(0.035, 9.6, 0.035), new T.MeshBasicMaterial({ color: 0x38d0ff }));
      led.position.set(rx, 4.8, 0.82);
      elevGroup.add(led);
    });

    // Tubo de cristal transparente del ascensor
    const shaftGlass = new T.Mesh(
      new T.BoxGeometry(1.56, 9.6, 1.56),
      new T.MeshBasicMaterial({ color: 0x80d4ff, transparent: true, opacity: 0.11, side: T.DoubleSide, depthWrite: false })
    );
    shaftGlass.position.y = 4.8;
    elevGroup.add(shaftGlass);

    // Cabina / plataforma móvil del ascensor con el cubo de 1.000.000 € (fajos de 25.000 €)
    const car = new T.Group();
    car.position.y = V2.elevatorTargetY;
    const plat = new T.Mesh(new T.BoxGeometry(1.42, 0.12, 1.42), railMat);
    car.add(plat);
    const platGlow = new T.Mesh(new T.BoxGeometry(1.46, 0.05, 1.46), new T.MeshBasicMaterial({ color: 0x32d4ff }));
    platGlow.position.y = -0.04;
    car.add(platGlow);

    // Cubo de 40 fajos de 25.000 € (pilas ordenadas rojo-naranja con banda blanca de 25.000 €)
    const fajoBodyMat = new T.MeshStandardMaterial({ color: 0xd6683a, roughness: 0.55 });
    const fajoBandMat = new T.MeshBasicMaterial({ color: 0xf6f2e8 });
    for (let layer = 0; layer < 4; layer++) {
      for (let gx = 0; gx < 3; gx++) {
        for (let gz = 0; gz < 3; gz++) {
          const stack = new T.Mesh(new T.BoxGeometry(0.28, 0.13, 0.18), fajoBodyMat);
          stack.position.set(-0.34 + gx * 0.34, 0.13 + layer * 0.145, -0.26 + gz * 0.26);
          car.add(stack);
          const band = new T.Mesh(new T.BoxGeometry(0.08, 0.135, 0.186), fajoBandMat);
          band.position.copy(stack.position);
          car.add(band);
        }
      }
    }
    // Caja acrílica transparente protegiendo el millón
    const acrylic = new T.Mesh(new T.BoxGeometry(1.16, 0.72, 0.96), new T.MeshBasicMaterial(Object.assign({ wireframe: true }, { color: 0xdaf6ff })));
    acrylic.position.y = 0.42;
    car.add(acrylic);
    elevGroup.add(car);
    V2.elevatorCar = car;

    // 6. GRADAS CON BARANDILLAS BLANCAS CURVAS + AROS LUMINOSOS EN TECHO + HACES DE LUZ
    if (S.tierMats && S.tierMats.length) {
      S.tierMats.forEach(m => m.color.setHex(0xf2f8ff));
    }
    // Bandas blancas curvas luminosas en los balcones de las gradas izquierda y derecha (como la foto)
    const fasciaWhite = new T.MeshBasicMaterial({ color: 0xf4f9ff });
    const fasciaBlue = new T.MeshBasicMaterial({ color: 0x3b88ff });
    [[0.22, 1.18], [Math.PI - 1.18, Math.PI - 0.22]].forEach(([a0, a1]) => {
      const band = new T.Mesh(new T.CylinderGeometry(9.12, 9.12, 0.55, 36, 1, true, Math.PI / 2 + a0, a1 - a0), fasciaWhite);
      band.position.y = 1.65;
      V2.group.add(band);
      const topRim = new T.Mesh(new T.TorusGeometry(9.12, 0.04, 6, 40, a1 - a0), fasciaBlue);
      topRim.rotation.set(-Math.PI / 2, 0, a0);
      topRim.position.y = 1.95;
      V2.group.add(topRim);
    });

    // Aros luminosos en el techo (blanco brillante + azul + magenta)
    const ceilSpecs = [
      { r: 5.8, y: 9.7, color: 0xffffff, tube: 0.11 },
      { r: 7.4, y: 9.9, color: 0x3898ff, tube: 0.09 },
      { r: 9.2, y: 10.1, color: 0xd838ff, tube: 0.08 },
      { r: 11.6, y: 10.0, color: 0x70c8ff, tube: 0.07 }
    ];
    ceilSpecs.forEach(cs => {
      const ring = new T.Mesh(
        new T.TorusGeometry(cs.r, cs.tube, 8, 84),
        new T.MeshBasicMaterial({ color: cs.color })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = cs.y;
      V2.group.add(ring);
      V2.ceilRings.push(ring);
    });

    // 12 haces de luz volumétricos azul / cian / magenta / blanco cruzando el plató
    const beamColors = [0x38c8ff, 0xffffff, 0x4878ff, 0xd838ff, 0x60e0ff, 0xffffff];
    const beamGeo = new T.ConeGeometry(1.15, 13.5, 12, 1, true);
    beamGeo.translate(0, -6.75, 0);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const pivot = new T.Group();
      pivot.position.set(Math.cos(ang) * 9.8, 10.1, Math.sin(ang) * 9.8 - 1.0);
      const mat = new T.MeshBasicMaterial({
        color: beamColors[i % beamColors.length],
        transparent: true,
        opacity: 0.11,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending
      });
      const cone = new T.Mesh(beamGeo, mat);
      pivot.add(cone);
      pivot.rotation.z = Math.cos(ang) * 0.42;
      pivot.rotation.x = -Math.sin(ang) * 0.36;
      V2.group.add(pivot);
      V2.beams.push({ pivot, baseZ: pivot.rotation.z, baseX: pivot.rotation.x, phase: i * 0.7 });
    }

    // 7. PANTALLA CENTRAL GIGANTE: Marco LED azul-morado + Logo Dorado Oficial en Canvas HD
    if (S.screenGlow) {
      S.screenGlow.color.setHex(0x6b5bff);
    }
    // Halo interior adicional azul-cian en la pantalla gigante
    if (S.screen) {
      const scrLight = new T.PointLight(0x6898ff, 18, 18, 1.4);
      scrLight.position.set(0, 0, 2.2);
      S.screen.add(scrLight);
    }

    // Mejora del dibujo del logo oficial en la pantalla gigante del plató
    function paintOfficialScreenLogo(ctx, W, H, sub) {
      ctx.save();
      // Fondo luminoso blanco-azulado de estudio con marco metálico y cámara acorazada de billetes rojos/dorados
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#c7e4ff');
      bg.addColorStop(0.22, '#f2f8ff');
      bg.addColorStop(0.5, '#ffffff');
      bg.addColorStop(0.78, '#eef6ff');
      bg.addColorStop(1, '#9fc8ff');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Maletín / escaparate de fajos de 25.000 € detrás del texto (igual que foto_plato_oficial_aum.jpg)
      const vx = W * 0.17, vy = H * 0.06, vw = W * 0.66, vh = H * 0.88;
      ctx.save();
      ctx.fillStyle = '#d4dcea';
      ctx.strokeStyle = '#8aa0c2';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(vx, vy, vw, vh, 24) : ctx.rect(vx, vy, vw, vh);
      ctx.fill();
      ctx.stroke();

      // Filas de fajos rojo/naranja con bandas blancas
      const cols = 8, rows = 4;
      const cw = (vw - 44) / cols, ch = (vh - 44) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const fx = vx + 22 + c * cw + 4;
          const fy = vy + 22 + r * ch + 4;
          const g = ctx.createLinearGradient(fx, fy, fx + cw - 8, fy + ch - 8);
          g.addColorStop(0, '#a82228');
          g.addColorStop(0.5, '#df5c3a');
          g.addColorStop(1, '#7a1218');
          ctx.fillStyle = g;
          ctx.fillRect(fx, fy, cw - 8, ch - 8);
          ctx.fillStyle = 'rgba(255,250,235,0.88)';
          ctx.fillRect(fx + (cw - 8) * 0.36, fy, (cw - 8) * 0.28, ch - 8);
        }
      }
      // Reflejo diagonal de cristal sobre el maletín
      const sheen = ctx.createLinearGradient(vx, vy, vx + vw, vy + vh);
      sheen.addColorStop(0, 'rgba(255,255,255,0.42)');
      sheen.addColorStop(0.45, 'rgba(255,255,255,0.08)');
      sheen.addColorStop(0.55, 'rgba(255,255,255,0.32)');
      sheen.addColorStop(1, 'rgba(255,255,255,0.05)');
      ctx.fillStyle = sheen;
      ctx.fillRect(vx, vy, vw, vh);
      ctx.restore();

      // Texto 3D dorado metálico oficial: "ATRAPA UN" arriba, "MILLÓN" gigante abajo
      const drawGold3D = (text, x, y, font, depth) => {
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Extrusión 3D oscura/dorada
        for (let d = depth; d >= 1; d--) {
          ctx.fillStyle = d === depth ? '#1e1002' : (d > depth * 0.5 ? '#5c3406' : '#9c6210');
          ctx.fillText(text, x + d * 1.1, y + d * 1.4);
        }
        // Cara principal metálica blanca-dorada
        const tg = ctx.createLinearGradient(0, y - 80, 0, y + 80);
        tg.addColorStop(0, '#fffdf4');
        tg.addColorStop(0.42, '#fff5d4');
        tg.addColorStop(0.52, '#f5c242');
        tg.addColorStop(0.85, '#ffe588');
        tg.addColorStop(1, '#c88412');
        ctx.fillStyle = tg;
        ctx.fillText(text, x, y);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#6c3e04';
        ctx.strokeText(text, x, y);
      };

      const f1 = Math.round(H * 0.24);
      const f2 = Math.round(H * 0.41);
      drawGold3D('ATRAPA UN', W * 0.5, H * 0.29, '900 ' + f1 + 'px "Arial Black", Impact, sans-serif', Math.max(8, Math.round(H * 0.018)));
      drawGold3D('MILLÓN', W * 0.5, H * 0.65, '900 ' + f2 + 'px "Arial Black", Impact, sans-serif', Math.max(12, Math.round(H * 0.026)));

      // Anillo metálico 3D decorativo en la Ó (detalle icónico del logo oficial)
      ctx.save();
      ctx.strokeStyle = 'rgba(255,220,120,0.82)';
      ctx.lineWidth = Math.max(6, Math.round(H * 0.012));
      ctx.beginPath();
      ctx.arc(W * 0.695, H * 0.645, H * 0.135, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (sub) {
        ctx.fillStyle = 'rgba(6, 16, 56, 0.85)';
        ctx.fillRect(W * 0.24, H * 0.84, W * 0.52, 54);
        ctx.fillStyle = '#ffd95a';
        ctx.font = '900 32px Arial, sans-serif';
        ctx.fillText(String(sub).toUpperCase(), W * 0.5, H * 0.84 + 28);
      }

      // Borde interior LED azul-violeta
      ctx.strokeStyle = '#5c4dff';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);
      ctx.restore();
    }

    // Interceptamos drawScreen para que el modo 'logo' pinte el logo oficial nítido
    const origDrawScreen = A.drawScreen;
    function refreshOfficialLogo() {
      if (A.scr && A.scr.mode === 'logo' && S.screenTex && S.screenTex.image) {
        const cv = S.screenTex.image;
        const ctx = cv.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          paintOfficialScreenLogo(ctx, cv.width, cv.height, A.scr.sub || '');
          ctx.restore();
          S.screenTex.needsUpdate = true;
        }
      }
    }
    A.drawScreen = function () {
      const r = origDrawScreen ? origDrawScreen.apply(this, arguments) : undefined;
      refreshOfficialLogo();
      return r;
    };
    setTimeout(refreshOfficialLogo, 250);
    setInterval(refreshOfficialLogo, 1800);

    // 8. Animación fluida en tiempo real (haces, ascensor, guardias, brillo trampillas)
    let lastT = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const t = now * 0.001;

      // Haces de luz barriendo suavemente
      for (let i = 0; i < V2.beams.length; i++) {
        const b = V2.beams[i];
        b.pivot.rotation.z = b.baseZ + Math.sin(t * 0.55 + b.phase) * 0.16;
        b.pivot.rotation.x = b.baseX + Math.cos(t * 0.42 + b.phase) * 0.12;
      }

      // Ascensor del millón: descenso suave y pequeño flotado
      if (V2.elevatorCar) {
        V2.elevatorY += (V2.elevatorTargetY - V2.elevatorY) * Math.min(1, dt * 2.2);
        V2.elevatorCar.position.y = V2.elevatorY + Math.sin(t * 1.4) * 0.025;
      }

      // Guardias de seguridad: respiración y giro sutil de cabeza vigilando el foso
      for (let i = 0; i < V2.guards.length; i++) {
        const g = V2.guards[i];
        if (g.userData.head) {
          g.userData.head.rotation.y = Math.sin(t * 0.7 + g.userData.phase) * 0.18;
          g.userData.head.rotation.x = Math.sin(t * 0.45 + g.userData.phase) * 0.05;
        }
      }

      // Brillo reactivo en las 4 trampillas (azul luminoso cerradas, rojo/dorado si se abren)
      for (let i = 0; i < V2.trapGlows.length; i++) {
        const tg = V2.trapGlows[i];
        if (tg.door.open > 0.08) {
          tg.door.mat.color.setHex(0xff3858);
          if (tg.door.mat.emissive) tg.door.mat.emissive.setHex(0xff1840);
          tg.border.material.color.setHex(0xff6080);
        } else {
          const pulse = 0.92 + Math.sin(t * 2.2 + i) * 0.08;
          tg.door.mat.color.setRGB(0.16 * pulse, 0.84 * pulse, 1.0);
          if (tg.door.mat.emissive) tg.door.mat.emissive.setHex(0x00a8ff);
          tg.border.material.color.setHex(0x7ae8ff);
        }
      }

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // Exponer para cámara/cabecera/capturas
    window.__aumV2Plato = V2;
  }

  if (document.readyState === 'complete') setTimeout(boot, 200);
  else window.addEventListener('load', () => setTimeout(boot, 200));
})();
