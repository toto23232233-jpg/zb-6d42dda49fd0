'use strict';
// ===== C｜封籤櫃檯 =====
let Cq=null;
// 依剛玩的家族（pool／fam）→ 同週次（wk）篩題；沒有同組題就改讀同週（或最近較早週）的標並寫一句引導，不默默抽全題庫
const wkNo=w=>parseInt(String(w||'').replace(/\D/g,''),10)||0;
const CN_N=n=>['','一','二','三','四','五','六','七','八','九','十'][n]||'';
const wkCn=w=>{const n=wkNo(w);return '第'+(n<=10?CN_N(n):n<20?'十'+CN_N(n-10):CN_N(Math.floor(n/10))+'十'+CN_N(n%10))+'週'};
function cFilter(opt){const diffs=D.C_BANK.filter(q=>q.kind==='diff');
 const fams=opt.pool||(opt.fam?String(opt.fam).split(','):null);
 if(!fams&&!opt.wk)return {qs:null,note:''};
 const same=fams?diffs.filter(q=>fams.includes(q.base)):[];
 if(same.length)return {qs:same,note:''};
 const famName=fams?fams.filter(x=>FORM[x]).map(x=>FORM[x].n).join('、'):'';
 const wq=opt.wk?diffs.filter(q=>q.week===opt.wk):[];
 if(wq.length){const nm=[...new Set(wq.map(q=>q.baseName))].join('、');
  // r5-A（2026-12-06）：拿掉舊的替代句（會再點名四君、六君），改成有用的引導：接著讀本週兄弟方的標
  return {qs:wq,note:`接著讀本週的標：${nm}。先找多的、少的，再蓋章。`}}
 // 同週也沒有：退回最近一個較早週次，同樣明標
 const earlier=diffs.filter(q=>wkNo(q.week)&&wkNo(q.week)<wkNo(opt.wk)).sort((a,b)=>wkNo(b.week)-wkNo(a.week));
 if(earlier.length){const w=earlier[0].week,wq2=earlier.filter(q=>q.week===w),nm=[...new Set(wq2.map(q=>q.baseName))].join('、');
  return {qs:wq2,note:`複習${wkCn(w)}的標：${nm}。先找多的、少的，再蓋章。`}}
 return {qs:[],note:'這一組目前還沒有讀標題。'}}
/* r5-B：紅旗分流（tri）：題目＝C_FLAGS 裡 tri＝該週的題（W3 葛根湯／W4 十神湯／W5 發燒），題幹下只放櫃檯上那盒的方表（只讀、不能點），
   沒有讀標比對、沒有「同方」章。答對＝拉鈴並圈出觸發句（交給醫師／中醫師／藥師或就醫）；對照題（沒紅旗）＝按「沒有紅旗」。不是選方、不是診斷。 */
// B-fix（馬面必改 4）：題序完全打散（原本紅旗一律排前面，對照題必在最後，答案可由題序猜）
function cTriSet(opt){return shuffle(D.C_FLAGS.filter(f=>f.tri===opt.tri)).map(f=>({q:{kind:'tri',box:f.box||[]},card:f}))}
const TRI_ONLY='本題只判斷要不要轉介，不讀標、不選方。';
function cBuildSet(opt){
 if(opt.tri)return cTriSet(opt);
 const bank=D.C_BANK.slice(),names=bank.filter(q=>q.kind==='name');let diffs=bank.filter(q=>q.kind==='diff');
 const F=cFilter(opt);opt.note=F.note;
 if(F.qs){diffs=F.qs;opt.filtered=true}
 const flagsT=D.C_FLAGS.filter(f=>f.flag&&!f.tri),flagsF=D.C_FLAGS.filter(f=>!f.flag&&!f.tri);   // r5-B：分流專用題不進通用櫃檯
 let qs=[];
 if(opt.filtered)qs=shuffle(diffs).slice(0,opt.n||1);
 else if(opt.pool){const inPool=diffs.filter(q=>opt.pool.includes(q.base));qs=shuffle(inPool.length?inPool:diffs).slice(0,opt.n||1)}
 else{const n=opt.n||5;let nm=Math.random()<.6&&names.length?1:0; // 每 5 題最多 1 題名相近
  qs=shuffle(diffs).slice(0,n-nm).concat(nm?[pick(names)]:[]);qs=shuffle(qs)}
 // 問話卡：約三分之一紅旗；沒紅旗的卡長度相近
 const nFlag=opt.filtered||opt.pool?(Math.random()<.35?1:0):Math.max(1,Math.round(qs.length/3));const flagIdx=new Set(shuffle(qs.map((_,i)=>i)).slice(0,nFlag));
 const fT=shuffle(flagsT),fF=shuffle(flagsF);
 return qs.map((q,i)=>{let card;if(flagIdx.has(i)&&fT.length)card=fT.pop();else card=(Math.random()<.5&&fF.length)?fF.pop():{flag:false,scene:q.scene,trigger:''};return {q,card}})}
function cStart(opt){clearTimers();opt=opt||{};if(opt.tri&&!opt.note)opt.note=`${wkCn(opt.tri)}・紅旗分流：先聽客人說什麼，判斷要不要先停、交給誰。這裡不選方。`;
 Cq={opt,set:cBuildSet(opt),i:0,score:0,ok:0,wrongBell:0,missFlag:0,streak:0};show('cplay');showChar(true);SAVE.plays.C++;persist();
 let nb=$('cNote');if(!nb){nb=document.createElement('div');nb.id='cNote';nb.className='cnote';$('cScene').before(nb)}nb.textContent=opt.note||'';nb.style.display=opt.note?'':'none';
 if(!Cq.set.length){show('cres');$('cresBody').innerHTML=`<h2>櫃檯還沒開</h2><div class="explain bad">${opt.note}</div><div class="row" style="margin-top:10px"><button class="btn" id="cMenu">${EMBED?'回地圖':'回主選單'}</button></div>`;$('cMenu').onclick=EMBED?toMap:goMenu;return}
 cShow()}
function cMsg(t){$('cMsg').textContent=t}
function splitP(t){return t.replace(/([，。！？；：」])/g,'$1\u0001').split('\u0001').filter(Boolean)}
function chunks(scene,trigger){if(!trigger)return splitP(scene);const i=scene.indexOf(trigger);if(i<0)return [scene];
 return [...splitP(scene.slice(0,i)),trigger,...splitP(scene.slice(i+trigger.length))]}
const RO=hs=>/附子/.test(hs.join());   // r5-D：含麻黃不再只讀，改掛安全提醒（mhTag）
function cTriBody(q){if(!q.box.length)return '<div class="small" style="margin:6px 0 0">櫃檯上還沒拿出任何一盒。先判斷客人說的話。</div>';
 return `<div class="small" style="margin:6px 0 0">櫃檯上的盒子（方表，只讀；這題不讀標、不選方）</div><div class="labels">${q.box.map(id=>`<div class="lab"><div class="hd">藍皮書・方表（臺灣中藥典基準方）${roTag(FORM[id].need)}</div><h4>${FORM[id].n}</h4><div class="chips ro-chips">${FORM[id].need.map(h=>`<span class="chip ro-chip" aria-disabled="true">${h}</span>`).join('')}</div></div>`).join('')}</div>`}const roTag=hs=>RO(hs)?'<span class="ro">只讀標・不選品</span>':mhTag(hs);
/* A-fix（馬面必改 1）：作答前講清楚本題怎麼處理炮製字、方表製劑附註；結算分開列「原字差異」與「讀標分類」。
   生／炙甘草：負責人 2026-12-05 12:52 讀標分類裁定——藥味相同、唯一差別是生／炙甘草（含甘草對炙甘草）時算同一首方。
   本櫃檯把這一處當反陷阱（不點）；其他原字不同（半夏麴／半夏、乾薑／生薑）照樣要點。原字仍照證載紀錄，結算列出。 */
const GC_RE=/^(生|炙)?甘草$/;
function cRule(q){const t=[],tr=q.traps||[];
 if(tr.some(x=>GC_RE.test(x.herb)))t.push('本題<b>生／炙甘草</b>依讀標分類裁定（其他藥味都相同、只差生炙甘草才算同方），別點；結算照原字列出。');
 if(tr.some(x=>/製劑不加/.test(x.why)))t.push('方表<b>附註</b>「傳統製劑不加」的藥味，證載沒寫不算少，別點。');
 return t.length?t.join('')+' ':''}
function cRawDiff(q){const B=q.baseHerbs,Lb=q.label.herbs;return {onlyB:B.filter(h=>!Lb.includes(h)),onlyL:Lb.filter(h=>!B.includes(h))}}
function cSplit(q){const r=cRawDiff(q),tr=q.traps||[],tz=new Set(tr.map(x=>x.herb));
 const raw=`原字差異（照兩邊原字紀錄）：方表有、證載沒寫：${r.onlyB.join('、')||'無'}；證載有、方表沒寫：${r.onlyL.join('、')||'無'}。`;
 const notes=[];if(r.onlyB.concat(r.onlyL).some(h=>GC_RE.test(h)))notes.push('生／炙甘草依讀標分類裁定不算差異（裁定只在其他藥味都相同時判同方；本題'+(q.diffs.length?'另有差異，所以不是同方':'其餘都相同，所以算同方')+'）');
 if(tr.some(x=>/製劑不加/.test(x.why)))notes.push(tr.filter(x=>/製劑不加|同上/.test(x.why)).map(x=>x.herb).join('、')+'依方表附註「傳統製劑不加」不算少');
 const cnt=q.diffs.map(d=>d.type+d.herb);
 return `<br><span class="small">${raw}<br>讀標分類：${cnt.length?'算差異的是 '+cnt.join('、'):'沒有算差異的藥味'}${notes.length?'；'+notes.join('；'):''}；配比不在本題比較範圍。</span>`}
function cShow(){cTriOff();const it=Cq.set[Cq.i],q=it.q,card=it.card;Cq.cur={it,found:new Set(),wrong:0,trap:0,done:false,bell:false,time:40,reading:false};
 $('cProg').textContent=`${Cq.i+1}／${Cq.set.length} 題`;$('cProg').setAttribute('aria-label',`第 ${Cq.i+1} 題，共 ${Cq.set.length} 題`);/* r3 F7：手機頂列放得下的短格式 */$('cScore').textContent=Cq.score;$('cStreak').textContent='連印 ×'+Cq.streak;setChar('think');
 const sc=$('cScene');sc.className='scene';sc.innerHTML='🗣 '+chunks(card.scene,card.trigger).map(c=>`<span class="ch">${c}</span>`).join('');
 const body=$('cBody');body.innerHTML='';body.classList.remove('cdone');
 if(q.kind==='tri'){body.innerHTML=cTriBody(q)}
 else if(q.kind==='diff'){
  body.innerHTML=`<div class="small" style="margin:6px 0 0">找出<b>真正不一樣</b>的藥味：<b>右邊</b>證載多的點右邊、<b>左邊</b>方表有而證載少的點左邊、原字不同的點任一邊。同一味只是順序不同＝反陷阱，別點。${cRule(q)}蓋章只比組成、不比配比：同方＝組成相同；部分吻合＝有差但主體還在；不同方＝主體不同。</div>
  <div class="labels"><div class="lab"><div class="hd">藍皮書・方表（臺灣中藥典基準方）${roTag(q.baseHerbs)}</div><h4>${q.baseName}</h4><div class="chips" id="chB"></div></div>
  <div class="lab"><div class="hd">${q.label.lic}・${q.label.form}${q.label.recall?'・有回收紀錄，學習用':''}${roTag(q.label.herbs)}</div><h4>${q.label.name}</h4><div class="chips" id="chL"></div></div></div>
  <div class="stamps"><button class="btn" data-v="同方">同方</button><button class="btn gold" data-v="部分吻合">部分吻合</button><button class="btn red" data-v="不同方">不同方</button></div>`;
  q.baseHerbs.forEach(h=>mkChip($('chB'),h,'B'));q.label.herbs.forEach(h=>mkChip($('chL'),h,'L'));
  body.querySelectorAll('.stamps .btn').forEach(b=>b.onclick=()=>cStamp(b.dataset.v));
 } else {
  body.innerHTML=`<div class="small" style="margin:6px 0 0"><b>${q.ask}</b>（在答案那張標上圈出那幾味）</div>
  <div class="labels"><div class="lab"><div class="hd">A・${q.A.lic}・${q.A.form}${roTag(q.A.herbs)}</div><h4>${q.A.name}</h4><div class="chips" id="chA"></div></div>
  <div class="lab"><div class="hd">B・${q.B.lic}・${q.B.form}${roTag(q.B.herbs)}</div><h4>${q.B.name}</h4><div class="chips" id="chBB"></div></div></div>
  <div class="stamps"><button class="btn" id="cNameDone">圈完了，交班</button></div>`;
  q.A.herbs.forEach(h=>mkChip($('chA'),h,'A'));q.B.herbs.forEach(h=>mkChip($('chBB'),h,'B2'));$('cNameDone').onclick=()=>cNameDone();
 }
 body.classList.add('locked');const tri=document.createElement('div');tri.className='triage';tri.id='cTri';
 const isTri=q.kind==='tri';$('cBellBtn').classList.toggle('hidden',isTri);   // B-fix 建議 3：分流題只留題下一組鈕（頂列鈴藏起）
 tri.innerHTML='<button class="btn red" id="cTriBell">🔔 有紅旗，拉鈴</button>'+(isTri?'<button class="btn" id="cTriGo">沒有紅旗 ▶</button>':'<button class="btn" id="cTriGo">沒有紅旗，開始讀標 ▶</button>');
 sc.after(tri);$('cTriBell').onclick=cBell;$('cTriGo').onclick=cGo;
 $('cBellBtn').disabled=false;$('cNextBtn').classList.add('hidden');$('cExplain').innerHTML='';
 cMsg(isTri?'先聽客人說什麼：有紅旗就拉鈴、圈出那句；沒有就按「沒有紅旗」。'+TRI_ONLY:'第一步：先聽客人說什麼。有紅旗就拉鈴；沒有才開始讀標。');
 $('cTime').textContent='⏱ 40';Cq.timer=every(()=>{const c=Cq.cur;if(c.done||c.bell)return;c.time--;$('cTime').textContent='⏱ '+c.time;if(c.time<=0)cTimeout()},1000)}
function cTriOff(){const t=$('cTri');if(t)t.remove()}
function cGo(){const C=Cq.cur;if(C.done||C.bell||C.reading)return;const card=C.it.card;
 if(card.flag){Cq.missFlag++;SAVE.cStats.missFlag++;sfx('sfx_boom');shake(true);banner('漏了紅旗！');cTriOff();
  return cFinish(false,C.it.q.kind==='tri'?`客人提到「${card.trigger}」，這是紅旗：應該先拉鈴、圈出這句，交給${card.refer}。${card.why}<br><span class="small">${TRI_ONLY}</span>`:`客人提到「${card.trigger}」，這是紅旗：應該先拉鈴、停手轉介（${card.refer}），不能直接讀標賣藥。${card.why}`)}
 if(C.it.q.kind==='tri'){Cq.ok++;Cq.streak++;Cq.score+=200;sfx('sfx_stamp');banner('沒有紅旗');return cFinish(true,`判斷正確。${card.why}`)}
 C.reading=true;cTriOff();$('cBellBtn').disabled=true;$('cBody').classList.remove('locked');sfx('sfx_pick');cMsg('沒有紅旗，開始讀標：先找多的、少的、原字不同的，再蓋章。')}
function diffFor(q,h,side){return q.diffs.find(d=>(d.herb===h&&((d.type==='多'&&side==='L')||(d.type==='少'&&side==='B')||d.type==='原字不同'))||(d.type==='原字不同'&&h!==d.herb&&(d.herb.includes(h)||h.includes(d.herb))&&!(side==='B'?q.label.herbs:q.baseHerbs).includes(h)))}
function mkChip(box,h,side){const c=document.createElement('span');c.className='chip';c.textContent=h;c.onclick=()=>cChip(c,h,side);box.appendChild(c)}
function cChip(el,h,side){const C=Cq.cur;if(C.done||C.bell||!C.reading||el.classList.contains('ok')||el.classList.contains('miss')||el.classList.contains('trap'))return;const q=C.it.q;const [x,y]=rel(el);
 if(q.kind==='diff'){const d=diffFor(q,h,side);
  if(d){C.found.add(d.herb+d.type);el.classList.add('ok');Cq.streak++;Cq.score+=100;sfx('sfx_stamp');sparks(x,y,14,'#e2541c');floatTxt(x,y,(d.type==='原字不同'?'原字不同！':d.type+d.herb+'！'),'good');shake(false);
   // 原字不同：兩邊都蓋
   if(d.type==='原字不同')document.querySelectorAll('#chB .chip,#chL .chip').forEach(e=>{const t=e.textContent;if(t===d.herb||(t!==d.herb&&(d.herb.includes(t)||t.includes(d.herb))&&!(e.parentNode.id==='chB'?q.label.herbs:q.baseHerbs).includes(t)))e.classList.add('ok')});
   cMsg(`抓到：${d.type} ${d.herb}。`)}
  else{const tr=(q.traps||[]).find(t=>t.herb===h);Cq.streak=0;
   if(tr){C.trap++;el.classList.add('trap');Cq.score-=50;sfx('sfx_boom');floatTxt(x,y,'反陷阱 −50','bad');cMsg('反陷阱：'+tr.why)}
   else{C.wrong++;el.classList.add('miss');Cq.score-=20;sfx('sfx_pick');const both=q.baseHerbs.includes(h)&&q.label.herbs.includes(h);floatTxt(x,y,'−20','bad');cMsg(both?`「${h}」兩邊都有，不是差異。`:`「${h}」這邊點不算；差異要點在對的那一側（證載多的點右邊、方表有而證載少的點左邊）。`)}}
 } else {const lab=q.ans==='A'?'A':'B2';
  if(side===lab&&q.circle.includes(h)){C.found.add(h);el.classList.add('ok');Cq.score+=100;Cq.streak++;sfx('sfx_stamp');sparks(x,y,14,'#e2541c');floatTxt(x,y,'圈到 '+h,'good');shake(false)}
  else{C.wrong++;el.classList.add('miss');Cq.score-=20;Cq.streak=0;sfx('sfx_pick');floatTxt(x,y,'−20','bad');cMsg(`「${h}」不是這題要圈的。`)}}
 $('cScore').textContent=Cq.score;$('cStreak').textContent='連印 ×'+Cq.streak;if(Cq.streak&&Cq.streak%3===0){banner('連印 ×'+Cq.streak+'！');sfx('sfx_combo',Cq.streak)}}
function cBell(){const C=Cq.cur;if(C.done||C.bell||C.reading)return;C.bell=true;cTriOff();$('cBellBtn').disabled=true;sfx('sfx_bell');const card=C.it.card;
 if(card.flag){banner('紅旗！先停手');cMsg('對，先停手。圈出讓你停手的那一句。');const sc=$('cScene');sc.classList.add('pick');
  sc.querySelectorAll('.ch').forEach(ch=>{ch.setAttribute('role','button');ch.tabIndex=0;ch.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ch.click()}}});
  sc.querySelectorAll('.ch').forEach(ch=>ch.onclick=()=>{if(C.done)return;if(ch.textContent===card.trigger){ch.classList.add('hit');sc.classList.remove('pick');Cq.score+=500;Cq.ok++;Cq.streak++;sfx('sfx_win');sparks(...rel(ch),30,'#ffd36b');
   cFinish(true,`拉鈴轉介正確（+500）。觸發句：「${card.trigger}」。交給：${card.refer}。${card.why}<br><span class="small">${card.tri?`${TRI_ONLY}出處等級 ${card.L||''}（完整出處在附錄；措辭待中醫師或藥師審稿）。`:''}這是讀標／轉介練習，不是診斷，也不是替客人挑盒子。</span>`)}
   else{sfx('sfx_pick');ch.classList.add('miss');cMsg('不是這句，再找找讓你不敢直接賣的那句話。')}})}
 else{Cq.wrongBell++;SAVE.cStats.wrongBell++;sfx('sfx_boom');shake(false);cFinish(false,C.it.q.kind==='tri'?`按「沒有紅旗」就對了。${card.why}<br><span class="small">這題不算分（不另外扣星）。</span>`:'這題客人沒有提到紅旗，要先讀標。這題不算分（不另外扣星）。該轉介時一定要轉介；只是這題要你讀標。',true)}}
function cStamp(v){const C=Cq.cur;if(C.done||C.bell||!C.reading)return;const q=C.it.q,card=C.it.card;
 if(card.flag){Cq.missFlag++;SAVE.cStats.missFlag++;sfx('sfx_boom');shake(true);banner('漏了紅旗！');
  return cFinish(false,`客人提到「${card.trigger}」，這是紅旗：應該先拉鈴、停手轉介（${card.refer}），不能直接蓋章。${card.why}`)}
 const need=q.diffs.map(d=>d.herb+d.type),got=need.filter(k=>C.found.has(k)).length;const good=v===q.verdict;
 document.querySelectorAll('#chB .chip,#chL .chip').forEach(e=>{const h=e.textContent;if(q.diffs.some(d=>d.herb===h)&&!e.classList.contains('ok'))e.classList.add('show')});
 if(good){Cq.score+=300;sfx('sfx_stamp');banner('封籤：'+v)}else{sfx('sfx_boom');shake(false)}
 const full=good&&got===need.length&&C.trap===0;if(full)Cq.ok++;
 cFinish(full,`${good?'印蓋對了':'印蓋錯了，答案是「'+q.verdict+'」'}。差異 ${got}/${need.length}${need.length?'（紅虛線是漏掉的）':''}${C.trap?'；踩到反陷阱 '+C.trap+' 次':''}。<br>${q.expl}${cSplit(q)}${q.verdict==='部分吻合'?'<br><span class="small">只是組成和原表不同，不是品質評價。</span>':''}`)}
function cNameDone(){const C=Cq.cur;if(C.done||C.bell||!C.reading)return;const q=C.it.q,card=C.it.card;
 if(card.flag){Cq.missFlag++;SAVE.cStats.missFlag++;sfx('sfx_boom');shake(true);banner('漏了紅旗！');return cFinish(false,`客人提到「${card.trigger}」，這是紅旗：先拉鈴、停手轉介（${card.refer}）。${card.why}`)}
 const got=q.circle.filter(h=>C.found.has(h)).length,full=got===q.circle.length&&C.wrong===0;if(full){Cq.ok++;Cq.score+=300;banner('交班成功')}
 document.querySelectorAll(q.ans==='A'?'#chA .chip':'#chBB .chip').forEach(e=>{if(q.circle.includes(e.textContent)&&!e.classList.contains('ok'))e.classList.add('show')});
 cFinish(full,`圈到 ${got}/${q.circle.length}。${q.expl}`)}
function cTimeout(){const C=Cq.cur;if(C.done)return;sfx('sfx_lose');const c=C.it.card,tri=C.it.q.kind==='tri';
 cFinish(false,'時間到。'+(c.flag?`這題有紅旗「${c.trigger}」，要先拉鈴${tri?`、圈出這句，交給${c.refer}`:'轉介'}。`:tri?'這段話沒有紅旗，按「沒有紅旗」即可。':'下次先找多的、少的，再蓋章。')+(tri?`<br><span class="small">${TRI_ONLY}</span>`:''))}
function cFinish(good,html,wrongBell){const C=Cq.cur;C.done=true;cTriOff();clearInterval(Cq.timer);SAVE.cStats.q++;if(good)SAVE.cStats.ok++;persist();
 setChar(good?'cheer':'sad',true);if(!good)Cq.streak=0;$('cScore').textContent=Cq.score;$('cBellBtn').disabled=true;
 document.querySelectorAll('#cBody .stamps .btn').forEach(b=>b.disabled=true);$('cBody').classList.add('cdone');
 $('cExplain').innerHTML=`<div class="explain ${good?'good':'bad'}">${good?'✔ ':'✘ '}${html}</div>`;cMsg(good?'漂亮！':'看一下說明，再下一題。');
 const nb=$('cNextBtn');nb.classList.remove('hidden');nb.textContent=Cq.i<Cq.set.length-1?'下一題 ▶':'看結果 ▶';nb.onclick=()=>{if(Cq.i<Cq.set.length-1){Cq.i++;cShow()}else cEnd()};
 later(()=>{const e=$('cNextBtn');if(e&&e.scrollIntoView)e.scrollIntoView({behavior:'smooth',block:'end'})},100)}
// C-fix 必改 2：只列「本局實際出現、且題庫有重開紀錄（label.rechk）」的證號，不再寫死三張
function cRechk(){const m=new Map();Cq.set.forEach(x=>{const l=x.q.label;if(l&&l.rechk&&l.lic){const n=l.lic.replace(/^衛署成製/,'');const a=m.get(l.rechk)||[];if(!a.includes(n))a.push(n);m.set(l.rechk,a)}});return [...m].map(([d,a])=>`；本組 ${a.join('、')} ${a.length>1?a.length+' 張':''}證另於 ${d} 重開官方許可證頁核對成分`).join('')}
function cEnd(){show('cres');const n=Cq.set.length,stars=Cq.ok===n&&Cq.wrongBell===0&&Cq.missFlag===0?3:Cq.ok>=Math.ceil(n*.6)&&Cq.missFlag===0?2:Cq.ok>=1?1:0;
 const key='C'+(Cq.opt.from||'run');SAVE.stars[key]=Math.max(SAVE.stars[key]||0,stars);persist();
 post({type:'result',id:'C-'+(Cq.opt.src||Cq.opt.fam||Cq.opt.wk||'run'),stars});sfx(stars?'sfx_win':'sfx_lose');setChar(stars?'cheer':'sad',true);
 const back=Cq.opt.from==='A'?'回差味爆爐':Cq.opt.from==='B'?'回搶丹擂台':'再來 5 題';
 $('cresBody').innerHTML=`<h2>櫃檯打烊</h2><div class="bigstars">${starsHtml()}</div>
 <div class="stats"><div>分數<b>${Cq.score}</b></div><div>全對<b>${Cq.ok}/${n}</b></div><div>誤拉鈴<b>${Cq.wrongBell}</b></div><div>漏紅旗<b>${Cq.missFlag}</b></div></div>
 <div class="small">★★★ 全對、沒有誤拉鈴也沒漏紅旗　★★ 六成以上對、沒漏紅旗　★ 至少對一題</div>
 <div class="small" id="cStayNote" style="margin-top:6px">櫃檯星星留在這裡，不敲進地圖木牌</div>
 ${Cq.opt.tri?`<div class="small" style="margin-top:6px">本組是紅旗分流：只判斷要不要轉介、交給誰，不讀標、不選方。紅旗台詞待中醫師或藥師審稿。</div>`:`<div class="small" style="margin-top:6px">成藥字號資料日 ${D.META.dataDate}（題庫快照，轉錄）${cRechk()}，上線前要逐張重查效期與回收狀態。紅旗台詞待藥師審。</div>`}
 ${Cq.opt.note?`<div class="small" style="margin-top:6px">${Cq.opt.note}</div>`:''}
 ${EMBED?'<div class="row" style="margin-top:10px"><button class="btn" id="cMap">回地圖</button></div>':`<div class="row" style="margin-top:10px"><button class="btn" id="cAgain">${back}</button><button class="btn alt" id="cMenu">回主選單</button></div>`}`;
 animateStars(stars);if(EMBED){$('cMap').onclick=toMap;return}$('cAgain').onclick=()=>{if(Cq.opt.from==='A')aLevelList();else if(Cq.opt.from==='B')bList();else cStart({n:5})};$('cMenu').onclick=goMenu}
