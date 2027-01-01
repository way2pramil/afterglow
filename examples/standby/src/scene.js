/* The stage. Everything is in metres: x across, y up, z toward the audience */
async function makeStage(canvas) {
  const THREE = await import('three'), { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.3; r.setClearColor(0x0a0708);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 60);
  scene.add(new THREE.HemisphereLight(0x9aa2cc, 0x4a3838, .5));
  const mat = (c, rough = .9, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, ...o });
  const put = (g, m, x = 0, y = 0, z = 0, cast = true) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = cast; k.receiveShadow = true; scene.add(k); return k; };

  /* boards */
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 1024; const b = bc.getContext('2d'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 16; i++) { const v = 118 + rnd() * 26; b.fillStyle = `rgb(${v},${v * .84},${v * .7})`; b.fillRect(0, i * 64, 1024, 64); for (let g = 0; g < 26; g++) { b.fillStyle = `rgba(40,24,16,${rnd() * .09})`; b.fillRect(rnd() * 900, i * 64 + rnd() * 62, 80 + rnd() * 500, 1 + rnd() * 2); } b.fillStyle = 'rgba(20,10,8,.6)'; b.fillRect(0, i * 64, 1024, 2.5); b.fillRect(rnd() * 1000, i * 64, 2.5, 64); }
  const boards = new THREE.CanvasTexture(bc); boards.colorSpace = THREE.SRGBColorSpace; boards.anisotropy = 8;
  const floor = put(new THREE.PlaneGeometry(12.6, 8.4), mat(0xffffff, .72, { map: boards }), 0, 0, -.1, false); floor.rotation.x = -Math.PI / 2;
  put(new THREE.BoxGeometry(12.6, .7, .1), mat(0x2a1e1c), 0, -.36, 4.14, false);
  const cloth = put(new THREE.PlaneGeometry(13, 7), mat(0xd9d6d2, 1), 0, 3.4, -4.3, false);
  /* black drapes at both sides, in folds */
  const fold = new THREE.PlaneGeometry(1.9, 7, 60, 1), fp = fold.attributes.position; for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(fp.getX(i) * 17) * .07 + Math.sin(fp.getX(i) * 7.3) * .05); fold.computeVertexNormals();
  const velvet = mat(0x4a2a31, 1, { side: THREE.DoubleSide }); for (const s of [-1, 1]) for (const [x, z] of [[6.05, 1.9], [5.75, -1.1], [5.5, -3.3]]) put(fold, velvet, s * x, 3.4, z);
  /* the bar the lanterns hang on */
  const steel = mat(0x4a4548, .5), bar = (z, y = 5.35) => { const t = put(new THREE.CylinderGeometry(.03, .03, 12, 8), steel, 0, y, z, false); t.rotation.z = Math.PI / 2; };
  bar(.2); bar(-2.7);

  /* the set of The Winter's Tale: a plinth, a bench, a bare tree, an arch */
  const stone = mat(0xcfc6ba, .85), wood = mat(0x6d4a36, .8), bark = mat(0x5f4c42, .95);
  put(new RoundedBoxGeometry(1.5, .22, 1.2, 3, .03), stone, 2.2, .11, -1.5); put(new RoundedBoxGeometry(1.14, .3, .9, 3, .03), stone, 2.2, .37, -1.5);
  put(new RoundedBoxGeometry(1.7, .09, .44, 2, .02), wood, -.9, .48, -1.9); for (const x of [-1.6, -.2]) put(new THREE.BoxGeometry(.09, .44, .38), wood, x, .22, -1.9);
  const limb = (a, z, w, w2) => { const A = new THREE.Vector3(...a), Z = new THREE.Vector3(...z), d = Z.clone().sub(A), m = put(new THREE.CylinderGeometry(w2, w, d.length(), 9), bark); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  const T = -3.7, Z = -2.1; limb([T, 0, Z], [T + .12, 1.5, Z], .17, .12); limb([T + .12, 1.45, Z], [T - .5, 2.9, Z + .1], .11, .05); limb([T + .12, 1.45, Z], [T + .75, 2.75, Z - .1], .1, .05); limb([T - .2, 2.2, Z], [T + .15, 3.35, Z], .06, .025); limb([T - .5, 2.85, Z + .1], [T - 1.15, 3.55, Z], .05, .02); limb([T + .7, 2.65, Z], [T + 1.35, 3.3, Z + .1], .05, .02); limb([T + .5, 2.25, Z], [T + 1.25, 2.4, Z + .25], .045, .018); limb([T - .33, 2.5, Z], [T - 1, 2.75, Z + .2], .04, .016); limb([T + 1.1, 3.05, Z], [T + 1.05, 3.65, Z], .03, .012);
  const arch = new THREE.Shape(); arch.moveTo(-1.15, 0); arch.lineTo(-1.15, 2.5); arch.absarc(0, 2.5, 1.15, Math.PI, 0, true); arch.lineTo(1.15, 0); arch.lineTo(.85, 0); arch.lineTo(.85, 2.5); arch.absarc(0, 2.5, .85, 0, Math.PI, false); arch.lineTo(-.85, 0); arch.closePath();
  put(new THREE.ExtrudeGeometry(arch, { depth: .28, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 28 }), stone, 2.2, 0, -2.75);

  /* people: a robe turned on a lathe, a head, hair */
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28);
  function person(robe, hair, h, woman) {
    const g = new THREE.Group(), add = (geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
    add(lathe(woman ? [[.001, 0], [.36, 0], [.33, .12], [.22, .62], [.145, .98], [.17, 1.2], [.185, 1.33], [.1, 1.43], [.055, 1.47], [.05, 1.55]] : [[.001, 0], [.3, 0], [.29, .1], [.25, .6], [.215, .95], [.235, 1.2], [.23, 1.36], [.12, 1.46], [.06, 1.49], [.055, 1.56]]), robe, 0, 0, 0);
    for (const s of [-1, 1]) { const a = add(new THREE.CapsuleGeometry(.052, .52, 4, 10), robe, s * .235, 1.07, .05); a.rotation.z = s * .17; a.rotation.x = -.16; add(new THREE.SphereGeometry(.045, 12, 10), skin, s * .285, .76, .1); }
    add(new THREE.SphereGeometry(.115, 24, 18), skin, 0, 1.66, 0).scale.set(.9, 1.12, .98); const hr = add(new THREE.SphereGeometry(.125, 24, 18, 0, 6.3, 0, 1.75), hair, 0, 1.685, -.014); hr.rotation.x = -.35; if (woman) add(new THREE.SphereGeometry(.075, 16, 12), hair, 0, 1.72, -.13);
    g.scale.setScalar(h); scene.add(g); return g;
  }
  const skin = mat(0xc99a80, .7), cast = {
    leontes: person(mat(0x7a2530, .8), mat(0x2c211d), 1.04), hermione: person(mat(0xe9e2d6, .75), mat(0xb9a58a, .8), 1, true), perdita: person(mat(0x6f8f5a, .85), mat(0x6a3b22), .95, true), antigonus: person(mat(0x4b5566, .9), mat(0x9b938c), 1.01),
  };
  const bear = new THREE.Group(), fur = mat(0x94694a, 1), ball = (x, y, z, a, bb, c, m = fur) => { const k = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 20), m); k.position.set(x, y, z); k.scale.set(a, bb, c); k.castShadow = k.receiveShadow = true; bear.add(k); return k; };
  ball(0, 1, 0, .52, .74, .46); ball(0, 1.55, .04, .4, .42, .36); ball(0, 2.05, .1, .29, .27, .28); ball(0, 1.98, .36, .13, .11, .16); ball(0, 2.02, .5, .05, .04, .04, mat(0x15100f, .5)); for (const s of [-1, 1]) { ball(s * .22, 2.27, .04, .085, .09, .05); ball(s * .47, 1.72, .32, .13, .14, .36).rotation.x = -.5; ball(s * .24, .3, .06, .2, .34, .22); ball(s * .25, .07, .2, .17, .08, .26); ball(s * .1, 2.1, .355, .02, .024, .015, mat(0x0c0909, .2)); } scene.add(bear); cast.bear = bear;

  /* lanterns */
  const beamMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() }, a: { value: 0 }, e: { value: 1 } },
    vertexShader: 'varying vec3 n; varying vec3 v; varying float h; void main(){ h = uv.y; vec4 p = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 c; uniform float a; uniform float e; varying vec3 n; varying vec3 v; varying float h; void main(){ float f = pow(abs(dot(normalize(n), v)), 1.4 + e * 2.2); float g = mix(.12, 1., pow(h, 2.2)) * smoothstep(0., .1, h); gl_FragColor = vec4(c * f * g * a, 1.); }' });
  const lamps = LIGHTS.map((L) => {
    const s = new THREE.SpotLight(0xffffff, 0, 0, .3, .5, 0); s.position.set(...L.at); s.castShadow = L.id < 8; if (s.castShadow) { s.shadow.mapSize.set(1024, 1024); s.shadow.camera.near = .8; s.shadow.camera.far = 22; s.shadow.bias = -.0006; s.shadow.normalBias = .03; s.shadow.radius = 4; } scene.add(s, s.target);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 64, 1, true).translate(0, -.5, 0), beamMat()); cone.visible = false; scene.add(cone);
    const body = new THREE.Group(); if (L.at[2] < 3) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.12, .15, .42, 18), steel); k.position.y = .1; body.add(k); body.position.copy(s.position); scene.add(body); }
    const glass = new THREE.Mesh(new THREE.CircleGeometry(.14, 24), new THREE.MeshBasicMaterial({ color: 0x000000 })); glass.position.y = -.115; glass.rotation.x = Math.PI / 2; body.add(glass);
    return { L, s, cone, body, glass };
  });
  const down = new THREE.Vector3(0, -1, 0), dir = new THREE.Vector3(), col = new THREE.Color(), end = new THREE.Vector3(), target = (L, x, z) => L.cloth ? end.set(x, z, -4.25) : end.set(x, 0, z);

  const api = {
    size(w, h) { r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.setSize(w, h, false); const a = w / h, need = Math.max(6.3, 11.4 / a), dist = need / 2 / Math.tan(13 * Math.PI / 180); cam.aspect = a; cam.position.set(0, 3.5, dist - .5); cam.lookAt(0, a < 1.55 ? 2.52 : 2.42, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); },
    /* look: 8 lights with level 0..1, colour [r,g,b] linear, spread in degrees, soft 0..1, x, z */
    draw(look, marks, sel) {
      lamps.forEach(({ L, s, cone, body, glass }, i) => {
        const q = look[i], lv = Math.pow(q.lv, 1.35), t = target(L, q.x, q.z); s.target.position.copy(t); s.target.updateMatrixWorld(); s.angle = q.s * Math.PI / 360; s.penumbra = .06 + q.f * .94; col.setRGB(...q.c.map((n) => n * .93 + .07)); s.color.copy(col); s.intensity = lv * L.power * (L.cloth ? 2 : 3);
        dir.copy(t).sub(s.position); const len = dir.length() * 1.06; dir.normalize(); cone.visible = lv > .004; cone.position.copy(s.position); cone.quaternion.setFromUnitVectors(down, dir); cone.scale.set(Math.tan(s.angle) * len, len, Math.tan(s.angle) * len); cone.material.uniforms.c.value.copy(col); cone.material.uniforms.a.value = lv * (L.haze ?? .3) * (i === sel ? 1.35 : 1); cone.material.uniforms.e.value = q.f;
        body.quaternion.copy(cone.quaternion); glass.material.color.copy(col).multiplyScalar(.15 + lv * 3);
      });
      for (const k in cast) { const m = marks[k]; cast[k].visible = Math.abs(m[0]) < 6.6; cast[k].position.set(m[0], m[3] || 0, m[1]); cast[k].rotation.y = m[2] || 0; }
      r.shadowMap.needsUpdate = true; r.render(scene, cam);
    },
    at(i, x, z, w, h) { const v = target(LIGHTS[i], x, z).clone().project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; },
    hit(i, px, py, w, h) { const v = new THREE.Vector3(px / w * 2 - 1, 1 - py / h * 2, .5).unproject(cam).sub(cam.position).normalize(), p = cam.position; if (LIGHTS[i].cloth) { const k = (-4.25 - p.z) / v.z; return [p.x + v.x * k, p.y + v.y * k]; } if (v.y > -.02) v.y = -.02; const k = -p.y / v.y; return [p.x + v.x * k, p.z + v.z * k]; },
    lost(f) { canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); f(true); }); canvas.addEventListener('webglcontextrestored', () => f(false)); },
  };
  api.size(800, 500); return api;
}
