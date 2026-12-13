// Chapter Three, Part Two: "On the road to Mandalay". A 2.5D platformer on three moored paddle steamers at dawn.
// Henry runs and jumps along one lane (left, right, jump); the world, the camera and the hazards use depth.
import * as THREE from './three.module.min.js';

export async function startRiver(o){
  const wrap = o.wrap, base = o.base || 'assets/';
  const cv = document.createElement('canvas'); cv.className = 'h3d';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  (o.after || wrap.querySelector('canvas')).after(cv);
  const fx = document.createElement('div'); fx.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,transparent 55%,rgba(20,10,20,.35) 85%,rgba(10,5,10,.6) 100%)'; cv.after(fx);
  const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:#fff1d0;opacity:0'; fx.after(flashEl);

  const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe9c9a8); scene.fog = new THREE.Fog(0xdcc4ae, 26, 70);
  const camera = new THREE.PerspectiveCamera(36, 16/9, .1, 220);
  function resize(){ const w = wrap.clientWidth || innerWidth, h = wrap.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);

  /* ---- textures ---- */
  const loader = new THREE.TextureLoader();
  const load = (p, rep) => new Promise(res => loader.load(base + p, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if(rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.aspect = t.image.width/t.image.height; res(t); }, undefined, () => res(null)));
  const HN = ['run_1','run_2','run_3','run_4','run_5','run_6','run_7','run_8','idle_1','idle_2','idle_3','jump_0','jump','jump_2','fall','fall_2','land'];
  const HT = {};
  const waterT = await load('river/water.webp', true), hullArt = await load('river/hull.webp', true), railT = await load('river/railing.webp', true);
  const [dawnT, bankT, cabinT, wheelT, funnelT, m1, m2, mangoT, b1, b2, floorT, crateT, barrelT, fishT, splashT, awnT, bottleT, bellT, postT, wbT, wfT] = await Promise.all([
    load('river/dawn.webp'), load('river/bank.webp', true), load('river/cabin.webp', true), load('river/wheel.webp'), load('river/funnel.webp'), load('river/monkey_1.webp'), load('river/monkey_2.webp'), load('river/mango.webp'), load('river/bosun_1.webp'), load('river/bosun_2.webp'),
    load('hold/floor.webp', true), load('hold/crate.webp'), load('hold/barrel.webp'), load('nassau/fish.webp'), load('nassau/splash.webp'), load('nassau/awning.webp'), load('harbour/bottle.webp'), load('harbour/bell.webp'), load('harbour/bellpost.webp'), load('harbour/waves_back.webp', true), load('harbour/waves_front.webp', true),
    ...HN.map(n => load(`harbour/${n}.webp`).then(t => HT[n] = t))]);
  const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); for(let i = 0; i < d.data.length; i += 4){ const v = 215 + Math.random()*40; d.data[i] = v; d.data[i+1] = v - 3; d.data[i+2] = v - 9; d.data[i+3] = 255; } g.putImageData(d, 0, 0); return c; })();
  const hullT = hullArt;
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,225,160,.95)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();


  /* ---- builders ---- */
  const mat = (map, x = {}) => new THREE.MeshStandardMaterial({map, roughness: .95, metalness: 0, transparent: !!x.alpha, alphaTest: x.alpha ? .5 : 0, side: x.side ?? THREE.FrontSide, ...(x.emissive ? {emissive: new THREE.Color(x.emissive), emissiveMap: map, emissiveIntensity: x.ei ?? 1} : {})});
  const depthMat = map => new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5});
  function card(map, h, x, y, z, x2 = {}){ const w = h*(map ? map.aspect : 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(map, {alpha: true, side: THREE.DoubleSide, ...x2}));
    m.position.set(x, y + h/2, z); m.castShadow = x2.cast ?? true; m.receiveShadow = x2.recv ?? true; if(map) m.customDepthMaterial = depthMat(map); scene.add(m); return m; }
  const rep = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); return c; };
  const solids = [];   // boxes Henry stands on and bumps into, in x and y (every solid spans his lane)
  function solid(x0, x1, y0, y1, o2 = {}){ const s = {x0, x1, y0, y1, ...o2}; solids.push(s); return s; }
  function slab(x0, x1, y0, y1, z0, z1, topMap, sideMap, o2 = {}){   // a visible box that is also solid
    const w = x1 - x0, h = y1 - y0, d = z1 - z0, side = sideMap ? mat(sideMap) : mat(rep(floorT, w/3, h/3));
    const top = mat(rep(topMap || floorT, w/3.5, d/3.5)), mats = [side, side, top, side, side, side];
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set((x0 + x1)/2, (y0 + y1)/2, (z0 + z1)/2); m.castShadow = m.receiveShadow = true; scene.add(m);
    if(o2.solid !== false) solid(x0, x1, y0, y1, o2); return m; }

  /* ---- the river ---- */
  const WY = -.6;   // water level
  { const sky = new THREE.Mesh(new THREE.PlaneGeometry(300, 300/dawnT.aspect), new THREE.MeshBasicMaterial({map: dawnT, fog: false})); sky.position.set(50, 14, -30); scene.add(sky); }
  
  // the riverbank stands close behind the boats, like a stage set, with a hazier bank behind it
  [[-9, 22, .62, 7.3], [-2.9, 16, 1, 0]].forEach(([z, tw, k, off]) => { const bh = tw/bankT.aspect, t = rep(bankT, 300/tw, 1); t.wrapS = THREE.MirroredRepeatWrapping; t.offset.x = off/tw;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(300, bh), new THREE.MeshStandardMaterial({map: t, transparent: true, alphaTest: .4, roughness: 1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .32*k})); b.material.color.setRGB(k, k*.97, k*1.02);
    b.position.set(50, WY + bh*.5 - bh*.27, z); b.receiveShadow = z > -4; scene.add(b); });
  const riverT = waterT.clone(); riverT.needsUpdate = true; riverT.wrapS = riverT.wrapT = THREE.MirroredRepeatWrapping; riverT.repeat.set(320/34, 120/22);
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(320, 120), new THREE.MeshStandardMaterial({map: riverT, color: 0x6f9ea3, roughness: 1, metalness: 0})); w.rotation.x = -Math.PI/2; w.position.set(50, WY - .05, -20); w.receiveShadow = true; scene.add(w); }
  const strips = [];   // rows of paper waves standing in the water at many depths, bobbing
  [[1.55, .5, wfT, .95], [5.4, .75, wbT, 1]].forEach(([z, h, t, k], i) => {
    const tt = rep(t, 300/(h*t.aspect), 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(300, h), new THREE.MeshStandardMaterial({map: tt, transparent: true, alphaTest: .45, roughness: 1, side: THREE.DoubleSide}));
    m.material.color.setRGB(k*.86, k*1.0, k*.94); m.position.set(50, WY + h*.22, z); scene.add(m); strips.push({m, z, ph: i*1.3, y: WY + h*.22, tt}); });

  /* ---- the jetty and three steamers ---- */
  const DECK = .4, UP = 3.0;
  slab(-6, 10, -1.2, 0, -2, 1.4);   // jetty
  for(let x = -5; x <= 9; x += 2.5) [-1.6, 1.0].forEach(z => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.16, .18, 3, 8), mat(rep(floorT, .2, 1))); p.position.set(x, -1.5, z); p.castShadow = true; scene.add(p); });
  const crates = [];
  const crate = (x, y, s, z = -.2) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(crateT)); m.position.set(x, y + s/2, z); m.castShadow = m.receiveShadow = true; scene.add(m); crates.push(m); return solid(x - s/2, x + s/2, y, y + s); };
  crate(4.5, 0, 1.2); crate(6, 0, 1.2); crate(6, 1.2, 1.2);
  const boats = [[12.5, 36, 16, 32], [41, 60.5, 44, 56], [67, 93, 67, 76]];
  boats.forEach(([x0, x1, u0, u1], i) => {
    slab(x0, x1, -1.8, DECK, -2.2, 1.3, floorT, rep(hullT, (x1 - x0)/(2.2*hullT.aspect), 1));   // hull with a planked deck
    // cabin wall between the decks, posts along the front, upper deck with a railing
    const cw = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, UP - DECK), mat(rep(cabinT, (u1 - u0)/((UP - DECK)*cabinT.aspect), 1))); cw.position.set((u0 + u1)/2, (UP + DECK)/2, -1.75); cw.receiveShadow = true; scene.add(cw);
    slab(u0, u1, UP, UP + .25, -2.2, .9, floorT, rep(floorT, 2, .2));
    for(let x = u0 + .3; x <= u1; x += 3){ const pt = rep(hullT, .04, .22); pt.offset.set(.3, .74); const p = new THREE.Mesh(new THREE.BoxGeometry(.16, UP - DECK, .16), mat(pt)); p.position.set(x, (UP + DECK)/2, 1.0); p.castShadow = true; scene.add(p); }
    const rh = .85, rail = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, rh), new THREE.MeshStandardMaterial({map: rep(railT, (u1 - u0)/(rh*railT.aspect), 1), transparent: true, alphaTest: .45, roughness: 1, side: THREE.DoubleSide})); rail.position.set((u0 + u1)/2, UP + .25 + rh/2, .88); rail.castShadow = true; rail.customDepthMaterial = depthMat(rail.material.map); scene.add(rail);
    card(funnelT, 4.2, (u0 + u1)/2 - 2, UP + .25, -1.5);
  });
  // ways up: crates to the upper decks
  crate(14.6, DECK, 1.3); crate(15.6, DECK + 1.3, .9, -.4);
  crate(42.6, DECK, 1.3);
  // floating barrels bob in the gap between the first two steamers
  const movers = [];
  [[37.7, 0], [39.8, 1.7]].forEach(([x, ph]) => { const m = card(barrelT, 1.2, x, WY - .3, -.1, {cast: true}); const s = solid(x - .5, x + .5, 0, .6, {moving: true}); movers.push({m, s, x, ph, kind: 'bob', base: WY + .55}); });
  // awnings to bounce on
  const awnings = [];
  [[33.6, 1.9], [80.5, 1.9]].forEach(([x, y]) => { const m = card(awnT, 1.2, x, y - .5, .2); m.scale.x = 2.4/(1.2*awnT.aspect); const s = solid(x - 1.2, x + 1.2, y, y + .25, {bounce: true}); awnings.push({m, s, sq: 0, y}); });
  // the paddle wheel at the stern of the second steamer: its paddles carry Henry up and over the water
  const WX = 63.6, WYc = 1.0, WR = 2.4, wheel = card(wheelT, WR*2.25, WX, WYc - WR*1.125, -1.0, {cast: false});
  const paddles = [];
  for(let k = 0; k < 8; k++){ const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .2, 1.3), mat(rep(floorT, .4, .4))); m.castShadow = true; scene.add(m); const s = solid(0, 0, 0, 0, {moving: true}); paddles.push({m, s, a: k/8*Math.PI*2}); }
  // the bell on the bow of the last steamer
  const post = card(postT, 3.0, 90.6, DECK, -1.1), bell = card(bellT, .85, 90.6 + 3.0*postT.aspect*.28, DECK + 1.9, -1.05, {emissive: '#ffcf8a', ei: .15}); let bellSwing = 0;
  // foreground: mooring posts and hanging ropes close to the camera
  for(let x = 3; x < 96; x += 17){ const p = new THREE.Mesh(new THREE.CylinderGeometry(.16, .19, 3.6, 8), mat(rep(floorT, .3, 1.2))); p.material.color.set(0x7a6a5e); p.position.set(x, -.9, 5.2); scene.add(p); }

  /* ---- enemies ---- */
  const bosuns = [[18, 30, DECK], [45, 55, UP + .25], [72, 86, DECK]].map(([x0, x1, y], i) => ({x0, x1, y, x: (x0 + x1)/2, dir: i % 2 ? -1 : 1, dizzy: 0, step: 0, m: card(b1, 2.0, (x0 + x1)/2, y, .05)}));
  const monkeys = [[26.5, UP + .25], [52.5, UP + .25], [74, UP + .25]].map(([x, y], i) => ({x, y, t: 1 + i, stun: 0, throwT: 0, m: card(m1, 1.0, x, y, -.1)}));
  const mangoes = [];
  const fishes = [[38.8, 2.6, 0], [64.5, 3.0, 1.2], [84.5, 3.2, .6]].map(([x, period, ph]) => ({x, period, t: ph, m: card(fishT, .9, x, 0, -8, {cast: false}), sp: card(splashT, 1.1, x, WY - .2, -2.4, {cast: false})}));

  /* ---- bottles: the six lines of the chorus ---- */
  const spots = [[6, 2.4], [33.6, 5.6], [28.6, UP + .25], [39.8, 1.45], [WX, WYc + WR + .5], [86.5, DECK]];
  const bottles = spots.map(([x, y], k) => { const b = card(bottleT, .8, x, y, .05, {cast: false, emissive: '#ffd890', ei: .55});
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); gl.position.set(x, y + .45, .1); scene.add(gl);
    return {b, gl, x, y, got: false, k}; });
  let got = 0;

  /* ---- light: dawn, the sun low behind the boats ---- */
  const hemi = new THREE.HemisphereLight(0xffe2c4, 0x5a4a52, 1.2); scene.add(hemi);
  const sunL = new THREE.DirectionalLight(0xffc48a, 1.6); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 1024);
  Object.assign(sunL.shadow.camera, {left: -16, right: 16, top: 9, bottom: -5, near: 1, far: 60}); sunL.shadow.bias = -.0008; scene.add(sunL); scene.add(sunL.target);
  const fill = new THREE.DirectionalLight(0xbcd0ff, .45); fill.position.set(10, 8, 20); scene.add(fill);

  /* ---- Henry ---- */
  const FH = {idle: 134, run: 122, jump_0: 129, jump: 146, jump_2: 143, fall: 132, fall_2: 150, land: 117};
  const fh = n => FH[n] || FH[n.replace(/_\d+$/, '')] || 130, SCALE = 1.3/134;
  const henryMat = new THREE.MeshStandardMaterial({map: HT.idle_1, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: 1});
  const henry = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), henryMat); henry.castShadow = true; henry.customDepthMaterial = depthMat(HT.idle_1); scene.add(henry);
  const H = {x: -3, y: 0, vx: 0, vy: 0, g: true, face: 1, phase: 0, coy: 0, buf: 0, land: 0, inv: 0, check: [-3, 0], on: null, dead: 0};
  const HW = .24, HH = 1.2;

  /* ---- input: the game's usual keys (up and space jump), controller, touch ---- */
  const keys = {};
  const KM = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j'};
  const kd = e => { const k = KM[e.code]; if(!k || !o.isActive()) return; if(k === 'j' && !keys.j) H.buf = .12; keys[k] = 1; };
  const ku = e => { const k = KM[e.code]; if(k) keys[k] = 0; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  const touch = {l: null, r: null}, ptr = new Map();   // hold a side to walk, swipe up to jump, as in the rest of the game
  const pd = e => { e.stopPropagation(); if(!o.isActive()) return; const r = cv.getBoundingClientRect(), side = e.clientX - r.left < r.width/2 ? 'l' : 'r';
    ptr.set(e.pointerId, {y: e.clientY, side, jumped: false}); touch[side] = e.pointerId; try{ cv.setPointerCapture(e.pointerId); }catch(_){} };
  const pm = e => { const p = ptr.get(e.pointerId); if(!p) return; if(!p.jumped && p.y - e.clientY > 28){ p.jumped = true; H.buf = .12; keys.tj = 1; } };
  const pu = e => { const p = ptr.get(e.pointerId); if(!p) return; ptr.delete(e.pointerId); if(touch[p.side] === e.pointerId) touch[p.side] = null; if(p.jumped && ![...ptr.values()].some(q => q.jumped)) keys.tj = 0; };
  cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
  let padJ = false;
  function input(){
    let ix = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), jump = !!(keys.j || keys.tj);
    if(touch.l !== null && touch.r === null) ix = -1; else if(touch.r !== null && touch.l === null) ix = 1;
    const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    if(p){ const ax = p.axes[0] || 0; if(Math.abs(ax) > .25) ix = Math.sign(ax); if(p.buttons[14]?.pressed) ix = -1; if(p.buttons[15]?.pressed) ix = 1;
      const a = p.buttons[0]?.pressed || p.buttons[12]?.pressed; if(a && !padJ) H.buf = .12; padJ = a; jump = jump || a; }
    return {ix, jump};
  }

  /* ---- physics ---- */
  const overX = (s, x) => x + HW > s.x0 && x - HW < s.x1;
  const blocked = (x, y) => solids.some(s => !s.moving && !s.bounce && overX(s, x) && s.y1 > y + .3 && s.y0 < y + HH);
  function groundAt(x, y){ let top = -Infinity, sel = null; for(const s of solids) if(overX(s, x) && s.y1 <= y + .32 && s.y1 > top){ top = s.y1; sel = s; } return [top, sel]; }
  const easy = !!o.easy, said = {}, once = (k, t, s2) => { if(said[k]) return; said[k] = 1; o.say(t, s2); };
  const hitBox = (x0, y0, x1, y1) => H.x + HW > x0 && H.x - HW < x1 && H.y + HH > y0 && H.y < y1;
  function hurt(why){
    if(H.inv > 0 || H.dead > 0) return; o.sfx('hurt'); flash(.35);
    const r = o.onHurt(); H.inv = 1.5; H.vy = 6.5; H.vx = -H.face*4.5; H.g = false;
    if(r === 'restart'){ H.dead = 1.2; H.check = [-3, 0]; }
    else if(why === 'water'){ H.dead = .9; }
  }
  let exited = false, T = 0;
  function step(dt){
    T += dt;
    // moving platforms first, so Henry rides them
    for(const mv of movers){ const y = mv.base + Math.sin(T*1.6 + mv.ph)*.28; const dy = y - (mv.s.y1 - .6); mv.s.y0 += dy; mv.s.y1 += dy; mv.m.position.y = mv.s.y1 - .2; mv.m.rotation.z = Math.sin(T*1.3 + mv.ph)*.06; if(H.on === mv.s) H.y += dy; }
    const om = easy ? .42 : .55;
    for(const p of paddles){ p.a -= om*dt; const nx = WX + Math.cos(p.a)*WR, ny = WYc + Math.sin(p.a)*WR, ox = (p.s.x0 + p.s.x1)/2, oy = p.s.y1;
      if(H.on === p.s){ H.x += nx - ox; H.y += ny + .1 - oy; }
      Object.assign(p.s, {x0: nx - .55, x1: nx + .55, y0: ny - .1, y1: ny + .1}); p.m.position.set(nx, ny, 0); }
    wheel.rotation.z -= om*dt;
    for(const a of awnings){ a.sq = Math.max(0, a.sq - dt*3); a.m.scale.y = 1 - a.sq*.35; }
    if(H.dead > 0){ H.dead -= dt; if(H.dead <= 0){ Object.assign(H, {x: H.check[0], y: H.check[1], vx: 0, vy: 0, on: null}); } return; }
    H.inv = Math.max(0, H.inv - dt);
    const {ix, jump} = input();
    const sp = 5.2, acc = H.g ? 34 : 18;
    H.vx += Math.max(-acc*dt, Math.min(acc*dt, ix*sp - H.vx)); if(Math.abs(ix) > .1) H.face = Math.sign(ix);
    H.coy = H.g ? .1 : H.coy - dt; H.buf -= dt;
    if(H.buf > 0 && H.coy > 0){ H.vy = 9.4; H.g = false; H.coy = 0; H.buf = 0; H.on = null; o.sfx('jump'); }
    if(!jump && H.vy > 3 && !H.boing) H.vy *= .86;
    H.vy = Math.max(-18, H.vy - 26*dt);
    const nx = H.x + H.vx*dt; if(!blocked(nx, H.y)) H.x = nx; else H.vx = 0;
    H.x = Math.max(-5, Math.min(93, H.x));
    const ny = H.y + H.vy*dt, [gtop, gs] = groundAt(H.x, H.y), wasG = H.g;
    if(H.vy <= 0 && ny <= gtop){
      H.y = gtop;
      if(gs && gs.bounce){ H.vy = keys.j || keys.tj ? 15 : 13; H.g = false; H.boing = true; H.on = null; o.sfx('bounce'); const a = awnings.find(q => q.s === gs); if(a) a.sq = 1; once('awning', 'Bounce!', 'Hold jump on an awning to go higher'); }
      else { if(!wasG && H.vy < -7){ H.land = .14; o.sfx('land'); } H.vy = 0; H.g = true; H.boing = false; H.on = gs; }
    } else { if(H.vy > 0 && solids.some(s => !s.moving && !s.bounce && overX(s, H.x) && s.y0 >= H.y + HH - .05 && s.y0 < ny + HH)) H.vy = 0; else H.y = ny; H.g = false; H.on = null; }
    if(H.g && gs && !gs.moving && !gs.bounce && H.inv <= 0) H.check = [H.x, H.y];
    if(H.y < WY - 1.2 && H.dead <= 0){ o.sfx('land'); hurt('water'); H.dead = Math.max(H.dead, .9); once('water', 'Splash!', 'The river is deep: watch your footing'); }
    H.land -= dt; H.phase += Math.abs(H.vx)*dt*1.2;
    // bosuns: walk their stretch of deck; land on them to knock them dizzy, touch them and they shove you
    for(const b of bosuns){ if(b.dizzy > 0){ b.dizzy -= dt; continue; }
      b.x += b.dir*(easy ? 1.1 : 1.6)*dt; b.step += dt; if(b.x > b.x1 || b.x < b.x0){ b.x = Math.max(b.x0, Math.min(b.x1, b.x)); b.dir *= -1; }
      if(hitBox(b.x - .45, b.y, b.x + .45, b.y + 1.9)){
        if(H.vy < -1 && H.y > b.y + 1.25){ b.dizzy = 2.6; H.vy = keys.j || keys.tj ? 11 : 9; H.g = false; H.boing = true; o.sfx('bounce'); once('stomp', 'Stomped!', 'Land on the bosun to knock him dizzy'); }
        else hurt(); } }
    // monkeys: lob mangoes at Henry; land on one to stop it for a while
    for(const m of monkeys){ m.t -= dt; m.throwT -= dt; if(m.stun > 0){ m.stun -= dt; continue; }
      const dx = H.x - m.x;
      if(m.t <= 0 && Math.abs(dx) < 10 && Math.abs(dx) > .6){ m.t = easy ? 3.2 : 2.3; m.throwT = .35;
        const sx = m.x, sy = m.y + .8, tx = H.x + H.vx*.3, ty = H.y + .6, Tt = Math.max(.7, Math.min(1.25, Math.abs(tx - sx)/5)), g = 14;
        mangoes.push({x: sx, y: sy, vx: (tx - sx)/Tt, vy: (ty - sy + .5*g*Tt*Tt)/Tt, r: 0, m: card(mangoT, .42, sx, sy, .1, {cast: false})}); once('monkey', 'Mangoes!', 'Dodge them, or land on the monkey to stop it'); }
      if(hitBox(m.x - .45, m.y, m.x + .45, m.y + .9) && H.vy < -1 && H.y > m.y + .5){ m.stun = 3.5; H.vy = 9; H.g = false; H.boing = true; o.sfx('bounce'); } }
    for(const g of mangoes){ g.vy -= 14*dt; g.x += g.vx*dt; g.y += g.vy*dt; g.r += 9*dt; g.m.position.set(g.x, g.y, .1); g.m.rotation.z = g.r;
      if(Math.hypot(g.x - H.x, g.y - (H.y + .6)) < .5){ g.gone = true; hurt(); } if(g.y < WY - 1 || g.y < -3) g.gone = true; }
    for(let i = mangoes.length - 1; i >= 0; i--) if(mangoes[i].gone){ scene.remove(mangoes[i].m); mangoes.splice(i, 1); }
    // flying fish: a splash behind the boats warns, then a fish leaps right across Henry's path towards the camera
    for(const f of fishes){ f.t += dt; const c = f.t % f.period, warn = c < .9, u = (c - .9)/1.15;
      f.sp.visible = warn || (u > 0 && u < .2); f.sp.scale.setScalar(warn ? .6 + .5*Math.sin(c*14)*.5 + c*.4 : 1);
      if(u > 0 && u < 1){ const z = -7.5 + 15*u, y = DECK + .3 + f.peak(u); f.m.visible = true; f.m.position.set(f.x, y, z); f.m.rotation.z = (.5 - u)*1.6; f.m.scale.x = 1;
        if(Math.abs(z) < .7 && hitBox(f.x - .5, y - .35, f.x + .5, y + .35)) hurt(); }
      else f.m.visible = false; }
    if(H.x > 34) once('fish', 'Flying fish!', 'Watch for the splash behind the boats, then time your jump');
    if(H.x > 58) once('wheel', 'The paddle wheel', 'Ride a paddle up and over the water to the next steamer');
    // bottles
    for(const b of bottles){ if(!b.got && Math.abs(H.x - b.x) < .6 && H.y + HH > b.y - .1 && H.y < b.y + .9){ b.got = true; b.b.visible = b.gl.visible = false; got++; o.onBottle(b.k); if(got === bottles.length) setTimeout(() => o.say('All six lines found', 'Ring the bell on the bow of the last steamer'), 3400); } }
    const atBell = Math.abs(H.x - 91.3) < 1.1 && H.y < DECK + .5;
    if(got === bottles.length && !exited && atBell){ exited = true; bellSwing = 1; o.onExit(); }
    else if(got < bottles.length && atBell) once('locked', 'Not yet', `${bottles.length - got} bottle${bottles.length - got > 1 ? 's' : ''} still to find`);
  }
  fishes.forEach((f, i) => f.peak = u => Math.sin(u*Math.PI)*(i === 0 ? 1.8 : 2.4));
  function flash(a){ flashEl.style.transition = 'none'; flashEl.style.opacity = a; requestAnimationFrame(() => { flashEl.style.transition = 'opacity .6s'; flashEl.style.opacity = 0; }); }

  /* ---- drawing ---- */
  // the camera rides a rail: closer on the jetty, pulled back and swung round at the paddle wheel, round the bend at the end
  const RAIL = [[-6, 9, .05, 2.2], [12, 9.5, .0, 2.4], [30, 10, -.08, 2.6], [40, 11, .12, 2.4], [56, 11.5, -.15, 2.8], [64, 13, .22, 3.2], [72, 11, .0, 2.8], [84, 10.5, -.28, 2.4], [94, 10, -.34, 2.2]];
  function rail(x){ for(let i = 0; i < RAIL.length - 1; i++){ const a = RAIL[i], b = RAIL[i + 1]; if(x <= b[0]){ let u = Math.max(0, Math.min(1, (x - a[0])/(b[0] - a[0]))); u = u*u*(3 - 2*u); return [a[1] + (b[1] - a[1])*u, a[2] + (b[2] - a[2])*u, a[3] + (b[3] - a[3])*u]; } } const l = RAIL[RAIL.length - 1]; return [l[1], l[2], l[3]]; }
  const camPos = new THREE.Vector3(-3, 2.5, 9), camLook = new THREE.Vector3(-3, 1.2, 0), clock = new THREE.Clock();
  function frameName(){
    if(!H.g) return H.vy > 4 ? (H.vy > 8 ? 'jump_0' : 'jump') : H.vy > -3 ? 'jump_2' : (H.vy < -11 && Math.floor(clock.elapsedTime*7) % 2 ? 'fall_2' : 'fall');
    if(H.land > 0) return 'land';
    if(Math.abs(H.vx) > .6) return 'run_' + (1 + Math.floor(H.phase*1.55) % 8);
    const b = clock.elapsedTime % 3.4; return b < 2.5 ? 'idle_1' : b < 2.9 ? 'idle_2' : 'idle_3';
  }
  function draw(){
    const t = clock.elapsedTime, n = frameName(), tx = HT[n];
    if(tx){ henryMat.map = tx; henry.customDepthMaterial.map = tx; const h = fh(n)*SCALE, w = h*tx.aspect; henry.scale.set(w*H.face, h, 1); }
    henry.position.set(H.x, H.y + henry.scale.y/2, 0); henry.rotation.y = Math.atan2(camPos.x - H.x, camPos.z);
    henry.visible = !(H.inv > 0 && Math.floor(t*12) % 2) && !(H.dead > 0 && H.dead < .8);
    for(const b of bosuns){ const im = Math.floor(b.step*2.4) % 2 ? b2 : b1; if(b.m.material.map !== im){ b.m.material.map = im; b.m.material.needsUpdate = true; b.m.customDepthMaterial.map = im; }
      b.m.position.set(b.x, b.y + 1 + (b.dizzy > 0 ? 0 : Math.abs(Math.sin(b.step*4.8))*.05), .05); b.m.scale.x = b.dir; b.m.rotation.z = b.dizzy > 0 ? Math.sin(t*9)*.18 : 0; b.m.scale.y = b.dizzy > 0 ? .85 : 1; }
    for(const m of monkeys){ const im = m.throwT > 0 ? m2 : m1; if(m.m.material.map !== im){ m.m.material.map = im; m.m.material.needsUpdate = true; m.m.customDepthMaterial.map = im; }
      m.m.scale.x = H.x < m.x ? -1 : 1; m.m.rotation.z = m.stun > 0 ? Math.sin(t*10)*.2 : 0; m.m.position.y = m.y + .5 + (m.stun > 0 ? 0 : Math.abs(Math.sin(t*3 + m.x))*.04); }
    for(const s of strips){ s.m.position.y = s.y + Math.sin(t*1.1 + s.ph)*.05; s.tt.offset.x = Math.sin(t*.35 + s.ph)*.03; }
    riverT.offset.x = t*.012; riverT.offset.y = Math.sin(t*.2)*.01;
    for(const b of bottles) if(!b.got){ b.gl.material.opacity = .6 + .3*Math.sin(t*4 + b.k); b.b.position.y = b.y + .4 + Math.sin(t*2.2 + b.k)*.05; }
    bellSwing *= .985; bell.rotation.z = Math.sin(t*9)*.5*bellSwing; bell.material.emissiveIntensity = got === bottles.length ? .45 + .25*Math.sin(t*4) : .1;
    // "the dawn comes up like thunder": the sun races up over the last stretch
    const dawn = Math.max(0, Math.min(1, (Math.max(H.x, exited ? 95 : 0) - 70)/20)), d2 = dawn*dawn*(3 - 2*dawn);
    hemi.intensity = 1.1 + d2*.5; sunL.intensity = 1.4 + d2*.5; renderer.toneMappingExposure = 1.25 + d2*.12;
    const [dist, yaw, hgt] = rail(H.x), target = new THREE.Vector3(H.x + 1.2*H.face*.6 + 1, 1.3 + Math.max(0, H.y)*.55, 0);
    const want = new THREE.Vector3(target.x + Math.sin(yaw)*dist, target.y + hgt - 1.3 + 1.0, Math.cos(yaw)*dist);
    camPos.lerp(want, .07); camLook.lerp(target, .1); camera.position.copy(camPos); camera.lookAt(camLook);
    sunL.position.set(H.x + 18, 16, -20); sunL.target.position.set(H.x + 2, 0, 0);
    renderer.render(scene, camera);
  }

  /* ---- loop ---- */
  let acc = 0, alive = true, frozen = false;
  function loop(){ if(!alive) return; requestAnimationFrame(loop); const dt = Math.min(.05, clock.getDelta());
    if(frozen) return;
    if(o.isActive()){ acc += dt; while(acc >= 1/60){ step(1/60); acc -= 1/60; } } else acc = 0;
    draw(); }
  loop();
  o.say('On the road to Mandalay', 'Arrows to run, ↑ or Space to jump');
  return {
    freeze(){ setTimeout(() => frozen = true, 1300); },
    stop(){ alive = false; removeEventListener('resize', resize); removeEventListener('keydown', kd); removeEventListener('keyup', ku); renderer.dispose(); cv.remove(); fx.remove(); flashEl.remove();
      scene.traverse(m => { if(m.geometry) m.geometry.dispose(); if(m.material){ (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.dispose()); } }); },
    debug: {H, step, draw, bottles, bosuns, monkeys, fishes, paddles}
  };
}
