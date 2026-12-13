// Chapter Three, Part One: the troopship's hold, in 2.5D (three.js). Loaded by the game only when this part starts.
import * as THREE from './three.module.min.js';

export async function startHold(o){
  const wrap = o.wrap, base = o.base || 'assets/';
  const cv = document.createElement('canvas'); cv.className = 'h3d';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  const after = o.after || wrap.querySelector('canvas'); after.after(cv);   // just above the game canvas, below the HUD and cards
  const fx = document.createElement('div'); fx.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,transparent 48%,rgba(0,0,0,.5) 80%,rgba(0,0,0,.85) 100%)'; cv.after(fx);
  const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:#f7e2b5;opacity:0'; fx.after(flashEl);

  const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.5;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07080c); scene.fog = new THREE.Fog(0x0a0c12, 10, 26);
  const camera = new THREE.PerspectiveCamera(38, 16/9, .1, 120);
  function resize(){ const w = wrap.clientWidth || innerWidth, h = wrap.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);

  /* ---- textures ---- */
  const loader = new THREE.TextureLoader();
  const load = (p, rep) => new Promise(res => loader.load(base + p + '?v=11', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if(rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.aspect = t.image.width/t.image.height; res(t); }, undefined, () => res(null)));
  const HN = ['run_1','run_2','run_3','run_4','run_5','run_6','run_7','run_8','idle_1','idle_2','idle_3','jump_0','jump','jump_2','fall','land','front_idle','back_idle','front_hop_1','front_hop_2','back_hop_1','back_hop_2','front_walk_1','front_walk_2','front_walk_3','front_walk_4','back_walk_1','back_walk_2','back_walk_3','back_walk_4'];
  const HT = {};
  const netArt = await load('pagoda/net.webp');
  const [crate, floorT, wallT, barrelT, lanternT, doorT, g1, g2, bottleT, bellT, postT] = await Promise.all([
    load('hold/crate.webp'), load('hold/floor.webp', true), load('hold/wall.webp', true), load('hold/barrel.webp'), load('hold/lantern.webp'), load('hold/door.webp'), load('hold/giant_1.webp'), load('hold/giant_2.webp'), load('harbour/bottle.webp'), load('harbour/bell.webp'), load('harbour/bellpost.webp'),
    ...HN.map(n => load(`harbour/${n}.webp`).then(t => HT[n] = t))]);
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,220,150,.95)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();
  const netT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.strokeStyle = '#000'; g.lineWidth = 4;
    for(let i = -6; i < 12; i++){ g.beginPath(); g.moveTo(i*34, 0); g.quadraticCurveTo(i*34 + 70, 256, i*34 + 24, 512); g.stroke(); g.beginPath(); g.moveTo(i*34 + 160, 0); g.quadraticCurveTo(i*34 + 90, 256, i*34 + 140, 512); g.stroke(); }
    const t = new THREE.CanvasTexture(c); return t; })();

  /* ---- builders ---- */
  const mat = (map, x = {}) => new THREE.MeshStandardMaterial({map, roughness: .95, metalness: 0, transparent: !!x.alpha, alphaTest: x.alpha ? .5 : 0, side: x.side ?? THREE.FrontSide, ...(x.emissive ? {emissive: new THREE.Color(x.emissive), emissiveMap: map, emissiveIntensity: x.ei ?? 1} : {})});
  const depthMat = map => new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5});
  function card(map, h, x, y, z, x2 = {}){ const w = h*(map ? map.aspect : 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(map, {alpha: true, side: THREE.DoubleSide, ...x2}));
    m.position.set(x, y + h/2, z); m.castShadow = x2.cast ?? true; m.receiveShadow = true; if(map) m.customDepthMaterial = depthMat(map); scene.add(m); return m; }
  const solids = [];
  const fades = [];
  function box(x, y, z, w, h, d, map, x2 = {}){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(map)); m.position.set(x, y + h/2, z); m.castShadow = m.receiveShadow = true; scene.add(m);
    m.material.transparent = true; fades.push({m, x0: x - w/2, x1: x + w/2, y1: y + h, z1: z + d/2, z0: z - d/2, a: 1});
    if(x2.solid !== false) solids.push({x0: x - w/2, x1: x + w/2, y0: y, y1: y + h, z0: z - d/2, z1: z + d/2, opaque: x2.opaque !== false}); return m; }

  /* ---- the hold ---- */
  const L = 74, Z0 = -2.6, Z1 = 2.6;
  function floor(x0, x1, z0, z1){ const t = floorT.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0)/3.5, (z1 - z0)/3.5);
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .5, z1 - z0), mat(t)); m.position.set((x0 + x1)/2, -.25, (z0 + z1)/2); m.receiveShadow = true; scene.add(m); solids.push({x0, x1, y0: -.5, y1: 0, z0, z1, opaque: false, floor: true}); }
  floor(-6, 17, -4, 4); floor(21, L + 6, -4, 4); floor(17, 21, -2.6, -1.8);
  { const pit = new THREE.Mesh(new THREE.PlaneGeometry(4, 8), new THREE.MeshBasicMaterial({color: 0x020203})); pit.rotation.x = -Math.PI/2; pit.position.set(19, -3, 0); scene.add(pit); }
  { const t = wallT.clone(); t.needsUpdate = true; const wh = 8.4, tw = wh*wallT.aspect; t.repeat.set((L + 24)/tw, 1);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(L + 24, wh), mat(t)); w.position.set(L/2, wh/2 - .3, -4); w.receiveShadow = true; scene.add(w); }
  for(let x = -2; x < L + 6; x += 6){ const bt = floorT.clone(); bt.needsUpdate = true; bt.repeat.set(1, 3); const b = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, 9), mat(bt)); b.material.color.set(0x8a7a6a); b.position.set(x, 7.6, 0); b.castShadow = true; scene.add(b); }
  { const ct = floorT.clone(); ct.needsUpdate = true; ct.repeat.set((L + 24)/3.5, 10/3.5); const c = new THREE.Mesh(new THREE.PlaneGeometry(L + 24, 10), mat(ct)); c.material.color.set(0x3a302a); c.rotation.x = Math.PI/2; c.position.set(L/2, 7.9, 0); scene.add(c); }
  // room 1: crates twice Henry's height, and a stack to climb
  box(6, 0, -.4, 1.6, 1.3, 1.6, crate); box(8.4, 0, -1.4, 2.4, 2.6, 2.4, crate); box(10.9, 0, -1.4, 2.4, 2.4, 2.4, crate); box(8.4, 2.6, -1.9, 1.2, 1.2, 1.2, crate);
  card(barrelT, 1.9, 3, 0, -2.6); solids.push({x0: 2.3, x1: 3.7, y0: 0, y1: 1.9, z0: -2.9, z1: -2.3, opaque: true});
  // a table to walk under
  { const tt = floorT.clone(); tt.needsUpdate = true; tt.repeat.set(1.3, 1); const top = mat(tt); const lt = floorT.clone(); lt.needsUpdate = true; lt.repeat.set(.12, .8); const legM = mat(lt); const t = new THREE.Mesh(new THREE.BoxGeometry(4.4, .25, 3.2), top); t.position.set(14, 2.22, 0); t.castShadow = t.receiveShadow = true; scene.add(t);
    solids.push({x0: 11.8, x1: 16.2, y0: 2.1, y1: 2.35, z0: -1.6, z1: 1.6, opaque: false});
    [[12.1, -1.3], [15.9, -1.3], [12.1, 1.3], [15.9, 1.3]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.22, 2.1, .22), legM); l.position.set(x, 1.05, z); l.castShadow = true; scene.add(l); solids.push({x0: x - .11, x1: x + .11, y0: 0, y1: 2.1, z0: z - .11, z1: z + .11, opaque: false}); }); }
  // the quartermaster's stretch: crates to hide behind
  [[27, .2, 1.8], [33.5, -.1, 2.2], [39.5, .3, 1.6], [45, 0, 2.4], [50.5, .2, 1.8]].forEach(([x, z, s], i) => box(x, 0, z, s, s*(i % 2 ? 1.05 : .9), s, crate));
  const boards = [[30.6, 1.9], [37.6, 1.7], [42.6, 1.8], [48.2, 1.9], [53.2, 1.4]].map(([x, z], i) => { const t = crate.clone(); t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .05, 1.5), mat(t)); m.position.set(x, .03, z); m.rotation.y = (i % 2 ? .08 : -.06); m.receiveShadow = true; scene.add(m); return {x, z, m, t: 0}; });
  fades.push({m: card(barrelT, 1.8, 36.5, 0, .3), x0: 35.85, x1: 37.15, y1: 1.8, z1: .55, z0: .05, a: 1}); solids.push({x0: 35.85, x1: 37.15, y0: 0, y1: 1.8, z0: .05, z1: .55, opaque: true});
  // the end: a crate stack, then the door
  box(60, 0, -1, 2, 2.6, 2, crate); box(62.1, 0, -1.1, 2.2, 3.9, 2.2, crate);   // too tall to climb...
  const push = box(55.2, 0, -1, 1.4, 1.3, 1.4, crate); const pushS = solids[solids.length - 1]; pushS.push = true; push.material.color.set(0xf0dcc0);   // ...until this one is pushed against them
  const door = card(doorT, 4.2, 69, 0, -3.85, {cast: false, emissive: '#ffb066', ei: .35});
  const post = card(postT, 3.2, 66.4, 0, -2.3); const bell = card(bellT, .9, 66.4 + 3.2*postT.aspect*.28, 2.05, -2.25, {emissive: '#ffcf8a', ei: .15}); let bellSwing = 0;
  // silhouettes close to the camera
  [4, 18, 31, 47, 58].forEach((x, i) => { const n = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), new THREE.MeshBasicMaterial({map: netT, transparent: true, alphaTest: .4, color: 0x000000, side: THREE.DoubleSide})); n.position.set(x, 5.8, 4.6 + (i % 2)*.6); scene.add(n); });
  [[23, 4.2], [41.5, 4.0], [55, 4.4]].forEach(([x, z]) => { const b = card(barrelT, 2.8, x, 0, z, {cast: false}); b.material.color.set(0x050505); b.material.transparent = true; fades.push({m: b, x0: x - 1.3, x1: x + 1.3, y1: 2.8, z0: z - .1, z1: z, a: 1}); });

  /* ---- light ---- */
  scene.add(new THREE.HemisphereLight(0x4a5a7a, 0x1a120c, 1.05));
  const moon = new THREE.DirectionalLight(0x8aa2c8, .55); scene.add(moon); scene.add(moon.target);
  const fill = new THREE.PointLight(0xffd6a0, 5, 6, 1.5); scene.add(fill);
  const lanterns = [];
  function hang(x, z, y, k, shadow){ const l = card(lanternT, 1.1, x, y, z, {cast: false, emissive: '#ffcf7a', ei: 1.3}); const p = new THREE.PointLight(0xffb45a, k, 11, 1.6); p.position.set(x, y + .4, z + .3); scene.add(p);
    if(shadow){ p.castShadow = true; p.shadow.mapSize.set(1024, 1024); p.shadow.bias = -.002; } lanterns.push({l, x, ph: Math.random()*6}); }
  hang(7.5, .5, 4.6, 26, true); hang(20, 0, 4.8, 14); hang(59, 0, 4.6, 22);
  const doorLight = new THREE.PointLight(0xffa760, 6, 9, 1.6); doorLight.position.set(69, 2, -2.8); scene.add(doorLight);

  /* ---- bottles (four lines of the verse) ---- */
  const BOSS = o.boss || null;
  const spots = BOSS ? [] : [[8.4, 3.8, -1.9], [20.4, 0, -2.2], [42.2, 0, -1.9], [62.1, 3.9, -1.1]];   // stack top · end of the plank · behind cover, near the quartermaster · the last stack
  const bottles = spots.map(([x, y, z], k) => { const b = card(bottleT, .8, x, y, z, {cast: false, emissive: '#ffd890', ei: .55});
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); gl.position.set(x, y + .45, z + .05); scene.add(gl);
    return {b, gl, x, y, z, got: false, k}; });
  let got = 0;

  /* ---- boss: one bottle per round; a right answer drops a cargo net on the quartermaster ---- */
  const BSP = [[42.2, 0, -1.9], [62.1, 3.9, -1.1], [47.6, 0, -2.3]];
  const bb = (() => { const b = card(bottleT, .8, 0, 0, 0, {cast: false, emissive: '#ffd890', ei: .7}); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); scene.add(gl); b.visible = gl.visible = false; return {b, gl, on: false, x: 0, y: 0, z: 0, wait: 0}; })();
  const nets = [];
  let hits = 0, beaten = false;
  function placeBottle(){ const [x, y, z] = BSP[Math.min(hits, BSP.length - 1)]; Object.assign(bb, {x, y, z, on: true}); bb.b.position.set(x, y + .4, z); bb.gl.position.set(x, y + .45, z + .05); bb.b.visible = bb.gl.visible = true; o.say('A bottle glows in the hold', hits === 1 ? 'Push the pale crate to reach it' : 'Reach it without being seen'); }
  if(BOSS) setTimeout(placeBottle, 2500);
  /* ---- the quartermaster ---- */
  const GH = 7.4, giant = card(g1, GH, 30, 0, -3.1);
  const G = {stun: 0, fall: 0, alert: null, x: 32, dir: 1, x0: 27.5, x1: 52, t: 0, pause: 0, step: 0};
  const beam = new THREE.SpotLight(0xffc477, 150, 24, .42, .45, 1.3); beam.castShadow = true; beam.shadow.mapSize.set(1024, 1024); beam.shadow.bias = -.0015; beam.shadow.camera.near = .3; scene.add(beam); scene.add(beam.target);
  const gGlow = new THREE.PointLight(0xffb45a, 14, 6, 1.6); scene.add(gGlow);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({map: glowT, color: 0xffc477, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending})); pool.rotation.x = -Math.PI/2; scene.add(pool);

  /* ---- Henry ---- */
  const FH = {front_idle: 134, back_idle: 134, front_walk: 134, back_walk: 134, front_hop_1: 112, front_hop_2: 124, back_hop_1: 116, back_hop_2: 120, idle: 134, run: 122, jump_0: 129, jump: 146, jump_2: 143, fall: 132, land: 117};
  const fh = n => FH[n] || FH[n.replace(/_\d+$/, '')] || 130, SCALE = 1.25/134;
  const henryMat = new THREE.MeshStandardMaterial({map: HT.idle_1, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: 1});
  const henry = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), henryMat); henry.castShadow = true; henry.customDepthMaterial = depthMat(HT.idle_1); scene.add(henry);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.35, 20), new THREE.MeshBasicMaterial({color: 0, transparent: true, opacity: .35, depthWrite: false})); blob.rotation.x = -Math.PI/2; scene.add(blob);
  const H = {x: -1, y: 0, z: .8, vx: 0, vy: 0, vz: 0, g: true, face: 1, view: 'side', phase: 0, coy: 0, buf: 0, land: 0, check: [-1, .8], caught: 0, safe: 0, lit: false};
  const HW = .22, HH = 1.15;

  /* ---- input: own keys (up and down walk in depth here), the controller, and a touch stick ---- */
  const keys = {};
  const KM = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'j'};
  const kd = e => { const k = KM[e.code]; if(!k || !o.isActive()) return; if(k === 'j' && !keys.j) H.buf = .12; keys[k] = 1; };
  const ku = e => { const k = KM[e.code]; if(k) keys[k] = 0; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  const joy = {id: null, x: 0, y: 0, ox: 0, oy: 0};
  const pd = e => { e.stopPropagation(); if(e.clientX < innerWidth*.5){ joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0; } else { H.buf = .12; keys.j = 1; setTimeout(() => keys.j = 0, 180); } };
  const pm = e => { if(e.pointerId !== joy.id) return; joy.x = Math.max(-1, Math.min(1, (e.clientX - joy.ox)/50)); joy.y = Math.max(-1, Math.min(1, (e.clientY - joy.oy)/50)); };
  const pu = e => { if(e.pointerId === joy.id){ joy.id = null; joy.x = joy.y = 0; } };
  cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
  let padJ = false;
  function input(){
    let ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), iz = (keys.d ? 1 : 0) - (keys.u ? 1 : 0), jump = !!keys.j;
    if(joy.id !== null){ ix = joy.x; iz = joy.y; }
    const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    if(p){ const ax = p.axes[0] || 0, ay = p.axes[1] || 0; if(Math.abs(ax) > .2) ix = ax; if(Math.abs(ay) > .2) iz = ay;
      if(p.buttons[14]?.pressed) ix = -1; if(p.buttons[15]?.pressed) ix = 1; if(p.buttons[12]?.pressed) iz = -1; if(p.buttons[13]?.pressed) iz = 1;
      const a = p.buttons[0]?.pressed; if(a && !padJ) H.buf = .12; padJ = a; jump = jump || a; }
    return {ix, iz, jump};
  }

  /* ---- physics ---- */
  const over = (s, x, z) => x + HW > s.x0 && x - HW < s.x1 && z + HW > s.z0 && z - HW < s.z1;
  const blocked = (x, z, y) => solids.some(s => over(s, x, z) && s.y1 > y + .3 && s.y0 < y + HH);
  function groundAt(x, z, y){ let top = -Infinity; for(const s of solids) if(over(s, x, z) && s.y1 <= y + .32 && s.y1 > top) top = s.y1; return top; }
  function rayBlocked(a, b){ const d = b.clone().sub(a); for(const s of solids){ if(!s.opaque) continue; let t0 = 0, t1 = 1, ok = true;
    for(const [k, lo, hi] of [['x', s.x0, s.x1], ['y', s.y0, s.y1], ['z', s.z0, s.z1]]){ const p = a[k], v = d[k]; if(Math.abs(v) < 1e-6){ if(p < lo || p > hi){ ok = false; break; } continue; }
      let ta = (lo - p)/v, tb = (hi - p)/v; if(ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if(t0 > t1){ ok = false; break; } }
    if(ok) return true; } return false; }
  const easy = !!o.easy, said = {}; let pushT = 0;
  const once = (k, t, s) => { if(said[k]) return; said[k] = 1; o.say(t, s); };
  let exited = false;
  function step(dt){
    const {ix, iz, jump} = input();
    if(H.caught > 0){ H.caught -= dt; if(H.caught <= 0) Object.assign(H, {x: H.check[0], z: H.check[1], y: 0, vx: 0, vy: 0, vz: 0, safe: 2.5}); return; }
    H.safe = Math.max(0, H.safe - dt);
    const sp = 4.6, acc = H.g ? 30 : 14;
    H.vx += Math.max(-acc*dt, Math.min(acc*dt, ix*sp - H.vx)); H.vz += Math.max(-acc*dt, Math.min(acc*dt, iz*sp*.75 - H.vz));
    if(Math.abs(ix) > .1) H.face = Math.sign(ix);
    if(Math.abs(iz) > .5 && Math.abs(iz) > Math.abs(ix)*1.3) H.view = iz < 0 ? 'back' : 'front'; else if(Math.abs(ix) > .2) H.view = 'side';
    H.coy = H.g ? .1 : H.coy - dt; H.buf -= dt;
    if(H.buf > 0 && H.coy > 0){ H.vy = 9.2; H.g = false; H.coy = 0; H.buf = 0; o.sfx('jump'); }
    if(!jump && H.vy > 3) H.vy *= .86;
    H.vy = Math.max(-18, H.vy - 26*dt);
    let nx = H.x + H.vx*dt;
    if(H.g && Math.abs(H.vx) > .3 && over(pushS, nx, H.z) && pushS.y1 > H.y + .3){   // shove the loose crate
      const d = H.vx*dt*.55, w = pushS.x1 - pushS.x0, nx0 = pushS.x0 + d, test = {x0: nx0, x1: nx0 + w, z0: pushS.z0, z1: pushS.z1};
      const hit = solids.some(s => s !== pushS && !s.floor && s.y1 > .05 && s.y0 < pushS.y1 && test.x0 < s.x1 && test.x1 > s.x0 && test.z0 < s.z1 && test.z1 > s.z0) || nx0 < 22 || nx0 + w > 66;
      if(!hit){ pushS.x0 += d; pushS.x1 += d; push.position.x += d; once('push', 'This crate moves', 'Push it against the tall stack to climb up'); pushT += dt; }
      nx = H.x + d; H.vx *= .55; }
    if(!blocked(nx, H.z, H.y)) H.x = nx; else H.vx = 0;
    const nz = Math.max(Z0, Math.min(Z1, H.z + H.vz*dt)); if(!blocked(H.x, nz, H.y)) H.z = nz; else H.vz = 0;
    H.x = Math.max(-3, Math.min(L + 1, H.x));
    const ny = H.y + H.vy*dt, gtop = groundAt(H.x, H.z, H.y), wasG = H.g;
    if(H.vy <= 0 && ny <= gtop){ H.y = gtop; if(!wasG && H.vy < -6){ H.land = .14; o.sfx('land'); } H.vy = 0; H.g = true; }
    else { if(H.vy > 0 && solids.some(s => over(s, H.x, H.z) && s.y0 >= H.y + HH - .05 && s.y0 < ny + HH)) H.vy = 0; else H.y = ny; H.g = false; }
    if(H.g && gtop === 0 && !H.lit && (H.x < 16.5 || (H.x > 21.5 && H.x < 24.5) || H.x > 56)) H.check = [H.x, H.z];
    if(H.y < -6){ H.caught = .01; o.say('Nothing below but the dark', 'Cross on the plank at the back of the hold'); }
    H.land -= dt; H.phase += Math.hypot(H.vx, H.vz)*dt*1.25;
    // hints the first time Henry reaches each place
    once('keys', 'In the hold, \u2191 and \u2193 walk away from you and towards you', 'Jump with Space (or A on a controller)');
    if(H.x > 15.5) once('pit', 'The floor is broken', 'Walk away from the camera (up) to find the plank at the back');
    for(const bd of boards){ bd.t -= dt; if(H.g && H.y < .1 && Math.abs(H.x - bd.x) < .62 && Math.abs(H.z - bd.z) < .8 && bd.t <= 0){ bd.t = 2.5; o.sfx('land'); bd.m.position.y = .0;
      G.alert = {x: bd.x, z: bd.z, t: easy ? 2.2 : 3}; G.pause = 0; G.dir = Math.sign(bd.x - G.x) || G.dir; once('creak', 'A loose board creaks!', 'He heard that. Jump over the pale boards'); } }
    if(H.x > 23 && !BOSS) once('qm', 'Something walks the hold with a lantern', 'Keep crates between you and its light');
    // bottles
    for(const b of bottles){ if(!b.got && Math.abs(H.x - b.x) < .6 && Math.abs(H.z - b.z) < .8 && Math.abs(H.y - b.y) < .9){ b.got = true; b.b.visible = b.gl.visible = false; got++; o.onBottle(b.k); if(got === bottles.length) setTimeout(() => o.say('All four lines found', 'Ring the ship\u2019s bell by the door'), 3400); } }
    if(BOSS && bb.on && Math.abs(H.x - bb.x) < .6 && Math.abs(H.z - bb.z) < .8 && Math.abs(H.y - bb.y) < .9){ bb.on = false; bb.b.visible = bb.gl.visible = false; o.onBossBottle(); }
    for(const n of nets){ n.t += dt; const u = Math.min(1, n.t/.55); n.m.position.y = 14 - u*u*(14 - GH*.47); if(G.stun > 0 || beaten) n.m.position.x = G.x; if(n.t > 4.5){ n.m.material.opacity = Math.max(0, 1 - (n.t - 4.5)); } }
    if(BOSS && H.x > 4) once('boss', 'The quartermaster is hunting you', 'Reach each glowing bottle unseen, answer, and bring a cargo net down on him');
    const atBell = !BOSS && Math.abs(H.x - 66.9) < 1 && H.z < -1.4;
    if(got === bottles.length && !exited && atBell){ exited = true; bellSwing = 1; o.onExit(); }
    else if(got < bottles.length && atBell) once('locked', 'Not yet', `${bottles.length - got} bottle${bottles.length - got > 1 ? 's' : ''} still hidden in the hold`);
    // the quartermaster walks the back of the hold, lantern low at his side, its beam sweeping towards you
    G.t += dt;
    if(G.stun > 0 || beaten){ G.stun -= dt; G.t += 0; }
    else if(G.alert){ G.alert.t -= dt; const dx = G.alert.x - G.x; if(Math.abs(dx) > .5){ G.dir = Math.sign(dx); G.x += G.dir*(easy ? 1.8 : 2.6)*dt; G.step += dt*1.6; } if(G.alert.t <= 0) G.alert = null; }
    else if(G.pause > 0){ G.pause -= dt; if(G.pause <= 0) G.dir *= -1; }
    else { G.x += G.dir*(easy ? .95 : 1.4)*(1 + hits*.22)*dt; G.step += dt; if(G.x > G.x1 || G.x < G.x0){ G.x = Math.max(G.x0, Math.min(G.x1, G.x)); G.pause = easy ? 2 : 1.4; }
      else if(Math.random() < dt*(easy ? .05 : .14)) G.pause = .5; }   // sometimes he stops and turns back without warning
    const sweep = Math.sin(G.t*(easy ? .55 : .75)*(1 + hits*.25))*.55, gw = GH*g1.aspect, hy = 1.3, hz = -2.85;
    beam.position.set(G.x - G.dir*.38*gw, hy, hz); if(G.alert) beam.target.position.set(G.alert.x, 0, G.alert.z); else beam.target.position.set(G.x + G.dir*2.2 + sweep*(easy ? 4 : 5.5), 0, 2.2);
    const chest = new THREE.Vector3(H.x, H.y + .7, H.z), from = beam.position, dir = beam.target.position.clone().sub(from).normalize(), to = chest.clone().sub(from), dist = to.length();
    H.lit = H.x > 23 && to.normalize().dot(dir) > Math.cos(.42) && dist < 15 && !rayBlocked(from, chest);
    if(H.lit && H.safe <= 0 && G.stun <= 0 && !beaten){ if(BOSS && o.onHurt() === 'dead') return; H.caught = 1.4; flash(); o.sfx('hurt'); o.say('It saw you', 'Stay behind the crates, out of the light'); }
  }
  function flash(){ flashEl.style.transition = 'none'; flashEl.style.opacity = .55; requestAnimationFrame(() => { flashEl.style.transition = 'opacity .9s'; flashEl.style.opacity = 0; }); }

  /* ---- drawing ---- */
  const camPos = new THREE.Vector3(-1, 2.2, 8), camLook = new THREE.Vector3(-1, 1.2, 0), clock = new THREE.Clock();
  function frameName(){
    const side = H.view === 'side';
    if(!H.g) return side ? (H.vy > 3 ? 'jump' : H.vy > -2 ? 'jump_2' : 'fall') : `${H.view}_idle`;
    if(H.land > 0) return side ? 'land' : `${H.view}_idle`;
    const moving = Math.hypot(H.vx, H.vz) > .5;
    if(!side) return moving ? `${H.view}_walk_${1 + Math.floor(H.phase*1.5) % 4}` : `${H.view}_idle`;
    if(moving) return 'run_' + (1 + Math.floor(H.phase*1.6) % 8);
    return 'idle_3';
  }
  function draw(){
    const t = clock.elapsedTime, n = frameName(), tx = HT[n];
    if(tx){ henryMat.map = tx; henry.customDepthMaterial.map = tx; const h = fh(n)*SCALE, w = h*tx.aspect; henry.scale.set(w*(H.view === 'side' ? H.face : 1), h, 1); if(H.view !== 'side'){ if(!H.g){ const k = Math.max(-1, Math.min(1, H.vy/9)); henry.scale.y *= 1 + k*.06; henry.scale.x *= 1 - k*.04; } else if(H.land > 0){ henry.scale.y *= .9; henry.scale.x *= 1.07; } } if(n === 'idle_3'){ const br = Math.sin(clock.elapsedTime*2.1); henry.scale.y *= 1 + br*.014; henry.scale.x *= 1 - br*.006; } }
    henry.position.set(H.x, H.y + henry.scale.y/2, H.z); henry.rotation.y = Math.atan2(camPos.x - H.x, camPos.z - H.z);
    henry.visible = !(H.caught > 0 && H.caught < 1.2);
    const gt = groundAt(H.x, H.z, H.y + .01); blob.visible = gt > -9; blob.position.set(H.x, (gt > -9 ? gt : 0) + .02, H.z); blob.scale.setScalar(Math.max(.3, 1 - (H.y - gt)*.25));
    // the quartermaster: two walking drawings, swapped with each step
    const gm = Math.floor(G.step*1.6) % 2 ? g2 : g1; if(giant.material.map !== gm){ giant.material.map = gm; giant.material.needsUpdate = true; giant.customDepthMaterial.map = gm; }
    giant.position.x = G.x; giant.position.y = GH/2 + (G.stun > 0 ? 0 : Math.abs(Math.sin(G.step*3.2))*.08); giant.scale.x = G.dir;
    giant.rotation.z = beaten ? -G.dir*Math.min(1.35, (G.fall += .02)) : G.stun > 0 ? Math.sin(t*7)*.05 : 0;
    beam.intensity = beaten || G.stun > 0 ? 0 : 150; gGlow.intensity = beaten ? 4 : 14; pool.visible = !(beaten || G.stun > 0);
    if(BOSS && bb.on){ bb.gl.material.opacity = .6 + .35*Math.sin(t*4); bb.b.position.y = bb.y + .4 + Math.sin(t*2.4)*.06; }
    if(BOSS && hits >= 2 && !beaten){ camera.rotation.z += Math.sin(t*.6)*.035; }   // the last round: the ship meets the open sea
    gGlow.position.set(beam.position.x, beam.position.y + .4, beam.position.z + .6);
    pool.position.set(beam.target.position.x, .03, beam.target.position.z - .4);
    fill.position.set(H.x + .4, H.y + 1.6, H.z + 1.4);
    // anything standing between the camera and Henry turns see-through, so he is never lost behind the cargo
    for(const f of fades){ const hides = H.z < f.z0 + .05 && H.x > f.x0 - .7 && H.x < f.x1 + .7 && f.y1 > H.y + .5; f.a += ((hides ? .28 : 1) - f.a)*.15; f.m.material.opacity = f.a; f.m.material.depthWrite = f.a > .95; }
    for(const lt of lanterns){ const a = Math.sin(t*1.1 + lt.ph)*.07; lt.l.rotation.z = a; lt.l.position.x = lt.x + Math.sin(a)*.4; }
    for(const b of bottles) if(!b.got){ b.gl.material.opacity = .6 + .3*Math.sin(t*4 + b.k); b.b.position.y = b.y + .4 + Math.sin(t*2.2 + b.k)*.05; }
    bellSwing *= .985; bell.rotation.z = Math.sin(t*9)*.5*bellSwing; bell.material.emissiveIntensity = got === bottles.length ? .45 + .25*Math.sin(t*4) : .1;
    door.material.emissiveIntensity = got === bottles.length ? .9 + Math.sin(t*5)*.1 : .3; doorLight.intensity = got === bottles.length ? 26 + Math.sin(t*7)*3 : 5;
    const wide = H.x > 23 && H.x < 54 ? 1 : 0;
    const want = new THREE.Vector3(H.x + .5, 2.0 + wide*1.3 + H.y*.4, 7.2 + wide*3.3), look = new THREE.Vector3(H.x + .5 + wide*.5, 1.15 + H.y*.65 + wide*.9, H.z*.3 - wide*.6);
    camPos.lerp(want, .06); camLook.lerp(look, .08); camera.position.copy(camPos); camera.lookAt(camLook);
    moon.position.set(H.x - 10, 14, 12); moon.target.position.set(H.x, 0, 0);
    renderer.render(scene, camera);
  }

  /* ---- warm up: upload every texture and prepare every material before the first frame, so play starts without a hitch ---- */
  scene.traverse(m => { const ms = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []; ms.forEach(x => x.map && renderer.initTexture(x.map)); });
  Object.values(HT).forEach(t => t && renderer.initTexture(t));
  try{ renderer.compile(scene, camera); }catch(_){}
  /* ---- loop ---- */
  let acc = 0, alive = true, frozen = false;
  function loop(){ if(!alive) return; requestAnimationFrame(loop); const dt = Math.min(.05, clock.getDelta());
    if(frozen) return;
    if(o.isActive()){ acc += dt; while(acc >= 1/60){ step(1/60); acc -= 1/60; } } else acc = 0;
    draw(); }
  loop();
  return {
    freeze(){ setTimeout(() => frozen = true, 1300); },
    stop(){ alive = false; removeEventListener('resize', resize); removeEventListener('keydown', kd); removeEventListener('keyup', ku); renderer.dispose(); cv.remove(); fx.remove(); flashEl.remove();
      scene.traverse(m => { if(m.geometry) m.geometry.dispose(); if(m.material){ (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.dispose()); } }); },
    bossHit(){ hits++; const n = new THREE.Mesh(new THREE.PlaneGeometry(GH*.8, GH*.95), new THREE.MeshStandardMaterial({map: netArt, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: 1}));
      n.position.set(G.x, 14, -2.9); scene.add(n); nets.push({m: n, t: 0, x0: G.x}); setTimeout(() => { o.sfx('land'); flash(); G.stun = 3.4; }, 520);
      if(hits < 3) setTimeout(placeBottle, 4200); },
    bossMiss(){ setTimeout(() => { G.alert = {x: H.x, z: H.z, t: 2.5}; o.say('He heard you', 'Keep out of the light: the bottle will glow again'); }, 300); setTimeout(placeBottle, 3200); },
    bossDefeat(){ beaten = true; G.fall = 0; },
    debug: {H, G, step, draw, bottles, bb, get hits(){ return hits; }}
  };
}
