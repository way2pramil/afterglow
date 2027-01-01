/* The lorry, the street and the house. Everything is drawn from rounded boxes, in metres. */
async function makeScene(canvas) {
  const THREE = await import('three');
  const [{ RoundedBoxGeometry }, { mergeGeometries }, { RoomEnvironment }] = await Promise.all([
    import('three/addons/geometries/RoundedBoxGeometry.js'), import('three/addons/utils/BufferGeometryUtils.js'), import('three/addons/environments/RoomEnvironment.js')]);
  const face = '"Sofia Sans Extra Condensed"';
  await Promise.race([Promise.all([document.fonts.load(`800 120px ${face}`), document.fonts.load('600 40px "Sofia Sans"')]), new Promise((r) => setTimeout(r, 2500))]);

  const C = { green: 0x1F5241, greenD: 0x163B2F, cream: 0xF7ECE0, kraft: 0xC68A58, tape: 0xE2BC91, walnut: 0x7B4A31, oak: 0xC99A6E, rust: 0xB5452F, teal: 0x2C7A83, white: 0xFAF8F5, grey: 0xB9BFC2, dark: 0x22282B, tyre: 0x2A2D30, sheet: 0x8FB0CE, bike: 0xC0392B, leaf: 0x3F7D56, strap: 0xE2572B, blanket: 0x4A6079, kerb: 0xF6CFC5, slate: 0x4D535B };
  const lerp = (a, b, t) => a + (b - a) * t, unit = (v) => Math.min(1, Math.max(0, v)), ease = (t) => t * t * (3 - 2 * t);

  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.02;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 400);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42;
  const sun = new THREE.DirectionalLight(0xFFF1E2, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { near: 1, far: 70, top: 11, bottom: -6 }); scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xF2B5A8, .55));

  const fill = new THREE.DirectionalLight(0xFFEDE4, .75); fill.position.set(2, 3, 12); scene.add(fill);

  const cols = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0 });
  const tmp = new THREE.Color();
  function kit() {
    const all = [];
    const add = (geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      geo = geo.index ? geo.toNonIndexed() : geo; geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
      const n = geo.attributes.position.count, c = new Float32Array(n * 3); tmp.set(col); for (let i = 0; i < n; i++) tmp.toArray(c, i * 3);
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); all.push(geo); return K;
    };
    /* box(width, height, depth, centre x, base y, centre z) */
    const box = (w, h, d, x, y, z, col, r = .03, rx = 0, ry = 0, rz = 0) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), col, x, y + h / 2, z, rx, ry, rz);
    const rod = (r, len, x, y, z, col, rx = 0, rz = 0, seg = 20) => add(new THREE.CylinderGeometry(r, r, len, seg), col, x, y, z, rx, 0, rz);
    const K = { add, box, rod, geo: () => mergeGeometries(all) };
    return K;
  }
  const mesh = (g, m = cols) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

  /* ---- the customer's things ---- */
  const Q = Math.PI / 2, make = {
    sofa(k) { const c = C.rust; k.box(2, .32, .86, 0, .12, 0, c, .06).box(1.99, .56, .22, 0, .29, -.33, c, .09).box(.24, .5, .88, -.88, .12, .0, c, .09).box(.24, .5, .88, .88, .12, 0, c, .09); for (const s of [-1, 1]) k.box(.745, .17, .62, s * .376, .42, .09, 0xC25440, .07).box(.72, .36, .16, s * .376, .5, -.18, 0xC25440, .07, -.16).box(.06, .12, .06, s * .85, 0, .34, C.walnut, .01).box(.06, .12, .06, s * .85, 0, -.34, C.walnut, .01); },
    armchair(k) { const c = C.teal; k.box(.84, .3, .8, 0, .13, .01, c, .07).box(.82, .62, .2, 0, .23, -.31, c, .09).box(.18, .48, .82, -.33, .13, 0, c, .08).box(.18, .48, .82, .33, .13, 0, c, .08).box(.49, .16, .58, 0, .42, .1, 0x3A8D96, .06); for (const a of [-.34, .34]) for (const b of [-.32, .34]) k.rod(.028, .14, a, .07, b, C.walnut); },
    bookcase(k) { const c = C.oak; k.box(.8, 1.8, .03, 0, 0, -.13, 0xB5865C, .005).box(.035, 1.8, .3, -.382, 0, 0, c, .01).box(.035, 1.8, .3, .382, 0, 0, c, .01); for (const y of [.05, .47, .89, 1.31, 1.765]) k.box(.74, .035, .29, 0, y, 0, c, .008); },
    piano(k) { const c = C.walnut; k.box(1.5, .68, .36, 0, .06, -.11, c, .03).box(1.5, .5, .3, 0, .7, -.14, c, .03).box(1.5, .1, .6, 0, .64, 0, c, .03).box(1.28, .035, .15, 0, .735, .19, C.white, .01).box(1.54, .04, .36, 0, 1.17, -.12, 0x69402B, .015).box(.1, .64, .08, -.66, 0, .23, c, .02).box(.1, .64, .08, .66, 0, .23, c, .02).box(.5, .24, .02, 0, .84, .02, 0x8C5A3E, .01); for (let i = 0; i < 18; i++) if (![2, 6, 9, 13, 16].includes(i)) k.box(.028, .025, .09, -.6 + i * .0705, .765, .16, C.dark, .005); },
    table(k) { k.box(1.5, .06, .85, 0, .69, 0, C.oak, .02).box(1.3, .08, .05, 0, .61, .34, 0xB98A5E, .01).box(1.3, .08, .05, 0, .61, -.34, 0xB98A5E, .01); for (const a of [-.66, .66]) for (const b of [-.34, .34]) k.box(.075, .69, .075, a, 0, b, C.oak, .015); },
    chair(k) { const c = 0x8D5B3D; k.box(.44, .045, .43, 0, .43, .01, c, .02); for (const a of [-.19, .19]) k.box(.04, .43, .04, a, 0, .18, c, .01).box(.04, .9, .04, a, 0, -.19, c, .01); k.box(.4, .1, .025, 0, .78, -.19, c, .01).box(.4, .06, .02, 0, .62, -.19, c, .01); },
    fridge(k) { k.box(.6, 1.77, .6, 0, .03, -.02, C.white, .035).box(.585, .012, .03, 0, .72, .275, 0xC9CCCB, .002).box(.025, .46, .035, -.23, .84, .3, C.grey, .01).box(.025, .3, .035, -.23, .36, .3, C.grey, .01).box(.54, .03, .5, 0, 0, -.02, C.dark, .01); },
    washer(k) { k.box(.6, .83, .57, 0, .02, -.01, C.white, .025).add(new THREE.CylinderGeometry(.2, .2, .03, 32), 0xD9DDDD, 0, .4, .28, Q).add(new THREE.CylinderGeometry(.15, .15, .03, 32), 0x3A4B55, 0, .4, .295, Q).box(.17, .07, .012, -.18, .71, .277, 0xD3D8D8, .005).rod(.032, .03, .19, .745, .285, C.grey, Q); },
    bed(k, w, tint) { k.box(1.86, .16, w, .02, .05, 0, C.oak, .02).box(1.8, .18, w - .06, .03, .2, 0, C.white, .06).box(1.28, .06, w - .01, .3, .335, 0, tint, .03).box(.06, .4, w, -.92, 0, 0, C.walnut, .02); const n = w > 1 ? [-.32, .32] : [0]; for (const z of n) k.box(.34, .08, .5, -.66, .32, z, 0xFFFFFF, .04); },
    double(k) { make.bed(k, 1.4, C.sheet); }, single(k) { make.bed(k, .9, 0xE3A08F); },
    wardrobe(k) { const c = 0xE9DCCB; k.box(1.18, 1.84, .56, 0, .04, -.01, c, .02).box(1.2, .05, .6, 0, 1.85, 0, 0xDCCBB5, .015).box(1.16, .05, .54, 0, 0, -.01, C.walnut, .01); for (const s of [-1, 1]) k.box(.56, 1.7, .025, s * .289, .1, .275, 0xF3E9DB, .012).box(.42, .76, .012, s * .289, .96, .287, 0xE9DCCB, .006).box(.42, .68, .012, s * .289, .18, .287, 0xE9DCCB, .006).rod(.018, .05, s * .055, .93, .3, C.walnut, Q); },
    drawers(k) { const c = C.walnut; k.box(.88, .84, .46, 0, .06, -.01, c, .015).box(.9, .035, .5, 0, .865, 0, 0x8D5B3D, .012); for (let i = 0; i < 3; i++) { k.box(.82, .245, .02, 0, .1 + i * .255, .225, 0x8D5B3D, .01); for (const s of [-.22, .22]) k.rod(.017, .03, s, .22 + i * .255, .245, C.tape, Q); } for (const a of [-.4, .4]) for (const b of [-.2, .2]) k.box(.05, .07, .05, a, 0, b, c, .01); },
    bike(k) { const t = (r, w, x, y, col) => k.add(new THREE.TorusGeometry(r, w, 8, 36), col, x, y, 0); const bar = (x1, y1, x2, y2, r = .019, col = C.bike) => { const l = Math.hypot(x2 - x1, y2 - y1); k.add(new THREE.CylinderGeometry(r, r, l, 10), col, (x1 + x2) / 2, (y1 + y2) / 2, 0, 0, 0, Math.atan2(y2 - y1, x2 - x1) - Q); };
      for (const x of [-.52, .52]) { t(.31, .022, x, .33, C.tyre); for (let i = 0; i < 6; i++) k.add(new THREE.CylinderGeometry(.003, .003, .6, 4), C.grey, x, .33, 0, 0, 0, i * Math.PI / 6); }
      bar(-.52, .33, -.08, .3); bar(-.08, .3, -.2, .78); bar(-.52, .33, -.17, .68); bar(-.08, .3, .34, .68); bar(-.18, .7, .33, .76); bar(.52, .33, .31, .84); bar(.31, .84, .36, .92, .016, C.dark); k.rod(.014, .32, .36, .93, 0, C.dark, Q).box(.24, .05, .13, -.22, .79, 0, C.walnut, .02).add(new THREE.TorusGeometry(.085, .012, 6, 24), C.dark, -.08, .3, .03); },
    box(k) { k.box(.45, .4, .45, 0, 0, 0, C.kraft, .012).box(.07, .404, .454, 0, -.002, 0, C.tape, .004).box(.13, .012, .002, -.13, .12, .2262, 0x8E5D38, .0005).box(.09, .012, .002, -.15, .09, .2262, 0x8E5D38, .0005); },
  };
  const shapes = {};
  for (const it of ITEMS) { const k = kit(); make[it.id](k); const g = k.geo(), [w, h, d] = it.size; g.translate(0, -h / 2, 0); shapes[it.id] = g; }

  /* ---- the lorry. Nose points right, body runs to the left of x = 0 ---- */
  const DECK = 1.02, TOP = DECK + 2.34;
  const lorry = new THREE.Group(); scene.add(lorry);
  const long = new THREE.Group(); lorry.add(long);           /* stretched to the body length */
  { const k = kit(), b = (w, h, d, x, y, z, c) => k.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z);
    b(1, .15, 2.5, -.5, DECK - .15, 0, C.greenD); b(1, 2.42, .05, -.5, DECK, -1.22, 0xEADFD0); b(1, .1, 2.54, -.5, TOP + .04, 0, C.green);
    for (const y of [.5, 1.05, 1.6]) b(1, .1, .035, -.5, DECK + y, -1.18, 0xC7A37C);
    b(1, .02, 2.34, -.5, DECK, 0, 0xB98F68); b(1, .05, .06, -.5, DECK - .17, 1.235, C.cream); b(1, .12, .1, -.5, .72, .55, C.dark); b(1, .12, .1, -.5, .72, -.55, C.dark);
    long.add(mesh(k.geo())); }
  const tail = new THREE.Group(); lorry.add(tail);
  { const k = kit(); k.box(.1, 2.5, .1, .03, DECK - .05, 1.2, C.green, .02).box(.1, 2.5, .1, .03, DECK - .05, -1.2, C.green, .02).box(.1, .12, 2.5, .03, TOP, 0, C.green, .02).box(.08, .12, 2.4, 0, .62, 0, C.dark, .02).box(.03, .16, .1, -.05, .78, 1.08, 0xB5322A, .01).box(.03, .16, .1, -.05, .78, -1.08, 0xB5322A, .01);
    for (const x of [1.05, 2.02]) k.add(new THREE.TorusGeometry(.53, .035, 8, 24, Math.PI), C.dark, x, .5, 1.1);
    tail.add(mesh(k.geo())); }
  const head = mesh((() => { const k = kit(); k.box(.09, 2.5, 2.5, .03, DECK - .05, 0, C.green, .02).box(.05, 2.3, 2.36, -.03, DECK, 0, 0xD9CBB8, .01);
    const s = new THREE.Shape(); s.moveTo(.16, .62); s.lineTo(.16, 2.72); s.quadraticCurveTo(.18, 2.86, .34, 2.87); s.lineTo(1.18, 2.84); s.quadraticCurveTo(1.42, 2.82, 1.52, 2.62); s.lineTo(1.93, 1.78); s.quadraticCurveTo(2.12, 1.72, 2.14, 1.5); s.lineTo(2.16, .62); s.lineTo(1.86, .62); s.absarc(1.3, .55, .57, .1, Math.PI - .1, false); s.lineTo(.16, .62);
    k.add(new THREE.ExtrudeGeometry(s, { depth: 2.16, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 3, curveSegments: 14 }), C.green, 0, 0, -1.08);
    k.box(.16, .24, 2.3, 2.2, .44, 0, C.cream, .05).box(.04, .34, 1.2, 2.2, .84, 0, C.greenD, .02); for (const y of [.9, .99, 1.08]) k.box(.03, .035, 1.1, 2.225, y, 0, C.cream, .01);
    for (const z of [-.86, .86]) k.box(.05, .2, .3, 2.2, .92, z, 0xFFF7E8, .04).box(.05, .07, .3, 2.2, .76, z, 0xE88A3C, .02);
    k.box(.05, .02, .01, .66, 1.52, 1.15, C.cream, .004).box(.16, .035, .02, .42, 1.44, 1.155, C.cream, .01).box(.012, 1.36, .01, .28, .98, 1.142, C.greenD, .003).box(.012, 1.1, .01, 1.5, 1.1, 1.142, C.greenD, .003);
    k.box(.3, .05, .16, .5, .5, 1.1, C.dark, .01).box(.12, .36, .2, 1.72, 1.9, 1.32, C.dark, .04).box(.2, .03, .03, 1.62, 2.2, 1.24, C.dark, .01).box(1.9, .12, .1, 1.1, .5, .5, C.dark, .02).box(1.9, .12, .1, 1.1, .5, -.5, C.dark, .02); return k.geo(); })());
  lorry.add(head);
  const glass = new THREE.MeshStandardMaterial({ color: 0x24404A, roughness: .12, metalness: .1, envMapIntensity: 2.4 });
  { const s = new THREE.Shape(); s.moveTo(.4, 1.66); s.lineTo(.4, 2.52); s.quadraticCurveTo(.42, 2.6, .5, 2.6); s.lineTo(1.16, 2.58); s.quadraticCurveTo(1.28, 2.56, 1.34, 2.44); s.lineTo(1.68, 1.72); s.lineTo(1.66, 1.66); s.closePath();
    for (const z of [1.132, -1.15]) { const m = mesh(new THREE.ExtrudeGeometry(s, { depth: .016, bevelEnabled: false }), glass); m.position.z = z; lorry.add(m); }
    const w = mesh(new RoundedBoxGeometry(.03, .84, 1.96, 2, .014), glass); w.position.set(1.765, 2.24, 0); w.rotation.z = Math.atan2(.41, .84); lorry.add(w); }
  const wheelGeo = (() => { const k = kit(); k.add(new THREE.CylinderGeometry(.46, .46, .3, 40), C.tyre, 0, 0, 0, Q).add(new THREE.CylinderGeometry(.28, .28, .32, 32), C.cream, 0, 0, 0, Q).add(new THREE.CylinderGeometry(.11, .11, .36, 20), C.green, 0, 0, 0, Q); for (let i = 0; i < 8; i++) k.add(new THREE.CylinderGeometry(.022, .022, .345, 8), C.dark, Math.cos(i * Math.PI / 4) * .19, Math.sin(i * Math.PI / 4) * .19, 0, Q); return k.geo(); })();
  const wheels = [[1.3, 0], [1.05, 1], [2.02, 1]].flatMap(([x, t]) => [-.98, .98].map((z) => { const m = mesh(wheelGeo); m.position.set(x, .46, z); (t ? tail : lorry).add(m); return m; }));
  /* The near side slides shut and carries the lettering */
  const edge = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), sideMat = new THREE.MeshStandardMaterial({ color: C.green, roughness: .62, clippingPlanes: [edge], clipShadows: true });
  const side = mesh(new THREE.BoxGeometry(1, 2.4, .05), sideMat); side.position.set(-.5, DECK + 1.2, 1.235); long.add(side);
  const post = mesh((() => { const k = kit(); return k.box(.07, 2.42, .09, 0, DECK, 1.235, C.cream, .02).geo(); })()); lorry.add(post);
  function sign(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  const S = 'M0 0H26V13H13V26H26V39H0V26H0Z';
  const letter = sign(1536, 768, (x, w, h) => { x.fillStyle = '#F7ECE0'; x.textBaseline = 'alphabetic';
    x.font = `800 430px ${face}`; x.fillText('Stowell', 20, 400); x.font = `700 132px ${face}`; x.fillText('Home removals, Bristol', 30, 560); x.font = `600 104px ${face}`; x.globalAlpha = .82; x.fillText('0117 496 0182', 30, 690); });
  const words = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.65), new THREE.MeshStandardMaterial({ map: letter, transparent: true, roughness: .6, clippingPlanes: [edge] })); words.position.set(-1.95, DECK + 1.2, 1.264); words.receiveShadow = true; lorry.add(words);
  const ramp = mesh((() => { const k = kit(); k.box(2.3, .06, 1, -1.05, -.5, 0, C.grey, .015, 0, 0, .455); for (let i = 0; i < 7; i++) k.box(.03, .03, .96, -1.9 + i * .29, -.86 + i * .142, 0, 0x8E9699, .01, 0, 0, .455); return k.geo(); })()); ramp.position.y = DECK; tail.add(ramp);
  /* Things left on the pavement: blankets and the sack truck */
  const kitbag = mesh((() => { const k = kit(); [C.blanket, 0x6B7F96, 0x54708C, 0x3F566E].forEach((c, i) => k.box(.72 - i * .02, .09, .54, -.02 * i, i * .088, .01 * i, c, .04)); return k.geo(); })()); scene.add(kitbag);

  /* ---- the street ---- */
  const DX = 37, HX = DX + 3.3, flat = new THREE.Group(); scene.add(flat);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 90), new THREE.ShadowMaterial({ color: 0x6B2F2A, opacity: .3 })); floor.rotation.x = -Q; floor.position.set(20, 0, 0); floor.receiveShadow = true; scene.add(floor);
  { const k = kit(); k.add(new THREE.BoxGeometry(160, .13, 2.6), 0xF4C4B9, 20, .065, -4.5).add(new THREE.BoxGeometry(160, .15, .16), C.kerb, 20, .075, -3.15);
    for (let i = -8; i < 30; i++) k.add(new THREE.BoxGeometry(1.5, .012, .12), 0xFBE4DD, i * 3.4, .006, 3.1); const m = mesh(k.geo()); m.castShadow = false; flat.add(m); }
  const paint = [0x6FA3A8, 0xE58B76, 0xF4EDE4, 0x7FA886, 0xC9574A, 0x8DA9CC, 0xE9A9B4, 0x4F8C99];
  const row = new THREE.Group(); scene.add(row);
  function terrace(x, c, n) { const k = kit(), W = 4.3, H = 5.9, tr = C.white, door = [C.greenD, 0x8C2F2A, 0x24404A][n % 3], win = (X, Y, w, h) => k.box(w + .2, h + .2, .1, X, Y - .1, .02, tr, .02).box(w, h, .1, X, Y, .045, 0x3B5963, .01).box(.05, h, .1, X, Y, .065, tr, .01).box(w, .05, .1, X, Y + h / 2, .065, tr, .01).box(w + .34, .08, .22, X, Y - .18, .08, tr, .02);
    k.add(new THREE.BoxGeometry(W, H, 4), c, 0, H / 2, -2).box(W + .06, .2, .3, 0, H - .05, 0, tr, .03).add(new THREE.BoxGeometry(W, .1, 3.2), C.slate, 0, H + .85, -1.35, .62).box(.9, 1.5, .7, -1.5, H + .6, -1.9, 0xA9583F, .03); for (const p of [-1.7, -1.3]) k.rod(.1, .34, p, H + 2.25, -1.9, 0xC97B56);
    for (let i = 1; i < 7; i++) { const q = -1.6 + i * .455; k.add(new THREE.BoxGeometry(W, .03, .03), 0x414750, 0, H + .9 - q * Math.sin(.62), -1.35 + q * Math.cos(.62)); }
    k.box(1.06, 2.3, .1, 1.35, .12, .03, tr, .02).box(.84, 2.1, .1, 1.35, .12, .055, door, .02).box(.84, .26, .1, 1.35, 2.24, .055, 0x3B5963, .01).rod(.03, .06, 1.08, 1.1, .12, C.tape, Q).box(1.2, .12, .5, 1.35, 0, .24, 0xE8D8CC, .02);
    k.box(2.1, 2.3, .6, -.85, .12, .2, c, .04).box(2.2, .14, .72, -.85, 2.4, .22, tr, .03); for (const q of [-1.5, -.85, -.2]) k.box(.56, 1.25, .05, q, .85, .5, 0x3B5963, .01).box(.05, 1.35, .07, q + .32, .8, .5, tr, .01); k.box(2.1, .09, .1, -.85, .78, .5, tr, .01);
    win(-.95, 3.5, .8, 1.35); win(1.15, 3.5, .8, 1.35);
    const m = mesh(k.geo()); m.position.set(x, 0, -5.9); return m; }
  for (let i = 0; i < 5; i++) row.add(terrace(17 + i * 4.32, paint[i % paint.length], i));
  const lamps = new THREE.Group(); scene.add(lamps); for (const x of [13.4, 24, 33.5]) { const k = kit(); k.rod(.05, 4.4, 0, 2.2, 0, C.greenD).box(.9, .06, .1, .4, 4.36, 0, C.greenD, .02).box(.4, .09, .17, .76, 4.28, 0, 0xFFF1D8, .03).rod(.09, .5, 0, .25, 0, C.greenD); const m = mesh(k.geo()); m.position.set(x, 0, -3.5); lamps.add(m); }

  /* ---- the new house, open like a doll's house ---- */
  const HW = 10.2, F0 = .2, F1 = 2.95, EAVE = 5.65, house = new THREE.Group(); house.position.x = HX; scene.add(house);
  { const k = kit(), b = (w, h, d, x, y, z, c) => k.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z), sky = 0xBFE0E6;
    b(HW + .5, .2, 4.3, HW / 2, 0, -.75, 0xE8D8CC); b(HW, .16, 3.8, HW / 2, F1 - .16, -.75, 0xF3E7DA); b(HW, .16, 3.8, HW / 2, EAVE - .1, -.75, 0xF3E7DA);
    b(5.1, .02, 3.7, 2.6, F0, -.75, C.oak); b(4.9, .02, 3.7, 7.6, F0, -.75, 0xE9E3DA); for (let i = 0; i < 9; i++) b(.02, .005, 3.7, 5.3 + i * .55, F0 + .02, -.75, 0xCFC7BB); b(HW, .02, 3.7, HW / 2, F1, -.75, 0xD3A881);
    const wall = (x0, x1, y, c) => b(x1 - x0, 2.6, .08, (x0 + x1) / 2, y, -2.6, c); wall(0, 5.15, F0, 0x86B3AC); wall(5.15, HW, F0, 0xF2D9C6); wall(0, 4.75, F1, 0xB9CCDF); wall(4.75, HW, F1, 0xE8B7AA);
    for (const x of [-.04, HW + .04]) b(.16, 5.5, 3.9, x, F0, -.75, 0x3F7683); b(.1, 2.55, 3.1, 5.15, F0, -1.05, 0xF7EFE6); b(.1, 2.55, 3.1, 4.75, F1, -1.05, 0xF7EFE6);
    const win = (x, y, w, h) => { k.box(w + .18, h + .18, .06, x, y - .09, -2.55, C.white, .02).box(w, h, .06, x, y, -2.535, sky, .01).box(.05, h, .06, x, y, -2.52, C.white, .01).box(w + .3, .06, .16, x, y - .13, -2.5, C.white, .02); };
    win(2.2, 1.35, 1.3, 1.1); win(8.9, 1.5, 1.1, .95); win(1.9, 4.1, 1.1, 1); win(6.6, 4.1, 1.1, 1);
    k.box(2.9, .86, .6, 8.7, F0, -2.25, 0x6B8F7B, .02).box(3, .05, .66, 8.7, F0 + .86, -2.24, C.white, .015); for (let i = 0; i < 4; i++) k.box(.68, .72, .02, 7.63 + i * .715, F0 + .08, -1.945, 0x7BA08B, .01).box(.16, .025, .03, 7.63 + i * .715, F0 + .7, -1.93, C.tape, .008); k.box(.66, .02, .4, 8.9, F0 + .91, -2.24, C.grey, .01).rod(.018, .26, 8.9, F0 + 1.03, -2.44, C.grey);
    k.box(HW + .7, .13, 2.75, HW / 2, EAVE + .78, .32, C.slate, .03, .6).box(HW + .7, .13, 2.75, HW / 2, EAVE + .78, -1.84, C.slate, .03, -.6).box(HW + .7, .14, .2, HW / 2, EAVE + 1.56, -.76, 0x3F454D, .05);
    for (let i = 1; i < 6; i++) { const q = -1.375 + i * .458; k.add(new THREE.BoxGeometry(HW + .68, .03, .03), 0x414750, HW / 2, EAVE + .905 - q * Math.sin(.6), .32 + q * Math.cos(.6)); }
    for (const x of [.02, HW - .02]) { const t = new THREE.Shape(); t.moveTo(-2.05, 0); t.lineTo(0, 1.52); t.lineTo(2.05, 0); t.closePath(); k.add(new THREE.ExtrudeGeometry(t, { depth: .12, bevelEnabled: false }), 0x3F7683, x - .06, EAVE, -.76, 0, Q); }
    k.box(.95, 1.5, .7, 8.2, EAVE + .9, -1.5, 0xA9583F, .03); for (const p of [8, 8.4]) k.rod(.11, .36, p, EAVE + 2.55, -1.5, 0xC97B56);
    const g = k.geo(); house.add(mesh(g)); }
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), frontMat = cols.clone(); frontMat.clippingPlanes = [ground]; frontMat.clipShadows = true;
  const front = mesh((() => { const k = kit(), c = 0x4F8C99, tr = C.white, win = (X, Y, w, h) => { k.box(w + .24, h + .24, .1, X, Y - .12, .02, tr, .02).box(w, h, .1, X, Y, .045, 0x35535D, .01).box(.06, h, .1, X, Y, .065, tr, .01).box(w, .05, .1, X, Y + h / 2, .065, tr, .01).box(w + .42, .09, .24, X, Y - .2, .08, tr, .02); };
    k.add(new THREE.BoxGeometry(HW + .2, 5.5, .14), c, HW / 2, 2.95, 0).box(HW + .3, .18, .3, HW / 2, 5.56, .04, tr, .03).box(HW + .24, .1, .2, HW / 2, 2.86, .04, tr, .02); win(1.5, 1.1, 1.5, 1.35); win(3.7, 1.1, 1.1, 1.35); win(8.4, 1.1, 1.8, 1.35); win(1.5, 3.9, 1.2, 1.2); win(3.7, 3.9, 1.1, 1.2); win(5.9, 3.9, 1.1, 1.2); win(8.4, 3.9, 1.5, 1.2);
    k.box(1.24, 2.5, .12, 5.9, .2, .03, tr, .02).box(1, 2.1, .12, 5.9, .2, .06, 0xB5452F, .02).box(1, .26, .12, 5.9, 2.34, .06, 0x35535D, .01).box(.3, .05, .05, 5.9, 1.15, .13, C.tape, .01).rod(.035, .08, 6.28, 1.1, .15, C.tape, Q); for (const y of [.38, 1.32]) for (const x of [5.68, 6.12]) k.box(.32, .74, .02, x, y, .12, 0xA23B27, .01); k.box(1.5, .1, .6, 5.9, 0, .3, 0xE8D8CC, .02); return k.geo(); })(), frontMat); front.position.z = 1.2; house.add(front);
  { const k = kit(); k.rod(.09, 1.3, 12.6, .65, -1.5, C.walnut).add(new THREE.IcosahedronGeometry(1.05, 3), C.leaf, 12.6, 2.1, -1.5).add(new THREE.IcosahedronGeometry(.7, 3), 0x4C8E63, 13.2, 1.75, -1.2).add(new THREE.IcosahedronGeometry(.65, 3), 0x367050, 12.05, 1.8, -1.35).box(1.6, .5, .4, 11.6, 0, .2, 0x4C8E63, .16); house.add(mesh(k.geo())); }

  /* Where each thing ends up: x, base y, z, quarter turns */
  const spots = {
    sofa: [[2.2, F0, -1.95, 0], [.62, F0, -.3, 1]], armchair: [[3.75, F0, -.75, -.45], [3.9, F1, .2, -.5]], bookcase: [[.5, F0, -2.3, 0], [3.95, F0, -2.3, 0], [5.5, F1, -2.3, 0]], piano: [[4.72, F0, -.1, -1]],
    table: [[7.7, F0, -.15, 0]], chair: [[7.3, F0, -.85, 0], [8.1, F0, -.85, 0], [7.3, F0, .55, 2], [8.1, F0, .55, 2], [6.65, F0, -.15, 1], [8.75, F0, -.15, -1]], fridge: [[5.6, F0, -2.2, 0]], washer: [[6.4, F0, -2.2, 0]],
    double: [[1.05, F1, -.95, 0], [9.1, F1, -.35, 2]], single: [[5.9, F1, -.55, 0]], wardrobe: [[4.02, F1, -2.2, 0], [9.5, F1, -2.2, 0], [8.25, F1, -2.2, 0]], drawers: [[2.85, F1, -2.25, 0], [7.15, F1, -2.25, 0], [2.95, F0, .55, 0], [.55, F1, .55, 0]],
    bike: [[11.3, .02, 1.25, .12], [11.5, .02, 1.75, .05], [11.9, .02, 2.25, -.05]],
  };
  const piles = [[9.75, F0, .6], [9.2, F0, .75], [4.3, F0, .75], [1.35, F0, .75], [5.25, F1, .75], [7.5, F1, .7], [4.35, F1, .8], [.32, F1, .85], [9.75, F0, -.1], [6.2, F0, .8], [8, F1, .2], [5.3, F0 + 2.75, .1], [10.75, .02, .6], [10.75, .02, 1.2], [13.4, .02, 1.4], [14, .02, 1.3]];
  function spot(id, n) {
    if (id === 'box') { const c = piles[Math.floor(n / 3)]; if (c) return [c[0] + (n % 3) * .012, c[1] + (n % 3) * .4, c[2], (n % 2 ? .04 : -.03)]; const m = n - piles.length * 3; return [14.8 + (m % 6) * .5, .02 + Math.floor(m / 24) * .4, .2 + (Math.floor(m / 6) % 4) * .5, .02]; }
    const s = spots[id][n]; if (s) return s; const m = n - spots[id].length; return [-1.1 - (m % 2) * 2.2, .02, 2.6 + Math.floor(m / 2) * 1.05, 0];
  }

  /* ---- keeping the pieces in step with the list ---- */
  const live = new Map(), fly = [], e1 = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = new THREE.Vector3(), vb = new THREE.Vector3();
  let body = 0, bodyGoal = 3.9, first = true, pack = null;
  function load(p, still) {
    pack = p; bodyGoal = p.lorry.len; if (!body || still) body = bodyGoal;
    const seen = new Set(); let fresh = 0;
    const last = p.out.filter((o) => !o.out).sort((a, b) => a.x - b.x || b.y - a.y); last.forEach((o, i) => { o.rank = last.length > 1 ? i / (last.length - 1) : 0; });
    let side = 0;
    for (const o of p.out) {
      seen.add(o.key); const it = BY[o.id]; let m = live.get(o.key);
      if (!m) { m = mesh(shapes[o.id], cols); m.userData = { id: o.id, key: o.key, pos: new THREE.Vector3(), rot: 0, s: 1, wait: 0 }; scene.add(m); live.set(o.key, m); m.userData.fresh = true; }
      const u = m.userData; u.dead = false; u.rank = o.rank || 0; u.out = o.out;
      if (o.out) { const n = side++; u.goal = new THREE.Vector3(-p.lorry.len - 2.9 - (n % 9) * .95, it.size[1] / 2, 1.9 + Math.floor(n / 9) * .9); u.turn = 0; u.flat = false; }
      else { u.goal = new THREE.Vector3(o.x, DECK + .02 + o.y, o.z); u.turn = o.turn; u.flat = !!it.flat; }
      const s = spot(o.id, +o.key.slice(o.id.length)); u.home = new THREE.Vector3(HX + s[0], s[1] + it.size[1] / 2, s[2]); u.homeTurn = s[3];
      if (u.fresh) { u.fresh = false; if (still || first) { u.pos.copy(u.goal); u.s = 1; } else { u.pos.set(-p.lorry.len - 1.6, u.goal.y, u.goal.z * .6); u.s = .01; u.wait = Math.min(.5, fresh++ * .016); } }
    }
    for (const [key, m] of live) if (!seen.has(key)) m.userData.dead = true;
    first = false;
  }
  const qOf = (q, turn, flat) => q.setFromEuler(e1.set(flat ? Q : 0, turn * Q, 0, 'YXZ'));

  /* ---- small pictures of each piece, bare and wrapped ---- */
  const quilt = sign(256, 256, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(20,34,54,.34)'; x.lineWidth = 5; x.setLineDash([11, 7]); for (let i = -256; i < 512; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.moveTo(i + 256, 0); x.lineTo(i, 256); x.stroke(); } });
  quilt.wrapS = quilt.wrapT = THREE.RepeatWrapping;
  const felt = new THREE.MeshStandardMaterial({ color: 0x5E7A99, map: quilt, roughness: .95 });
  function wrapped(it) {
    const g = new THREE.Group(), [w, h, d] = it.size;
    if (it.id === 'box') { g.add(mesh(shapes.box)); const t = sign(256, 180, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 180); x.fillStyle = '#14261F'; x.font = `800 86px ${face}`; x.fillText('Kitchen', 18, 84); x.font = '600 38px "Sofia Sans"'; x.fillText('12 of 30', 20, 146); }); const l = new THREE.Mesh(new THREE.PlaneGeometry(.22, .155), new THREE.MeshStandardMaterial({ map: t, roughness: .7 })); l.position.set(.08, .05, .2285); g.add(l); return g; }
    const q = shapes[it.id].clone(), P = q.attributes.position, N = q.attributes.normal, U = q.attributes.uv;
    for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i)); const [a, b] = nx > ny && nx > nz ? [P.getZ(i), P.getY(i)] : ny > nz ? [P.getX(i), P.getZ(i)] : [P.getX(i), P.getY(i)]; U.setXY(i, a * 2.2, b * 2.2); }
    const thin = it.id === 'chair' || it.id === 'bike' || it.id === 'table'; const m = mesh(q, felt); g.add(m);
    if (!thin) { /* a blanket hides the detail, so cover the front too */ const c = new RoundedBoxGeometry(w + .03, (it.id === 'sofa' || it.id === 'armchair' ? h * .62 : h) + .02, d + .03, 3, .05), p = c.attributes.position, n = c.attributes.normal, u = c.attributes.uv; for (let i = 0; i < p.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i)); const [a, b] = nx > ny && nx > nz ? [p.getZ(i), p.getY(i)] : ny > nz ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)]; u.setXY(i, a * 2.2, b * 2.2); } const o = mesh(c, felt); if (it.id === 'sofa' || it.id === 'armchair') o.position.y = -h * .19; g.add(o);
      const k = kit(), bh = it.id === 'sofa' || it.id === 'armchair' ? h * .62 : h, by = it.id === 'sofa' || it.id === 'armchair' ? -h * .19 : 0, tall = h > w; if (tall) for (const y of [-.28, .26]) k.add(new THREE.BoxGeometry(w + .06, .05, d + .06), C.strap, 0, y * h, 0); else for (const x of [-.27, .27]) k.add(new THREE.BoxGeometry(.05, bh + .05, d + .06), C.strap, x * w, by, 0); g.add(mesh(k.geo())); }
    return g;
  }
  let shown = null;
  function pictures(list, size, kind) {     /* returns { id: canvas } */
    const old = gl.getSize(new THREE.Vector2()), r = gl.getPixelRatio(), set = new THREE.Scene(), eye = new THREE.PerspectiveCamera(16, size[0] / size[1], .1, 50), out = {};
    set.environment = scene.environment; set.environmentIntensity = .62; const s = new THREE.DirectionalLight(0xFFF3E6, 2.3); s.position.set(-1.6, 6, 3.4); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); s.shadow.normalBias = .02; set.add(s);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: .16 })); fl.rotation.x = -Q; fl.receiveShadow = true; set.add(fl);
    eye.clearViewOffset(); gl.setPixelRatio(1); gl.setSize(size[0], size[1], false);
    for (const it of list) { const o = kind === 'wrapped' ? wrapped(it) : mesh(shapes[it.id]), [w, h, d] = it.size; fl.position.y = -h / 2 - .01; set.add(o);
      const big = Math.max(h * 1.12 + d * .25, (w * .9 + d * .55) * size[1] / size[0] * 1.04), dist = big / 2 / Math.tan(8 * Math.PI / 180) * 1.2 + d / 2; eye.position.set(.48, .36, .9).normalize().multiplyScalar(dist); eye.lookAt(0, 0, 0); gl.render(set, eye);
      const c = document.createElement('canvas'); c.width = size[0]; c.height = size[1]; c.getContext('2d').drawImage(canvas, 0, 0); out[it.id] = c; set.remove(o); }
    gl.setPixelRatio(r); gl.setSize(old.x || 2, old.y || 2, false); if (shown) { aim(...shown); gl.render(scene, cam); } return out;
  }

  /* ---- drawing one frame ---- */
  let W = 2, H = 2;
  const size = (w, h, dpr) => { W = w; H = h; gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const view = { x: 0, y: 2, z: 0, w: 9, h: 4, dx: .2, dy: .2 }, half = Math.tan(10 * Math.PI / 180);
  function aim(v, r) {          /* fit v.w by v.h metres, centred on v, into the screen rectangle r */
    const ppm = Math.min(r.w / v.w, r.h / v.h), dist = H / (ppm * 2 * half); va.set(v.dx, v.dy, 1).normalize();
    cam.position.set(v.x + va.x * dist, v.y + va.y * dist, v.z + va.z * dist); cam.lookAt(v.x, v.y, v.z); cam.near = Math.max(1, dist - 40); cam.far = dist + 60;
    cam.setViewOffset(W, H, W / 2 - (r.x + r.w / 2), H / 2 - (r.y + r.h / 2), W, H); cam.updateMatrixWorld();
    sun.target.position.set(v.x, 1, 0); sun.position.set(v.x - 9, 17, 13); const reach = Math.max(8, v.w * .62); if (Math.abs(sun.shadow.camera.right - reach) > .2) { sun.shadow.camera.left = -reach; sun.shadow.camera.right = reach; sun.shadow.camera.updateProjectionMatrix(); }
  }
  /* s: { drive, shut, open, unload, away } all 0 to 1 */
  function frame(dt, s, v, r) {
    let busy = false; const k = 1 - Math.exp(-dt * 9);
    body += (bodyGoal - body) * (1 - Math.exp(-dt * 7)); if (Math.abs(bodyGoal - body) > .003) busy = true; else body = bodyGoal;
    const lx = s.drive * DX + s.away * 42, shut = Math.max(s.shut * (1 - s.open), ease(unit(s.away * 14)));   /* leaving: side on, pull out into the road, then away */
    lorry.position.x = lx; lorry.position.z = ease(unit(s.away * 9)) * 4.1; long.scale.x = body; tail.position.x = -body; for (const w of wheels) w.rotation.z = -lx / .46;
    edge.constant = -(lx + lerp(.06, -body - .12, shut)); post.position.x = lerp(.0, -body + .0, shut); post.visible = shut > .002 && shut < .998; side.visible = words.visible = shut > .002; words.scale.setScalar(body * .7 / 3.3); words.position.x = -body * .5 + .08;
    ramp.scale.setScalar(Math.max(.001, 1 - ease(unit(s.shut * 3)))); ramp.visible = s.shut < .33; kitbag.position.set(-body - 1.9, .02, 1.75);
    row.visible = lamps.visible = !s.calm; front.position.y = -6.2 * s.open; front.visible = s.open < .999;
    for (const [key, m] of live) {
      const u = m.userData;
      if (u.wait > 0) { u.wait -= dt; busy = true; m.visible = false; continue; } m.visible = true;
      const gs = u.dead ? 0 : 1; u.s += (gs - u.s) * k; if (!u.dead) u.pos.lerp(u.goal, k); if (Math.abs(gs - u.s) > .004 || u.pos.distanceToSquared(u.goal) > .00002) busy = true; else { u.s = 1; u.pos.copy(u.goal); }
      if (u.dead && u.s < .03) { scene.remove(m); live.delete(key); continue; }
      if (u.out) { m.position.copy(u.pos); m.scale.setScalar(u.s * (1 - unit(s.shut * 3))); m.visible = s.shut < .33; qOf(m.quaternion, 0, false); continue; }
      const t = ease(unit(s.unload * 2.1 - u.rank * 1.1)); va.copy(u.pos); va.x += lx - s.away * 42 * (t > 0 ? 1 : 0);
      if (t > 0) { vb.copy(u.home); const a = Math.sin(t * Math.PI); va.lerp(vb, t); va.z += a * 3.1; va.y += a * (1.1 + Math.abs(u.home.y - u.pos.y) * .3); }
      m.position.copy(va); m.scale.setScalar(u.s); qOf(qa, u.turn, u.flat); if (t > 0) { qOf(qb, u.homeTurn, false); qa.slerp(qb, t); } m.quaternion.copy(qa);
    }
    shown = [v, r]; aim(v, r); gl.render(scene, cam); return busy;
  }
  const px = (x, y, z) => { va.set(x, y, z).project(cam); return [(va.x + 1) / 2 * W, (1 - va.y) / 2 * H]; };
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
  function pick(x, y) { pt.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(pt, cam); const hit = ray.intersectObjects([...live.values()], false)[0]; if (!hit) return null; const m = hit.object, [w, h, d] = BY[m.userData.id].size; return { id: m.userData.id, at: px(m.position.x, m.position.y + (m.userData.flat ? d : h) / 2, m.position.z) }; }
  return { load, frame, size, px, pick, pictures, DX, HX, HW, TOP, get body() { return body; } };
}
