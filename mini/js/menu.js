'use strict';
// ===== 主選單、怎麼玩、回饋 =====
function renderMenu(){showChar(true);const st=k=>Object.keys(SAVE.stars).filter(x=>x[0]===k).reduce((a,x)=>a+(SAVE.stars[x]||0),0);
 $('mA').textContent='★'+st('A');$('mB').textContent='★'+st('B');$('mC').textContent='★'+st('C')}
const HOW={
 A:'<h2>A｜差味爆爐</h2>點<b>兩顆以上相連</b>的同名藥磚就會爆開。<br>・丹單上的藥 → 收進丹爐、火候上升、連擊＋1。<br>・<b>別家磚</b>（兄弟方才有的）→ <b>炸爐</b>，爐壁少一格。<br>・甘草／炙甘草這種原字不同的只給半格。<br>・<b>客人會改單</b>：剛才的別家磚，下一爐可能就是要收的。<br>・4 顆留<b>十字丹火</b>、5 顆以上留<b>丹火</b>，點它連環爆；火候滿格 → 這張丹單用不到的磚<b>退回藥櫃</b>，8 秒分數 ×2。<br>・收齊本爐的差味 → 丹鼎共鳴 6 秒 ×2。<br>・<b>闔書關</b>不列藥味：自己判斷到齊才按「封爐」，缺味封爐也算炸爐。<br>★★★＝零炸爐、提示 ≤ 1 次。速度只算分數。',
 B:'<h2>B｜搶丹擂台</h2>藥味一味一味落進丹爐，跟關主搶著按出是哪一首。<br>・<b>越早按越高分</b>，但要等到「能分家的那一味」出現才算數。<br>・證據不夠就按：猜中也只給 10 分，這局不算你贏。<br>・按錯 → 炸爐，爐壁少一格。<br>・像六味地黃丸這種<b>完整一首</b>，要等「🔔 全味已入」才判得出來——它不是還沒加完的半成品。<br>・關主在證據夠了之後 1～2 秒會出手。先拿三局的人贏。',
 C:'<h2>C｜封籤櫃檯</h2>先看客人說什麼：<br>・<b>有紅旗</b>（孕哺、兒童、併用西藥、胸痛、喘…）→ 拉<b>紅旗鈴</b>，再圈出讓你停手的那句話。<br>・<b>沒有紅旗</b> → 讀標：左邊方表、右邊證載，點出<b>真正不同</b>的藥味（多的、少的、原字不同），別踩反陷阱（同一味、只是順序或寫法）。最後蓋「同方／部分吻合／不同方」。<br>・每題都有鈴；沒紅旗卻拉鈴，這題不算分。<br>・每 5 題最多 1 題「名字很像、組成差很多」的讀標題。<br>這是讀標／轉介練習，不是診斷，也不是替客人選藥。'};
function openModal(html){$('modalBox').innerHTML=html+'<div class="row" style="margin-top:12px"><button class="btn" id="mClose">知道了</button></div>';$('modal').classList.remove('hidden');$('mClose').onclick=closeModal}
function closeModal(){$('modal').classList.add('hidden')}
function howTo(k,then){openModal(HOW[k]);$('mClose').onclick=()=>{closeModal();SAVE['seen'+k]=1;persist();then&&then()}}
function enter(k){sfx('sfx_pick');if(k==='B'&&!bIsOpen())return bLocked();const go={A:aLevelList,B:bList,C:()=>cStart({n:5})}[k];if(!SAVE['seen'+k])howTo(k,go);else go()}
// --- 回饋：只產生一段文字，按「複製」後由助教自己貼給負責人；不上傳任何東西 ---
const FB={fun:0,read:0,learn:0};
function openFeedback(){const r=(k,q)=>`<div class="rate"><span class="q">${q}</span>${[1,2,3,4,5].map(n=>`<button data-k="${k}" data-n="${n}" class="${FB[k]===n?'on':''}">${n}</button>`).join('')}</div>`;
 $('modalBox').innerHTML=`<h2>回饋（匿名）</h2><div class="small">不要寫姓名、學號、電話。這裡<b>不會上傳</b>任何資料：按「複製」後，自己貼到 LINE／訊息給負責人。</div>
 ${r('fun','好不好玩？（1 很無聊 – 5 停不下來）')}${r('read','手機上字看得清楚嗎？（1 很吃力 – 5 很清楚）')}${r('learn','有沒有學到「差在哪一味」？（1 沒有 – 5 很有）')}
 <div class="small" style="margin-top:6px">哪裡卡住、看不懂、太難太簡單、哪個藥味寫錯？</div><textarea id="fbText" rows="4" placeholder="例：B 的關主太快；C 第 3 題看不懂「原字不同」"></textarea>
 <div class="small" style="margin-top:8px">會一起複製的摘要（可以先看）：</div><pre id="fbSum" style="white-space:pre-wrap;font-size:13px;background:#fffdf6;border:2px dashed #b49a7c;border-radius:8px;padding:6px;margin:4px 0"></pre>
 <div class="small">只複製到你的剪貼簿，不會上傳；意見裡請勿寫任何人的可識別資料。</div><div class="row"><button class="btn" id="fbCopy">複製（不上傳）</button><button class="btn alt" id="fbClose">關閉</button></div><div class="small" id="fbOk"></div>`;
 $('modal').classList.remove('hidden');
 const upd=()=>{$('fbSum').textContent=fbSummary()};upd();
 $('modalBox').querySelectorAll('.rate button').forEach(b=>b.onclick=()=>{FB[b.dataset.k]=+b.dataset.n;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));upd()});
 $('fbText').oninput=upd;$('fbClose').onclick=closeModal;
 $('fbCopy').onclick=()=>{const t=fbSummary();const ok=()=>{$('fbOk').textContent='已複製！貼給負責人就好。'};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(ok,()=>fallbackCopy(t,ok));else fallbackCopy(t,ok)}}
function fallbackCopy(t,ok){const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let r=false;try{r=document.execCommand('copy')}catch(e){r=false}ta.remove();if(r)ok();else $('fbOk').textContent='沒辦法自動複製，請長按上面的摘要自己選取複製（只複製，不上傳）。'}
function fbSummary(){const s=SAVE,st=Object.entries(s.stars).map(([k,v])=>k+':'+v+'★').join(' ')||'無';
 return `【照本丹閣測試版回饋】版本 ${BUILD_VER}
好玩 ${FB.fun||'-'}/5｜字清楚 ${FB.read||'-'}/5｜學到差味 ${FB.learn||'-'}/5
畫面 ${window.innerWidth}×${window.innerHeight}｜${/iPhone|iPad/.test(navigator.userAgent)?'iOS':/Android/.test(navigator.userAgent)?'Android':'其他'}
玩過 A${s.plays.A} B${s.plays.B} C${s.plays.C}｜星 ${st}
A 炸爐累計 ${s.aStats.boom}｜B 猜的 ${s.bStats.early}/${s.bStats.rounds} 局｜C 全對 ${s.cStats.ok}/${s.cStats.q}、誤拉鈴 ${s.cStats.wrongBell}、漏紅旗 ${s.cStats.missFlag}
意見：${($('fbText')&&$('fbText').value.trim())||'（無）'}`}
const BUILD_VER='test-2026-12-05';
document.addEventListener('DOMContentLoaded',()=>{
 $('goA').onclick=()=>enter('A');$('goB').onclick=()=>enter('B');$('goC').onclick=()=>enter('C');
 document.querySelectorAll('[data-menu]').forEach(b=>{if(EMBED){b.textContent='回地圖';b.setAttribute('aria-label','回地圖');b.onclick=()=>{sfx('sfx_pick');askMap()}}else b.onclick=()=>{sfx('sfx_pick');goMenu()}});
 if(EMBED)document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('modal').classList.contains('hidden')){closeModal();return}askMap()});
 document.querySelectorAll('[data-fb]').forEach(b=>b.onclick=openFeedback);
 document.querySelectorAll('[data-sound]').forEach(b=>b.onclick=()=>{muted=!muted;document.querySelectorAll('[data-sound]').forEach(x=>x.textContent=muted?'🔇':'🔊')});
 $('howA').onclick=()=>howTo('A');$('howB').onclick=()=>howTo('B');if(!bIsOpen()){const m=$('goB').querySelector('p');if(m)m.textContent='第十一週才開（請從修煉地圖進入）。'}$('howC').onclick=()=>howTo('C');
 $('aHint').onclick=aHint;$('aSeal').onclick=aSeal;$('aRetry').onclick=()=>{$('aRetry').classList.add('hidden');aStart(G.i)};
 $('bNext').onclick=()=>bRound();$('cBellBtn').onclick=cBell;
 $('clearSave').onclick=()=>{if(confirm('清除這支手機上的星星與紀錄？'))clearSave()};
 fitFx();
 const q=QP;
 // 嵌入：a=0 新手爐、a=N 第 N 關；bf=家族 id（b4、x1）；c=1&wk=W7&fam=197,196&n=2&src=W7 封籤櫃檯（依週次／家族篩題；n 題數 1–5；src＝回報星星的 id 尾碼）
 if(EMBED){const go=()=>{
   if(q.has('a')){const n=+q.get('a'),i=n===0?-1:n-1;if(i<0&&!SAVE.seenA)return howTo('A',()=>aStart(i));return aStart(i)}
   if(q.has('bf')){if(!bIsOpen())return bLocked();const i=bFamilies().findIndex(f=>f.id===q.get('bf'));if(i>=0)return SAVE.seenB?bStart(i):howTo('B',()=>bStart(i));return bLocked()}   // B-fix 必改 2
   // r5-B：c=1&tri=W3／W4／W5＝紅旗分流專用入口（該週紅旗題全出；不是選方）
   if(q.has('c')&&q.get('tri'))return cStart({tri:q.get('tri'),src:q.get('src')||q.get('tri')});
   if(q.has('c'))return cStart({n:Math.max(1,Math.min(5,+q.get('n')||3)),wk:q.get('wk')||'',fam:q.get('fam')||'',src:q.get('src')||q.get('fam')||q.get('wk')||'run'});
   aLevelList()};show('alist');go();return}
 goMenu();
 if(q.get('a'))aStart(+q.get('a')-1);if(q.get('b')){if(bIsOpen())bStart(+q.get('b')-1);else bLocked()}if(q.get('c'))cStart({n:5,wk:q.get('wk')||'',fam:q.get('fam')||''});
});
window.__t={cShow,cEnd,get G(){return G},get B(){return B},get Cq(){return Cq},get VIEW(){return VIEW},aStart,bStart,cStart,goMenu,aLevelList,bList,fbSummary,openFeedback,set muted(v){muted=v}};
