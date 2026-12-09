'use strict';
// ===== 共用：狀態、音效、特效、本機紀錄 =====
const $=id=>document.getElementById(id);
const D=window.DATA, FORM=D.FORM;
const ALIAS={'炙甘草':'甘草','甘草':'炙甘草'};
const norm=h=>h==='炙甘草'?'甘草':h;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const app=$('app');
// --- 嵌入模式（修煉地圖 iframe 疊層；網址帶 embed=1）：⌂ 改「回地圖」、不顯示主選單／回饋／清除紀錄；結算用 postMessage 回報 ---
const QP=new URLSearchParams(location.search);
const EMBED=QP.get('embed')==='1';
if(EMBED)document.documentElement.classList.add('embed');
// 在修煉地圖的 iframe 裡：底部安全區＋工具列餘裕由父頁處理（#mini-ov iframe），這裡不重複留
if(window.parent!==window)document.documentElement.classList.add('framed');
// 只送給上層地圖（file:// 的 origin 是 "null"，只能用 '*'；上層用 e.source 核對來源視窗）
function post(msg){if(!EMBED||window.parent===window)return;try{window.parent.postMessage(Object.assign({src:'zbdg-mini',v:1},msg),'*')}catch(e){}}
function toMap(){clearTimers();post({type:'close'})}
// 局中按「回地圖」先確認；結算、選關畫面直接回
function askMap(){if(!/play$/.test(VIEW)||(VIEW==='aplay'&&G&&G.over))return toMap();
 $('modalBox').innerHTML='<h2>回地圖？</h2><div class="small" style="font-size:17px">這一局還沒結算，回地圖不會留下星星。小遊戲是選修，隨時可以再來。</div><div class="row" style="margin-top:12px"><button class="btn alt" id="mStay">繼續玩</button><button class="btn" id="mGo">回地圖</button></div>';
 $('modal').classList.remove('hidden');$('mStay').onclick=()=>$('modal').classList.add('hidden');$('mGo').onclick=()=>{$('modal').classList.add('hidden');toMap()};$('mStay').focus()}
// --- 本機紀錄（只存在這支手機，不上傳） ---
const STORE_KEY='zbdg-test-v1';
let SAVE={stars:{},best:{},plays:{A:0,B:0,C:0},cStats:{q:0,ok:0,wrongBell:0,missFlag:0},bStats:{rounds:0,win:0,early:0},aStats:{boom:0,levels:0}};
try{const s=JSON.parse(localStorage.getItem(STORE_KEY)||'null');if(s)SAVE=Object.assign(SAVE,s)}catch(e){}
function persist(){try{localStorage.setItem(STORE_KEY,JSON.stringify(SAVE))}catch(e){}}
function clearSave(){try{localStorage.removeItem(STORE_KEY)}catch(e){}location.reload()}
// --- 音效（程式合成；正式版換音檔，名稱是掛點） ---
let AC=null,muted=false;
function tone(f,d,type,vol,delay,slide){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+(delay||0);const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const SFX={
 sfx_pick:()=>tone(660,.06,'triangle',.08),
 sfx_pop:n=>{for(let i=0;i<Math.min(n||2,6);i++)tone(520+i*90,.09,'triangle',.1,i*.03)},
 sfx_slot:()=>tone(880,.12,'sine',.1),
 sfx_combo:n=>{[0,4,7,12].forEach((s,i)=>tone(440*Math.pow(2,(s+(n||0))/12),.12,'square',.06,i*.05))},
 sfx_fire:()=>tone(300,.3,'sawtooth',.08,0,2.5),
 sfx_blaze:()=>{[392,523,659,784,1046].forEach((f,i)=>tone(f,.2,'square',.07,i*.06))},
 sfx_round:()=>{[523,659,784].forEach((f,i)=>tone(f,.15,'triangle',.12,i*.08))},
 sfx_boom:()=>{tone(150,.45,'sawtooth',.2,0,.3);tone(80,.5,'square',.15,0,.5)},
 sfx_star:i=>tone(700+(i||1)*180,.2,'triangle',.14),
 sfx_bell:()=>{tone(1400,.6,'sine',.14);tone(1760,.6,'sine',.1,.02)},
 sfx_stamp:()=>{tone(180,.08,'square',.16);tone(90,.12,'sine',.18,.02)},
 sfx_drop:()=>tone(400,.07,'triangle',.07,0,1.5),
 sfx_rival:()=>{tone(220,.2,'sawtooth',.12);tone(165,.25,'sawtooth',.1,.08)},
 sfx_win:()=>{[523,659,784,1046,1318].forEach((f,i)=>tone(f,.25,'triangle',.13,i*.09))},
 sfx_lose:()=>{[392,330,262].forEach((f,i)=>tone(f,.3,'sawtooth',.1,i*.14))}
};
const sfx=(n,a)=>{SFX[n]&&SFX[n](a)};
// --- 特效 ---
// r3 F5：減少動態（prefers-reduced-motion: reduce）：不產生粒子／煙／葉；橫幅、飄字改成靜態顯示約 1 秒後收起；CSS 端停掉閃爍與彈跳（game.css 檔尾）
const RMQ=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
const RM=()=>RMQ.matches;
let banT=0;
function banner(t){const b=$('banner');b.textContent=t;b.classList.remove('show');void b.offsetWidth;b.classList.add('show');
 clearTimeout(banT);if(RM())banT=setTimeout(()=>b.classList.remove('show'),1000)}
function shake(big,el){el=el||app;el.classList.remove('shake','big');void el.offsetWidth;el.classList.add('shake');if(big)el.classList.add('big');setTimeout(()=>el.classList.remove('shake','big'),520)}
function rel(el){const a=app.getBoundingClientRect(),r=el.getBoundingClientRect();return [r.left-a.left+r.width/2,r.top-a.top+r.height/2]}
function floatTxt(x,y,t,cls){const d=document.createElement('div');d.className='fl '+(cls||'');d.textContent=t;d.style.left=x+'px';d.style.top=y+'px';$('float').appendChild(d);setTimeout(()=>d.remove(),1000)}
const cv=$('fx'),cx=cv.getContext('2d');let P=[];
function fitFx(){const r=app.getBoundingClientRect();cv.width=r.width;cv.height=r.height}
window.addEventListener('resize',fitFx);
function sparks(x,y,n,col){if(RM())return;for(let i=0;i<n;i++){const a=Math.random()*6.28,s=2+Math.random()*6;P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,l:1,d:.03+Math.random()*.02,r:3+Math.random()*4,c:col,g:.25,t:'s'})}}
function leaves(x,y){if(RM())return;for(let i=0;i<5;i++)P.push({x,y,vx:(Math.random()-.5)*6,vy:-1.5-Math.random()*4,l:1,d:.04,r:4+Math.random()*3,c:['#7aa84a','#9bbf5f','#e9c36b'][i%3],g:.25,t:'leaf'})}
function smoke(x,y){if(RM())return;for(let i=0;i<20;i++)P.push({x:x+(Math.random()-.5)*40,y:y+(Math.random()-.5)*20,vx:(Math.random()-.5)*2,vy:-.8-Math.random()*2,l:1,d:.018,r:12+Math.random()*18,c:'#3b3b3b',g:-.015,t:'smoke'})}
window.__fx=()=>({particles:P.length,rm:RM()});
(function loop(){cx.clearRect(0,0,cv.width,cv.height);P=P.filter(p=>p.l>0);
 for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.l-=p.d;cx.globalAlpha=Math.max(0,p.l)*(p.t==='smoke'?.5:1);cx.fillStyle=p.c;cx.beginPath();
  if(p.t==='leaf')cx.ellipse(p.x,p.y,p.r,p.r*.5,p.l*8,0,6.28);else cx.arc(p.x,p.y,Math.max(.1,p.t==='smoke'?p.r*(2-p.l):p.r*p.l),0,6.28);cx.fill()}
 cx.globalAlpha=1;requestAnimationFrame(loop)})();
function setChar(k,hop){const c=$('char');c.src='assets/char-'+k+'.png';if(hop){c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop')}}
function showChar(on){$('char').classList.toggle('hidden',!on)}
// --- 畫面切換 ---
let VIEW='menu';const TIMERS=new Set();
function every(fn,ms){const t=setInterval(fn,ms);TIMERS.add(t);return t}
function later(fn,ms){const t=setTimeout(()=>{TIMERS.delete(t);fn()},ms);TIMERS.add(t);return t}
function clearTimers(){TIMERS.forEach(t=>{clearInterval(t);clearTimeout(t)});TIMERS.clear()}
function show(v){VIEW=v;app.classList.toggle('playing',/play$/.test(v));document.querySelectorAll('.view').forEach(x=>x.classList.add('hidden'));$('v-'+v).classList.remove('hidden');app.classList.remove('blazing','fever')}
function goMenu(){clearTimers();show('menu');renderMenu();setChar('walk')}
/* r5-D（負責人 2026-12-07 10:12「含麻黃的要放」）：含麻黃方改成正式內容（可收集、可進擂台），不再標「只讀標・不選品」；
   改掛一行安全提醒＋L chip（措辭依 B 的 S1–S5，L3＝依公告推導、待專業審稿；完整出處在主遊戲附錄 sources.html#cold-safety）。附子類仍只讀標。 */
const MH_TAG='<span class="ro mh">含麻黃・用前先問醫師或藥師<span class="lchip" aria-label="證據等級 L3">L3</span></span>';
const mhTag=hs=>hs.includes('麻黃')?MH_TAG:'';
/* D-fix（馬面 D-xcheck 必改 2）：擂台內可直接看到併用提醒。文字同主遊戲 tools/formulas-cold.json 的 safety（葛根湯 025、十神湯 102），
   通用兩行 L3（依公告推導、待專業審稿）；十神湯專屬慎服 L2（中醫藥司方頁）。完整出處在主遊戲附錄 sources.html#cold-safety。 */
const MH_SAFE={all:[['含麻黃：慢性病（高血壓、心臟病、甲狀腺、攝護腺）、孕哺或在用藥，先問醫師或藥師','L3'],['已吃含擬麻黃鹼的感冒藥，先別自行併用，帶藥盒請藥師確認','L3']],
 '102':[['十神湯官方提醒：高血壓、心臟病、體虛多汗者慎服','L2']],
 /* r5-F（負責人 2026-12-08 01:37 第 3 點；依馬面 F-content 必改 6–8）：防風通聖散 109、雙解散 109s。文字同主遊戲 tools/formulas-cold.json 的 safety；
    藥典原文 L1、日本同名製劑仿單 L2、合併句與套用到雙解散 L3；本方新句待專業審稿。完整出處在主遊戲附錄 sources.html#fangfeng-f。 */
 '109':[['防風通聖散含大黃、芒硝：藥典列孕婦慎用，大黃另列哺乳期慎用','L1'],['若持續腹瀉，另須留意電解質流失','L3'],['日本同名製劑仿單列肝功能異常、黃疸、間質性肺炎等重大副作用，頻度未明','L2']],
 '109s':[['雙解散仍含甘草：假性醛固酮症風險還在，留意血鉀、血壓','L3'],['雙解散仍含梔子：防風通聖散製劑仿單的長期使用警語，這裡同樣要留意','L3'],['雙解散仍含黃芩：日本防風通聖散製劑仿單有肝、肺警語，供雙解散安全對讀（間接資料）','L3']]};
const lchip=lv=>`<span class="lchip" aria-label="證據等級 ${lv}">${lv}</span>`;
function mhSafeLines(ids){const mh=ids.filter(x=>FORM[x].need.includes('麻黃'));if(!mh.length)return [];return MH_SAFE.all.concat(...mh.map(x=>MH_SAFE[x]||[]))}
function mhSafeHtml(ids,cls){return mhSafeLines(ids).map(([t,l])=>`<div class="${cls||'mhs'}">${t}${lchip(l)}</div>`).join('')}
/* G-fix（負責人 2026-12-08「改15／有特例就寫一下」）：雙解散 109s 方表 15 味，生薑、蔥白是煎煮時另加的引子（FORM.yin）。
   比較兄弟方時把引子算進集合（防風通聖散方表也有薑蔥），薑蔥就不會被當成辨別點；畫面上的「N 味」仍只數方表。 */
const yinOf=id=>FORM[id].yin||[];
const fullNeed=id=>FORM[id].need.concat(yinOf(id));
const yinTxt=id=>yinOf(id).length?`另：${yinOf(id).join('、')}煎煮時另加（引子）`:'';
// 家族差集（由方表自動算，避免手寫錯）
function famDiff(aId,bId){const a=fullNeed(aId),b=fullNeed(bId);
 const add=b.filter(h=>!a.some(x=>norm(x)===norm(h)));const less=a.filter(h=>!b.some(x=>norm(x)===norm(h)));
 const orig=b.filter(h=>ALIAS[h]&&a.includes(ALIAS[h])&&!a.includes(h)).map(h=>[ALIAS[h],h]);
 return {add,less,orig}}
function treeHtml(pool){
 const ids=pool.slice().sort((x,y)=>FORM[x].need.length-FORM[y].need.length);
 const base=ids[0];let h=`<div class="tree"><span class="f">${FORM[base].n}</span>（${FORM[base].need.length} 味${yinOf(base).length?'；'+yinTxt(base):''}）`;
 ids.slice(1).forEach(id=>{const d=famDiff(base,id);
  h+=`<br>　↳ <span class="f">${FORM[id].n}</span>${mhTag(FORM[id].need)}：`+(d.add.length?`<span class="add">多 ${d.add.join('、')}</span>`:'')+(d.less.length?`；<span class="less">少 ${d.less.join('、')}</span>`:'')+(d.orig.length?`；<span class="orig">原字 ${d.orig.map(p=>p[0]+'→'+p[1]).join('、')}（算同一味）</span>`:'')});
 return h+'<div class="small">按藥味集合排列，不代表歷史先後；甘草／炙甘草在方表原字不同，算同一味。</div></div>'}
function starsHtml(n){return [1,2,3].map(i=>`<span class="st${i}">★</span>`).join('')}
function animateStars(n){const box=document.querySelector('.view:not(.hidden) .bigstars');if(!box)return;const ss=box.querySelectorAll('span');[1,2,3].forEach(i=>{const e=ss[i-1];if(!e||i>n)return;e.style.animationDelay=(300*i)+'ms';e.classList.add('on');later(()=>{sfx('sfx_star',i);const [x,y]=rel(e);sparks(x,y,18,'#ffd36b')},300*i)})}
