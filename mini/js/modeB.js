'use strict';
// ===== B｜搶丹擂台 =====
const POT=14;let B=null;const RO_B=id=>/附子/.test(FORM[id].need.join())?'<span class="ro">只讀標・不選品</span>':mhTag(FORM[id].need);   // r5-D：含麻黃改掛安全提醒
/* B-fix（馬面 B-xcheck 必改 2）：擂台第十一週才開（地圖、獨立主選單、直接路由都擋）；r5-D（負責人 2026-12-07 10:12「含麻黃的要放」）：
   含麻黃家族（b5 桂枝對葛根）改成正式擂台家族（仍受 W11 閘門管），擂台頂部掛含麻黃安全提醒＋L3。 */
/* D-fix（負責人 2026-12-07 14:17 裁示，楚江王轉達）：獨立小遊戲不照週次鎖關、全部開放；擂台原本的 W11 閘門拿掉（主線進度與星數不受影響）。
   bLocked 只剩「網址指定的擂台家族不存在」時用。 */
function bLocked(then){openModal(`<h2>找不到這座擂台</h2>網址指定的擂台不存在，請從擂台清單選一座。`);
 const b=$('mClose');if(EMBED){b.textContent='回地圖';b.onclick=()=>{closeModal();toMap()}}else b.onclick=()=>{closeModal();then&&then()}}
function bFamilies(){return D.B_FAM.filter(f=>f.formulas.every(x=>FORM[x]))}   // r5-D：含麻黃家族 b5 桂枝對葛根；D-fix 必改 1：b7 香蘇對十神（十神湯 102）
function bList(){show('blist');setChar('walk');const p=$('blistBody');p.innerHTML='';
 bFamilies().forEach((F,i)=>{const s=SAVE.stars['B'+F.id]||0;const d=document.createElement('div');d.className='lv';
  d.innerHTML=`<div class="no">${i+1}</div><div class="tx"><div class="tt">${F.name}${F.readOnly?'<span class="tag">只讀標</span>':''}</div><div class="ss">${F.formulas.map(x=>FORM[x].n+mhTag(FORM[x].need)).join(' vs ')}${F.week?'｜'+F.week:''}</div></div><div class="stars">${'★'.repeat(s)}<span style="color:#cdbd9c">${'★'.repeat(3-s)}</span></div>`;
  d.onclick=()=>{sfx('sfx_pick');bStart(i)};p.appendChild(d)})}
const bSet=id=>new Set(fullNeed(id).map(norm));   // G-fix：引子（雙解散的生薑、蔥白）算進集合，兩方都有就不是分家線索
function bCands(){const rev=B.revealed.map(norm);return B.F.formulas.filter(id=>{const s=bSet(id);if(!rev.every(h=>s.has(h)))return false;return B.allIn?s.size===new Set(rev).size:true})}
function bStart(i){clearTimers();const F=bFamilies()[i];
 B={i,F,meWins:0,bossWins:0,hearts:3,streak:0,score:0,round:0,early:0,over:false,log:[]};
 show('bplay');$('bMsg').classList.remove('grow');showChar(true);setChar('think');$('bFam').textContent=F.name;bRound();SAVE.plays.B++;persist()}
function bHud(){$('bScore').textContent=B.score;$('bMe').textContent='你 '+'●'.repeat(B.meWins)+'○'.repeat(3-B.meWins)+'　'+'♥'.repeat(B.hearts)+'♡'.repeat(3-B.hearts);$('bBoss').textContent='關主 '+'●'.repeat(B.bossWins)+'○'.repeat(3-B.bossWins);$('bStreak').textContent='連勝 ×'+B.streak}
function bRound(){B.round++;B.target=pick(B.F.formulas);B.order=shuffle(fullNeed(B.target));B.revealed=[];B.allIn=false;B.idAt=null;B.locked=false;B.rivalAt=null;
 B.pot=Math.max(POT,...B.F.formulas.map(x=>fullNeed(x).length));   // r5-F：爐格依家族最多味數（其餘家族仍 14 格）；G-fix：防風通聖散 19 味＝19 格，雙解散方表 15 味＋引子 2＝落 17 格
 const pot=$('bPot');pot.innerHTML='';pot.classList.toggle('big',B.pot>14);for(let k=0;k<B.pot;k++){const d=document.createElement('div');d.className='pslot';d.id='ps'+k;pot.appendChild(d)}
 const ch=$('bChoices');ch.innerHTML='';shuffle(B.F.formulas).forEach(id=>{const b=document.createElement('button');b.className='btn';b.textContent=FORM[id].n;b.onclick=()=>bPress(id,b);ch.appendChild(b)});
 $('bBell').textContent='';$('bExplain').innerHTML='';let ro=$('bRO');if(!ro){ro=document.createElement('div');ro.id='bRO';ro.className='robar';$('bPot').before(ro)}{const mh=B.F.formulas.some(x=>FORM[x].need.includes('麻黃'));ro.innerHTML=B.F.readOnly?'⚠ 這座擂台有含附子類的方：只讀標、不選品。':mh?'<div class="mhs">⚠ 這座擂台有含麻黃的方：慢性病、孕哺或在用藥，先問醫師或藥師'+lchip('L3')+'</div><div class="mhs">已吃含擬麻黃鹼的感冒藥，先別自行併用'+lchip('L3')+'</div><div class="mhrow">'+(B.F.formulas.some(x=>FORM[x].need.includes('大黃'))?'<div class="mhs xia">⚠ 含瀉下藥大黃、芒硝：藥典列孕婦慎用'+lchip('L1')+'</div>':'')+'<button class="btn alt mhfull" id="bMhFull" type="button">完整提醒（暫停）</button></div>':'';if(mh)$('bMhFull').onclick=bMhFull;ro.style.display=(B.F.readOnly||mh)?'':'none';}$('bNext').classList.add('hidden');
 bMsg(`第 ${B.round} 局：藥一味一味落進爐。看到能分家的那一味再按！太早按，猜中也只算 10 分。`);bHud();
 B.speed=Math.max(900,1400-B.round*60);B.tick=every(bDrop,B.speed);later(bDrop,600)}
function bMhFull(){const live=B&&!B.over&&!B.locked;if(live)clearTimers();
 openModal('<h2>含麻黃・完整提醒</h2><div class="mhfull-list">'+mhSafeHtml(B.F.formulas)+'</div><div class="small">L1＝藥典原文；L2＝官方方頁或仿單；L3＝依公告推導、待專業審稿。完整出處在主遊戲附錄〈含麻黃安全提醒〉'+(B.F.formulas.includes('109')?'與〈防風通聖散安全說明〉':'')+'。這是讀標練習，不是替人選藥。</div>'+(live?'<div class="small">看提醒時擂台暫停，按「知道了」繼續。</div>':''));
 $('mClose').onclick=()=>{closeModal();if(live&&B&&!B.over&&!B.locked){B.tick=every(bDrop,B.speed);if(B.idAt!==null)B.rivalAt=later(()=>{if(!B.locked)bRivalWins()},900+Math.random()*1500)}}}
function bMsg(t){const e=$('bMsg');e.textContent=t;fitMsg(e)}   // B-fix：同 aMsg，放不下就長高、不裁字
function bDrop(){if(!B||B.over||B.locked)return;
 if(B.revealed.length>=B.order.length){if(!B.allIn){B.allIn=true;$('bBell').textContent='🔔 全味已入：爐裡就這些，沒有再加了';sfx('sfx_bell');checkId()}return}
 const h=B.order[B.revealed.length];B.revealed.push(h);const e=$('ps'+(B.revealed.length-1));e.textContent=h;e.classList.add('on');sfx('sfx_drop');checkId()}   // G-fix2（馬面 G-xcheck 必改 1）：作答中兩方同名藥格樣式一致，引子淺綠格與提示留到 bShowEvidence 揭曉
function checkId(){if(B.idAt!==null)return;if(bCands().length===1){B.idAt=B.revealed.length;
 const delay=900+Math.random()*1500;B.rivalAt=later(()=>{if(!B.locked)bRivalWins()},delay)}}
function bPress(id,btn){if(!B||B.over||B.locked)return;const cands=bCands();
 if(cands.length>1){ // 太早
  if(id===B.target){B.early++;SAVE.bStats.early++;B.score+=10;sfx('sfx_pick');floatTxt(...rel(btn),'+10 猜的','bad');bMsg('猜中了，但證據還不夠（還有其他兄弟方也說得通），只給 10 分，這局也不算你贏。關主：「猜的不算本事。」');bResolve(true,10,true)}
  else{bWrong(btn,'還沒到能分家的味就亂按，而且按錯了。')}return}
 if(id===B.target){const k=B.revealed.length;const pts=Math.round(100*(B.pot-k)/B.pot*Math.min(2,1+.1*B.streak));B.score+=pts;B.streak++;
  sfx('sfx_combo',B.streak);sparks(...rel(btn),30,'#ffd36b');floatTxt(...rel(btn),'+'+pts,'good');shake(false);bResolve(true,pts,false)}
 else bWrong(btn,'證據已經夠了，但按錯方。')}
function bWrong(btn,why){B.hearts--;B.streak=0;sfx('sfx_boom');shake(true);smoke(...rel(btn));setChar('sad',true);banner('炸爐！');btn.disabled=true;bMsg(why+'爐壁少一格。');bHud();
 if(B.hearts<=0){B.locked=true;clearTimers();bShowEvidence(false);return bMatchEnd(false,'爐壁三格都裂了。')}}
function bRivalWins(){B.locked=true;B.streak=0;B.bossWins++;sfx('sfx_rival');shake(false);banner('關主搶先！');setChar('sad',true);bMsg('關主搶先按了。差味出現就要出手！');bAfter(false)}
function bResolve(win,pts,early){B.locked=true;if(win&&!early){B.meWins++;banner(B.streak>=3?'連勝 ×'+B.streak+'！':'搶到了！');setChar('cheer',true);bMsg(`搶到了！+${pts} 分（${B.meWins}：${B.bossWins}）。看下面黃框，就是能分家的那一味。`)}/* r3 F9：勝局也更新訊息列 */else if(early){B.streak=0;banner('猜的不算數');setChar('think',true)}bAfter(true)}
function bAfter(){clearTimers();document.querySelectorAll('#bChoices .btn').forEach(b=>b.disabled=true);SAVE.bStats.rounds++;bHud();bShowEvidence(true);
 if(B.meWins>=3)return later(()=>bMatchEnd(true),900);if(B.bossWins>=3)return later(()=>bMatchEnd(false,'關主先拿三局。'),900);
 $('bNext').classList.remove('hidden')}
function bShowEvidence(){const t=B.target,others=B.F.formulas.filter(x=>x!==t),seen=B.revealed.length;
 const keyH=FORM[t].need.filter(h=>others.some(o=>!bSet(o).has(norm(h))));
 B.order.forEach((h,k)=>{const e=$('ps'+k);if(!e)return;e.textContent=h;e.classList.add('on');if(yinOf(t).includes(h)){e.classList.add('yin');e.title=h+'：煎煮時另加（引子）'}if(k>=seen)e.classList.add('late');if(keyH.includes(h))e.classList.add('key')});
 const sub=others.filter(o=>[...bSet(o)].every(h=>bSet(t).has(h)));
 const isBase=others.some(o=>[...bSet(t)].every(h=>bSet(o).has(h)));
 let h=`<div class="card" style="margin:6px 0"><b>答案：${FORM[t].n}</b>${isBase?'<span class="tag blue">完整一首</span>':''}${RO_B(t)}<br>`;
 h+=isBase?`${FORM[t].n}是完整的一首方（效能：${FORM[t].eff}），不是「還沒加完」的半成品；要等全味入爐、確認沒有別的味，才能判定。`:`能分家的味：<b>${keyH.join('、')||'（只差原字）'}</b>（黃框）。`;
 h+='<div class="small" style="margin-top:4px">'+(seen<B.order.length?`你按的時候爐裡已落 ${seen} 格；虛線格是揭曉後才補上的。<br>`:'')+B.F.formulas.map(id=>`${FORM[id].n}${RO_B(id)}：${FORM[id].need.join('、')}（${FORM[id].need.length} 味）${yinOf(id).length?'<br>　'+yinTxt(id)+(id===t?'（淺綠格）':'')+'；本關取方書煎法對照，雙解散另列引子（L3 教學整理），不是分家線索':''}`).join('<br>')+(B.F.formulas.some(x=>yinOf(x).length)?'<br>臺灣中藥典第四版基準方 109 方表另註傳統製劑不加生薑、蔥白'+lchip('L1')+'；市售品要逐張讀證載。':'')+'</div></div>';   // G-fix2 必改 2：引子口徑標 L3，保留藥典例外與市售逐證界線
 $('bExplain').innerHTML=h}
function bMatchEnd(win,why){B.over=true;clearTimers();show('bres');showChar(true);
 const stars=!win?0:(B.hearts===3&&B.early===0?3:B.hearts>=2?2:1);
 if(win){SAVE.bStats.win++;SAVE.stars['B'+B.F.id]=Math.max(SAVE.stars['B'+B.F.id]||0,stars)}persist();
 post({type:'result',id:'B'+B.F.id,stars});
 sfx(win?'sfx_win':'sfx_lose');setChar(win?'cheer':'sad',true);banner(win?'擂台勝！':'再來一場');
 $('bresBody').innerHTML=`<h2>${win?'擂台勝！':'這場輸了'}　${B.F.name}</h2><div class="bigstars">${starsHtml()}</div>
 <div class="stats"><div>分數<b>${B.score}</b></div><div>局數<b>${B.meWins}:${B.bossWins}</b></div><div>猜的<b>${B.early}</b></div><div>爐壁<b>${B.hearts}</b></div></div>
 ${why?`<div class="explain bad">${why}</div>`:''}
 <div class="card" style="margin:6px 0">${treeHtml(B.F.formulas)}</div>
 ${mhSafeLines(B.F.formulas).length?`<div class="card mhcard" style="margin:6px 0"><b>含麻黃・完整提醒</b>${mhSafeHtml(B.F.formulas)}</div>`:''}
 ${B.F.note?`<div class="small">${B.F.note}</div>`:''}
 <div class="small">★ 贏　★★ 爐壁剩 2 格以上　★★★ 爐壁全滿而且一次都沒有用猜的</div>
 ${EMBED?'<div class="row" style="margin-top:10px"><button class="btn" id="bToC">接封籤櫃檯 ▶</button><button class="btn alt" id="bMap">回地圖</button></div>'
 :'<div class="row" style="margin-top:10px"><button class="btn" id="bAgain">再打一場</button><button class="btn alt" id="bToC">到櫃檯封籤 ▶</button><button class="btn alt" id="bBack">選擂台</button></div>'}`;
 animateStars(stars);
 if(EMBED){$('bMap').onclick=toMap;$('bToC').onclick=()=>cStart({pool:B.F.formulas,n:1,from:'B',src:'B'+B.F.id,wk:B.F.week});return}$('bAgain').onclick=()=>bStart(B.i);$('bBack').onclick=()=>bList();$('bToC').onclick=()=>cStart({pool:B.F.formulas,n:1,from:'B'})}
