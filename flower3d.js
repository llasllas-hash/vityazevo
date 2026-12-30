(function () {
  'use strict';

  var hero = document.getElementById('hero3d');
  var canvas = document.getElementById('flower3d');
  if (!hero || !canvas || !window.THREE) {
    if (hero) hero.classList.add('no-webgl');
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance'
    });
  } catch (e) {
    hero.classList.add('no-webgl');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  var FOV = 31;
  var HEAD_Y = 0.42;
  var REF_R = 3.25;
  var LIFT = 0.2;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xFFF1DF, 0x0B1A13, 0.7));
  var key = new THREE.DirectionalLight(0xFFE4CC, 1.7);
  key.position.set(4.6, 5.2, 7.4);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0xFFB27A, 1.35);
  rim.position.set(-6.2, 3.2, -4.6);
  scene.add(rim);
  var fill = new THREE.PointLight(0xA9D2BC, 1.25, 22);
  fill.position.set(-4.2, -1.8, 5.5);
  scene.add(fill);
  var glow = new THREE.PointLight(0xFFD6A0, 1.5, 7);
  glow.position.set(0, 0.9, 2.6);
  scene.add(glow);
  var back = new THREE.PointLight(0xFF7E93, 1.1, 14);
  back.position.set(1.8, 2.2, -4.5);
  scene.add(back);

  function rng(seed) {
    var s = seed || 7;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function finishTexture(c) {
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  function makePetalTexture(pal, seed) {
    var W = 256, H = 512;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var rnd = rng(seed);

    var g = ctx.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0.00, pal.base);
    g.addColorStop(0.30, pal.mid);
    g.addColorStop(0.72, pal.tip);
    g.addColorStop(0.94, pal.edge);
    g.addColorStop(1.00, pal.edge);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var side = ctx.createLinearGradient(0, 0, W, 0);
    side.addColorStop(0.00, 'rgba(20,2,8,0.34)');
    side.addColorStop(0.16, 'rgba(20,2,8,0.06)');
    side.addColorStop(0.50, 'rgba(255,255,255,0.16)');
    side.addColorStop(0.84, 'rgba(20,2,8,0.06)');
    side.addColorStop(1.00, 'rgba(20,2,8,0.34)');
    ctx.fillStyle = side;
    ctx.fillRect(0, 0, W, H);

    var baseShade = ctx.createLinearGradient(0, H, 0, H * 0.52);
    baseShade.addColorStop(0, 'rgba(24,4,10,0.55)');
    baseShade.addColorStop(0.55, 'rgba(24,4,10,0.12)');
    baseShade.addColorStop(1, 'rgba(24,4,10,0)');
    ctx.fillStyle = baseShade;
    ctx.fillRect(0, H * 0.45, W, H * 0.55);

    ctx.lineCap = 'round';
    for (var i = -22; i <= 22; i++) {
      if (i === 0) continue;
      var endX = W / 2 + i * (5.6 + rnd() * 4.2);
      var cpX = W / 2 + i * (2.0 + rnd() * 1.8);
      var startX = W / 2 + i * 1.1;
      ctx.beginPath();
      ctx.moveTo(startX, H);
      ctx.quadraticCurveTo(cpX, H * 0.46, endX, 10 + rnd() * 46);
      ctx.strokeStyle = pal.vein.replace('ALPHA', (0.10 + rnd() * 0.17).toFixed(2));
      ctx.lineWidth = 0.7 + rnd() * 1.6;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(W / 2, H);
    ctx.lineTo(W / 2, 6);
    ctx.strokeStyle = pal.vein.replace('ALPHA', '0.42');
    ctx.lineWidth = 3.4;
    ctx.stroke();

    for (var b = 0; b < 26; b++) {
      var by = H - (0.08 + rnd() * 0.78) * H;
      var dir = rnd() > 0.5 ? 1 : -1;
      var len = 16 + rnd() * 46;
      ctx.beginPath();
      ctx.moveTo(W / 2, by);
      ctx.quadraticCurveTo(W / 2 + dir * len * 0.55, by - 8, W / 2 + dir * len, by - 22 - rnd() * 16);
      ctx.strokeStyle = pal.vein.replace('ALPHA', (0.08 + rnd() * 0.12).toFixed(2));
      ctx.lineWidth = 0.6 + rnd() * 1.1;
      ctx.stroke();
    }

    for (var k = 0; k < 170; k++) {
      var px = W / 2 + (rnd() - 0.5) * W * 0.74;
      var py = H - rnd() * H * 0.88;
      ctx.beginPath();
      ctx.arc(px, py, 0.5 + rnd() * 1.3, 0, Math.PI * 2);
      ctx.fillStyle = rnd() > 0.45 ? 'rgba(255,242,232,0.16)' : 'rgba(40,4,14,0.16)';
      ctx.fill();
    }

    var hl = ctx.createRadialGradient(W / 2, H * 0.40, 4, W / 2, H * 0.40, W * 0.78);
    hl.addColorStop(0, 'rgba(255,255,255,0.20)');
    hl.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl;
    ctx.fillRect(0, 0, W, H);

    var tipShade = ctx.createLinearGradient(0, 0, 0, H * 0.16);
    tipShade.addColorStop(0, 'rgba(46,6,18,0.28)');
    tipShade.addColorStop(1, 'rgba(46,6,18,0)');
    ctx.fillStyle = tipShade;
    ctx.fillRect(0, 0, W, H * 0.16);

    return finishTexture(c);
  }

  function makeLeafTexture(pal, seed) {
    var W = 256, H = 512;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var rnd = rng(seed);
    var g = ctx.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0, pal.base);
    g.addColorStop(0.55, pal.mid);
    g.addColorStop(1, pal.tip);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.lineCap = 'round';
    for (var i = -14; i <= 14; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(W / 2, H);
      ctx.quadraticCurveTo(W / 2 + i * 3.4, H * 0.46, W / 2 + i * 10.5, 20 + rnd() * 34);
      ctx.strokeStyle = 'rgba(214,234,186,' + (0.10 + rnd() * 0.16).toFixed(2) + ')';
      ctx.lineWidth = 1 + rnd() * 1.3;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(W / 2, H); ctx.lineTo(W / 2, 4);
    ctx.strokeStyle = 'rgba(232,244,204,0.5)';
    ctx.lineWidth = 3.6; ctx.stroke();

    var side = ctx.createLinearGradient(0, 0, W, 0);
    side.addColorStop(0, 'rgba(0,12,5,0.42)');
    side.addColorStop(0.32, 'rgba(0,12,5,0.05)');
    side.addColorStop(0.5, 'rgba(255,255,255,0.10)');
    side.addColorStop(0.68, 'rgba(0,12,5,0.05)');
    side.addColorStop(1, 'rgba(0,12,5,0.42)');
    ctx.fillStyle = side;
    ctx.fillRect(0, 0, W, H);

    var bs = ctx.createLinearGradient(0, H, 0, H * 0.55);
    bs.addColorStop(0, 'rgba(0,10,4,0.5)');
    bs.addColorStop(1, 'rgba(0,10,4,0)');
    ctx.fillStyle = bs;
    ctx.fillRect(0, H * 0.5, W, H * 0.5);
    return finishTexture(c);
  }

  var PALETTES = {
    outer: { base: '#380A17', mid: '#86203C', tip: '#CC4664', edge: '#EC8697', vein: 'rgba(46,6,18,ALPHA)' },
    mid:   { base: '#541127', mid: '#AA2F4C', tip: '#E36C83', edge: '#FBA7B3', vein: 'rgba(70,10,26,ALPHA)' },
    inner: { base: '#771E35', mid: '#C9506B', tip: '#F79CAB', edge: '#FFD3D7', vein: 'rgba(92,16,36,ALPHA)' },
    core:  { base: '#A85D39', mid: '#ECA772', tip: '#FFE2B8', edge: '#FFF6E6', vein: 'rgba(128,62,26,ALPHA)' }
  };

  function makePetalGeometry(length, width, curl, cup, ruffle, seed) {
    var segU = 38, segV = 18;
    var positions = [], uvs = [], indices = [];
    for (var i = 0; i <= segU; i++) {
      var u = i / segU;

      var profile = Math.pow(Math.sin(Math.PI * Math.pow(u, 1.5)), 0.8);
      var w = width * profile;
      for (var j = 0; j <= segV; j++) {
        var v = (j / segV) * 2 - 1;
        var edge = Math.pow(Math.abs(v), 1.8);

        var notch = 1 - 0.055 * Math.pow(u, 5) * Math.exp(-v * v * 9);
        var x = v * w * 0.5;
        var z = curl * length * Math.pow(u, 2.1)
              + cup * length * (v * v) * profile * 0.24
              + ruffle * 0.062 * edge * u * Math.sin(u * 10.5 + v * 3.4 + seed)
              + ruffle * 0.02 * Math.sin(u * 6.2 + seed * 1.7) * profile;
        var y = length * u * notch;
        positions.push(x, y, z);
        uvs.push((v + 1) * 0.5, u);
      }
    }
    for (var iu = 0; iu < segU; iu++) {
      for (var iv = 0; iv < segV; iv++) {
        var a = iu * (segV + 1) + iv;
        var b = (iu + 1) * (segV + 1) + iv;
        var c2 = b + 1;
        var d = a + 1;
        indices.push(a, b, d, b, c2, d);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  var plant = new THREE.Group();
  scene.add(plant);

  var texCache = {};
  function getPetalTex(pal, seed) {
    if (!texCache[pal]) texCache[pal] = makePetalTexture(PALETTES[pal], seed);
    return texCache[pal];
  }
  var petalMats = {
    outer: new THREE.MeshStandardMaterial({ map: getPetalTex('outer', 11), bumpMap: getPetalTex('outer', 11), bumpScale: 0.013, roughness: 0.5, metalness: 0.0, emissive: 0x3a0c18, emissiveIntensity: 0.22, side: THREE.DoubleSide }),
    mid:   new THREE.MeshStandardMaterial({ map: getPetalTex('mid', 23),   bumpMap: getPetalTex('mid', 23),   bumpScale: 0.013, roughness: 0.48, metalness: 0.0, emissive: 0x3a0c18, emissiveIntensity: 0.22, side: THREE.DoubleSide }),
    inner: new THREE.MeshStandardMaterial({ map: getPetalTex('inner', 31), bumpMap: getPetalTex('inner', 31), bumpScale: 0.012, roughness: 0.46, metalness: 0.0, emissive: 0x401222, emissiveIntensity: 0.2, side: THREE.DoubleSide }),
    core:  new THREE.MeshStandardMaterial({ map: getPetalTex('core', 43),  bumpMap: getPetalTex('core', 43),  bumpScale: 0.011, roughness: 0.44, metalness: 0.0, emissive: 0x4a2a10, emissiveIntensity: 0.24, side: THREE.DoubleSide })
  };

  var leafPal = { base: '#102419', mid: '#244428', tip: '#4E7038' };
  var leafTex = makeLeafTexture(leafPal, 13);
  var leafMat = new THREE.MeshStandardMaterial({
    map: leafTex, bumpMap: leafTex, bumpScale: 0.03, roughness: 0.58,
    metalness: 0.02, side: THREE.DoubleSide, emissive: 0x06140b, emissiveIntensity: 0.3
  });
  var sepalMat = new THREE.MeshStandardMaterial({
    map: leafTex, bumpMap: leafTex, bumpScale: 0.024, roughness: 0.62,
    metalness: 0.02, side: THREE.DoubleSide, emissive: 0x06140b, emissiveIntensity: 0.25
  });
  var calyxMat = new THREE.MeshStandardMaterial({ color: 0x264229, roughness: 0.74, metalness: 0.02 });

  var stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.34, -0.03),
    new THREE.Vector3(0.16, -1.25, -0.12),
    new THREE.Vector3(-0.14, -2.9, -0.2),
    new THREE.Vector3(0.14, -4.6, -0.26),
    new THREE.Vector3(-0.04, -6.2, -0.3)
  ]);
  var stemMat = new THREE.MeshStandardMaterial({ color: 0x2D4A2A, roughness: 0.86, metalness: 0.02 });
  var stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 64, 0.072, 10, false), stemMat);
  plant.add(stem);

  var leafSpecs = [
    { t: 0.26, side: 1,  len: 1.62, w: 0.80, tilt: 0.98, roll: 0.50 },
    { t: 0.40, side: -1, len: 1.46, w: 0.70, tilt: 1.10, roll: -0.58 },
    { t: 0.56, side: 1,  len: 1.26, w: 0.62, tilt: 1.12, roll: 0.42 },
    { t: 0.70, side: -1, len: 1.04, w: 0.52, tilt: 1.2, roll: -0.40 },
    { t: 0.84, side: 1,  len: 0.82, w: 0.42, tilt: 1.26, roll: 0.34 }
  ];
  var leaves = [];
  leafSpecs.forEach(function (ls, idx) {
    var p = stemCurve.getPointAt(ls.t);
    var g = new THREE.Group();
    g.position.copy(p);
    g.rotation.y = ls.roll + (ls.side > 0 ? 0 : Math.PI);
    var m = new THREE.Mesh(makePetalGeometry(ls.len, ls.w, 0.26, 0.42, 0.42, idx + 2), leafMat);
    m.rotation.x = ls.tilt;
    m.rotation.z = ls.side * 0.38;
    m.position.y = -0.02;
    g.add(m);
    plant.add(g);
    leaves.push({ group: g, mesh: m, baseTilt: ls.tilt, side: ls.side, phase: idx * 1.7,
      wob: 0.55 + Math.random() * 0.5, rph: Math.random() * Math.PI * 2 });
  });

  var sideBud = (function () {
    var base = stemCurve.getPointAt(0.17);
    var g = new THREE.Group();
    g.position.copy(base);
    var end = new THREE.Vector3(1.12, 0.38, 0.18);
    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.42, -0.06, 0.10),
      new THREE.Vector3(0.86, 0.14, 0.16),
      end
    ]);
    var br = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.04, 7, false), stemMat);
    g.add(br);

    var bh = new THREE.Group();
    bh.position.copy(end);
    bh.rotation.set(0.52, 0.2, -0.42);
    var cal = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), calyxMat);
    cal.scale.set(1, 0.9, 1);
    cal.position.y = -0.03;
    bh.add(cal);

    var budPetals = [];
    for (var k = 0; k < 6; k++) {
      var az = (k / 6) * Math.PI * 2 + 0.4;
      var pv = new THREE.Group();
      pv.rotation.y = az;
      var pm = new THREE.Mesh(makePetalGeometry(1.05 + (k % 2) * 0.08, 0.62, 0.2, 0.7, 0.3, k + 3), petalMats.mid);
      pm.rotation.x = 0.2;
      pv.add(pm);
      bh.add(pv);
      budPetals.push({ mesh: pm, closed: -0.14 + (k % 2) * 0.03, open: 0.66 + (k % 2) * 0.08, roll: (k % 2 ? 1 : -1) * 0.06 });
    }
    for (var s2 = 0; s2 < 4; s2++) {
      var az2 = (s2 / 4) * Math.PI * 2 + 0.9;
      var sp = new THREE.Group();
      sp.rotation.y = az2;
      var sm = new THREE.Mesh(makePetalGeometry(0.78, 0.34, 0.34, 0.5, 0.3, s2 + 21), sepalMat);
      sm.rotation.x = 0.16;
      sp.add(sm);
      bh.add(sp);
    }
    g.add(bh);
    plant.add(g);
    return { group: g, head: bh, petals: budPetals, phase: 1.3 };
  })();

  var head = new THREE.Group();
  head.position.set(0, HEAD_Y, 0);
  head.rotation.x = 1.04;
  head.rotation.z = -0.06;
  plant.add(head);

  var calyx = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), calyxMat);
  calyx.scale.set(1, 0.72, 1);
  calyx.position.y = -0.08;
  head.add(calyx);

  var sepals = [];
  for (var s = 0; s < 7; s++) {
    var az = (s / 7) * Math.PI * 2 + 0.25;
    var pg = new THREE.Group();
    pg.rotation.y = az;
    pg.position.set(Math.sin(az) * 0.19, -0.06, Math.cos(az) * 0.19);
    var sm = new THREE.Mesh(makePetalGeometry(1.42, 0.62, 0.5, 0.62, 0.36, s + 5), sepalMat);
    sm.rotation.x = 0.12;
    pg.add(sm);
    head.add(pg);
    sepals.push({ mesh: sm, closed: 0.1 + (s % 2) * 0.03, open: 1.56 + (s % 2) * 0.12, roll: (s % 2 ? 1 : -1) * 0.08 });
  }

  var layerSpecs = [
    { count: 9, len: 3.10, width: 1.14, curl: 0.34, cup: 0.26, ruffle: 0.31, r: 0.21,  closed: -0.30, open: 1.38, pal: 'outer' },
    { count: 9, len: 2.74, width: 0.95, curl: 0.30, cup: 0.30, ruffle: 0.30, r: 0.165, closed: -0.26, open: 1.14, pal: 'outer' },
    { count: 8, len: 2.34, width: 0.81, curl: 0.26, cup: 0.34, ruffle: 0.27, r: 0.125, closed: -0.23, open: 0.92, pal: 'mid' },
    { count: 8, len: 1.92, width: 0.57, curl: 0.22, cup: 0.38, ruffle: 0.25, r: 0.09,  closed: -0.20, open: 0.72, pal: 'mid' },
    { count: 7, len: 1.52, width: 0.40, curl: 0.18, cup: 0.42, ruffle: 0.21, r: 0.06,  closed: -0.17, open: 0.54, pal: 'inner' },
    { count: 7, len: 1.12, width: 0.22, curl: 0.15, cup: 0.45, ruffle: 0.17, r: 0.035, closed: -0.15, open: 0.38, pal: 'inner' },
    { count: 6, len: 0.78, width: 0.12, curl: 0.11, cup: 0.47, ruffle: 0.13, r: 0.018, closed: -0.13, open: 0.24, pal: 'core' }
  ];
  var LAYER_LIFT = 0.15;

  var petals = [];
  layerSpecs.forEach(function (L, li) {
    var mat = petalMats[L.pal];
    for (var i = 0; i < L.count; i++) {
      var az = (i / L.count) * Math.PI * 2 + li * 0.57 + (i % 2 ? 0.012 : -0.012);
      var pivot = new THREE.Group();
      pivot.rotation.y = az;
      var rr = L.r;
      pivot.position.set(Math.sin(az) * rr, li * LAYER_LIFT, Math.cos(az) * rr);
      var geo = makePetalGeometry(
        L.len, L.width, L.curl, L.cup, L.ruffle,
        li * 2.1 + i * 1.7
      );
      var mesh = new THREE.Mesh(geo, mat);
      var closedTilt = L.closed - li * 0.006;
      var openTilt = L.open;
      mesh.rotation.x = closedTilt;
      pivot.add(mesh);
      head.add(pivot);
      petals.push({
        pivot: pivot, mesh: mesh, layer: li,
        closed: closedTilt, open: openTilt,
        baseY: li * LAYER_LIFT,
        delay: Math.min(0.46, li * 0.068),
        phase: i * 0.7 + li * 0.4,
        wob: 0.34 + Math.random() * 0.5,
        rph: Math.random() * Math.PI * 2
      });
    }
  });

  var core = new THREE.Group();
  core.position.set(0, 0.08, 0);
  head.add(core);
  var goldMat = new THREE.MeshStandardMaterial({ color: 0xD08A26, roughness: 0.34, metalness: 0.5, emissive: 0x4A2405, emissiveIntensity: 0.6 });
  var goldMat2 = new THREE.MeshStandardMaterial({ color: 0xF5BC4E, roughness: 0.4, metalness: 0.25, emissive: 0x6B3F08, emissiveIntensity: 0.75 });
  var dotGeo = new THREE.SphereGeometry(0.055, 8, 6);
  var filamentGeo = new THREE.CylinderGeometry(0.012, 0.014, 0.56, 5);
  var antherGeo = new THREE.SphereGeometry(0.082, 8, 6);
  var golden = new THREE.Group();
  for (var k = 0; k < 64; k++) {
    var a = k * 2.399963;
    var rad = 0.44 * Math.sqrt((k + 0.5) / 64);
    var h = 0.14 * Math.pow(1 - rad / 0.47, 1.4) + 0.02;
    var dot = new THREE.Mesh(dotGeo, k % 3 === 0 ? goldMat2 : goldMat);
    dot.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad);
    dot.scale.setScalar(0.72 + Math.random() * 0.6);
    golden.add(dot);
  }
  for (var k2 = 0; k2 < 34; k2++) {
    var a2 = (k2 / 34) * Math.PI * 2 + 0.3;
    var rad2 = 0.16 + (k2 % 5) * 0.05;
    var fil = new THREE.Mesh(filamentGeo, goldMat);
    fil.position.set(Math.cos(a2) * rad2, 0.34 + (k2 % 3) * 0.035, Math.sin(a2) * rad2);
    fil.rotation.z = Math.cos(a2) * 0.3;
    fil.rotation.x = -Math.sin(a2) * 0.3;
    golden.add(fil);
    var an = new THREE.Mesh(antherGeo, goldMat2);
    an.position.set(Math.cos(a2) * (rad2 + 0.095), 0.66 + (k2 % 3) * 0.04, Math.sin(a2) * (rad2 + 0.095));
    an.scale.set(1, 0.72, 1);
    golden.add(an);
  }
  core.add(golden);
  var coreDisc = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0x7A3A16, roughness: 0.7, metalness: 0.1 }));
  coreDisc.scale.set(1, 0.5, 1);
  core.add(coreDisc);

  var dustSprite = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.7)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  function makeDust(count, radiusMin, radiusMax, spreadY, spreadZ, size, opacity) {
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var rr = radiusMin + Math.random() * (radiusMax - radiusMin);
      pos[i * 3] = Math.cos(ang) * rr;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spreadZ - 0.6;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      color: 0xFFD9A0, size: size, map: dustSprite, transparent: true, opacity: opacity,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    return new THREE.Points(geo, mat);
  }
  var dustNear = makeDust(90, 1.2, 4.2, 5.4, 3.0, 0.035, 0.62);
  var dustFar = makeDust(46, 2.2, 6.4, 7.6, 4.0, 0.11, 0.26);
  plant.add(dustNear);
  plant.add(dustFar);

  var progress = 0, easedProgress = 0;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var frame = { scale: 0.8, x: 0, y: 0, aspect: 1.6 };

  var clock = new THREE.Clock();
  var BLOOM_DELAY = 0.45, BLOOM_DUR = 2.7;
  var bloomStart = null;
  var lastBreath = 0;
  var liveNow = false;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function easeInOutSine(x) { return 0.5 - 0.5 * Math.cos(Math.PI * x); }

  function makeWander(min, max, moveMin, moveMax, holdMin, holdMax, startVal) {
    var cur = (startVal === undefined) ? (min + Math.random() * (max - min)) : startVal;
    var from = cur, to = cur, t0 = -1e9, next = 0, dur = 1;
    return function (now) {
      if (now >= next) {
        from = cur;
        to = min + Math.random() * (max - min);
        t0 = now;
        dur = moveMin + Math.random() * (moveMax - moveMin);
        next = t0 + dur + holdMin + Math.random() * (holdMax - holdMin);
      }
      var k = clamp01((now - t0) / dur);
      cur = from + (to - from) * easeInOutSine(k);
      return cur;
    };
  }

  var wYaw    = makeWander(-0.92, 1.05, 2.4, 4.4, 0.5, 2.4, 0.16);
  var wRoll   = makeWander(-0.042, 0.042, 2.0, 4.2, 0.4, 2.2, 0.0);
  var wHeadX  = makeWander(-0.085, 0.085, 1.8, 3.6, 0.5, 2.2, 0.0);
  var wHeadZ  = makeWander(-0.095, 0.095, 2.2, 4.4, 0.4, 2.0, 0.0);
  var wHeadY  = makeWander(-0.10, 0.10, 2.0, 4.0, 0.5, 2.2, 0.0);
  var wBreath = makeWander(-1, 1, 1.8, 3.4, 0.5, 2.2, 0.0);
  var wLift   = makeWander(-1, 1, 2.8, 5.2, 0.5, 2.4, 0.0);
  var wSway   = makeWander(-1, 1, 3.0, 6.0, 0.4, 2.0, 0.0);
  var wSize   = makeWander(-0.012, 0.026, 2.4, 4.8, 0.5, 2.2, 0.0);
  var wCore   = makeWander(0.90, 1.10, 2.2, 4.4, 0.4, 1.8, 1.0);
  var wSpeed  = makeWander(0.72, 1.25, 3.0, 6.0, 0.5, 2.0, 1.0);

  function layout() {
    var stage = hero.querySelector('.hero-sticky') || hero;
    var w = Math.max(1, stage.clientWidth || window.innerWidth);
    var h = Math.max(1, stage.clientHeight || window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    var aspect = w / h;
    var d = 10.2;
    var Hv = 2 * d * Math.tan((FOV * Math.PI / 180) / 2);
    var Wv = Hv * aspect;

    var ax, ay, s;
    var compact = (window.innerWidth || w) <= 820;
    if (compact) {
      ax = 0.5;
      if (aspect < 0.72) {
        if (h < 600) { ay = 0.77; s = Math.min(0.36 * Wv, 0.105 * Hv) / REF_R; }
        else if (h < 740) { ay = 0.75; s = Math.min(0.36 * Wv, 0.14 * Hv) / REF_R; }
        else { ay = 0.695; s = Math.min(0.36 * Wv, 0.155 * Hv) / REF_R; }
      } else if (aspect < 0.9 && h >= 800) {
        ay = 0.71; s = Math.min(0.34 * Wv, 0.15 * Hv) / REF_R;
      } else {
        ay = 0.77; s = Math.min(0.34 * Wv, 0.13 * Hv) / REF_R;
      }
    } else if (aspect < 1.05) {
      ax = 0.735; ay = 0.48; s = Math.min(0.20 * Wv, 0.24 * Hv) / REF_R;
    } else if (aspect < 1.45) {
      ax = 0.72; ay = 0.49; s = Math.min(0.29 * Hv, 0.21 * Wv) / REF_R;
    } else {
      ax = 0.725; ay = 0.49; s = (0.30 * Hv) / REF_R;
    }
    s = Math.max(0.15, Math.min(1.18, s));

    camera.aspect = aspect;
    camera.position.set(0, 0, d);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    frame.aspect = aspect;
    frame.scale = s;
    frame.x = (ax - 0.5) * Wv;
    frame.y = (0.5 - ay) * Hv;
    applyTransform(0, 0, 0, 0, 0);
  }

  function applyTransform(t, e, breath, size, lift) {
    var live = !reduced;
    var s = frame.scale * (0.93 + 0.07 * e) * (1 + (live ? size : 0));
    var floatY = live ? (Math.sin(t * 0.62 + 1.3) * 0.020 + Math.sin(t * 0.29 + 0.4) * 0.016 + lift * 0.020) : 0;
    plant.scale.setScalar(s);
    plant.position.x = frame.x;
    plant.position.y = frame.y - HEAD_Y * s + LIFT * REF_R * s * e + floatY * s;
    return s;
  }

  window.addEventListener('resize', layout);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { layout(); });
    var st = hero.querySelector('.hero-sticky');
    if (st) ro.observe(st);
  }

  var heroVisible = true;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
    }, { rootMargin: '80px' }).observe(hero);
  }

  function animate() {
    requestAnimationFrame(animate);
    var t = clock.getElapsedTime();
    var live = !reduced;
    liveNow = live;

    if (reduced) {
      progress = 0.90;
    } else {
      if (bloomStart === null) bloomStart = t + BLOOM_DELAY;
      progress = easeInOutCubic(clamp01((t - bloomStart) / BLOOM_DUR));
    }
    var p = clamp01(progress);
    var e = easeInOutCubic(p);
    easedProgress = e;

    var breath = live ? wBreath(t) : 0;
    var speed = live ? wSpeed(t) : 1;
    lastBreath = breath;

    for (var i = 0; i < petals.length; i++) {
      var pt = petals[i];
      var local = clamp01((p - pt.delay) / (1 - pt.delay));
      var pe = easeInOutCubic(local);
      var span = pt.open - pt.closed;
      var tilt = pt.closed + span * pe;
      if (live) {
        tilt += span * breath * 0.045;
        tilt += (Math.sin(t * pt.wob * speed + pt.rph) * 0.6 + Math.sin(t * pt.wob * 0.47 * speed + pt.rph * 2.3) * 0.4) * 0.022;
      }
      pt.mesh.rotation.x = tilt;

      var s = 0.8 + 0.22 * pe;
      pt.mesh.scale.setScalar(s);

      pt.pivot.position.y = pt.baseY * (0.12 + 0.88 * e);
    }

    var se = easeOutCubic(clamp01(p / 0.42));
    for (var si = 0; si < sepals.length; si++) {
      var sp = sepals[si];
      sp.mesh.rotation.x = sp.closed + (sp.open - sp.closed) * se + (live ? Math.sin(t * 0.7 + si * 1.3) * 0.022 : 0);
      sp.mesh.rotation.z = sp.roll * (0.4 + 0.6 * se);
    }

    var be = easeOutCubic(clamp01((p - 0.35) / 0.55));
    for (var bi = 0; bi < sideBud.petals.length; bi++) {
      var bp = sideBud.petals[bi];
      bp.mesh.rotation.x = bp.closed + (bp.open - bp.closed) * be + (live ? breath * 0.03 : 0);
    }
    if (live) {
      sideBud.group.rotation.z = Math.sin(t * 0.55 * speed + sideBud.phase) * 0.03 + Math.sin(t * 0.23 + 0.7) * 0.02;
      sideBud.group.rotation.x = Math.sin(t * 0.41 + 1.9) * 0.025;
    }

    if (live) {
      for (var li = 0; li < leaves.length; li++) {
        var lf = leaves[li];
        lf.mesh.rotation.x = lf.baseTilt
          + Math.sin(t * lf.wob * speed + lf.rph) * 0.038
          + Math.sin(t * lf.wob * 0.43 * speed + lf.rph * 1.7) * 0.022;
        lf.mesh.rotation.z = lf.side * 0.38 + Math.sin(t * 0.37 * speed + lf.rph * 0.6) * 0.03;
      }
    }

    if (live) {
      plant.rotation.y = wYaw(t);
      plant.rotation.z = wRoll(t) + Math.sin(t * 0.23 + 0.6) * 0.012;
      applyTransform(t, e, breath, wSize(t), wLift(t));
      plant.position.x += wSway(t) * 0.018 * frame.scale;
    } else {
      plant.rotation.y = 0.16;
      plant.rotation.z = 0;
      applyTransform(t, e, 0, 0, 0);
    }

    if (live) {
      head.rotation.x = 1.04 - 0.10 * e + wHeadX(t);
      head.rotation.z = -0.06 + wHeadZ(t);
      head.rotation.y = wHeadY(t);
    } else {
      head.rotation.x = 1.04 - 0.10 * e;
      head.rotation.z = -0.06;
      head.rotation.y = 0;
    }

    var ge = easeOutCubic(clamp01(p / 0.85));
    golden.rotation.y = live ? (t * 0.18 + Math.sin(t * 0.4) * 0.5) : 0;
    golden.scale.setScalar((0.62 + 0.42 * ge) * (live ? wCore(t) : 1));
    core.position.y = 0.08 + 0.08 * e;

    if (live) {
      dustNear.rotation.y = t * 0.04 + Math.sin(t * 0.21) * 0.25;
      dustNear.rotation.z = Math.sin(t * 0.17 + 0.5) * 0.06;
      dustFar.rotation.y = -t * 0.024 + Math.cos(t * 0.19) * 0.3;
      dustFar.rotation.z = Math.sin(t * 0.13 + 1.2) * 0.08;
    }

    if (heroVisible || !window.IntersectionObserver) renderer.render(scene, camera);
  }

  layout();
  requestAnimationFrame(animate);
})();
