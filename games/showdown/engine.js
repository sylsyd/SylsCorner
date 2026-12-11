export function mountShowdown({
  fighters: C, costs: COST, stats: STAT, sprites: SPR, aliases: REAL, groups: GROUPS,
  bank: BANK, challengeQuestions: CHALLENGE_QUESTIONS, customQuestionsKey, healMessage, computer, gradedQuestions=false, allowQuickFight=true
}) {
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const budget=()=>size*2+1;
const spent=t=>draft.p[t].reduce((a,i)=>a+COST[i],0);


let size=3,questionMode=gradedQuestions?"recall":"challenge",pts=true,muted=false,deck=[],S=null,draft=null,pend=null;
let opponent=computer?null:"friend", difficulty="medium", computerTimer;
const computerTurn=team=>opponent==="computer"&&team===1;
function queueComputer(action) {
  clearTimeout(computerTimer);
  computerTimer=setTimeout(action,matchMedia("(prefers-reduced-motion: reduce)").matches?180:650);
}
try{$("custom").value=localStorage.getItem(customQuestionsKey)||""}catch(e){}

/* sound */
let ac=null;
function tone(f,d,type="square",v=.08,to=null){if(muted)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={good:()=>{tone(660,.12,"triangle",.12);setTimeout(()=>tone(990,.2,"triangle",.12),110)},bad:()=>tone(180,.35,"sawtooth",.08,90),hit:()=>{tone(140,.25,"square",.15,50)},ko:()=>{tone(400,.7,"sawtooth",.1,60)},win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.25,"triangle",.12),i*140))};
$("muteB").onclick=()=>{muted=!muted;$("muteB").textContent=muted?"Sound off":"Sound on"};
$("fsB").onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}};

/* setup */
function seg(el,label,vals,get,set) {
  el.innerHTML=(label?"<b>"+label+"</b>":"")+vals.map(([value,text])=>`<button type="button" data-v="${value}">${text}</button>`).join("");
  const buttons=el.querySelectorAll("button");
  function update() {
    buttons.forEach(button=>{
      const selected=button.dataset.v===String(get());
      button.classList.toggle("on",selected);
      button.setAttribute("aria-pressed",String(selected));
    });
  }
  el.onclick=event=>{
    const button=event.target.closest("button[data-v]");
    if(button){set(button.dataset.v);update()}
  };
  update();
}
if(computer) {
  const updateDifficulty=()=>{
    $("difficulty-help").textContent=computer.difficulties[difficulty].description;
  };
  seg($("opponentSeg"),"",[
    ["friend","Play against a friend"],["computer","Play against the computer"]
  ],()=>opponent,value=>{
    opponent=value;
    const solo=computerTurn(1);
    $("match-options").hidden=false;
    $("difficulty-options").hidden=!solo;
    $("second-team").hidden=solo;
    document.querySelector('label[for="nA"]').textContent=solo?"Your team":"Team 1";
    $("quiz-help").textContent=solo
      ?"Answer a question to land your attack. The computer plays its own turns."
      :"Answer aloud, then choose the answer you agree on.";
  });
  seg($("difficultySeg"),"Computer difficulty",
    Object.entries(computer.difficulties).map(([value,level])=>[value,level.label]),
    ()=>difficulty,value=>{difficulty=value;updateDifficulty()});
  updateDifficulty();
}
seg($("sizeSeg"),"Fighters per team",[[1,"1"],[2,"2"],[3,"3"],[4,"4"]],()=>size,v=>size=+v);
const questionModes=gradedQuestions
  ? [["recall","A2: Story recall"],["challenge","B1: Story challenge"]]
  : [["challenge","Challenge"],["mixed","Mixed"]];
if(allowQuickFight)questionModes.push(["off","Off (quick fight)"]);
seg($("qSeg"),"Questions",questionModes,()=>questionMode,v=>questionMode=v);
seg($("pSeg"),"Draft points",[["true","On (fair teams)"],["false","Off (free pick)"]],()=>pts,v=>pts=v==="true");
function parseCustom(){return $("custom").value.split("\n").map(l=>l.split("|").map(s=>s.trim()).filter(Boolean)).filter(p=>p.length>=3).map(p=>({q:p[0],a:p.slice(1,5),k:"Teacher's question"}))}
$("custom").oninput=()=>{try{localStorage.setItem(customQuestionsKey,$("custom").value)}catch(e){}$("customN").textContent=parseCustom().length+" question(s) ready"};
$("custom").oninput();
const show=id=>{
  clearTimeout(computerTimer);
  ["setup","draft","battle","win"].forEach(s=>$(s).hidden=s!==id);
  document.body.dataset.screen=id;
  window.scrollTo(0, 0);
};
const col=t=>t?"var(--B)":"var(--A)";
const statKeys=Object.keys(STAT);
const reactionImages=new Map();

function preloadReactions(card){
  for(const url of Object.values(card.reactions??{})){
    if(reactionImages.has(url))continue;
    const image=new Image();
    image.src=url;
    reactionImages.set(url,image);
  }
}

/* draft */
$("toDraft").onclick=()=>{
  if(!opponent)return;
  const rival=computerTurn(1)
    ?"Computer"
    :$("nB").value.trim()||"Team 2";
  draft={p:[[],[]],turn:0,names:[$("nA").value.trim()||"Team 1",rival]};
  $("randB").textContent=computerTurn(1)?"Random pick":"Random picks";
  show("draft");
  renderDraft();
};
$("backB").onclick=()=>show("setup");

function availableFighters() {
  return C.filter(card=>draft.p.every(picks=>!picks.includes(card.i)));
}
function canFinishDraft(card, remaining) {
  const turn=draft.turn;
  const slots=draft.p.map((picks,team)=>size-picks.length-(team===turn?1:0));
  const points=draft.p.map((_,team)=>budget()-spent(team)-(team===turn?COST[card.i]:0));
  if(points.some((left,team)=>left<slots[team]))return false;
  if(!computerTurn(1))return true;

  // A pick must leave an affordable way for both teams to fill their slots.
  const cheapest=remaining.filter(other=>other!==card).map(other=>COST[other.i])
    .sort((a,b)=>a-b).slice(0,slots[0]+slots[1]);
  if(cheapest.length<slots[0]+slots[1])return false;
  const total=cheapest.reduce((sum,cost)=>sum+cost,0);
  const sums=Array.from({length:slots[0]+1},()=>new Set());
  sums[0].add(0);
  for(const cost of cheapest){
    for(let count=slots[0];count>0;count--){
      for(const sum of sums[count-1])sums[count].add(sum+cost);
    }
  }
  return [...sums[slots[0]]].some(sum=>sum<=points[0]&&total-sum<=points[1]);
}
function draftOptions() {
  const remaining=availableFighters();
  return pts?remaining.filter(card=>canFinishDraft(card,remaining)):remaining;
}
function renderDraft(){
  const full=draft.p[0].length>=size&&draft.p[1].length>=size;
  const thinking=!full&&computerTurn(draft.turn);
  $("pickT").textContent=full?"Squads ready":thinking?"Computer is drafting…":draft.names[draft.turn]+" picks";
  $("pickT").style.background=full?"var(--ink)":col(draft.turn);
  $("fightB").hidden=!full;
  $("randB").disabled=full||thinking;
  const options=full||thinking?[]:draftOptions();
  [0,1].forEach(t=>{$(t?"rB":"rA").innerHTML="<b>"+esc(draft.names[t])+"</b>"+(pts?`<span class="pl">${budget()-spent(t)} pts left${budget()-spent(t)>0?` = +${(budget()-spent(t))*6} HP per fighter`:""}</span>`:"")+draft.p[t].map(i=>`<img src="${C[i].img}" alt="${esc(C[i].name)}">`).join("")});
  $("grid").innerHTML=C.map(c=>{const t=draft.p[0].includes(c.i)?0:draft.p[1].includes(c.i)?1:-1;return `<button type="button" class="dc${t>=0?" taken":""}" data-i="${c.i}" ${options.includes(c)?"":"disabled"}><img src="${c.img}" alt=""><span class="hp">${c.hp} HP</span>${pts?`<span class="cost">${COST[c.i]} pt${COST[c.i]>1?"s":""}</span>`:""}${t>=0?`<span class="tag" style="background:${col(t)}">${esc(draft.names[t])}</span>`:""}<span class="t"><b>${esc(c.name)}</b><i>${esc(c.sub)}</i><span class="st">${statKeys.map(s=>`<span>${STAT[s][2]??STAT[s][0][0]} ${c[s]}</span>`).join("")}</span></span></button>`}).join("");
  if(thinking)queueComputer(()=>{
    const available=draftOptions();
    const choice=computer.pickFighter({
      difficulty, available, opponents:draft.p[0].map(index=>C[index]),
      stats:statKeys, costs:COST, draftPoints:pts
    });
    pick(choice.i);
  });
}
function pick(i){
  draft.p[draft.turn].push(i);
  stage.preloadSprite(i);
  preloadReactions(C[i]);
  tone(520,.1,"triangle");
  const count=draft.p[0].length+draft.p[1].length;
  draft.turn=[0,1,1,0][count%4];
  if(draft.p[draft.turn].length>=size)draft.turn=1-draft.turn;
  renderDraft();
}
$("grid").onclick=e=>{
  const button=e.target.closest(".dc");
  if(button&&!button.disabled)pick(+button.dataset.i);
};
$("randB").onclick=()=>{
  while(draft.p[0].length<size||draft.p[1].length<size){
    if(computerTurn(draft.turn))break;
    const free=shuf(draftOptions());
    if(!free.length)break;
    pick(free[0].i);
    if(computerTurn(1))break;
  }
};
$("fightB").onclick=()=>{
  if(draft.p.every(picks=>picks.length===size))startBattle(draft.p,draft.names);
};

/* questions */
function buildDeck(){
  if(questionMode==="off"){
    deck=[];
    return;
  }
  const questions=(questionMode==="recall"?BANK:CHALLENGE_QUESTIONS).concat(parseCustom());
  if(questionMode==="mixed"){
    questions.push(...BANK);
    REAL.forEach(([i,r])=>{questions.push({q:`What is ${C[i].name}'s real name?`,a:[r,...shuf(REAL.filter(x=>x[1]!==r).map(x=>x[1])).slice(0,3)],k:"Who's who"})});
    shuf(C.filter(c=>GROUPS.includes(c.grp))).slice(0,6).forEach(c=>questions.push({q:`Which part of the story is ${c.name} from?`,a:[c.grp,...shuf(GROUPS.filter(g=>g!==c.grp)).slice(0,3)],k:"Who's who"}));
  }
  deck=shuf(questions);
}
function nextQ(){if(!deck.length)buildDeck();return deck.pop()}

/* battle */
/* 8-bit stage */
const shade=(h,a)=>"#"+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(h.substr(i,2),16)+a)).toString(16).padStart(2,"0")).join("");
const stage=(()=>{
  const box=$("stage"),cv=$("cv"),c=cv.getContext("2d"),RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const atlases=new Map();
  const resolution=SPR.some(sprite=>sprite.atlas)?2:1;
  function preloadSprite(index){
    const atlas=SPR[index].atlas;
    if(!atlas||atlases.has(atlas))return;
    const image=new Image();
    atlases.set(atlas,{image,frames:atlas.frames,scale:atlas.scale??1/12});
    image.src=atlas.url;
  }
  const H=54,FOOT=49;let W=200,fr=0,fx=[],flash=0,shake=0;
  const sides=[{x:-30,bx:60,y:0,pose:"idle",flash:0,ko:0,glow:0},{x:230,bx:140,y:0,pose:"idle",flash:0,ko:0,glow:0}];
  const tw=(ms,fn)=>new Promise(res=>{if(RM){fn(1);return res()}const t0=performance.now();const st=n=>{const p=Math.min(1,(n-t0)/ms);fn(p);p<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});
  const wait=ms=>new Promise(r=>setTimeout(r,RM?0:ms));
  function size(){const r=box.getBoundingClientRect();if(r.height<10)return;const nw=Math.max(120,Math.round(H*r.width/r.height));if(nw===W&&cv.width===W*resolution&&cv.height===H*resolution)return;
    W=nw;
    cv.width=W*resolution;
    cv.height=H*resolution;
    c.setTransform(resolution,0,0,resolution,0,0);
    c.imageSmoothingEnabled=false;
    sides[0].bx=Math.round(W*.36);sides[1].bx=Math.round(W*.64);sides.forEach(s=>{if(s.pose==="idle")s.x=s.bx});}
  function spr(sp,pose,fl){const R=(x,y,w,h,col)=>{c.fillStyle=fl?"#ffffff":col;c.fillRect(x,y,w,h)};const SH="#3a2414";
    if(sp.form){
      const lift=fr>>4&1;
      if(sp.form==="hound"){
        R(4,20-lift,17,8,sp.top);R(17,15-lift,7,8,sp.top);R(20,12-lift,3,5,sp.bot);
        R(23,19-lift,4,5,sp.bot);R(7,27,3,5,sp.bot);R(17,27,3,5,sp.bot);R(1,16-lift,5,3,sp.top);
        R(22,17-lift,2,2,SH);
      } else if(sp.form==="swan"){
        R(4,22,15,8,sp.top);R(15,18,5,9,sp.top);R(17,12-lift,4,10,sp.top);
        R(19,11-lift,5,5,sp.top);R(23,13-lift,4,2,sp.bot);R(22,12-lift,1,1,SH);
        R(8,23,8,3,"#c8d9dc");
      } else if(sp.form==="seal"){
        R(2,25,17,5,sp.top);R(8,21,13,9,sp.top);R(17,16-lift,8,10,sp.top);
        R(23,21-lift,4,5,sp.bot);R(22,18-lift,2,2,SH);R(11,28,11,3,sp.bot);
      } else {
        R(7,17-lift,16,9,sp.top);R(4,19-lift,7,5,sp.top);R(0,16-lift,5,11,sp.bot);
        R(11,14-lift,6,5,sp.bot);R(12,24-lift,6,4,sp.bot);R(20,19-lift,6,4,sp.top);
        R(21,19-lift,2,2,SH);R(9,22-lift,13,2,sp.pc);
      }
      return;
    }
    const by=pose==="idle"&&(fr>>4)%2?1:0,wk=pose==="walk"?((fr>>3)%2?1:-1):0,bw=sp.big?1:0,has=a=>(sp.acc||[]).includes(a);
    if(has("shovel")){for(let i=0;i<15;i++)R(3+Math.floor(i/4),5+i+by,1,1,"#7a4a22");R(0,0+by,5,6,"#9aa0a6");R(1,1+by,3,4,"#c8ccd0")}
    if(sp.dress){for(let k=0;k<10;k++)R(7-(k>>2),20+k,10+2*(k>>2),1,sp.bot);R(8+wk,30,3,2,SH);R(13-wk,30,3,2,SH)}
    else if(pose==="kick"){R(8,22,3,8,sp.bot);R(7,30,4,2,SH);R(14,20,10,3,sp.bot);R(24,19,3,4,SH)}
    else{R(8+wk,22,3,8,sp.bot);R(13-wk,22,3,8,sp.bot);R(7+wk,30,4,2,SH);R(13-wk,30,4,2,SH)}
    if(pose==="special"){R(5-bw,5+by,2,8,shade(sp.top,-35));R(5-bw,3+by,2,2,sp.sk)}else{R(5-bw,13+by,2,8,shade(sp.top,-35));R(5-bw,21+by,2,2,shade(sp.sk,-20))}
    R(7-bw,12+by,10+2*bw,10,sp.top);
    if(sp.vest){R(7,12+by,3,10,sp.vest);R(14,12+by,3,10,sp.vest)}
    if(sp.stripe)for(let x=8;x<17;x+=3)R(x,12+by,1,10,sp.stripe);
    if(!sp.vest&&!sp.stripe&&!sp.dress)R(12,13+by,1,8,shade(sp.top,-30));
    R(11,11+by,3,1,sp.sk);R(8,3+by,8,8,sp.sk);
    const hr=sp.hr;
    sp.hs.forEach(h=>{
      if(h==="curly"){R(7,1+by,10,3,hr);R(7,4+by,2,4,hr);R(8,0+by,2,1,hr);R(11,0+by,2,1,hr);R(14,0+by,2,1,hr);R(16,3+by,1,2,hr)}
      if(h==="short"){R(8,2+by,8,2,hr);R(8,4+by,2,2,hr)}
      if(h==="buzz"){R(8,3+by,8,1,hr);R(8,4+by,1,2,hr)}
      if(h==="bald")R(10,3+by,2,1,shade(sp.sk,30));
      if(h==="wild"){R(6,0+by,12,4,hr);R(6,4+by,3,4,hr);R(5,-1+by,2,2,hr);R(9,-2+by,2,2,hr);R(13,-2+by,2,2,hr);R(17,0+by,2,2,hr)}
      if(h==="branches"){
        R(7,0+by,11,5,hr);R(6,-3+by,3,6,sp.sk);R(4,-5+by,3,3,hr);
        R(14,-4+by,2,6,sp.sk);R(15,-6+by,5,3,hr);R(17,-1+by,3,5,hr);
      }
      if(h==="circlet"){R(7,2+by,10,2,"#caab6f");R(12,0+by,3,2,"#ebd7a9")}
      if(h==="long"){R(7,1+by,10,3,hr);R(6,3+by,4,11,hr);R(15,3+by,2,3,hr)}
      if(h==="scarf"){R(7,1+by,10,4,hr);R(6,4+by,4,7,hr);R(4,8+by,2,3,shade(hr,-25))}
      if(h==="cap"){R(8,1+by,8,3,hr);R(15,3+by,5,1,hr)}
      if(h==="hat"){R(4,2+by,16,1,sp.hat);R(8,-1+by,8,3,sp.hat);R(8,1+by,8,1,shade(sp.hat,-50))}});
    if(pose==="hurt"||pose==="ko")R(12,7+by,3,1,"#1a1008");else R(13,6+by,1,2,sp.eye||"#1a1008");
    R(13,9+by,2,1,shade(sp.sk,-50));
    if(has("glasses")){R(10,6+by,6,1,"#222");R(12,7+by,1,1,"#222");R(14,7+by,1,1,"#222")}
    if(has("shades"))R(11,6+by,5,2,"#111");
    if(has("beard")){R(9,9+by,7,2,sp.bd);R(10,8+by,2,1,sp.bd);R(15,8+by,1,1,sp.bd)}
    if(has("mustache"))R(12,8+by,4,1,sp.bd);
    if(pose==="punch"){R(16+bw,14+by,8,3,sp.top);R(24+bw,13+by,3,5,sp.sk)}
    else if(pose==="throw"){R(16+bw,10+by,6,2,sp.top);R(22+bw,8+by,3,3,sp.sk)}
    else if(pose==="special"){R(17+bw,5+by,2,8,sp.top);R(17+bw,3+by,2,2,sp.sk)}
    else if(pose==="hurt"){R(17+bw,12+by,2,7,sp.top);R(18+bw,19+by,2,2,sp.sk)}
    else{R(16+bw,13+by,2,8,sp.top);R(16+bw,21+by,2,2,sp.sk);if(has("onion")){R(17,21+by,3,3,"#efe3b0");R(18,20+by,1,1,"#6a9a30")}if(has("seeds"))R(17,21+by,3,3,"#eeeeee")}}
  function drawAtlas(atlas,pose,flashing,idleDip){
    const {image,frames,scale}=atlas;
    const [x,y,w,h,anchor]=pose==="walk"?frames.walk[(fr>>3)%2]:frames[pose]??frames.idle;
    if(flashing)c.filter="brightness(1.8)";
    // Reuse the idle art for a second frame, keeping both feet on the ground.
    const horizontalScale=scale*(idleDip ? 1.025 : 1);
    const height=h*scale*(idleDip ? 0.94 : 1);
    c.drawImage(image,x,y,w,h,-anchor*horizontalScale,-height,w*horizontalScale,height);
  }
  function frame(time){requestAnimationFrame(frame);if(!S||$("battle").hidden)return;size();fr++;
    c.clearRect(0,0,W,H);
    c.save();if(shake>0){shake--;c.translate(Math.round((Math.random()-.5)*3),Math.round((Math.random()-.5)*2))}
    sides.forEach((s,t)=>{const sp=SPR[fighter(t).i];if(s.flash>0)s.flash--;
      c.fillStyle="rgba(70,40,10,.35)";c.fillRect(Math.round(s.x)-8,FOOT,16,2);
      c.save();c.translate(Math.round(s.x),FOOT+Math.round(s.y));if(t===1)c.scale(-1,1);
      const atlas=atlases.get(sp.atlas);
      const hasSprite=atlas?.image.complete&&atlas.image.naturalWidth>0;
      if(s.ko&&!hasSprite)c.rotate(-s.ko*Math.PI/4);
      if(s.pose==="hurt")c.translate(-2,0);
      if(s.glow&&fr%6<3){c.fillStyle=sp.pc;c.globalAlpha=.45;c.fillRect(-15,-37,30,39);c.globalAlpha=1}
      c.globalAlpha=sp.opacity??1;
      const flashing=s.flash>0&&fr%4<2;
      if(hasSprite){
        const idleDip=!RM&&s.pose==="idle"&&Math.floor((time+t*130)/260)%2===1;
        drawAtlas(atlas,s.pose,flashing,idleDip);
      }
      else {
        c.translate(-12,-32);
        spr(sp,s.pose,flashing);
      }
      c.restore();
    });
    fx=fx.filter(f=>{if(f.t!==undefined&&++f.t>14)return false;
      if(f.type==="proj"){const z=f.sz;c.fillStyle=f.glow&&fr%4<2?"#ffffff":f.c;c.fillRect(Math.round(f.x-z/2),Math.round(f.y-z/2),z,z);if(f.glow){c.fillStyle=f.c;c.globalAlpha=.4;c.fillRect(Math.round(f.x-z),Math.round(f.y-z),z*2,z*2);c.globalAlpha=1}}
      if(f.type==="spark"){const r=2+f.t;c.fillStyle=f.t%4<2?"#fff7b0":"#ffffff";[[0,-r],[0,r],[-r,0],[r,0],[r-2,r-2],[2-r,r-2],[r-2,2-r],[2-r,2-r]].forEach(([dx,dy])=>c.fillRect(Math.round(f.x+dx),Math.round(f.y+dy),2,2))}
      return true});
    if(flash>0){flash--;c.fillStyle="rgba(255,255,255,.75)";c.fillRect(0,0,W,H)}
    c.restore()}
  requestAnimationFrame(frame);
  const bnr=$("bnr");function banner(t){bnr.textContent=t;bnr.classList.remove("on");void bnr.offsetWidth;bnr.classList.add("on")}
  function hit(D,dir){D.pose="hurt";D.flash=16;fx.push({type:"spark",x:D.x-dir*4,y:FOOT-20,t:0});const x0=D.x;tw(220,p=>D.x=x0+dir*7*Math.sin(p*Math.PI));setTimeout(()=>{if(D.pose==="hurt")D.pose="idle"},520)}
  function dodge(D){tw(420,p=>D.y=-Math.sin(p*Math.PI)*13)}
  async function attack(at,kind,ok,onHit){
    const A=sides[at],D=sides[1-at],dir=at?-1:1,sp=SPR[fighter(at).i];
    const action=STAT[kind]?.[1];
    if(action==="punch"||action==="kick"){A.pose="walk";const x0=A.x,tx=D.x-dir*20;await tw(330,p=>A.x=x0+(tx-x0)*p);A.pose=action;
      if(ok)hit(D,dir);else dodge(D);onHit();await wait(330);A.pose="walk";await tw(300,p=>A.x=tx+(A.bx-tx)*p);A.pose="idle"}
    else if(action==="projectile"){A.pose="throw";const pr={type:"proj",x:A.x+dir*12,y:FOOT-22,c:sp.pc,sz:3};fx.push(pr);const x0=pr.x,tx=ok?D.x:D.x+dir*W;if(!ok)dodge(D);
      await tw(ok?380:700,p=>{pr.x=x0+(tx-x0)*p;pr.y=FOOT-22-Math.sin(Math.min(1,p*(ok?1:3))*Math.PI)*8});fx=fx.filter(f=>f!==pr);if(ok)hit(D,dir);onHit();await wait(260);A.pose="idle"}
    else{A.pose="special";A.glow=1;banner(fighter(at).move.toUpperCase()+"!");await wait(520);A.glow=0;A.pose="throw";
      const pr={type:"proj",x:A.x+dir*12,y:FOOT-20,c:sp.pc,sz:6,glow:1};fx.push(pr);const x0=pr.x;await tw(340,p=>pr.x=x0+(D.x-x0)*p);fx=fx.filter(f=>f!==pr);
      flash=4;shake=14;hit(D,dir);onHit();await wait(400);A.pose="idle"}}
  function ko(t){const s=sides[t];s.pose="ko";s.ko=1;setTimeout(()=>s.ko=2,RM?0:130);banner("K.O.!")}
  function enter(t){const s=sides[t];size();s.ko=0;s.y=0;s.pose="walk";const st=t?W+20:-20;s.x=st;tw(700,p=>s.x=st+(s.bx-st)*p).then(()=>s.pose="idle")}
  function reset(){size();fx=[];enter(0);enter(1);banner("FIGHT!")}
  return {attack,ko,enter,reset,preloadSprite};
})();

function startBattle(p,names){
  const bonOf=sq=>pts?Math.max(0,sq.length*2+1-sq.reduce((a,i)=>a+COST[i],0))*6:0;
  S={t:[0,1].map(t=>{const bon=bonOf(p[t]);return {name:names[t],sq:p[t].slice(),bon,hp:p[t].map(i=>C[i].hp+bon),cur:0,ch:0}}),turn:rnd(0,1),busy:false};
  S.t[1-S.turn].ch=80;buildDeck();show("battle");renderBattle();stage.reset();say(`Coin toss: ${S.t[S.turn].name} goes first. ${S.t[1-S.turn].name} starts with 80% signature charge to make up for it.`+S.t.filter(T=>T.bon).map(T=>` ${T.name} saved points: +${T.bon} HP per fighter.`).join(""));
  queueComputerTurn();
}
const fighter=t=>C[S.t[t].sq[S.t[t].cur]];
const normalDamage=(attack,defence,roll)=>Math.max(6,Math.min(32,14+Math.round((attack-defence)*.5)+roll));

function queueComputerTurn() {
  if(!computerTurn(S.turn))return;
  queueComputer(()=>{
    const defender=S.t[0];
    const {move,hits}=computer.pickMove({
      difficulty, stats:statKeys, attacker:fighter(1), defender:fighter(0),
      defenderHP:defender.hp[defender.cur], signatureReady:S.t[1].ch>=100,
      questionsOn:questionMode!=="off", damage:normalDamage
    });
    pend={s:move};
    resolve(hits);
  });
}
function card(t){
  const T=S.t[t],c=fighter(t),mx=c.hp+T.bon,hp=Math.max(0,T.hp[T.cur]),pct=hp/mx*100;
  return `<div class="fc ${t?"b":""} ${S.turn===t?"act":"dim"}" id="fc${t}"><div class="tn"><span>${esc(T.name)}</span><span>${c.grp}</span></div><img class="fighter-portrait" src="${c.img}" alt="${esc(c.name)}"><div class="bd"><h3>${esc(c.name)}</h3><div class="sub">${esc(c.sub)}</div>
  <div class="hpbar ${pct<35?"low":""}"><i style="width:${pct}%"></i><span>${hp} / ${mx} HP${T.bon?` (+${T.bon} bonus)`:""}</span></div><div class="chg ${T.ch>=100?"full":""}"><i style="width:${T.ch}%"></i><span>Signature ${T.ch>=100?"ready!":Math.round(T.ch)+"%"}</span></div>
  ${statKeys.map(s=>`<div class="stat"><span>${STAT[s][0]}</span><span class="m"><i style="width:${c[s]}%"></i></span><em>${c[s]}</em></div>`).join("")}
  <div class="mv"><b>${esc(c.move)}</b>: ${esc(c.txt)}</div>
  <div class="sq">${T.sq.map((i,k)=>`<img src="${C[i].img}" alt="${esc(C[i].name)}" class="${k===T.cur?"now":T.hp[k]<=0?"out":""}">`).join("")}</div></div></div>`;
}
function renderBattle(){
  $("sA").innerHTML=card(0);$("sB").innerHTML=card(1);
  const a=fighter(S.turn),d=fighter(1-S.turn),T=S.t[S.turn];
  $("turn").style.background=col(S.turn);
  const thinking=computerTurn(S.turn);
  $("skipB").hidden=computerTurn(1);
  $("healB").hidden=computerTurn(1);
  $("turn").innerHTML=`${esc(T.name)}<small>${esc(a.name)} attacks ${esc(d.name)}: ${thinking?(S.busy?"attacking…":"choosing a move…"):"choose a move"}</small>`;
  document.querySelectorAll(".atk[data-s]").forEach(b=>{const s=b.dataset.s,diff=a[s]-d[s];b.disabled=S.busy||thinking;b.innerHTML=`<b>${STAT[s][0]}</b><span>${a[s]} vs ${d[s]}</span><small>${diff>=0?"+"+diff+" edge":diff+" behind"}</small>`});
  const ready=T.ch>=100;$("sigB").disabled=!ready||S.busy||thinking;
  $("sigB").innerHTML=`<b>SIGNATURE</b><span>${esc(a.move)}</span><small>${ready?"Ready! Guaranteed 30 to 40 damage":"Charges as you deal and take damage"}</small>`;
  $("pips").innerHTML=`Signature charge <span class="cm"><i style="width:${T.ch}%"></i></span> ${ready?"READY":Math.round(T.ch)+"%"}`;
}
function say(h){$("log").textContent=h}
document.querySelectorAll(".atk[data-s]").forEach(b=>b.onclick=()=>choose(b.dataset.s));
$("sigB").onclick=()=>choose("sig");
function choose(s){if(S.busy||computerTurn(S.turn)||!$("qov").hidden)return;pend={s,ok:null};if(s==="sig"||questionMode==="off"){resolve(true);return}ask(nextQ())}
function ask(q){
  const T=S.t[S.turn];pend.q=q;
  $("qwho").textContent=T.name+" · "+(pend.s==="sig"?fighter(S.turn).move:STAT[pend.s][0]+" attack");$("qwho").style.background=col(S.turn);
  $("qkind").textContent=q.k;$("qtext").textContent=q.q;
  const opts=shuf(q.a.map((t,i)=>({t,r:i===0})));pend.opts=opts;
  $("opts").innerHTML=opts.map((o,i)=>`<button type="button" class="opt" data-i="${i}"><b>${"ABCD"[i]}</b><span>${esc(o.t)}</span></button>`).join("");
  $("q-explanation").hidden=true;$("q-explanation").textContent="";
  $("qmsg").textContent="";$("goB").hidden=true;$("ovrB").hidden=true;$("qov").hidden=false;
}
function answer(i){
  if(pend.ok!==null)return;const ok=pend.opts[i].r;pend.ok=ok;
  $("opts").querySelectorAll(".opt").forEach((b,k)=>{b.disabled=true;if(pend.opts[k].r)b.classList.add("right");else if(k===i)b.classList.add("wrong")});
  const explanation=$("q-explanation");
  explanation.hidden=!pend.q.why;
  explanation.textContent=pend.q.why||"";
  ok?sfx.good():sfx.bad();
  $("qmsg").textContent=ok?"Correct!":"Not this time.";$("goB").textContent=ok?"Strike!":"Carry on";$("goB").hidden=false;$("ovrB").hidden=ok||computerTurn(1);$("goB").focus();
}
$("opts").onclick=e=>{const b=e.target.closest(".opt");if(b)answer(+b.dataset.i)};
$("ovrB").onclick=()=>{if($("ovrB").hidden)return;pend.ok=true;$("qmsg").textContent="Accepted by the teacher!";$("goB").textContent="Strike!";$("ovrB").hidden=true;sfx.good()};
$("goB").onclick=()=>{$("qov").hidden=true;resolve(pend.ok)};
document.addEventListener("keydown",e=>{if($("qov").hidden)return;if(/^[1-4]$/.test(e.key)&&pend.ok===null)answer(+e.key-1);if(e.key==="Enter"&&!$("goB").hidden){e.preventDefault();$("goB").click()}});
function pop(t,txt,miss){const el=$("fc"+t);if(!el)return;const d=document.createElement("div");d.className="dmg"+(miss?" miss":"");d.textContent=txt;el.appendChild(d);setTimeout(()=>d.remove(),1300)}
function setCardReaction(team,kind){
  const image=reactionImages.get(fighter(team).reactions?.[kind]);
  if(image?.naturalWidth>0) $("fc"+team).querySelector(".fighter-portrait").src=image.src;
}
function resolve(ok){
  S.busy=true;renderBattle();
  const at=S.turn,df=1-at,A=fighter(at),D=fighter(df),T=S.t[at],DT=S.t[df],sig=pend.s==="sig";
  $("fc"+at).classList.add(at?"lungeR":"lungeL");
  stage.attack(at,pend.s,ok,()=>{
    if(!ok){pop(df,"MISS",true);say(`${A.name} misses! ${D.name} dodges the ${sig?A.move:STAT[pend.s][0]+" attack"}.`);if(sig)T.ch=0}
    else{let dmg,why;
      if(sig){dmg=rnd(30,40);T.ch=0;why=`${A.move}! A signature hit`}
      else{const a=A[pend.s],d=D[pend.s];dmg=normalDamage(a,d,rnd(0,6));T.ch=Math.min(100,T.ch+Math.round(dmg*.8));why=`${STAT[pend.s][0]} ${a} vs ${d}`}
      setCardReaction(at,"hit");
      setCardReaction(df,"hurt");
      DT.hp[DT.cur]-=dmg;DT.ch=Math.min(100,DT.ch+dmg);sfx.hit();pop(df,"-"+dmg);$("fc"+df).classList.add("shake");say(`${why}: ${A.name} hits ${D.name} for ${dmg} damage.`)}
    setTimeout(()=>after(df),800);
  });
}
function after(df){
  const DT=S.t[df];
  if(DT.hp[DT.cur]<=0){
    renderBattle();
    setCardReaction(df,"hurt");
    const el=$("fc"+df);el.insertAdjacentHTML("beforeend",`<div class="ko">KNOCKED OUT</div>`);sfx.ko();stage.ko(df);
    const gone=fighter(df).name;
    setTimeout(()=>{
      if(DT.cur+1>=DT.sq.length){win(1-df);return}
      DT.cur++;S.turn=df;S.busy=false;renderBattle();stage.enter(df);say(`${gone} is out! ${fighter(df).name} steps in for ${DT.name}.`);
      queueComputerTurn();
    },1600);return}
  S.turn=df;S.busy=false;renderBattle();
  queueComputerTurn();
}
$("skipB").onclick=()=>{if(S.busy)return;S.turn=1-S.turn;renderBattle();say("Turn skipped.")};
$("healB").onclick=()=>{if(S.busy)return;S.t.forEach(T=>T.hp[T.cur]=Math.min(C[T.sq[T.cur]].hp+T.bon,T.hp[T.cur]+10));renderBattle();say(healMessage)};
$("quitB").onclick=()=>{if(S.busy)return;const r=S.t.map(T=>T.hp.reduce((s,h)=>s+Math.max(0,h),0));if(r[0]===r[1]){say("Scores are level: keep fighting or start a new game!");$("quitB").textContent="End game";show("setup");return}win(r[0]>r[1]?0:1,true)};
function win(t,early){
  const T=S.t[t];sfx.win();show("win");$("winT").textContent=T.name+" wins!";$("winT").style.color=col(t);
  $("winP").innerHTML=T.sq.filter((i,k)=>T.hp[k]>0).map(i=>`<img src="${C[i].img}" alt="${esc(C[i].name)}">`).join("");
  $("winS").textContent=early?"Game ended early: most HP left in the squad.":`${fighter(t).name} landed the final blow.`;
}
$("reB").onclick=()=>startBattle(S.t.map(T=>T.sq),S.t.map(T=>T.name));
$("newB").onclick=()=>show("setup");
}
