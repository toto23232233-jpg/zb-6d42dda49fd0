'use strict';
// ===== A｜差味爆爐 =====
// r4-feedback（負責人 15:01「磚太密、字小、提示被切」；merged-ui §11）：手機 5×6＝30 磚，矮屏（可視高 < 720）5×5；?grid=6x7 只給比較腳本用
let AC_COLS=5,AC_ROWS=6;let S=56,G=null;
function aGrid(){const q=(QP.get('grid')||'').match(/^(\d)x(\d)$/);if(q){AC_COLS=+q[1];AC_ROWS=+q[2];return}AC_COLS=5;AC_ROWS=innerHeight<720?5:6}
// W2 新手教學（嵌入地圖用，a=0）：丹單只有四君子湯，盤上沒有別家磚、不換單、開卷
const A_TUT={id:0,name:'四君新手爐',pool:['006'],n:1,first:'006',closed:false,time:150,rival:0,week:'W2',tut:true};
const aLevel=i=>i<0?A_TUT:D.A_LEVELS[i];
/* r5-B：ref＝只讀參照方（含麻黃的葛根湯 025、十神湯 102）。不進 rounds（makeRounds 只用 pool）、不做收集格（setRound 只取 G.cur）；
   它多出來的藥只當「別家磚」，結算的家族表標「只讀標・不選品」。 */
const aRef=L=>(L.ref||[]).filter(x=>FORM[x]);
const aAll=L=>L.pool.concat(aRef(L));
const roMark=id=>mhTag(FORM[id].need);   // r5-D：含麻黃改掛安全提醒（不再只讀）
const COLORS=['#c0392b','#2f7d4f','#2b6cb0','#b7791f','#7b3fa0','#0f8b8d','#a0522d','#5a6b2a','#c2185b','#37474f','#8d6e63','#00796b','#d35400','#1a5276','#6c3483'];
function aLevelList(){
 show('alist');setChar('walk');const p=$('alistBody');p.innerHTML='';
 D.A_LEVELS.forEach((L,i)=>{const s=SAVE.stars['A'+L.id]||0;const d=document.createElement('div');d.className='lv';
  d.innerHTML=`<div class="no">${L.id}</div><div class="tx"><div class="tt">${L.name}${L.closed?'<span class="tag">闔書</span>':'<span class="tag blue">開卷</span>'}</div><div class="ss">${L.pool.map(x=>FORM[x].n).concat(aRef(L).map(x=>FORM[x].n+'（只讀）')).join('・')}${L.boss?'｜'+L.boss:''}｜${L.week}</div></div><div class="stars">${'★'.repeat(s)}<span style="color:#cdbd9c">${'★'.repeat(3-s)}</span></div>`;
  d.onclick=()=>{sfx('sfx_pick');aStart(i)};p.appendChild(d)});
}
function makeRounds(L){
 if(L.pool.length<2)return Array(L.n).fill(L.pool[0]); // 只有一首方：不換單
 for(let t=0;t<200;t++){const r=[L.first||pick(L.pool)];
  for(let i=1;i<L.n;i++)r.push(pick(L.pool.filter(x=>x!==r[i-1])));
  // 至少一次「上一爐的別家磚變成要收的」
  const up=r.some((x,i)=>i&&FORM[x].need.some(h=>!FORM[r[i-1]].need.some(y=>norm(y)===norm(h))));
  const distinct=new Set(r).size;if(up&&(L.pool.length<3||L.n<3||distinct===L.pool.length))return r}
 return L.pool.slice(0,L.n)}
/* r5-C（方向 C；馬面 C-content 必改 11）：拆屏關（L.split）。每張丹單先過「先問」屏（L.ask[方號]：兩組易混原字，只有方表原字算對，點錯扣爐壁），
   再照方表順序一段一段點（L.segs[方號]；沒有分段的方＝整張方表一段）。段內丹單格只列本段藥味，前段點齊的收成一行小字。
   換單只在整張丹單完成後（屏與屏之間）。拆屏關逐字給分：甘草／炙甘草別名不給半格、不連鎖給分、不算完成。
   干擾磚只取「本關另一首方」的獨有味（kinds＝兩方聯集扣掉當張方表全部藥味），每段最多 3 種。 */
const needSet=()=>G.seg||G.cur.need;
const aliasIdx=h=>{if(G.L.split)return -1;const a=ALIAS[h];return a?needSet().indexOf(a):-1};
const isNeed=h=>needSet().includes(h);
const isHalf=h=>!isNeed(h)&&aliasIdx(h)>=0;
function whoHas(h){const f=aAll(G.L).map(x=>FORM[x]).find(f=>f!==G.cur&&f.need.includes(h));return f?f.n:'別首方'}
function sigHerbs(){const others=aAll(G.L).filter(x=>FORM[x]!==G.cur).map(x=>fullNeed(x).map(norm));   // G-fix：引子算進兄弟方集合
 return needSet().filter(h=>others.some(o=>!o.includes(norm(h))))}
function aStart(i){
 clearTimers();aGrid();const L=aLevel(i);const rounds=makeRounds(L);
 const kinds=[...new Set(aAll(L).flatMap(x=>FORM[x].need))];
 G={i,L,rounds,kinds,score:0,streak:0,maxStreak:0,fire:0,wall:3,boom:0,hints:0,time:L.time,rival:0,blaze:0,fever:0,over:false,lock:false,board:[],round:0,feverDone:false};
 show('aplay');showChar(true);setChar('think');
 $('aLv').textContent=L.tut?`新手・${L.name}`:`第 ${L.id} 關・${L.name}`;$('aRival').classList.toggle('hidden',!L.rival);$('aRivalLbl').textContent=L.boss||'';
 $('aHint').classList.toggle('hidden',L.closed);$('aSeal').classList.toggle('hidden',!L.closed);
 $('aMsg').classList.remove('grow');{const ab=$('aAsk');if(ab)ab.hidden=true;$('aBoardWrap').classList.remove('asking')}setRound(0);$('board').innerHTML='';sizeBoard();
 for(let c=0;c<AC_COLS;c++){G.board[c]=[];for(let r=0;r<AC_ROWS;r++)G.board[c][r]=mkTile(rndHerb(),r,c,false)}
 aMsg(L.mh?`開卷：${L.pool.map(x=>FORM[x].n).join('、')}都要收。${L.pool.filter(x=>FORM[x].need.includes('麻黃')).map(x=>FORM[x].n).join('、')}含麻黃，用前先問醫師或藥師。`:aRef(L).length?`開卷：只收「${FORM[L.pool[0]].n}」。${aRef(L).map(x=>FORM[x].n).join('、')}是只讀參照；多的藥是別家磚。`:L.tut?'新手爐：盤上都是四君子湯的藥。點兩顆以上相連的同名藥，收齊六味就丹成。':L.boss?`${L.boss}搶著煉同一爐！至少兩顆相連的同名藥才能點爆。`:'至少兩顆相連的同名藥才能點爆。丹單上有的才收，別家的不要碰。');
 if(G.ask)showAsk();
 if(L.boss)banner('關主挑戰！');
 renderHud();sizeBoard();requestAnimationFrame(sizeBoard);ensureMove();every(aTick,1000);SAVE.plays.A++;persist();
}
// 盤面大小：HUD（丹單藥味格）畫好之後才量，HUD 或視窗變高變矮時由 ResizeObserver 重算；不再用 Math.max(40,…) 硬撐（會超出外框壓到提示）
function sizeBoard(){const w=$('aBoardWrap');if(!w.clientWidth)return;const ww=Math.min(w.clientWidth-20,460),hh=w.clientHeight-18;S=Math.floor(Math.min(ww/AC_COLS,hh/AC_ROWS));
 const b=$('board');b.style.width=(S*AC_COLS+8)+'px';b.style.height=(S*AC_ROWS+8)+'px';
 if(G&&G.board.length)G.board.forEach(col=>col.forEach(t=>t&&styleTile(t)))}
window.addEventListener('resize',()=>{if(VIEW==='aplay'){fitMsg($('aMsg'));sizeBoard()}});
if(window.ResizeObserver)new ResizeObserver(()=>{if(VIEW==='aplay'&&G)sizeBoard()}).observe($('aBoardWrap'));
function setRound(k){G.round=k;G.cur=FORM[G.rounds[k]];G.feverDone=false;
 const id=G.rounds[k];G.segs=G.L.split?((G.L.segs||{})[id]||[G.cur.need]):null;G.segI=0;G.seg=G.segs?G.segs[0]:null;G.slots=needSet().map(()=>0);
 const pool=G.kinds.filter(h=>!G.cur.need.includes(h)&&!(G.cur.yin||[]).includes(h)&&!isHalf(h));G.decoys=shuffle(pool).slice(0,3);   // G-fix：雙解散的引子（生薑、蔥白）不當干擾磚，免得被當成考點
 G.aliasKinds=G.L.split?[]:G.cur.need.filter(h=>ALIAS[h]&&G.kinds.includes(ALIAS[h])).map(h=>ALIAS[h]);
 $('aTgt').textContent=G.cur.n;aTagTxt();
 G.ask=G.L.split&&(G.L.ask||{})[id]?{id,pairs:G.L.ask[id].map(p=>({right:p[0],opts:shuffle(p),ok:false}))}:null;
 renderSlots();if(G.ask)showAsk()}
function aTagTxt(){$('aTag').textContent='丹單 '+(G.round+1)+'/'+G.rounds.length+(G.segs&&G.segs.length>1?'・段 '+(G.segI+1)+'/'+G.segs.length:'')}
function segRange(){let a=1;for(let i=0;i<G.segI;i++)a+=G.segs[i].length;return [a,a+G.seg.length-1]}
// 先問屏：盤面先遮起來（不計時），兩組原字對都點對才進方表第 1 段
function showAsk(){const w=$('aBoardWrap');let box=$('aAsk');if(!box){box=document.createElement('div');box.id='aAsk';box.className='aask';box.setAttribute('role','group');w.appendChild(box)}
 w.classList.add('asking');G.lock=true;box.hidden=false;
 box.innerHTML=`<div class="aq-t">先問：「${G.cur.n}」方表寫哪一個？</div>`+G.ask.pairs.map((p,i)=>`<div class="aq-row" data-i="${i}">`+p.opts.map(h=>`<button type="button" class="btn alt askb${p.ok?(h===p.right?' ok':''):''}" data-i="${i}" data-h="${h}"${p.ok?' disabled':''}>${p.ok&&h===p.right?'✔ ':''}${h}</button>`).join('')+'</div>').join('')+
  `<div class="aq-s">只有方表原字算對；點錯扣爐壁。</div>`;
 box.querySelectorAll('.askb').forEach(b=>b.addEventListener('click',()=>askTap(b)));
 aMsg(`${G.L.mh&&G.round===0?`${G.L.pool.filter(x=>FORM[x].need.includes('麻黃')).map(x=>FORM[x].n).join('、')}含麻黃，用前先問醫師或藥師。`:''}拆屏：先問兩組易混原字，再照方表${G.segs.length>1?'一段一段':'整張'}點藥。`)}   // r5-F：A13 有先問屏，含麻黃提醒併進這句（不被蓋掉）
function askTap(b){if(!G||G.over||!G.ask)return;const p=G.ask.pairs[+b.dataset.i],h=b.dataset.h;if(p.ok||b.disabled)return;
 if(h===p.right){p.ok=true;sfx('sfx_slot');b.classList.add('ok');b.textContent='✔ '+h;b.parentElement.querySelectorAll('.askb').forEach(x=>{x.disabled=true});aMsg(`對：方表寫「${h}」。`);
  if(G.ask.pairs.every(x=>x.ok))later(()=>{if(!G||G.over)return;G.ask=null;$('aAsk').hidden=true;$('aBoardWrap').classList.remove('asking');G.lock=false;renderSlots();sizeBoard();
   aMsg(G.segs.length>1?`先問過關！照方表第 1 段點藥（第 1–${G.seg.length} 味）。`:'先問過關！照方表點藥。');ensureMove()},RM()?200:600)}
 else{b.disabled=true;b.classList.add('bad');G.streak=0;G.wall--;G.boom++;SAVE.aStats.boom++;sfx('sfx_boom');shake(true,b);setChar('sad',true);
  aMsg(`方表寫的不是「${h}」，爐壁 −1。再看一次另一個。`);renderHud();if(G.wall<=0)aEnd(false,'爐壁裂開了，先問錯太多次。')}}
// 一段點齊：還有下一段就換屏（整盤重抽成新一段的藥＋干擾磚），最後一段才換單
function segDone(){if(G.segs&&G.segI<G.segs.length-1){G.segI++;G.seg=G.segs[G.segI];G.slots=G.seg.map(()=>0);G.feverDone=false;
  sfx('sfx_round');banner('下一段');G.board.forEach(col=>col.forEach(b=>{if(b&&!b.fire)setHerb(b,rndHerb())}));renderSlots();aTagTxt();
  const [a,z]=segRange();aMsg(`第 ${G.segI} 段點齊！接著方表第 ${a}–${z} 味。`);G.lock=false;ensureMove();return}
 return nextRound()}
function rndHerb(){const pool=[];needSet().forEach((h,i)=>pool.push(...Array(G.slots[i]===2?2:6).fill(h)));
 G.aliasKinds.forEach(h=>pool.push(h,h));const n=pool.length;
 G.decoys.forEach(h=>pool.push(...Array(Math.max(2,Math.round(n*.25/Math.max(1,G.decoys.length)))).fill(h)));return pick(pool)}
function colorOf(h){let x=0;for(const ch of h)x=(x*31+ch.charCodeAt(0))%997;return COLORS[x%COLORS.length]}
function styleTile(t){const e=t.el,pad=3;e.style.width=e.style.height=(S-pad*2)+'px';
 const L=t.fire?2:t.herb.length;e.style.fontSize=Math.floor(Math.min(S*.38,(S-9)/Math.max(2,L)))+'px';e.style.letterSpacing=L>=3?'-1px':'';place(t,t.r)}
function place(t,rr){const tr=`translate(${t.c*S+4+3}px,${rr*S+4+3}px)`;t.el.style.setProperty('--t',tr);t.el.style.transform=tr}
function tileHtml(t){return t.fire?'丹火':`<i class="dot" style="background:${colorOf(t.herb)}"></i>${t.herb}`}
function mkTile(herb,r,c,above){const el=document.createElement('div');el.className='tile';const t={herb,r,c,el,fire:false};el.innerHTML=tileHtml(t);
 $('board').appendChild(el);styleTile(t);if(above){place(t,-1-Math.random());requestAnimationFrame(()=>requestAnimationFrame(()=>place(t,r)))}
 el.addEventListener('click',()=>aTap(t));return t}
function setHerb(t,h){t.herb=h;t.el.innerHTML=tileHtml(t);styleTile(t)}
function renderSlots(){const s=$('aSlots');s.innerHTML='';
 if(G.ask){const q=document.createElement('span');q.className='slot';q.textContent='先問屏：答完兩組才開盤';s.appendChild(q);return}
 if(G.segs&&G.segI>0){const d=document.createElement('span');d.className='slot segdone';d.textContent='已點齊：'+G.segs.slice(0,G.segI).flat().join('、');s.appendChild(d)}
 if(G.L.closed){G.cur.need.forEach((h,i)=>{if(G.slots[i]>0){const d=document.createElement('span');d.className='slot '+(G.slots[i]===2?'full':'half');d.id='slot'+i;d.textContent=h;s.appendChild(d)}});
  const q=document.createElement('span');q.className='slot';q.textContent='闔書：藥味不列，自己判斷再封爐';s.appendChild(q);return}
 needSet().forEach((h,i)=>{const d=document.createElement('span');d.className='slot'+(G.slots[i]===2?' full':G.slots[i]===1?' half':'');d.id='slot'+i;d.textContent=h;s.appendChild(d)})}   // r5-C：拆屏關只列本段
function renderHud(){$('aScore').textContent=Math.round(G.score);$('aCombo').textContent='連擊 ×'+G.streak;$('aTime').textContent='⏱ '+Math.max(0,G.time);
 $('aFire').querySelector('i').style.width=Math.min(100,G.fire)+'%';$('aFire').classList.toggle('full',G.fire>=100);
 $('aRivalBar').querySelector('i').style.width=Math.min(100,G.rival)+'%';$('aWall').textContent='爐壁 '+'♥'.repeat(Math.max(0,G.wall))+'♡'.repeat(3-Math.max(0,G.wall))}
/* B-fix（馬面 B-xcheck 必改 3）：訊息框固定三行高；放不下時改成自動長高（同一關內不再縮回，免得盤面一直跳），字級不縮、不裁字 */
function fitMsg(e){if(e&&e.scrollHeight>e.clientHeight+1)e.classList.add('grow')}
function aMsg(t){const e=$('aMsg');e.textContent=t;fitMsg(e)}
function aTick(){if(!G||G.over||VIEW!=='aplay'||G.ask)return;G.time--;if(G.L.rival)G.rival+=G.L.rival;
 if(G.blaze>0&&--G.blaze===0)app.classList.remove('blazing');if(G.fever>0&&--G.fever===0)app.classList.remove('fever');
 renderHud();if(G.L.rival&&G.rival>=100)return aEnd(false,'關主搶先煉成了！');if(G.time<=0)aEnd(false,'時間到，丹爐熄火了。')}
function group(t){const seen=new Set([t]),q=[t];while(q.length){const a=q.pop();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dc,dr])=>{const c=a.c+dc,r=a.r+dr;if(c<0||c>=AC_COLS||r<0||r>=AC_ROWS)return;const b=G.board[c][r];if(b&&!seen.has(b)&&!b.fire&&b.herb===t.herb){seen.add(b);q.push(b)}})}return [...seen]}
function aTap(t){
 if(!G||G.over||G.lock||VIEW!=='aplay')return;
 if(t.fire)return burn(t);
 const g=group(t);
 if(g.length<2){t.el.classList.remove('nope');void t.el.offsetWidth;t.el.classList.add('nope');sfx('sfx_pick');aMsg('要兩顆以上相連的同名藥才能點爆。');return}
 G.lock=true;const herb=t.herb,n=g.length,[x,y]=rel(t.el);
 const ni=needSet().indexOf(herb),hi=aliasIdx(herb);
 if(ni<0&&hi<0){ // 炸爐
  G.streak=0;G.wall--;G.boom++;G.fire=Math.max(0,G.fire-25);if(G.L.rival)G.rival+=8;SAVE.aStats.boom++;
  sfx('sfx_boom');shake(true,$('board'));smoke(x,y);setChar('sad',true);floatTxt(x,y,'爐壁 −1','bad');banner('炸爐！');
  aMsg(`炸爐！「${herb}」是${whoHas(herb)}才有的，${G.cur.n}方表沒有。`);
  g.forEach(b=>{b.el.classList.add('pop');later(()=>b.el.remove(),200);G.board[b.c][b.r]=null});gravity();
 } else {
  G.streak++;G.maxStreak=Math.max(G.maxStreak,G.streak);
  const mult=Math.min(2,1+.1*G.streak)*(G.blaze>0||G.fever>0?2:1);
  const pts=Math.round((n*10+(n-2)*(n-2)*5)*mult);G.score+=pts;G.fire=Math.min(100,G.fire+n*2.4);
  sfx('sfx_pop',n);sparks(x,y,n*4+6,'#ffd36b');floatTxt(x,y,'+'+pts,'good');if(n>=4)shake(false);
  if(ni>=0){if(G.slots[ni]<2){G.slots[ni]=2;fillSlot(ni);aMsg(`收進「${herb}」！`)}else aMsg(`「${herb}」已收齊，多爆的算火候。`)}
  else{if(G.slots[hi]<1){G.slots[hi]=1;fillSlot(hi);aMsg(`方表寫「${needSet()[hi]}」；「${herb}」算同一味但原字不同，只給半格。`)}else aMsg(`「${herb}」只算半格，要「${needSet()[hi]}」才補滿。`)}
  if([3,5,8,12,16].includes(G.streak)){banner('連擊 ×'+G.streak+'！');sfx('sfx_combo',G.streak);setChar('cheer',true)}
  g.forEach(b=>{b.el.classList.add('pop');leaves(...rel(b.el));later(()=>b.el.remove(),200);G.board[b.c][b.r]=null});
  if(n>=4){const f=mkTile('丹火',t.r,t.c,false);f.fire=true;f.cross=(n===4);f.el.classList.add('fire');if(f.cross)f.el.classList.add('cross');f.el.innerHTML=tileHtml(f);styleTile(f);G.board[t.c][t.r]=f;sfx('sfx_fire');floatTxt(x,y-30,n===4?'十字丹火！':'丹火！','good')}
  gravity();checkFever();
 }
 renderHud();
 later(()=>{if(!G||G.over)return;if(G.wall<=0)return aEnd(false,'爐壁裂開了，炸爐三次！');
  if(G.fire>=100&&G.blaze===0)blaze();
  if(G.slots.every(s=>s===2)&&!G.L.closed)return segDone();
  G.lock=false;ensureMove()},330);
}
function fillSlot(i){renderSlots();const el=$('slot'+i);if(el){el.classList.add('pulse');const [x,y]=rel(el);sparks(x,y,8,'#7adf7a')}sfx('sfx_slot')}
function checkFever(){if(G.feverDone)return;const sig=sigHerbs();if(!sig.length)return;
 if(sig.every(h=>G.slots[needSet().indexOf(h)]===2)){G.feverDone=true;G.fever=6;app.classList.add('fever');sfx('sfx_blaze');banner('抓到差味！丹鼎共鳴');aMsg(`差味 ${sig.join('、')} 都收到了！6 秒內分數 ×2（還是要自己點）。`)}}
function gravity(){for(let c=0;c<AC_COLS;c++){const col=[];for(let r=AC_ROWS-1;r>=0;r--)if(G.board[c][r])col.push(G.board[c][r]);
 const need=AC_ROWS-col.length,nb=new Array(AC_ROWS).fill(null);col.forEach((t,k)=>{const r=AC_ROWS-1-k;t.r=r;nb[r]=t;place(t,r)});
 for(let k=0;k<need;k++){const r=need-1-k;nb[r]=mkTile(rndHerb(),r,c,true)}G.board[c]=nb}}
function fireArea(b){const L=[];if(b.cross){for(let c=0;c<AC_COLS;c++){const x=G.board[c][b.r];if(x)L.push(x)}for(let r=0;r<AC_ROWS;r++){const x=G.board[b.c][r];if(x&&r!==b.r)L.push(x)}}
 else for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=1;dr++){const c=b.c+dc,r=b.r+dr;if(c<0||c>=AC_COLS||r<0||r>=AC_ROWS)continue;const x=G.board[c][r];if(x)L.push(x)}return L}
function flyBack(b){const [x,y]=rel(b.el);const d=document.createElement('div');d.className='fl';d.style.cssText=`left:${x}px;top:${y}px;font-size:16px;-webkit-text-stroke:3px #5a3a1a`;d.textContent=b.herb+' → 退回藥櫃';$('float').appendChild(d);later(()=>d.remove(),1000)}
function burn(t){G.lock=true;sfx('sfx_boom');shake(true);const chain=fireArea(t),seen=new Set(chain);
 for(let i=0;i<chain.length;i++){const b=chain[i];if(b.fire&&b!==t)fireArea(b).forEach(x=>{if(!seen.has(x)){seen.add(x);chain.push(x)}})}
 if(!seen.has(t))chain.push(t);let pts=0,back=0;
 chain.forEach(b=>{const [x,y]=rel(b.el);sparks(x,y,8,'#e9c36b');if(b.fire)return;const nd=needSet().indexOf(b.herb),hi=aliasIdx(b.herb);
  if(nd>=0){if(G.slots[nd]<2)G.slots[nd]=2;pts+=15}else if(hi>=0){if(G.slots[hi]<1)G.slots[hi]=1;pts+=10}else{back++;if(!G.L.split)pts+=30;if(back<=3)flyBack(b)}});   // C-fix 必改 3：拆屏關的非方表字（干擾磚）退回藥櫃＝零分、不動格數
 G.score+=pts;G.fire=Math.min(100,G.fire+12);const [x,y]=rel(t.el);if(pts)floatTxt(x,y,'+'+pts,'good');banner(chain.filter(b=>b.fire).length>1?'連環爆！':'丹火爆！');
 aMsg(back?`這張丹單用不到的 ${back} 顆，退回藥櫃（不扣火候${G.L.split?'、不加分':''}）。`:'丹火把周圍都清開了。');renderSlots();
 chain.forEach(b=>{b.el.classList.add('pop');later(()=>b.el.remove(),200);G.board[b.c][b.r]=null});gravity();checkFever();renderHud();
 later(()=>{if(G.slots.every(s=>s===2)&&!G.L.closed)return segDone();G.lock=false;ensureMove()},420)}
function blaze(){G.blaze=8;G.fire=0;app.classList.add('blazing');banner('火候滿・退回藥櫃！');sfx('sfx_blaze');setChar('cheer',true);shake(true);let k=0;
 G.board.forEach(col=>col.forEach(b=>{if(b&&!b.fire&&!isNeed(b.herb)&&!isHalf(b.herb)){k++;if(k<=3)flyBack(b);sparks(...rel(b.el),10,'#e9c36b');b.el.classList.add('pop');const el=b.el;later(()=>el.remove(),200);G.board[b.c][b.r]=null}}));
 if(!G.L.split)G.score+=k*20;aMsg(`火候滿了！這張丹單用不到的 ${k} 顆退回藥櫃${G.L.split?'（不加分）':''}，8 秒內分數 ×2。`);gravity();renderHud()}   // C-fix 必改 3：拆屏關清盤不加分
function goodGroups(){const out=[];G.board.forEach(col=>col.forEach(b=>{if(!b)return;if(b.fire){out.push(b);return}if((isNeed(b.herb)||isHalf(b.herb))&&group(b).length>=2)out.push(b)}));return out}
function ensureMove(){if(!G||G.over)return;if(goodGroups().length)return;
 // 沒有可收的群 → 翻爐（扣 3 秒），不偷偷把磚換成答案
 for(let k=0;k<30;k++){G.board.forEach(col=>col.forEach(b=>{if(b&&!b.fire)setHerb(b,rndHerb())}));if(goodGroups().length)break}
 G.time=Math.max(1,G.time-3);aMsg('爐裡沒有能收的群，翻爐重排（−3 秒）。');floatTxt(...rel($('board')),'翻爐 −3 秒','bad');renderHud()}
function aHint(){if(!G||G.over||G.L.closed||G.lock)return;const g=goodGroups().filter(b=>!b.fire);if(!g.length)return;G.hints++;
 const t=pick(g);group(t).forEach(x=>x.el.classList.add('sel'));later(()=>document.querySelectorAll('.tile.sel').forEach(e=>e.classList.remove('sel')),1500);
 aMsg(`提示（已用 ${G.hints} 次；用超過 1 次拿不到 3★）：這一群是丹單上的藥。`)}
function aSeal(){if(!G||G.over||G.lock||!G.L.closed)return;
 if(G.slots.every(s=>s===2))return nextRound();
 G.streak=0;G.wall--;G.boom++;G.fire=Math.max(0,G.fire-35);if(G.L.rival)G.rival+=8;SAVE.aStats.boom++;
 sfx('sfx_boom');shake(true);smoke(...rel($('board')));setChar('sad',true);banner('缺味炸爐！');aMsg('還沒到齊就封爐，丹會塌！（不告訴你缺哪味）');renderHud();
 if(G.wall<=0)aEnd(false,'爐壁裂開了。')}
function nextRound(){const old=G.cur;floatTxt(...rel($('aTgt')),'效能欄：'+old.eff,'good');
 if(G.round>=G.rounds.length-1)return aEnd(true);
 sfx('sfx_round');setChar('cheer',true);banner('一爐成！');G.score+=100;setRound(G.round+1);
 if(G.L.split)G.board.forEach(col=>col.forEach(b=>{if(b&&!b.fire)setHerb(b,rndHerb())}));   // r5-C：拆屏關換單＝換屏，整盤重抽（干擾磚每屏最多 3 種、只取另一首方獨有味）
 const nw=G.cur,add=nw.need.filter(h=>!old.need.some(x=>norm(x)===norm(h))),less=old.need.filter(h=>!nw.need.some(x=>norm(x)===norm(h)));
 aMsg(G.L.closed?`客人改單！換成「${nw.n}」。闔書：差在哪自己判斷。`:G.L.split?`客人改單！換成「${nw.n}」。先答兩組易混原字，再照方表點。`:`客人改單！換成「${nw.n}」：`+(add.length?'多 '+add.join('、')+'。':'')+(less.length?'少 '+less.join('、')+'。':'')+'剛才的別家磚，現在不一定還是別家的。');
 renderHud();if(!G.ask){G.lock=true;later(()=>{if(G.ask)return;G.lock=false;ensureMove()},800)}}
function aEnd(win,why){if(!G||G.over)return;G.over=true;clearTimers();
 if(!win){sfx('sfx_lose');setChar('sad',true);banner('再試一次');aMsg(why);$('aSeal').classList.add('hidden');$('aHint').classList.add('hidden');$('aRetry').classList.remove('hidden');return}
 sfx('sfx_win');setChar('cheer',true);banner('丹成！');const stars=G.boom===0&&G.hints<=1?3:G.boom<=1?2:1;
 SAVE.stars['A'+G.L.id]=Math.max(SAVE.stars['A'+G.L.id]||0,stars);SAVE.best['A'+G.L.id]=Math.max(SAVE.best['A'+G.L.id]||0,Math.round(G.score));SAVE.aStats.levels++;persist();
 post({type:'result',id:'A'+G.L.id,stars});
 later(()=>aResult(stars),900)}
function aResult(stars){show('ares');showChar(true);const L=G.L,used=L.time-G.time;
 $('aresBody').innerHTML=`<h2>丹成！${L.name}</h2><div class="bigstars">${starsHtml()}</div>
 <div class="stats"><div>分數<b>${Math.round(G.score)}</b></div><div>最高連擊<b>×${G.maxStreak}</b></div><div>炸爐<b>${G.boom}</b></div><div>提示<b>${G.hints}</b></div><div>用時<b>${used}s</b></div></div>
 <div class="card" style="margin:6px 0"><div style="color:#7a2e12">家族關係（藥味）</div>${treeHtml(aAll(L))}</div>
 <div class="card" style="margin:6px 0"><div style="color:#7a2e12">效能欄（藥典原文）</div><div class="small" style="font-size:15px">${aAll(L).map(x=>FORM[x].n+'：'+FORM[x].eff+roMark(x)).join('<br>')}</div></div>
 <div class="small">★ 丹成　★★ 炸爐 ≤ 1 次　★★★ 零炸爐且提示 ≤ 1 次（速度只算分數）</div>
 ${EMBED?`<div class="row" style="margin-top:10px">${L.tut?'':`<button class="btn" id="aToCounter">${L.tri?'接紅旗分流 ▶':'接封籤櫃檯 ▶'}</button>`}<button class="btn${L.tut?'':' alt'}" id="aMap">回地圖</button></div>`
 :`<div class="row" style="margin-top:10px"><button class="btn" id="aToCounter">到櫃檯封籤 ▶</button><button class="btn alt" id="aAgain">再玩一次</button><button class="btn alt" id="aBack">選關</button></div>`}`;
 animateStars(stars);
 if(EMBED){$('aMap').onclick=toMap;if(!L.tut)$('aToCounter').onclick=()=>L.tri?cStart({tri:L.tri,from:'A',src:L.tri}):cStart({pool:L.pool,n:1,from:'A',src:'A'+L.id,wk:L.week});return}
 $('aAgain').onclick=()=>aStart(G.i);$('aBack').onclick=()=>aLevelList();
 $('aToCounter').onclick=()=>cStart({pool:L.pool,n:1,from:'A'})}
