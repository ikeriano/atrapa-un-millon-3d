/* Atrapa un Millón v2.0 — Personajes 3D nuevos y expresivos (nada sosos)
   - Presentador estilo TV Antena 3: traje azul oscuro elegante, camisa, pelo esculpido,
     ojos con parpadeo, cejas expresivas, boca animada, brazos articulados con gestos vivos
   - Parejas de concursantes con estilos variados modernos, caras expresivas, pelo detallado
     y reacciones animadas al acertar, dudar o caer el dinero */
(function () {
  'use strict';

  const PAIR_STYLES = [
    { a: { top: 0xe63956, pants: 0x1e2942, hair: 0x2c1b12, skin: 0xf1c29b, style: 'wavy', jacket: 0x1b2646 },
      b: { top: 0x1d78e8, pants: 0x1b2030, hair: 0x1a1412, skin: 0xe4b08a, style: 'short', jacket: 0x26355a } },
    { a: { top: 0xf59e0b, pants: 0x1f2937, hair: 0x6b3f1d, skin: 0xf5cba7, style: 'ponytail', jacket: 0x7c2d12 },
      b: { top: 0x10b981, pants: 0x1a2232, hair: 0x2a1d15, skin: 0xdca57c, style: 'spiky', jacket: 0x164e63 } },
    { a: { top: 0x8b5cf6, pants: 0x1e1b38, hair: 0xd4a14a, skin: 0xf7d0b0, style: 'bob', jacket: 0x4c1d95 },
      b: { top: 0xec4899, pants: 0x1f2438, hair: 0x1c1410, skin: 0xe8b590, style: 'short', jacket: 0x3b1b4a } },
    { a: { top: 0x06b6d4, pants: 0x152238, hair: 0x3d2415, skin: 0xf2c5a0, style: 'wavy', jacket: 0x164e63 },
      b: { top: 0xf97316, pants: 0x1f2230, hair: 0x4a311e, skin: 0xe3af86, style: 'short', jacket: 0x27272a } }
  ];

  function buildExpressivePerson(T, cfg) {
    const root = new T.Group();
    const isHost = !!cfg.isHost;
    const isFemale = !!cfg.isFemale;

    const skinMat = new T.MeshStandardMaterial({ color: cfg.skin || 0xf0be96, roughness: 0.52, metalness: 0.02 });
    const hairMat = new T.MeshStandardMaterial({ color: cfg.hair || 0x231710, roughness: 0.72, metalness: 0.08 });
    const jacketMat = new T.MeshStandardMaterial({ color: cfg.jacket || 0x142654, roughness: 0.48, metalness: 0.12 });
    const topMat = new T.MeshStandardMaterial({ color: cfg.top || 0x1f3668, roughness: 0.55 });
    const pantsMat = new T.MeshStandardMaterial({ color: cfg.pants || 0x161d30, roughness: 0.65 });
    const shoeMat = new T.MeshStandardMaterial({ color: 0x141418, roughness: 0.35, metalness: 0.2 });
    const whiteMat = new T.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new T.MeshBasicMaterial({ color: 0x141b2d });
    const mouthMat = new T.MeshBasicMaterial({ color: isFemale ? 0xc84862 : 0x9c4848 });
    const blushMat = new T.MeshBasicMaterial({ color: 0xf08c8c, transparent: true, opacity: 0.28 });

    // Zapatos + piernas articuladas
    function makeLeg(side) {
      const piv = new T.Group();
      piv.position.set(side * 0.105, 0.84, 0);
      const thigh = new T.Mesh(new T.CylinderGeometry(0.082, 0.068, 0.44, 12), pantsMat);
      thigh.position.y = -0.22;
      piv.add(thigh);
      const calf = new T.Mesh(new T.CylinderGeometry(0.066, 0.052, 0.40, 12), pantsMat);
      calf.position.y = -0.60;
      piv.add(calf);
      const shoe = new T.Mesh(new T.BoxGeometry(0.11, 0.08, 0.23), shoeMat);
      shoe.position.set(0, -0.80, 0.045);
      piv.add(shoe);
      return piv;
    }
    const legL = makeLeg(-1);
    const legR = makeLeg(1);
    root.add(legL, legR);

    // Cadera y torso proporcionado (chaqueta con solapas + camisa)
    const bodyGroup = new T.Group();
    bodyGroup.position.set(0, 0.86, 0);
    root.add(bodyGroup);

    const hips = new T.Mesh(new T.CylinderGeometry(isFemale ? 0.18 : 0.17, isFemale ? 0.20 : 0.165, 0.18, 14), pantsMat);
    hips.position.y = 0.04;
    bodyGroup.add(hips);

    const waist = new T.Mesh(new T.CylinderGeometry(isFemale ? 0.185 : 0.215, isFemale ? 0.155 : 0.175, 0.48, 16), jacketMat);
    waist.scale.set(1.12, 1, 0.68);
    waist.position.y = 0.34;
    bodyGroup.add(waist);

    // Camisa interior limpia sin z-fighting + hombros redondeados
    const shirt = new T.Mesh(new T.BoxGeometry(0.145, 0.34, 0.05), topMat);
    shirt.position.set(0, 0.39, 0.148);
    bodyGroup.add(shirt);
    [-1, 1].forEach(s => {
      const sh = new T.Mesh(new T.SphereGeometry(isFemale ? 0.064 : 0.074, 10, 10), jacketMat);
      sh.position.set(s * (isFemale ? 0.205 : 0.23), 0.535, 0);
      bodyGroup.add(sh);
    });

    // Solapas elegantes de chaqueta
    [-1, 1].forEach(s => {
      const lapel = new T.Mesh(new T.BoxGeometry(0.065, 0.28, 0.03), jacketMat);
      lapel.position.set(s * 0.085, 0.41, 0.155);
      lapel.rotation.z = s * 0.22;
      bodyGroup.add(lapel);
    });

    // Micrófono de solapa de TV para el presentador
    if (isHost) {
      const mic = new T.Mesh(new T.SphereGeometry(0.016, 8, 8), new T.MeshBasicMaterial({ color: 0x222630 }));
      mic.position.set(0.08, 0.42, 0.175);
      bodyGroup.add(mic);
      // Hombros marcados de traje
      [-0.22, 0.22].forEach(sx => {
        const sh = new T.Mesh(new T.SphereGeometry(0.075, 10, 10), jacketMat);
        sh.position.set(sx, 0.54, 0);
        bodyGroup.add(sh);
      });
    }

    // Brazos articulados (hombro + codo + mano expresiva)
    function makeArm(side) {
      const piv = new T.Group();
      piv.position.set(side * (isFemale ? 0.22 : 0.245), 0.53, 0);
      const upper = new T.Mesh(new T.CylinderGeometry(0.062, 0.052, 0.30, 10), jacketMat);
      upper.position.y = -0.15;
      piv.add(upper);
      const elbow = new T.Group();
      elbow.position.set(0, -0.30, 0);
      const fore = new T.Mesh(new T.CylinderGeometry(0.050, 0.042, 0.27, 10), jacketMat);
      fore.position.y = -0.135;
      elbow.add(fore);
      const hand = new T.Mesh(new T.SphereGeometry(0.048, 10, 10), skinMat);
      hand.scale.set(0.85, 1.15, 0.72);
      hand.position.y = -0.29;
      elbow.add(hand);
      piv.add(elbow);
      piv.userData.elbow = elbow;
      return piv;
    }
    const armL = makeArm(-1);
    const armR = makeArm(1);
    bodyGroup.add(armL, armR);

    // Cabeza esculpida con rasgos expresivos
    const headGroup = new T.Group();
    headGroup.position.set(0, 0.73, 0);
    bodyGroup.add(headGroup);

    const neck = new T.Mesh(new T.CylinderGeometry(0.058, 0.066, 0.13, 10), skinMat);
    neck.position.y = -0.09;
    headGroup.add(neck);

    const cranium = new T.Mesh(new T.SphereGeometry(0.142, 18, 16), skinMat);
    cranium.scale.set(0.92, 1.08, 0.96);
    headGroup.add(cranium);

    // Orejas y nariz
    [-0.13, 0.13].forEach(ex => {
      const ear = new T.Mesh(new T.SphereGeometry(0.028, 8, 8), skinMat);
      ear.scale.set(0.6, 1.2, 0.8);
      ear.position.set(ex, -0.005, -0.01);
      headGroup.add(ear);
    });
    const nose = new T.Mesh(new T.ConeGeometry(0.022, 0.055, 8), skinMat);
    nose.rotation.x = Math.PI * 0.42;
    nose.position.set(0, -0.01, 0.14);
    headGroup.add(nose);

    // Ojos expresivos (esclerótica blanca + pupila + brillo) con grupo para parpadeo
    const eyes = [];
    [-0.048, 0.048].forEach(ex => {
      const eyeG = new T.Group();
      eyeG.position.set(ex, 0.022, 0.122);
      const scl = new T.Mesh(new T.SphereGeometry(0.023, 10, 8), whiteMat);
      scl.scale.set(1.05, 0.95, 0.55);
      eyeG.add(scl);
      const pup = new T.Mesh(new T.SphereGeometry(0.013, 8, 8), pupilMat);
      pup.position.z = 0.009;
      eyeG.add(pup);
      const glint = new T.Mesh(new T.SphereGeometry(0.0045, 6, 6), whiteMat);
      glint.position.set(0.005, 0.005, 0.018);
      eyeG.add(glint);
      headGroup.add(eyeG);
      eyes.push(eyeG);

      // Ceja expresiva
      const brow = new T.Mesh(new T.BoxGeometry(0.046, 0.011, 0.012), hairMat);
      brow.position.set(ex, 0.058, 0.126);
      headGroup.add(brow);
      eyeG.userData.brow = brow;

      // Rubor sutil en mejillas
      const blush = new T.Mesh(new T.CircleGeometry(0.024, 10), blushMat);
      blush.position.set(ex * 1.35, -0.025, 0.128);
      headGroup.add(blush);
    });

    // Boca animada
    const mouth = new T.Mesh(new T.BoxGeometry(0.056, 0.016, 0.014), mouthMat);
    mouth.position.set(0, -0.062, 0.128);
    headGroup.add(mouth);

    // Peinado con volumen dejando toda la frente, cejas y ojos 100% despejados
    const hairTop = new T.Mesh(new T.SphereGeometry(0.148, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.38), hairMat);
    hairTop.scale.set(0.98, 1.06, 1.02);
    hairTop.position.set(0, 0.048, -0.015);
    headGroup.add(hairTop);

    // Parte trasera del pelo (nuca)
    const hairBack = new T.Mesh(new T.SphereGeometry(0.146, 14, 10, Math.PI * 0.65, Math.PI * 1.7, Math.PI * 0.25, Math.PI * 0.55), hairMat);
    hairBack.position.set(0, 0.01, -0.02);
    headGroup.add(hairBack);

    // Flequillo / tupé estilizado alto sobre la frente
    const fringe = new T.Mesh(new T.BoxGeometry(0.175, 0.048, 0.075), hairMat);
    fringe.position.set(0, 0.142, 0.055);
    fringe.rotation.x = -0.32;
    fringe.rotation.z = isHost ? 0.14 : -0.10;
    headGroup.add(fringe);

    if (cfg.style === 'wavy' || cfg.style === 'bob') {
      const hLen = cfg.style === 'wavy' ? 0.34 : 0.20;
      [-0.125, 0.125].forEach(hx => {
        const sideHair = new T.Mesh(new T.CylinderGeometry(0.048, 0.042, hLen, 10), hairMat);
        sideHair.position.set(hx, 0.02 - hLen * 0.42, -0.02);
        headGroup.add(sideHair);
      });
      const backHair = new T.Mesh(new T.BoxGeometry(0.24, hLen, 0.11), hairMat);
      backHair.position.set(0, 0.02 - hLen * 0.42, -0.10);
      headGroup.add(backHair);
    } else if (cfg.style === 'ponytail') {
      const pony = new T.Mesh(new T.CylinderGeometry(0.038, 0.024, 0.26, 10), hairMat);
      pony.position.set(0, -0.04, -0.16);
      pony.rotation.x = 0.45;
      headGroup.add(pony);
    } else if (cfg.style === 'spiky') {
      for (let k = -2; k <= 2; k++) {
        const sp = new T.Mesh(new T.ConeGeometry(0.032, 0.075, 6), hairMat);
        sp.position.set(k * 0.038, 0.16, 0.02);
        sp.rotation.z = -k * 0.16;
        headGroup.add(sp);
      }
    }

    if (cfg.scale) root.scale.setScalar(cfg.scale);

    // Interfaz compatible con game.js (mp) + extras de v2
    root.userData = {
      t: Math.random() * 10,
      mood: 'idle',
      legL, legR, armL, armR,
      head: headGroup,
      mouth,
      body: bodyGroup,
      eyes,
      isHost,
      v2: true,
      blinkT: 1 + Math.random() * 3
    };
    return root;
  }

  function swapMeshContents(target, fresh) {
    if (!target || target.userData.__v2Swapped) return;
    // Conserva posición, rotación, nombre y voz del grupo original
    const prevName = target.userData.name;
    const prevVoice = target.userData.voice;
    const prevMood = target.userData.mood || 'idle';
    // Oculta los hijos viejos sosos (no los borramos de memoria por seguridad)
    target.children.forEach(c => { c.visible = false; });
    const wrap = new window.__T.Group();
    wrap.name = 'AUM_V2_CHAR';
    while (fresh.children.length) wrap.add(fresh.children[0]);
    wrap.scale.copy(fresh.scale);
    target.add(wrap);

    // Copia referencias de animación al target.userData para que game.js siga animándolos!
    Object.assign(target.userData, fresh.userData, {
      name: prevName,
      voice: prevVoice,
      mood: prevMood,
      __v2Swapped: true,
      __v2Wrap: wrap
    });
  }

  function boot() {
    const T = window.__T;
    const A = window.__aum;
    if (!T || !A || !A.host) {
      setTimeout(boot, 160);
      return;
    }
    if (window.__aumV2Chars) return;

    function upgradeAll() {
      // Presentador (traje azul marino elegante, camisa oscura, pelo esculpido, gesto cálido)
      if (A.host && !A.host.userData.__v2Swapped) {
        const hostModel = buildExpressivePerson(T, {
          isHost: true,
          isFemale: false,
          jacket: 0x162b5c,
          top: 0x0f1830,
          pants: 0x10182a,
          hair: 0x261a12,
          skin: 0xedb892,
          style: 'short',
          scale: 1.05
        });
        swapMeshContents(A.host, hostModel);
      }

      // Pareja de concursantes (se actualiza si cambian de pareja en Personalizar)
      const pair = A.pair || [];
      pair.forEach((p, idx) => {
        if (!p || p.userData.__v2Swapped) return;
        const hash = (p.userData.name || ('P' + idx)).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        const st = PAIR_STYLES[hash % PAIR_STYLES.length][idx === 0 ? 'a' : 'b'];
        const isFemale = p.userData.voice === 'F' || idx === 0;
        const charModel = buildExpressivePerson(T, {
          isHost: false,
          isFemale,
          jacket: st.jacket,
          top: st.top,
          pants: st.pants,
          hair: st.hair,
          skin: st.skin,
          style: isFemale ? (st.style === 'short' ? 'wavy' : st.style) : (st.style === 'wavy' ? 'short' : st.style),
          scale: isFemale ? 0.96 : 1.02
        });
        swapMeshContents(p, charModel);
      });
    }

    upgradeAll();
    setInterval(upgradeAll, 900);

    // Ciclo de vida expresivo (parpadeo, respiración, gestos naturales del presentador y reacciones)
    let last = performance.now();
    function animateChars(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now * 0.001;
      const list = [A.host, ...(A.pair || [])].filter(Boolean);

      for (const ch of list) {
        const u = ch.userData;
        if (!u || !u.__v2Swapped) continue;

        // Respiración viva en el torso
        if (u.body) {
          u.body.position.y = 0.86 + Math.sin(t * 2.4 + (u.isHost ? 0 : 1.2)) * 0.012;
        }
        // Parpadeo natural cada 2.5–5 segundos
        u.blinkT -= dt;
        const blinking = u.blinkT < 0 && u.blinkT > -0.14;
        if (u.blinkT <= -0.14) u.blinkT = 2.4 + Math.random() * 2.8;
        if (u.eyes) {
          u.eyes.forEach(e => {
            e.scale.y = blinking ? 0.12 : 1.0;
            if (e.userData.brow) {
              e.userData.brow.position.y = u.mood === 'cheer' ? 0.068 : (u.mood === 'sad' ? 0.050 : 0.058);
            }
          });
        }

        // Gestos de codos naturales (presentador saludando / explicando, concursantes reaccionando)
        if (u.armL && u.armL.userData.elbow && u.armR && u.armR.userData.elbow) {
          if (u.mood === 'cheer') {
            u.armL.userData.elbow.rotation.x = -0.5;
            u.armR.userData.elbow.rotation.x = -0.5;
            if (u.__v2Wrap) u.__v2Wrap.position.y = Math.abs(Math.sin(t * 7)) * 0.11;
          } else if (u.mood === 'sad') {
            u.armL.userData.elbow.rotation.x = -1.1;
            u.armR.userData.elbow.rotation.x = -1.1;
            if (u.__v2Wrap) u.__v2Wrap.position.y = 0;
          } else if (u.isHost) {
            // Presentador gesticula con naturalidad hacia las trampillas y el público
            u.armR.userData.elbow.rotation.x = -0.45 + Math.sin(t * 1.9) * 0.25;
            u.armL.userData.elbow.rotation.x = -0.25 + Math.cos(t * 1.3) * 0.12;
            if (u.__v2Wrap) u.__v2Wrap.position.y = 0;
          } else {
            u.armL.userData.elbow.rotation.x = -0.22 + Math.sin(t * 1.5) * 0.08;
            u.armR.userData.elbow.rotation.x = -0.22 + Math.cos(t * 1.6) * 0.08;
            if (u.__v2Wrap) u.__v2Wrap.position.y = 0;
          }
        }
      }
      requestAnimationFrame(animateChars);
    }
    requestAnimationFrame(animateChars);

    window.__aumV2Chars = { upgradeAll };
  }

  if (document.readyState === 'complete') setTimeout(boot, 260);
  else window.addEventListener('load', () => setTimeout(boot, 260));
})();
