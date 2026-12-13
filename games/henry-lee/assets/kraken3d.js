// Chapter One boss in 2.5D (three.js): the Kraken attacks Sir Patrick's ship in the storm.
// A toy-theatre stage: flat paper cards (sky, rows of waves, the Kraken, its tentacles) around a real deck that Henry walks in depth.
// Round 1 on the deck; the first hit breaks the ship into rafts; the second brings the Kraken close as the sea rolls.
import * as THREE from './three.module.min.js';

export async function startKraken(o){
  const wrap = o.wrap, base = o.base || 'assets/';
  // how the sea is shown (trial options): cards · flat2d (the 2D game's sea behind) · paint (one painted sea) · boil (stop-motion painted sea) · theatre (toy theatre) · dark (hidden in the storm)
  const SEA = o.sea || new URLSearchParams(location.search).get('sea') || (o.still ? 'paint' : 'boil'), BACKDROP = ['flat2d', 'paint', 'boil'].includes(SEA), DARK = SEA === 'dark', THEATRE = SEA === 'theatre';
  const cv = document.createElement('canvas'); cv.className = 'h3d';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  const after = o.after || wrap.querySelector('canvas');
  const back = document.createElement('div'); back.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  if(SEA === 'flat2d') back.style.background = `url(${base}harbour/waves_front.webp) repeat-x 0 100%/auto 24%, url(${base}harbour/waves_back.webp) repeat-x 0 88%/auto 28%, url(${base}harbour/sea3.webp) repeat-x 0 100%/auto 58%, url(${base}harbour/sky3.webp) center top/cover`;
  const seaURL = i => `${base}kraken/sea_${i}.webp?v=12`;   // versioned, so a phone never shows an older cached sea
  const seaReady = (SEA === 'paint' || SEA === 'boil') ? Promise.all([1, 2, 3].slice(0, SEA === 'boil' ? 3 : 1).map(i => { const im = new Image(); im.src = seaURL(i); return im.decode().catch(() => {}); })) : Promise.resolve();
  if(SEA === 'paint' || SEA === 'boil') back.style.background = `url(${seaURL(1)}) center/cover`;
  if(BACKDROP){ after.after(back); back.after(cv); } else after.after(cv);
  const rain = document.createElement('div'); rain.style.cssText = `position:absolute;inset:0;pointer-events:none;opacity:.32;background:url(${base}london/rain.webp);background-size:300px 300px`; cv.after(rain);
  const fx = document.createElement('div'); fx.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.45) 85%,rgba(0,0,0,.75) 100%)'; rain.after(fx);
  const frameEl = document.createElement('div'); if(THEATRE){ frameEl.style.cssText = `position:absolute;inset:0;pointer-events:none;background:url(${base}kraken/frame.webp) center/100% 100%`; fx.after(frameEl); }
  const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:#e8eeff;opacity:0'; (THEATRE ? frameEl : fx).after(flashEl);

  const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: BACKDROP});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, o.lite ? 1 : 1.5));
  renderer.shadowMap.enabled = !o.lite; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = DARK ? 1.0 : 1.35;
  const scene = new THREE.Scene(); scene.background = BACKDROP ? null : new THREE.Color(DARK ? 0x020305 : 0x1c2536); scene.fog = new THREE.Fog(DARK ? 0x020305 : 0x1a2232, DARK ? 9 : 18, DARK ? 34 : 60);
  const camera = new THREE.PerspectiveCamera(40, 16/9, .1, 200);
  function resize(){ const w = wrap.clientWidth || innerWidth, h = wrap.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);

  /* ---- textures: all art from Chapter One ---- */
  const loader = new THREE.TextureLoader();
  const load = (p, rep) => new Promise(res => loader.load(base + p + '?v=12', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if(rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.aspect = t.image.width/t.image.height; res(t); }, undefined, () => res(null)));
  const HN = ['run_1','run_2','run_3','run_4','run_5','run_6','run_7','run_8','idle_1','idle_2','idle_3','jump','jump_2','fall','land','front_idle','back_idle','front_hop_1','front_hop_2','back_hop_1','back_hop_2','front_walk_1','front_walk_2','front_walk_3','front_walk_4','back_walk_1','back_walk_2','back_walk_3','back_walk_4'];
  const HT = {};
  await seaReady;
  const [ta, tb, skyT, wbT, wfT, floorT, hullT, krO, krC, tentT, harpT, crateT, bottleT, mastT, sparT] = await Promise.all([
    THEATRE ? load('kraken/twave_a.webp', true) : null, THEATRE ? load('kraken/twave_b.webp', true) : null, load('harbour/sky3.webp'), load('harbour/waves_back.webp', true), load('harbour/waves_front.webp', true), load('hold/floor.webp', true), load('harbour/deck.webp', true),
    load('harbour/kraken_open.webp'), load('harbour/kraken_closed.webp'), load('harbour/tentacle.webp'), load('harbour/harpoon.webp'), load('hold/crate.webp'), load('harbour/bottle.webp'), load('harbour/mast_mid.webp', true), load('harbour/spar.webp'),
    ...HN.map(n => load(`harbour/${n}.webp`).then(t => HT[n] = t))]);
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,220,150,.95)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();

  /* ---- builders ---- */
  const mat = (map, x = {}) => new THREE.MeshStandardMaterial({map, roughness: .95, metalness: 0, transparent: !!x.alpha, alphaTest: x.alpha ? .45 : 0, side: x.side ?? THREE.FrontSide, ...(x.emissive ? {emissive: new THREE.Color(x.emissive), emissiveMap: map, emissiveIntensity: x.ei ?? .5} : {})});
  const depthMat = map => new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5});
  function card(map, h, x, y, z, x2 = {}){ const w = h*(map ? map.aspect : 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(map, {alpha: true, side: THREE.DoubleSide, ...x2}));
    m.position.set(x, y + h/2, z); m.castShadow = x2.cast ?? false; m.receiveShadow = !!x2.recv; if(map && x2.cast) m.customDepthMaterial = depthMat(map); scene.add(m); return m; }
  const easy = !!o.easy, said = {};
  const once = (k, t, s) => { if(said[k]) return; said[k] = 1; o.say(t, s); };

  /* ---- the stage ---- */
  const DX0 = 2, DX1 = 18, LANES = [-1.7, 0, 1.7], WATER = -.9;
  // sky: one big card far behind
  if(!BACKDROP && !DARK){ const h = 46, m = new THREE.Mesh(new THREE.PlaneGeometry(h*skyT.aspect, h), new THREE.MeshBasicMaterial({map: skyT, fog: false})); m.position.set(10, 12, -48); scene.add(m); }
  // the sea: rows of paper wave strips, each row bobbing out of step (no water surface at all)
  const waves = [];
  let rowN = 0;
  function waveRow(tex, z, h, tint, ph, sp, top = null, amp = 1){ if(BACKDROP) return; if(THEATRE){ tex = rowN % 2 ? tb : ta; h *= 1.15; tint = new THREE.Color(0xffffff).lerp(new THREE.Color(0x8a94a8), Math.max(0, Math.min(1, -z/30))).getHex(); } if(DARK) tint = new THREE.Color(tint).multiplyScalar(.32).getHex(); const dir = THEATRE && rowN % 2 ? -1.6 : THEATRE ? 1.6 : 1; rowN++; const t = tex.clone(); t.needsUpdate = true; const W = 90; t.repeat.set(W/(h*tex.aspect), 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, h), new THREE.MeshStandardMaterial({map: t, transparent: true, alphaTest: .35, roughness: 1, side: THREE.DoubleSide}));
    m.material.color.set(tint); m.position.set(10, 0, z); scene.add(m); waves.push({m, t, z, h, ph, sp, amp, dir, y0: top === null ? WATER - h*.35 : top - h/2}); return m; }
  [[-30, 5.5, 0x3a4658], [-22, 5, 0x4a566a], [-15, 4.4, 0x5a687c], [-9, 3.8, 0x6a788c], [-5.5, 3.2, 0x7a889a]].forEach(([z, h, c], i) => waveRow(wbT, z, h, c, i*1.3, .25 + i*.05));
  [[3.8, 2.6, 0xb0b8c4], [6.2, 3.2, 0x8c96a4]].forEach(([z, h, c], i) => waveRow(wfT, z, h, c, 2 + i*1.7, .45 + i*.1));
  // low rows running between the lanes, so the gaps between the rafts show wave crests, not a void
  [[-3.4, 0x56647a], [-2.55, 0x627088], [-.85, 0x6e7c92], [.85, 0x7a889c], [2.55, 0x8894a6]].forEach(([z, c], i) => waveRow(i % 2 ? wfT : wbT, z, 1.7, c, i*2.1, .3 + i*.06, -.32, .45));
  if(!BACKDROP){ const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({map: wbT, color: DARK ? 0x05070a : 0x2a3446})); m.rotation.x = -Math.PI/2; m.position.set(10, -2.6, -10); scene.add(m); }

  // the deck of the ship (round 1)
  const solids = [];
  const deck = new THREE.Group(); scene.add(deck);
  { const t = floorT.clone(); t.needsUpdate = true; t.repeat.set((DX1 - DX0 + 2)/3.5, 5.6/3.5);
    const top = new THREE.Mesh(new THREE.BoxGeometry(DX1 - DX0 + 2, .6, 5.6), mat(t)); top.position.set((DX0 + DX1)/2, -.3, 0); top.receiveShadow = true; deck.add(top);
    const ht = hullT.clone(); ht.needsUpdate = true; ht.repeat.set((DX1 - DX0 + 2)/(2.6*hullT.aspect), 1);
    const hull = new THREE.Mesh(new THREE.PlaneGeometry(DX1 - DX0 + 2, 2.6), mat(ht, {alpha: true})); hull.position.set((DX0 + DX1)/2, -1.1, 2.81); deck.add(hull);
    // the mast and its yard at the back of the deck
    const mt = mastT.clone(); mt.needsUpdate = true; mt.repeat.set(1, 6); const mast = new THREE.Mesh(new THREE.PlaneGeometry(.55, 13), mat(mt, {alpha: true, side: THREE.DoubleSide})); mast.position.set(10, 6.5, -2.4); deck.add(mast);
    const yard = card(sparT, .9, 10, 9.5, -2.3); scene.remove(yard); deck.add(yard); yard.scale.setScalar(1.6);
    [[6, -1.95, 1.2], [14, -1.95, 1.1]].forEach(([x, z, s]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(crateT)); b.position.set(x, s/2, z); b.castShadow = b.receiveShadow = true; deck.add(b); }); }
  const deckSolid = {x0: DX0 - 1, x1: DX1 + 1, y0: -1, y1: 0, z0: -2.8, z1: 2.8, deck: true};
  const crateSolids = [{x0: 5.4, x1: 6.6, y0: 0, y1: 1.2, z0: -2.55, z1: -1.35}, {x0: 13.45, x1: 14.55, y0: 0, y1: 1.1, z0: -2.5, z1: -1.4}];
  solids.push(deckSolid, ...crateSolids);

  // the rafts (rounds 2 and 3): the broken ship, bobbing in a grid; a slam sinks the rafts it hits for a while
  const rafts = [];
  const RX = [3.4, 7.8, 12.2, 16.6];
  RX.forEach((x, ci) => LANES.forEach((z, li) => { const t = floorT.clone(); t.needsUpdate = true; t.repeat.set(1, .4);
    const w = 3.5 - (ci + li) % 2*.3, d = 1.25, m = new THREE.Mesh(new THREE.BoxGeometry(w, .4, d), mat(t)); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m);
    const s = {x0: x - w/2, x1: x + w/2, y0: -.6, y1: 0, z0: z - d/2, z1: z + d/2, raft: true};
    rafts.push({m, s, x, z, li, ph: ci*1.7 + li, sink: 0, y: 0, dy: 0, rot: (ci - 1.5)*.03}); }));
  let phase = 1;
  function breakShip(){ phase = 2; deck.visible = false; solids.length = 0; for(const r of rafts){ r.m.visible = true; solids.push(r.s); }
    flash(1); o.sfx('thunder'); o.say('The ship breaks apart!', 'Jump between the rafts. A raft the tentacle hits will sink for a while');
    // put Henry on the nearest raft
    let best = rafts[0], bd = 1e9; for(const r of rafts){ const d = Math.hypot(r.x - H.x, r.z - H.z); if(d < bd){ bd = d; best = r; } } Object.assign(H, {x: best.x, z: best.z, y: .6, vy: 0, check: [best.x, best.z]}); }

  /* ---- light ---- */
  const hemi = new THREE.HemisphereLight(0x8a9ab8, 0x1a1c24, DARK ? .25 : 1.5); scene.add(hemi);
  if(DARK) [6, 14].forEach(x => { const l = new THREE.PointLight(0xffb45a, 14, 9, 1.4); l.position.set(x, 2.6, -1.6); scene.add(l); });   // ship's lanterns: the only steady light
  const moon = new THREE.DirectionalLight(0xc8d4ff, DARK ? .15 : 1.4); moon.castShadow = !o.lite; moon.shadow.mapSize.set(1024, 1024); moon.shadow.camera.left = -14; moon.shadow.camera.right = 14; moon.shadow.camera.top = 10; moon.shadow.camera.bottom = -10; scene.add(moon); scene.add(moon.target);
  const lamp = new THREE.PointLight(0xffc27a, 8, 10, 1.4); scene.add(lamp);

  /* ---- the Kraken ---- */
  const KH = 13, kraken = card(krO, KH, 10, -5, -13);
  const K = {z: -13, zT: -13, s: 1, hurt: 0, sinkT: 0, beaten: false, rage: 0};
  const eyeAt = () => new THREE.Vector3(kraken.position.x + (.375 - .5)*KH*krO.aspect*K.s, kraken.position.y + (.5 - .446)*KH*K.s, kraken.position.z + .1);

  /* ---- tentacles: rear up at one end of a lane, hover (the warning), slam down along the lane, lie, pull back ---- */
  const TL = 9;
  const tents = [];
  function spawnTent(lane, side){ const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(TL*tentT.aspect, TL), mat(tentT, {alpha: true, side: THREE.DoubleSide}));
    m.position.y = TL/2; if(side > 0) m.scale.x = -1; m.castShadow = !o.lite; m.customDepthMaterial = depthMat(tentT); g.add(m); scene.add(g);
    const bx = side < 0 ? DX0 - 1.2 : DX1 + 1.2; g.position.set(bx, -10, LANES[lane]);
    tents.push({g, lane, side, bx, mode: 'rise', t: 0, hitDone: false}); o.sfx('whoosh'); }
  function tentRange(T){ return T.side < 0 ? [T.bx, T.bx + TL*.95] : [T.bx - TL*.95, T.bx]; }
  let spawnT = 3, attacks = 0;

  /* ---- the round's bottle ---- */
  const bb = (() => { const b = card(bottleT, .8, 0, 0, 0, {emissive: '#ffd890', ei: .75}); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); scene.add(gl); b.visible = gl.visible = false; return {b, gl, on: false, x: 0, y: 0, z: 0, raft: null}; })();
  const SPOTS = {1: [[16.6, 0, -1.7], [3.4, 0, 1.7], [10, 0, 0]], 2: [[16.6, 1.7], [3.4, -1.7], [12.2, 1.7], [7.8, -1.7]], 3: [[16.6, -1.7], [3.4, 1.7], [12.2, 0]]};
  function placeBottle(){
    if(K.beaten) return;
    const list = SPOTS[phase], far = list.slice().sort((a, b) => Math.abs(b[0] - H.x) - Math.abs(a[0] - H.x))[0];
    if(phase === 1){ Object.assign(bb, {x: far[0], y: 0, z: far[2], raft: null}); }
    else { const r = rafts.find(r => r.x === far[0] && r.z === far[1]) || rafts[0]; Object.assign(bb, {x: r.x, z: r.z, raft: r}); }
    bb.on = true; bb.b.visible = bb.gl.visible = true; o.say('A bottle glows', phase === 1 ? 'Grab it, answer, and fire the harpoon' : 'Reach the raft with the glowing bottle'); }
  setTimeout(placeBottle, 2600);
  let hits = 0;
  const harpoons = [];

  /* ---- Henry ---- */
  const FH = {front_idle: 134, back_idle: 134, front_walk: 134, back_walk: 134, front_hop_1: 112, front_hop_2: 124, back_hop_1: 116, back_hop_2: 120, idle: 134, run: 122, jump: 146, jump_2: 143, fall: 132, land: 117};
  const fh = n => FH[n] || FH[n.replace(/_\d+$/, '')] || 130, SCALE = 1.25/134;
  const henryMat = new THREE.MeshStandardMaterial({map: HT.idle_1, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: 1});
  const henry = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), henryMat); henry.castShadow = !o.lite; henry.customDepthMaterial = depthMat(HT.idle_1); scene.add(henry);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.35, 20), new THREE.MeshBasicMaterial({color: 0, transparent: true, opacity: .35, depthWrite: false})); blob.rotation.x = -Math.PI/2; scene.add(blob);
  const H = {x: 9, y: 0, z: 1.7, vx: 0, vy: 0, vz: 0, g: true, face: 1, view: 'side', phase: 0, coy: 0, buf: 0, land: 0, check: [9, 1.7], safe: 2, down: 0, on: null};
  const HW = .22, HH = 1.15;

  /* ---- input ---- */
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
  const blocked = (x, z, y) => solids.some(s => !s.deck && !s.raft && over(s, x, z) && s.y1 > y + .3 && s.y0 < y + HH);
  function groundAt(x, z, y){ let top = -Infinity, hit = null; for(const s of solids) if(over(s, x, z) && s.y1 <= y + .35 && s.y1 > top){ top = s.y1; hit = s; } return [top, hit]; }
  function hurt(msg){ if(H.safe > 0 || K.beaten) return; o.sfx('hurt'); flash(.5); if(o.onHurt() === 'dead') return; H.safe = 1.6; if(msg) o.say(msg[0], msg[1]); }
  let time = 0;
  function step(dt){
    time += dt;
    const {ix, iz, jump} = input();
    H.safe = Math.max(0, H.safe - dt);
    if(H.down > 0){ H.down -= dt; if(H.down <= 0){ const r = phase > 1 ? (rafts.filter(r => r.sink <= 0).sort((a, b) => Math.hypot(a.x - H.check[0], a.z - H.check[1]) - Math.hypot(b.x - H.check[0], b.z - H.check[1]))[0] || rafts[0]) : null;
      Object.assign(H, r ? {x: r.x, z: r.z} : {x: H.check[0], z: H.check[1]}, {y: 1.2, vx: 0, vy: 0, vz: 0, safe: 2}); } return; }
    // rafts bob, sink when struck, and rise again
    for(const r of rafts){ const oy = r.y; if(r.sink > 0){ r.sink -= dt; r.y += (-2.4 - r.y)*Math.min(1, dt*3); } else r.y += (Math.sin(time*1.4 + r.ph)*.1 - r.y)*Math.min(1, dt*2.5);
      r.dy = r.y - oy; r.s.y1 = r.y; r.s.y0 = r.y - .4; r.m.position.set(r.x, r.y - .2, r.z); r.m.rotation.z = r.rot + Math.sin(time*1.1 + r.ph)*.04*(phase === 3 ? 2 : 1); }
    if(H.on && H.on.raft){ const r = rafts.find(r => r.s === H.on); if(r) H.y += r.dy; }
    const sp = 4.6, acc = H.g ? 30 : 14;
    H.vx += Math.max(-acc*dt, Math.min(acc*dt, ix*sp - H.vx)); H.vz += Math.max(-acc*dt, Math.min(acc*dt, iz*sp*.75 - H.vz));
    if(Math.abs(ix) > .1) H.face = Math.sign(ix);
    if(Math.abs(iz) > .5 && Math.abs(iz) > Math.abs(ix)*1.3) H.view = iz < 0 ? 'back' : 'front'; else if(Math.abs(ix) > .2) H.view = 'side';
    H.coy = H.g ? .1 : H.coy - dt; H.buf -= dt;
    if(H.buf > 0 && H.coy > 0){ H.vy = 9.2; H.g = false; H.coy = 0; H.buf = 0; o.sfx('jump'); }
    if(!jump && H.vy > 3) H.vy *= .86;
    H.vy = Math.max(-18, H.vy - 26*dt);
    const nx = H.x + H.vx*dt; if(!blocked(nx, H.z, H.y)) H.x = nx; else H.vx = 0;
    let nz = H.z + H.vz*dt; if(phase === 1) nz = Math.max(-2.45, Math.min(2.45, nz)); if(!blocked(H.x, nz, H.y)) H.z = nz; else H.vz = 0;
    H.x = Math.max(phase === 1 ? DX0 - .7 : .8, Math.min(phase === 1 ? DX1 + .7 : 19.2, H.x)); H.z = Math.max(-3.2, Math.min(3.2, H.z));
    const ny = H.y + H.vy*dt, [gtop, gs] = groundAt(H.x, H.z, H.y), wasG = H.g;
    if(H.vy <= 0 && ny <= gtop){ H.y = gtop; if(!wasG && H.vy < -6){ H.land = .14; o.sfx('land'); } H.vy = 0; H.g = true; H.on = gs;
      if(gs && (gs.deck || (gs.raft && rafts.find(r => r.s === gs)?.sink <= 0))) H.check = [Math.max(gs.x0 + .4, Math.min(gs.x1 - .4, H.x)), (gs.z0 + gs.z1)/2]; }
    else { H.y = ny; H.g = false; H.on = null; }
    if(H.y < WATER - .6){ o.sfx('swim'); H.down = .9; hurt(['Into the sea!', 'Jump from raft to raft']); return; }
    H.land -= dt; H.phase += Math.hypot(H.vx, H.vz)*dt*1.25;
    once('keys', 'On the deck, ↑ and ↓ move between the lanes', 'Jump with Space (or A on a controller)');
    if(time > 3) once('tent', 'A tentacle rears up at the end of a lane', 'Step into another lane before it slams down');
    // the bottle
    if(bb.on){ if(bb.raft){ bb.y = bb.raft.y; if(bb.raft.sink > 0){ bb.raft.sink = 0; } }
      if(Math.abs(H.x - bb.x) < .7 && Math.abs(H.z - bb.z) < .75 && Math.abs(H.y - bb.y) < 1){ bb.on = false; bb.b.visible = bb.gl.visible = false; o.onBossBottle(); } }
    // tentacles
    if(!K.beaten){ spawnT -= dt;
      const gap = (phase === 1 ? 3.4 : phase === 2 ? 2.9 : 2.2)*(easy ? 1.35 : 1);
      if(spawnT <= 0){ spawnT = gap; attacks++;
        const near = LANES.reduce((b, z, i) => Math.abs(z - H.z) < Math.abs(LANES[b] - H.z) ? i : b, 0), lane = Math.random() < .6 ? near : Math.floor(Math.random()*3), side = H.x < 10 ? -1 : 1;
        spawnTent(lane, Math.random() < .75 ? side : -side);
        if(phase === 3 && Math.random() < .45) setTimeout(() => !K.beaten && spawnTent((lane + 1 + Math.floor(Math.random()*2)) % 3, -side), 500); } }
    for(const T of tents){ T.t += dt;
      const hover = (easy ? 1.5 : 1.15)*(phase === 3 ? .85 : 1);
      if(T.mode === 'rise'){ T.g.position.y = -10 + Math.min(1, T.t/.55)*(10 + WATER - .2); if(T.t > .55){ T.mode = 'hover'; T.t = 0; } }
      else if(T.mode === 'hover'){ T.g.rotation.z = Math.sin(T.t*9)*.06*-T.side; if(T.t > hover){ T.mode = 'slam'; T.t = 0; } }
      else if(T.mode === 'slam'){ const u = Math.min(1, T.t/.2); T.g.rotation.z = (T.side < 0 ? -1 : 1)*Math.PI/2*u*u*.97; T.g.position.y = WATER - .2 + u*(1.25 - WATER + .2);
        if(u >= 1){ T.mode = 'lie'; T.lay = true; T.t = 0; o.sfx('land'); shake = .35;
          const [a, b] = tentRange(T); for(const r of rafts) if(phase > 1 && r.li === T.lane && r.x > a - 1.5 && r.x < b + 1.5 && bb.raft !== r) r.sink = 3.2; } }
      else if(T.mode === 'lie'){ if(T.t > .9){ T.mode = 'back'; T.t = 0; } }
      else if(T.mode === 'back'){ const u = Math.min(1, T.t/.5); T.g.rotation.z = (T.side < 0 ? -1 : 1)*Math.PI/2*.97*(1 - u); T.g.position.y = (T.lay ? 1.25 : WATER - .2) - u*u*11; if(u >= 1) T.dead = true; }
      if((T.mode === 'lie' && T.t < .5) || (T.mode === 'slam' && T.t > .15)){ const [a, b] = tentRange(T);
        if(Math.abs(H.z - LANES[T.lane]) < .78 && H.x > a && H.x < b && H.y < 1.3 && H.down <= 0) hurt(['Slammed!', 'Watch which lane the tentacle rears up in']); } }
    for(let i = tents.length - 1; i >= 0; i--) if(tents[i].dead){ scene.remove(tents[i].g); tents.splice(i, 1); }
    // the Kraken
    K.hurt -= dt; K.z += (K.zT - K.z)*Math.min(1, dt*.8);
    if(K.beaten){ K.sinkT += dt; }
    // harpoons in flight
    for(const h of harpoons){ h.t += dt; const u = Math.min(1, h.t/.55); h.m.position.lerpVectors(h.a, h.b, u); h.m.position.y += Math.sin(Math.PI*u)*1.2; if(u >= 1 && !h.done){ h.done = true; scene.remove(h.m); K.hurt = 1.1; flash(.7); o.sfx('roar'); shake = .5; } }
  }
  let shake = 0;
  function flash(a = .55){ flashEl.style.transition = 'none'; flashEl.style.opacity = a; requestAnimationFrame(() => { flashEl.style.transition = 'opacity .8s'; flashEl.style.opacity = 0; }); }

  /* ---- drawing ---- */
  const camPos = new THREE.Vector3(10, 5.4, 15.5), camLook = new THREE.Vector3(10, 1.4, -1.5), clock = new THREE.Clock();
  let lightning = 4, bolt = 0, boilF = 1;
  function frameName(){
    const side = H.view === 'side';
    if(!H.g) return side ? (H.vy > 3 ? 'jump' : H.vy > -2 ? 'jump_2' : 'fall') : `${H.view}_idle`;
    if(H.land > 0) return side ? 'land' : `${H.view}_idle`;
    const moving = Math.hypot(H.vx, H.vz) > .5;
    if(!side) return moving ? `${H.view}_walk_${1 + Math.floor(H.phase*1.5) % 4}` : `${H.view}_idle`;
    if(moving) return 'run_' + (1 + Math.floor(H.phase*1.6) % 8);
    return 'idle_3';
  }
  function draw(dt){
    const t = clock.elapsedTime, n = frameName(), tx = HT[n];
    if(tx){ henryMat.map = tx; henry.customDepthMaterial.map = tx; const h = fh(n)*SCALE, w = h*tx.aspect; henry.scale.set(w*(H.view === 'side' ? H.face : 1), h, 1); if(H.view !== 'side'){ if(!H.g){ const k = Math.max(-1, Math.min(1, H.vy/9)); henry.scale.y *= 1 + k*.06; henry.scale.x *= 1 - k*.04; } else if(H.land > 0){ henry.scale.y *= .9; henry.scale.x *= 1.07; } } if(n === 'idle_3'){ const br = Math.sin(clock.elapsedTime*2.1); henry.scale.y *= 1 + br*.014; henry.scale.x *= 1 - br*.006; } }
    henry.position.set(H.x, H.y + henry.scale.y/2, H.z); henry.rotation.y = Math.atan2(camPos.x - H.x, camPos.z - H.z);
    henry.visible = H.down <= 0 && !(H.safe > 0 && Math.floor(t*12) % 2);
    const [gt] = groundAt(H.x, H.z, H.y + .01); blob.visible = gt > -9 && H.down <= 0; blob.position.set(H.x, gt + .02, H.z); blob.scale.setScalar(Math.max(.3, 1 - (H.y - gt)*.25));
    for(const w of waves){ w.t.offset.x = (t*w.sp*.08*w.dir) % 1; w.m.position.y = w.y0 + Math.sin(t*(1.1 + w.sp) + w.ph)*.25*w.amp*(phase === 3 ? 1.6 : 1); }
    if(deck.visible){ deck.position.y = Math.sin(t*1.2)*.08; deck.rotation.z = Math.sin(t*.9)*.015; }
    // the Kraken: rises from the sea, eye open; closes it when hit; comes close in the last round; sinks when beaten
    const want = K.hurt > 0 ? krC : krO; if(kraken.material.map !== want){ kraken.material.map = want; kraken.material.needsUpdate = true; }
    K.s += ((phase === 3 ? 1.25 : 1) - K.s)*.02;
    kraken.scale.setScalar(K.s); kraken.position.set(10 + Math.sin(t*.4)*1.5 + (K.hurt > 0 ? Math.sin(t*40)*.3 : 0), KH*K.s/2 - 6.2 + Math.sin(t*.8)*.4 - K.sinkT*K.sinkT*2.2, K.z);
    if(bb.on){ bb.gl.material.opacity = .6 + .35*Math.sin(t*4); bb.b.position.set(bb.x, bb.y + .4 + .4 + Math.sin(t*2.4)*.06, bb.z); bb.gl.position.set(bb.x, bb.y + .85, bb.z + .05); }
    lamp.position.set(H.x + .5, H.y + 2.2, H.z + 1.6);
    lightning -= dt; if(lightning <= 0){ lightning = (DARK ? 3.5 : 5) + Math.random()*6; flash(.35); o.sfx('thunder'); if(DARK){ bolt = .45; } }
    if(DARK){ bolt = Math.max(0, bolt - dt); hemi.intensity = .25 + bolt*6; }
    if(SEA === 'boil'){ const f = 1 + Math.floor(t*7) % 3; if(f !== boilF){ boilF = f; back.style.backgroundImage = `url(${seaURL(f)})`; } }
    if(BACKDROP){ const roll = phase === 3 ? Math.sin(t*.7)*.045 : 0; back.style.transform = `rotate(${-roll}rad) scale(${phase === 3 ? 1.08 : 1})`; }   // the painted sea rolls with the camera
    if(SEA === 'flat2d') back.style.backgroundPosition = `${(-t*40) % 2000}px 100%, ${(t*18) % 2000}px 88%, ${(-t*8) % 3000}px 100%, center top`;
    rain.style.backgroundPosition = `${(-t*60) % 300}px ${(t*520) % 300}px`;
    const cx = 10 + (H.x - 10)*.18, wantP = new THREE.Vector3(cx, 5.4 + (phase === 3 ? .5 : 0), 15.5), look = new THREE.Vector3(cx, 1.4, -1.5);
    camPos.lerp(wantP, .05); camLook.lerp(look, .06); camera.position.copy(camPos);
    if(shake > 0){ shake -= dt; camera.position.x += (Math.random() - .5)*shake*.6; camera.position.y += (Math.random() - .5)*shake*.4; }
    camera.lookAt(camLook);
    if(phase === 3) camera.rotation.z += Math.sin(t*.7)*.045;   // the sea rolls in the last round
    moon.position.set(cx - 6, 16, 10); moon.target.position.set(cx, 0, 0);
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
    draw(dt); }
  loop();
  return {
    freeze(){ setTimeout(() => frozen = true, 1300); },
    stop(){ alive = false; removeEventListener('resize', resize); removeEventListener('keydown', kd); removeEventListener('keyup', ku); renderer.dispose(); cv.remove(); back.remove(); frameEl.remove(); rain.remove(); fx.remove(); flashEl.remove();
      scene.traverse(m => { if(m.geometry) m.geometry.dispose(); if(m.material){ (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.dispose()); } }); },
    bossHit(){ hits++;
      const hm = card(harpT, .35, H.x, H.y + 1, H.z); hm.scale.setScalar(2.2); harpoons.push({m: hm, t: 0, a: new THREE.Vector3(H.x, H.y + 1, H.z), b: eyeAt()}); o.sfx('whoosh');
      for(const T of tents) if(T.mode !== 'back'){ T.mode = 'back'; T.t = 0; } spawnT = 4;
      if(hits === 1) setTimeout(() => { if(!K.beaten) breakShip(); }, 1400);
      if(hits === 2) setTimeout(() => { phase = 3; K.zT = -8.5; o.sfx('roar'); o.say('The Kraken surges closer', 'The sea is rolling. Keep moving!'); }, 1400);
      if(hits < 3) setTimeout(placeBottle, 4200); },
    bossMiss(){ K.rage = 1; o.sfx('roar'); spawnT = .2; setTimeout(placeBottle, 3600); },
    bossDefeat(){ K.beaten = true; K.hurt = 99; for(const T of tents){ T.mode = 'back'; T.t = 0; } },
    debug: {SEA, H, K, step, draw, bb, tents, rafts, breakShip, get phase(){ return phase; }, get hits(){ return hits; }}
  };
}
