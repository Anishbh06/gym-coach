'use strict';
const KEY='gymcoach.v1',GK='gymcoach.gkey',GC='gymcoach.gconsent',FK='gymcoach.fkey';
const $=s=>document.querySelector(s);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function theme(){const t=localStorage.getItem('gymcoach.theme')||'auto';const r=t==='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t;document.documentElement.dataset.theme=r;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=r==='light'?'#f3f5fa':'#07080c'}
function cycleTheme(){const o=['auto','dark','light'],c=localStorage.getItem('gymcoach.theme')||'auto';const n=o[(o.indexOf(c)+1)%3];localStorage.setItem('gymcoach.theme',n);theme();render();toast('Theme: '+n)}
theme();let S=load(),tab='today',draft=null,busy=false,rid=0;
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!s||s.v!==1)s={v:1,profile:null,targets:{...PLAN.targets},goals:[],workouts:[],food:[],body:[],steps:{}};return fix(s)}
function fix(s){s.water=s.water||{};s.pantry=s.pantry||[];s.budget=s.budget||200;s.area=s.area||'Kathriguppe, Bangalore';s.nope=s.nope&&s.nope.date===today()?s.nope:{date:today(),l:[]};s.energy=s.energy||{};s.swaps=s.swaps||{};s.chat=(s.chat||[]).filter(m=>!m.live).filter((m,i,a)=>!/^⚠️/.test(m.t)&&!(m.r==='u'&&a[i+1]&&/^⚠️/.test(a[i+1].t)));s.phase=s.phase||null;
  s.targets={...PLAN.targets,...(s.targets||{})};s.workouts=(s.workouts||[]).filter(w=>w&&Array.isArray(w.ex));return s}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
const daysTo=d=>Math.ceil((new Date(d+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
function weekStart(){const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)}
function gymDays(dt){const m=new Date(dt);m.setDate(m.getDate()-((m.getDay()+6)%7));const o=(PLAN.profile.gym_days_week||{})[ymd(m)];return o||PLAN.profile.gym_days||[]}
const weekSessions=()=>S.workouts.filter(w=>w.date>=weekStart()).length;
const gymCount=()=>S.workouts.filter(w=>w.type!=='H').length;
function curPhase(){if(S.phase)return PLAN.phases.find(p=>p.id===S.phase)||PLAN.phases[0];
  const wk=S.profile?Math.floor(-daysTo(S.profile.start_date)/7):0;return wk>=2?PLAN.phases[1]:PLAN.phases[0]}
const targetDays=()=>Math.max(curPhase().days,PLAN.profile.goal_days||0);
function nextWorkout(){const r=curPhase().rotation;const id=r[gymCount()%r.length];return {id,...PLAN.workouts[id]}}
const exName=n=>S.swaps[n]||n;
const info=n=>PLAN.info[n]||PLAN.info[Object.keys(S.swaps).find(k=>S.swaps[k]===n)]||null;
function lastEx(name){for(let i=S.workouts.length-1;i>=0;i--){const e=S.workouts[i].ex.find(x=>x.name===name);if(e)return e}return null}
function lastSets(name){const e=lastEx(name);return e?e.sets.filter(s=>+s.r>0).map(s=>setTxt(s,name)).join(', '):''}
function suggest(name,reps){const e=lastEx(name);if(!e)return '';if(timed(name))return 'Beat last time by a few '+(timed(name)==='sec'?'seconds':'minutes');const ss=e.sets.filter(s=>+s.r>0);if(!ss.length)return '';
  const top=+String(reps).split('-').pop(),low=+String(reps).split('-')[0],w=Math.max(...ss.map(s=>+s.w||0));
  if(w&&low&&ss.some(s=>+s.r<low-1))return 'Last time was too heavy - drop to '+Math.max(0,w-2.5)+' kg';
  if(top&&ss.every(s=>+s.r>=top))return w?'Try '+(w+2.5)+' kg today':'Add reps or a light weight';return w?'Same '+w+' kg - beat your reps':'Beat your reps'}
function sums(date){const f=S.food.filter(x=>x.date===date);return {kcal:f.reduce((a,x)=>a+x.kcal,0),p:f.reduce((a,x)=>a+x.p,0),n:f.length}}
function bar(v,max){return `<div class="bar"><i style="width:${Math.min(100,Math.round(v/max*100))}%"></i></div>`}
function ring(p,size,sw,col,main,sub){const r=(size-sw)/2,c=2*Math.PI*r,d=c*Math.max(0,Math.min(1,p)),h=size/2,id='g'+(++rid);
  const st=col==='g'?`url(#${id})`:col;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#818cf8"/></linearGradient></defs><circle cx="${h}" cy="${h}" r="${r}" fill="none" style="stroke:var(--ov2)" stroke-width="${sw}"/><circle class="v" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" style="--d:${d};--c:${c};stroke-dasharray:${d} ${c}"/></svg><div class="c"><b style="font-size:${Math.round(size/4.2)}px;line-height:1">${main}</b><span class="mut" style="font-size:10px">${sub}</span></div></div>`}
function streak(){const A=new Set([...S.workouts.map(w=>w.date),...S.food.map(f=>f.date),...Object.keys(S.steps),...Object.keys(S.water),...S.body.map(b=>b.date)]);
  let n=0;const d=new Date();if(!A.has(ymd(d)))d.setDate(d.getDate()-1);while(A.has(ymd(d))){n++;d.setDate(d.getDate()-1)}return n}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}
function burst(){const e=['🔥','💪','⚡','🏆','✨'];for(let i=0;i<26;i++){const s=document.createElement('span');s.className='conf';s.textContent=e[i%5];s.style.left=Math.random()*96+'vw';s.style.animationDelay=Math.random()*.5+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),2600)}}
let restT=null;
function startRest(sec){stopRest();const end=Date.now()+sec*1000;$('#rest').style.display='flex';
  const tick=()=>{const l=Math.ceil((end-Date.now())/1000);if(l<=0){stopRest();toast('Rest over - next set 💪');navigator.vibrate&&navigator.vibrate(300)}else $('#rt').textContent='Rest '+l+'s'};tick();restT=setInterval(tick,250)}
function stopRest(){clearInterval(restT);$('#rest').style.display='none'}
const encN=n=>encodeURIComponent(n);
const timed=n=>{const m=/\((sec|min)\)/.exec(n);return m?m[1]:''};
const score=s=>+s.w>0?+s.w*(1+(+s.r)/30):+s.r;
function setTxt(s,n){const u=timed(n);return u?s.r+' '+u:(+s.w>0?s.w+' kg × ':'BW × ')+s.r}
function exHist(n,ws){return (ws||S.workouts).map(w=>{const e=w.ex.find(x=>x.name===n);if(!e)return null;const ss=e.sets.filter(x=>+x.r>0);return ss.length?{date:w.date,sets:ss,top:ss.reduce((a,b)=>score(b)>score(a)?b:a)}:null}).filter(Boolean)}
function bestOf(n,ws){const h=exHist(n,ws);return h.length?h.reduce((a,b)=>score(b.top)>score(a.top)?b:a):null}
function loggedEx(){const o=[];S.workouts.forEach(w=>w.ex.forEach(e=>{if(!o.includes(e.name)&&e.sets.some(x=>+x.r>0))o.push(e.name)}));return o}
const BK='gymcoach.backup';
function backupDue(){if(S.workouts.length+S.food.length<5)return false;const l=localStorage.getItem(BK);return !l||daysTo(l)<=-7}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

/* ---------- exercise guide sheet ---------- */
function showEx(n){
  const i=info(n)||{},sel=n.replace(/ \((sec|min)\)/,'');
  const yt='https://www.youtube.com/results?search_query='+encodeURIComponent(sel+' proper form beginner gym');
  const d=document.createElement('div');d.className='sheet';d.onclick=e=>{if(e.target===d)d.remove()};
  const st=startTxt(n);
  d.innerHTML=`<div><div class="row" style="align-items:flex-start"><div><div class="eyebrow">how to</div><div style="font-size:21px;font-weight:800;letter-spacing:-.02em">${esc(n)}</div></div><button class="sec sm fix" onclick="this.closest('.sheet').remove()">✕</button></div>
  ${i.m?`<div class="mut" style="margin:8px 0 4px">🏋️ ${esc(i.m)}</div>`:''}
  ${st?`<div class="pill" style="margin:6px 0 4px;white-space:normal">⚖️ Start: ${esc(st)}</div>`:''}
  ${i.s?`<div class="eyebrow" style="margin:16px 0 8px">steps</div><div>${i.s.map((x,k)=>`<div style="display:flex;gap:12px;margin:0 0 10px"><b class="grad mono" style="flex:0 0 18px">${k+1}</b><span>${esc(x)}</span></div>`).join('')}</div>`:'<div class="mut">No guide saved - tap the video link.</div>'}
  ${i.t?`<div style="margin:6px 0;padding:10px 12px;border-radius:12px;background:rgba(45,212,191,.08)">💡 ${esc(i.t)}</div>`:''}
  <details style="margin-top:12px"><summary class="mut">⚖️ How do I pick the weight? ▾</summary><div style="margin-top:8px">${PLAN.findWeight.map((x,k)=>`<div style="margin:6px 0">${k+1}. ${esc(x)}</div>`).join('')}</div></details>
  ${i.alt&&i.alt!=='-'?`<details style="margin-top:8px"><summary class="mut">Too hard or machine busy? ▾</summary><div style="margin-top:8px">Try: <b>${esc(i.alt)}</b></div></details>`:''}
  <a href="${yt}" target="_blank" rel="noopener"><button class="full" style="margin-top:16px">▶ Watch a demo</button></a></div>`;
  document.body.appendChild(d);
}

/* ---------- today ---------- */
const QUOTES=['Show up. The plan does the rest.','A bad session beats a skipped one.','One session away from momentum.','Protein first, everything else second.','Small and daily beats big and rare.','Missed the gym? Home 20 min. Never zero.','Your future self is watching.','Walk after meals. Easy win.'];
function setEnergy(v){S.energy[today()]=v;save();render()}
function sessionFor(w){
  let ex=w.ex.map(e=>[exName(e[0]),e[1],e[2],e[0]]);const en=S.energy[today()];
  if(en==='low'){ex=ex.slice(0,4).map(e=>[e[0],Math.min(e[1],2),e[2],e[3]])}
  return {ex,light:en==='low'}}
function viewToday(){
  const ws=weekSessions(),t=S.targets,f=sums(today()),nw=nextWorkout(),ph=curPhase(),h=new Date().getHours(),en=S.energy[today()];
  const hi=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  const up=S.goals.filter(g=>daysTo(g.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
  const g=up[0],left=g?daysTo(g.date):null;let prog=0;
  if(g){const tot=(new Date(g.date)-new Date(S.profile.start_date))/864e5;prog=tot>0?1-left/tot:1}
  const water=S.water[today()]||0,wT=Math.round(t.water_l*4),steps=S.steps[today()]||0,td=targetDays();
  const doneToday=S.workouts.some(w=>w.date===today()),sess=sessionFor(nw),q=QUOTES[Math.floor(Date.now()/864e5)%QUOTES.length];
  const eb=(v,l)=>`<button class="${en===v?'':'sec'}" onclick="setEnergy('${v}')" style="min-height:44px;padding:0 8px;animation:none">${l}</button>`;
  return `<div><div class="row"><div class="eyebrow">// ${hi}</div><div class="fix" style="display:flex;gap:6px"><a class="sec sm" href="${HOME}" style="animation:none;min-height:34px;display:inline-flex;align-items:center;padding:0 12px;border-radius:10px;text-decoration:none;color:inherit;border:1px solid var(--ov)">⌂ Home</a><button class="sec sm" style="animation:none;min-height:34px" onclick="cycleTheme()">🌓 ${localStorage.getItem('gymcoach.theme')||'auto'}</button></div></div><h1>Let's get <span class="grad">1% better</span></h1><div class="term">${esc(q)}</div></div>
  <div class="card hero"><div class="row"><div style="flex:1.2">${g?`<div class="eyebrow">${esc(g.name)}</div><div class="big grad">${left}</div><div style="font-weight:600;margin-bottom:12px">days to go</div>${bar(prog,1)}`:'<div class="mut">Add a goal date in the Review tab</div>'}
  <div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap"><span class="pill">🔥 ${streak()} day streak</span><span class="pill">${esc(ph.name)}</span></div></div>
  <div style="flex:.9;text-align:center">${ring(ws/td,112,10,'g',ws+'/'+td,'this week')}</div></div>
  ${weekStrip()}<div class="mut" style="margin-top:10px">${ws>=targetDays()?'Goal of '+targetDays()+' hit 🏆 - great week.':ws>=PLAN.profile.min_days?'Minimum '+PLAN.profile.min_days+' done ✅ - 1 more any day = goal of '+targetDays()+'.':ws+' of '+PLAN.profile.min_days+' minimum · goal '+targetDays()+' this week.'}</div></div>
  ${backupDue()?`<div class="card" style="border-color:var(--ora)"><div class="row"><div><b>Back up your data</b><div class="mut">Everything lives only in this browser. Clearing it deletes your history.</div></div><button class="sm fix" onclick="exportData()">Back up</button></div></div>`:''}
  <div class="card"><div class="row"><div><div class="eyebrow">${doneToday?'done today ✅':'up next'} · ${esc(ph.label)}</div><div style="font-size:22px;font-weight:800;letter-spacing:-.02em">${esc(nw.name)}${sess.light?' <span class="pill">light</span>':''}</div></div><div class="fix mut mono">~${sess.light?25:ph.id===1?35:45} min</div></div>
  <div class="row" style="gap:6px;margin:12px 0 4px"><span class="mut fix" style="font-size:13px">Energy</span>${eb('low','😴 Low')}${eb('ok','😐 OK')}${eb('high','⚡ Great')}</div>
  ${en==='low'?'<div class="mut">Light mode on: fewer exercises, max 2 sets, lighter weights. A short session still counts.</div>':''}
  <button class="full" style="margin-top:10px" onclick="startWorkout('${nw.id}')">💪 Start gym session</button><div class="sp"></div>
  <button class="sec full" onclick="startWorkout('H')">🏠 Can't go - Home 20 min</button>
  <details style="margin-top:12px"><summary class="mut">See exercises (${sess.ex.length}) ▾</summary><div style="margin:6px 0">${sess.ex.map(e=>`<div class="ex"><b>${esc(e[0])}</b> ${e[1]}×${e[2]}<span style="flex:1"></span><span class="pill" style="padding:2px 10px">${kgTag(e[0])}</span><button class="sm sec" style="min-height:28px;padding:0 10px" onclick="showEx(decodeURIComponent('${encN(e[0])}'))">how?</button></div>`).join('')}</div>
  <div class="mut">Effort: ${esc(ph.effort)}</div></details></div>
  ${S.workouts.length<2?`<details class="card"><summary><b>📘 First time at the gym? Read this</b> <span class="mut">▾</span></summary><ul style="padding-left:18px;margin:8px 0 0">${PLAN.day1.map(x=>`<li style="margin:6px 0">${esc(x)}</li>`).join('')}</ul></details>`:''}
  <div class="grid2">
  <div class="card tile"><span class="lab">Protein</span>${ring(f.p/t.protein,84,8,'g',f.p,'/'+t.protein+'g')}<button class="sm sec" onclick="go('food')">Log food</button></div>
  <div class="card tile"><span class="lab">Calories</span>${ring(f.kcal/t.kcal,84,8,f.kcal>t.kcal?'#fb923c':'g',f.kcal,'/'+t.kcal)}<span class="mut">${Math.max(0,t.kcal-f.kcal)} left</span></div>
  <div class="card tile" style="grid-column:span 2"><span class="lab">Water</span>${ring(water/wT,84,8,'g',water,'/'+wT+' 🥛')}<div class="row" style="width:100%"><button class="sm sec" onclick="addWater(-1)">−</button><button class="sm" onclick="addWater(1)">+1</button></div></div></div>`;
}
function weekStrip(){const W=new Set(S.workouts.map(w=>w.date)),d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));let h='';
  const G=gymDays(new Date(d));
  for(const L of 'MTWTFSS'){const k=ymd(d),on=W.has(k),t=k===today(),pl=!on&&G.includes(d.getDay());h+=`<div style="text-align:center;flex:1"><div class="mut mono" style="font-size:10px">${L}</div><div style="margin-top:4px;height:30px;border-radius:10px;display:grid;place-items:center;background:${on?'linear-gradient(135deg,#2dd4bf,#818cf8)':'var(--ov)'};${t?'outline:2px solid var(--a);':pl?'outline:1px dashed var(--a);':''}color:${on?'#07080c':'inherit'};font-weight:800">${on?'✓':pl?'🏋':''}</div></div>`;d.setDate(d.getDate()+1)}
  return `<div class="row" style="gap:6px;margin-top:14px">${h}</div><div class="mut" style="margin-top:8px">${gymDayMsg()}</div>`}
function gymDayMsg(){const N=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],d=new Date();if(!gymDays(d).length)return '';
  if(gymDays(d).includes(d.getDay()))return S.workouts.some(w=>w.date===today())?'Gym day done ✅':'🏋 Gym day today - any time works, even 20 min counts.';
  for(let i=1;i<14;i++){d.setDate(d.getDate()+1);if(gymDays(d).includes(d.getDay()))return 'Next gym day: '+N[d.getDay()]+' '+d.getDate()+', any time.'}return ''}
function saveSteps(){const el=$('#steps');if(el.value!==''&&+el.value>=0){S.steps[today()]=+el.value;save();render()}}
function addWater(n){S.water[today()]=Math.max(0,(S.water[today()]||0)+n);save();render()}

/* ---------- workout ---------- */
function startKg(n){const e=lastEx(n);if(e){const ws=e.sets.map(s=>+s.w||0);const m=Math.max(...ws);if(m>0){const tx=suggest(n,(PLAN.workouts[Object.keys(PLAN.workouts).find(k=>PLAN.workouts[k].ex.some(x=>x[0]===n))]||{ex:[]}).ex.find(x=>x[0]===n)?.[2]||'10-12');const mm=tx.match(/(?:drop to|Try) ([\d.]+) kg/);return String(mm?+mm[1]:m)}}
  const s=PLAN.start[n]||PLAN.start[Object.keys(S.swaps).find(k=>S.swaps[k]===n)];return s&&s[0]?String(s[0]):''}
function kgTag(n){const k=startKg(n);return k?k+' kg':PLAN.start[n]&&/Assist/i.test(PLAN.start[n][1])?'assist':'bodyweight'}
function startTxt(n){const s=PLAN.start[n]||PLAN.start[Object.keys(S.swaps).find(k=>S.swaps[k]===n)];return s?s[1]:''}
function startWorkout(id){
  const w=PLAN.workouts[id],sess=sessionFor(w);
  draft={id,name:w.name,light:sess.light,note:w.note||'',ex:sess.ex.map(e=>({name:e[0],target:e[1]+' × '+e[2],reps:e[2],sets:Array.from({length:e[1]},()=>({w:timed(e[0])?'':startKg(e[0]),r:'',done:false}))}))};
  tab='workout';render();window.scrollTo(0,0);
}
function viewWorkout(){
  if(!draft)return viewToday();const ph=curPhase();
  return `<div class="stick"><div class="row"><div><div style="font-size:20px;font-weight:800;letter-spacing:-.02em">${esc(draft.name)}</div><div class="mut mono" id="wp"></div></div><button class="sec sm fix" onclick="draft=null;stopRest();go('today')">✕</button></div><div class="bar" style="margin-top:8px"><i id="wb" style="width:0"></i></div></div>
  <div class="mut">${esc(draft.note)} ${draft.id==='H'?'':'Effort: '+esc(ph.effort)+'.'} Enter kg and reps, tick the set, rest starts. Tap <b>how?</b> if you're unsure about a machine.</div>`+
  `<details class="card"><summary><b>🔥 Warm-up (5 min)</b></summary><ul style="padding-left:18px;margin:8px 0 0">${PLAN.warmup.map(x=>`<li style="margin:5px 0">${esc(x)}</li>`).join('')}</ul></details>`+
  draft.ex.map((e,i)=>{const inf=info(e.name),sg=suggest(e.name,e.reps),st=startTxt(e.name);return `<div class="card"><div class="row" style="align-items:flex-start"><div><div style="font-weight:700;font-size:17px">${esc(e.name)}</div><div class="mut mono">${e.target}</div></div><button class="sm sec fix" onclick="showEx(decodeURIComponent('${encN(e.name)}'))">how?</button></div>
  ${inf&&inf.m?`<div class="mut" style="margin-top:6px">🏋️ ${esc(inf.m.split(' - ')[0])}</div>`:''}${st&&!lastEx(e.name)?`<div style="margin-top:6px"><span class="pill" style="white-space:normal">⚖️ Start: ${esc(st)}</span></div>`:''}${sg?`<div style="margin-top:6px"><span class="pill">🎯 ${esc(sg)}</span></div>`:''}${lastSets(e.name)?`<div class="mut" style="margin-top:4px">Last: ${esc(lastSets(e.name))}${bestOf(e.name)?' · Best: '+esc(setTxt(bestOf(e.name).top,e.name)):''}</div>`:''}
  <div style="margin-top:8px">${e.sets.map((s,j)=>`<div class="set${timed(e.name)?' t':''}"><span class="mut mono">${j+1}</span>${timed(e.name)?'':`<input type="number" inputmode="decimal" placeholder="kg" value="${s.w}" oninput="draft.ex[${i}].sets[${j}].w=this.value">`}<input type="number" inputmode="numeric" placeholder="${timed(e.name)||'reps'}" value="${s.r}" oninput="draft.ex[${i}].sets[${j}].r=this.value"><button class="tick ${s.done?'on':''}" onclick="tickSet(${i},${j},this)">✓</button></div>`).join('')}</div></div>`}).join('')+
  `<details class="card"><summary><b>🧘 Cool-down</b></summary><ul style="padding-left:18px;margin:8px 0 0">${PLAN.cooldown.map(x=>`<li style="margin:5px 0">${esc(x)}</li>`).join('')}</ul></details><button class="full" onclick="finishWorkout()">Finish &amp; save 🏁</button><div style="height:100px"></div>`;
}
function updWo(){if(!draft)return;let d=0,t=0;draft.ex.forEach(e=>e.sets.forEach(s=>{t++;if(s.done)d++}));const p=$('#wp');if(p){p.textContent=d+' / '+t+' sets';$('#wb').style.width=(t?d/t*100:0)+'%'}}
function tickSet(i,j,el){const s=draft.ex[i].sets[j];s.done=!s.done;el.classList.toggle('on',s.done);if(s.done)startRest(draft.id==='H'?45:90);updWo()}
function finishWorkout(){
  const ex=draft.ex.map(e=>({name:e.name,sets:e.sets.map(s=>({w:s.w,r:s.r}))}));
  if(!draft.ex.some(e=>e.sets.some(s=>s.done||s.r))&&!confirm('Nothing entered. Save as done anyway?'))return;
  const prs=ex.filter(e=>{const b=bestOf(e.name),n=bestOf(e.name,[{ex:[e]}]);return b&&n&&score(n.top)>score(b.top)}).map(e=>e.name);
  S.workouts.push({date:today(),type:draft.id,name:draft.name,light:draft.light,ex,prs});save();draft=null;stopRest();go('today');
  burst();toast(prs.length?'🏆 New best: '+prs.slice(0,2).join(', ')+(prs.length>2?' +'+(prs.length-2):''):'Session saved 🔥 '+weekSessions()+'/'+targetDays()+' this week');
}

/* ---------- food ---------- */
function mealSlot(){const h=new Date().getHours();return h<11?'breakfast':h<15?'lunch':h<18?'snack':'dinner'}
function viewFood(){
  const f=S.food.filter(x=>x.date===today()),t=sums(today()),T=S.targets,left=Math.max(0,T.protein-t.p),slot=mealSlot();
  const tip=left>=40?'Need '+left+' g more: chicken breast (46 g) or paneer + whey.':left>0?'Need '+left+' g more: whey (24 g), 3 eggs (18 g) or curd (6 g).':'Protein target hit 🎯';
  return `<div class="eyebrow">// fuel</div><h2>Food</h2><div class="card hero"><div class="row" style="justify-content:space-around">
  <div style="text-align:center">${ring(t.p/T.protein,112,10,'g',t.p,'of '+T.protein+' g')}<div class="mut" style="margin-top:6px">PROTEIN</div></div>
  <div style="text-align:center">${ring(t.kcal/T.kcal,112,10,t.kcal>T.kcal?'#fb923c':'g',t.kcal,'of '+T.kcal)}<div class="mut" style="margin-top:6px">CALORIES</div></div></div>
  <div style="margin-top:12px;font-weight:600">${t.n?'':tip}</div>${restCard(t,T,f)}</div>
  ${dietCard(slot)}
  <h3>Eaten today</h3><div class="card">${f.map(x=>`<div class="row" style="padding:6px 0"><span>${esc(x.name)}<br><span class="mut">${x.kcal} kcal · ${x.p} g protein</span></span><button class="sm sec fix" onclick="delFood(${S.food.indexOf(x)})">✕</button></div>`).join('')||'<div class="mut">Nothing logged yet - tap a food below.</div>'}</div>
  ${pantryCard()}
  ${mealCard()}
  <h3>Quick add</h3>${(()=>{const c=(x,i)=>`<button onclick="addFood(${i})">${esc(x[0])} <span class="mut">${x[2]}g</span></button>`,A=PLAN.foods.map(c);return `<div class="chips">${A.slice(0,8).join('')}</div>${A.length>8?`<details style="margin-top:10px"><summary class="mut">More foods (${A.length-8}) ▾</summary><div class="chips" style="margin-top:8px">${A.slice(8).join('')}</div></details>`:''}`})()}
  <h3>Custom</h3><div class="card"><input id="fn" placeholder="What did you eat?"><div class="row" style="margin-top:8px"><input id="fk" type="number" inputmode="numeric" placeholder="kcal"><input id="fp" type="number" inputmode="numeric" placeholder="protein g"></div>
  <button class="full" style="margin-top:10px" onclick="addCustom()">Add</button></div><div class="mut">Numbers are rough estimates - close is good enough.</div>`;
}
/* ---------- rest of today: what went wrong + what to eat next (rule-based, offline) ---------- */
/* name, kcal, protein g, approx ₹ (Bangalore 2026, rough), pantry key or '' for order-only */
const SUG=[['Boiled eggs x2',156,12,14,'eggs'],['Soya chunks 50g cooked',170,26,12,'soya'],['Curd 1 cup',100,6,15,'curd'],['Milk 250ml',150,8,15,'milk'],
 ['Whey 1 scoop',120,24,75,'whey'],['Roasted chana 40g',150,8,8,'chana'],['Peanuts 30g',170,7,5,'peanuts'],['Paneer 100g',265,18,45,'paneer'],
 ['Bread 2 slices',140,5,8,'bread'],['Banana',105,1,8,'banana'],
 ['Chicken kabab half plate',350,30,150,''],['Tandoori chicken half',400,45,200,''],['Egg bhurji + 2 roti',450,22,110,''],['Grilled chicken + salad',350,40,200,''],['Chicken curry + 2 roti',550,30,180,'']];
const PANTRY=[...new Set(SUG.map(x=>x[4]).filter(Boolean))];
function pickSug(pl,kl,maxN,budget=S.budget){const has=new Set(S.pantry),no=new Set(S.nope.l),cand=SUG.map((x,i)=>({i,x,src:x[4]?(has.has(x[4])?'have':'buy'):'order'})).filter(c=>!no.has(c.x[0])&&c.x[2]>=5);
  const rank={have:0,buy:1,order:2};cand.sort((a,b)=>rank[a.src]-rank[b.src]||b.x[2]/b.x[1]-a.x[2]/a.x[1]);
  const out=[];let p=0,k=0,rs=0;for(const c of cand){if(p>=pl||out.length>=maxN)break;const cost=c.src==='have'?0:c.x[3];if(k+c.x[1]>kl||rs+cost>budget)continue;out.push(c);p+=c.x[2];k+=c.x[1];rs+=cost}
  return {out,p,k,rs}}
function mainMeal(kl){const no=new Set(S.nope.l),c=SUG.map((x,i)=>({i,x,src:'order'})).filter(c=>!c.x[4]&&!no.has(c.x[0])&&c.x[3]<=S.budget&&c.x[1]<=kl).sort((a,b)=>b.x[2]-a.x[2]||a.x[3]-b.x[3]);return c[0]||null}
function sugChips(r){return `<div class="chips" style="margin-top:6px">${r.out.map(c=>`<span style="display:inline-flex;gap:2px"><button class="sm" onclick="addSug(${c.i})">+ ${esc(c.x[0])} · ${c.x[1]} kcal · ${c.x[2]} g · ${c.src==='have'?'have':'~₹'+c.x[3]}</button><button class="sm" aria-label="not available" onclick="nope(${c.i})">✕</button></span>`).join('')}</div>${(()=>{const t=sums(today()),T=S.targets,p=r.out.reduce((a,c)=>a+c.x[2],0),k=r.out.reduce((a,c)=>a+c.x[1],0);return r.out.length?`<div style="margin-top:6px">Eat ${r.out.length>1?'all':'it'} (+${p} g, +${k} kcal) → <b>${t.p+p}/${T.protein} g protein · ${t.kcal+k}/${T.kcal} kcal</b></div>`:''})()}<div class="mut" style="margin-top:4px">Tap to log · ✕ = don't have it, show another · prices approx</div>`}
function addSug(i){const x=SUG[i];S.food.push({date:today(),name:x[0],kcal:x[1],p:x[2]});save();render();toast('Logged ✓')}
function nope(i){S.nope.l.push(SUG[i][0]);save();render()}
function togPantry(k){const i=S.pantry.indexOf(k);i<0?S.pantry.push(k):S.pantry.splice(i,1);save();render()}
let pantryOpen=false;
function pantryCard(){return `<details class="card" ${pantryOpen?'open':''} ontoggle="pantryOpen=this.open"><summary><b>🏠 What I have · budget ₹${S.budget}/meal</b></summary><div class="mut" style="margin:8px 0">Tap what's at home - suggestions use these first.</div>
  <div class="chips">${PANTRY.map(k=>`<button onclick="togPantry('${k}')" style="${S.pantry.includes(k)?'background:var(--grad);color:#04120f;border-color:transparent':''}">${S.pantry.includes(k)?'✓ ':''}${k}</button>`).join('')}</div>
  <div class="row" style="margin-top:10px"><input type="number" inputmode="numeric" value="${S.budget}" onchange="S.budget=Math.max(30,Math.min(1000,+this.value||200));save();render()" aria-label="budget per meal"><input value="${esc(S.area)}" onchange="S.area=this.value.trim().slice(0,60)||S.area;save()" aria-label="area"></div><div class="mut" style="margin-top:4px">₹ per meal · your area (for order ideas)</div>
  ${S.nope.l.length?`<button class="sec sm" style="margin-top:8px;animation:none" onclick="S.nope.l=[];save();render()">Show skipped items again</button>`:''}</details>`}
/* order nearby: Firecrawl search snippets (not scraping Swiggy/Zomato) + Gemini picks within budget */
let ord={busy:false,res:null,err:''};
async function findOrder(){if(ord.busy)return;const t=sums(today()),T=S.targets,kl=Math.max(250,T.kcal-t.kcal),pl=Math.max(0,T.protein-t.p);ord={busy:true,res:null,err:''};render();let hits=[],warn='';
  try{if(localStorage.getItem(FK)){try{hits=await fcSearch('high protein chicken egg dishes '+S.area+' restaurant menu price')}catch(e){warn=e.message+'. '}}
    const sys=`You suggest food to ORDER (Swiggy/Zomato or walk-in) for a man in ${S.area}, India, on a fat-loss + muscle plan. Pick 3 options, each a single meal under ₹${S.budget} total, fitting about ${kl} kcal or less, with as much protein as possible (grilled/tandoori/kabab/egg over fried and creamy). Prefer real places from the search results; if none fit, suggest common dishes sold nearby and set place to "any local shop". Prices and nutrition are estimates. Reply ONLY JSON: {"options":[{"dish":"<dish + portion>","place":"<restaurant>","price":<int rupees>,"kcal":<int>,"protein_g":<int>}],"note":"<one short line>"}`;
    const u='Need today: about '+kl+' kcal left, '+pl+' g protein left. Budget ₹'+S.budget+'.'+(hits.length?'\nSearch results:\n'+hits.map(h=>h.url+'\n'+h.text).join('\n'):'');
    const a=await gem(sys,[{role:'user',parts:[{text:u}]}],{maxOutputTokens:2048,responseMimeType:'application/json'},20000);
    const m=String(a).match(/\{[\s\S]*\}/);if(!m)throw new Error('Could not read the suggestions - try again');const j=JSON.parse(m[0]);
    const o=(Array.isArray(j.options)?j.options:[]).slice(0,3).map(x=>({dish:String(x.dish||'').slice(0,60),place:String(x.place||'').slice(0,40),price:Math.max(0,Math.min(5000,Math.round(+x.price||0))),kcal:Math.max(0,Math.min(3000,Math.round(+x.kcal||0))),p:Math.max(0,Math.min(200,Math.round(+x.protein_g||0)))})).filter(x=>x.dish);
    if(!o.length)throw new Error('No options found - try again');ord.res={o,note:warn+String(j.note||'').slice(0,160)}}catch(e){ord.err=warn+e.message}
  ord.busy=false;render()}
function ordCard(){if(!localStorage.getItem(GK))return '';const r=ord.res;
  return `<button class="sec sm" style="margin-top:10px;animation:none" onclick="findOrder()" ${ord.busy?'disabled':''}>${ord.busy?'Searching nearby...':'Find food to order under ₹'+S.budget}</button>
  ${ord.err?`<div style="margin-top:6px;color:#fb923c">${esc(ord.err)}</div>`:''}
  ${r?`<div style="margin-top:8px">${r.o.map((x,i)=>`<div class="row" style="padding:6px 0;border-bottom:1px dashed var(--bd)"><span>${esc(x.dish)}<br><span class="mut">${esc(x.place)} · ~₹${x.price} · ${x.kcal} kcal · ${x.p} g</span></span><button class="sm sec fix" onclick="ateOrd(${i})">+ Ate it</button></div>`).join('')}<div class="mut" style="margin-top:4px">${esc(r.note)} Prices approx - check in the app.</div></div>`:''}`}
function ateOrd(i){const x=ord.res&&ord.res.o[i];if(!x)return;S.food.push({date:today(),name:(x.dish+(x.place&&!/any local/i.test(x.place)?' ('+x.place+')':'')).slice(0,60),kcal:x.kcal,p:x.p});ord.res=null;save();render();toast('Logged ✓')}
function slotsLeft(){const h=new Date().getHours();return ['breakfast','lunch','snack','dinner'].filter((x,i)=>h<[11,15,18,22][i])}
function restCard(t,T,f){const kl=T.kcal-t.kcal,pl=T.protein-t.p,left=slotsLeft(),late=!left.length,L=[];
  const big=f.slice().sort((a,b)=>b.kcal-a.kcal)[0],weak=f.filter(x=>x.kcal>=400&&x.p/x.kcal<0.05);
  if(kl<-150){L.push(`<b>Over by ${-kl} kcal.</b> Biggest: ${esc(big.name)} (${big.kcal} kcal, ${Math.round(big.kcal/t.kcal*100)}% of today).`);
    if(!late){const r=pickSug(Math.max(pl,20),350,2);L.push('Next meal: lean protein + salad/veg only. Skip rice/roti tonight.'+(r.out.length?sugChips(r):''))}
    L.push('Walk 30 min today (~120-150 kcal). Drink water.');
    L.push('Tomorrow: eat your normal plan. Don\'t skip meals or starve - one high day doesn\'t undo the week.')}
  else if(kl<=150&&pl<=10)L.push('<b>On target today 🎯</b> Nothing more needed.');
  else if(late)L.push(`<b>${pl>0?pl+' g protein':''}${pl>0&&kl>0?' and ':''}${kl>0?kl+' kcal':''} short.</b> Late now - if hungry, a light protein snack. Small misses are fine.`+(()=>{const r=pickSug(Math.max(pl,10),Math.max(150,Math.min(kl,300)),2);return r.out.length?sugChips(r):''})());
  else{L.push(`<b>Left: ${Math.max(0,kl)} kcal · ${Math.max(0,pl)} g protein</b> · meals left: ${left.join(', ')}`);
    if(pl>10){const mm=pl>35&&left.some(x=>x==='lunch'||x==='dinner')?mainMeal(kl-150):null,mp=mm?mm.x[2]:0,mk=mm?mm.x[1]:0;
      if(mm)L.push(`Main meal (${left.includes('lunch')?'lunch':'dinner'}): +${mp} g, ${mk} kcal, ~₹${mm.x[3]}`+sugChips({out:[mm]}));
      const r=pickSug(pl-mp,Math.max(0,kl-mk),3,S.budget*Math.max(1,left.length-(mm?1:0)));
      if(r.out.length&&pl-mp>5)L.push(`${mm?'Snacks to top up':'To hit protein'} (+${r.p} g, ${r.k} kcal${r.rs?', ~₹'+r.rs:''}):`+sugChips(r));
      const gap=pl-mp-(pl-mp>5?r.p:0),kcalLeft=kl-mk-r.k;
      if(gap>10)L.push(kcalLeft>250?`Still ~${gap} g protein short - make your other meal chicken/eggs too, or tap Find food to order.`:`Can't fully close ${gap} g protein within calories - eggs and soya chunks give the most protein per ₹ and per calorie.`);
      else if(kcalLeft>250)L.push(`~${kcalLeft} kcal spare after that - 1-2 roti or rice with meals is fine.`)}
    else L.push('Protein done ✓. Rest is optional - roti, fruit or curd if hungry.')}
  if(!L.some(x=>x.includes('class="chips"'))&&!(kl<=150&&pl<=10)){const sv=S.nope.l;S.nope.l=[];const r=pickSug(Math.max(pl,15),Math.max(kl,200),3,Math.max(S.budget,200)*2);S.nope.l=sv;
    if(r.out.length)L.push(`<b>What you can eat now</b> (+${r.p} g protein, +${r.k} kcal${r.rs?', ~₹'+r.rs:''}):`+sugChips(r))}
  if(weak.length)L.push(`<span class="mut">Low protein for its size: ${weak.map(x=>esc(x.name)).join(', ')}. Next time half the rice/fried part, add chicken/eggs.</span>`);
  return `<div class="eyebrow" style="margin-top:14px">rest of today</div>${L.map(x=>`<div style="margin-top:8px">${x}</div>`).join('')}${late||kl<-150?'':ordCard()}${localStorage.getItem(GK)?`<button class="sec sm" style="margin-top:10px;animation:none" onclick="reviewDay()">Review my day with coach</button>`:''}`}
function reviewDay(){go('chat');setTimeout(()=>{const el=$('#ci');if(el){el.value='Review my food today: what did I do wrong, and what should I eat for the rest of the day to hit my calories and protein?';sendChat()}},50)}
/* ---------- describe a meal (Gemini estimate + optional Firecrawl lookup) ---------- */
let meal={t:'',w:'',busy:false,res:null,err:'',stage:''};
async function tfetch(u,o,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{return await fetch(u,{...o,signal:c.signal})}catch(e){throw new Error(e.name==='AbortError'?'timeout':'No internet connection.')}finally{clearTimeout(t)}}
function mealCard(){
  if(!localStorage.getItem(GK))return `<h3>Describe a meal</h3><div class="card"><div class="mut">Type what you ate in plain words and get calories + protein. Needs the free Gemini key first.</div><button class="sec" style="margin-top:8px;animation:none" onclick="go('chat')">Set up Gemini key</button></div>`;
  const r=meal.res,fk=!!localStorage.getItem(FK);
  return `<h3>Describe a meal</h3><div class="card"><textarea id="md" rows="2" placeholder="e.g. 2 rotis, 1 bowl chicken curry, small salad" oninput="meal.t=this.value">${esc(meal.t)}</textarea>
  <input id="mw" style="margin-top:8px" placeholder="Where from? (optional, e.g. KFC, mom, Behrouz)" value="${esc(meal.w)}" oninput="meal.w=this.value">
  <button class="full" style="margin-top:10px" onclick="estimateMeal()" ${meal.busy?'disabled':''}>${meal.busy?esc(meal.stage||'Estimating...'):'Estimate'}</button>
  ${!fk?'<div class="mut" style="margin-top:6px">Tip: add a Firecrawl key in Review to look up restaurant nutrition pages.</div>':''}
  ${meal.err?`<div style="margin-top:8px;color:#fb923c">${esc(meal.err)}</div>`:''}
  ${r?`<div style="margin-top:12px">${r.items.map((x,i)=>`<div style="padding:6px 0;border-bottom:1px dashed var(--bd)"><input value="${esc(x.name)}" onchange="meal.res.items[${i}].name=this.value"><div class="row" style="margin-top:6px"><input type="number" inputmode="numeric" value="${x.kcal}" onchange="meal.res.items[${i}].kcal=+this.value||0" aria-label="kcal"><input type="number" inputmode="numeric" value="${x.p}" onchange="meal.res.items[${i}].p=+this.value||0" aria-label="protein g"><button class="sm sec fix" onclick="meal.res.items.splice(${i},1);render()">✕</button></div></div>`).join('')}
  <div class="mut mono" style="margin:8px 0">Total ≈ ${r.items.reduce((a,x)=>a+(+x.kcal||0),0)} kcal · ${r.items.reduce((a,x)=>a+(+x.p||0),0)} g protein · ${r.items.reduce((a,x)=>a+(+x.c||0),0)} g carbs · ${r.items.reduce((a,x)=>a+(+x.f||0),0)} g fat · ${r.src.length?'from restaurant info':'AI estimate'}</div>
  ${r.verdict?`<div style="margin:6px 0;font-weight:600">${esc(r.verdict)}</div>`:''}${r.note?`<div class="mut">${esc(r.note)}</div>`:''}${r.src.length?`<div class="mut" style="margin-top:4px">Source: ${r.src.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener" style="color:var(--a)">${esc(u.split("/")[2]||u)}</a>`).join(', ')}</div>`:''}
  <div class="mut" style="margin-top:4px">Check the numbers - fix any that look off, then add.</div>
  <div class="row" style="margin-top:8px"><button onclick="addMeal()" ${r.items.length?'':'disabled'}>Add all</button><button class="sec" onclick="meal.res=null;render()" style="animation:none">Discard</button></div></div>`:''}</div>`}
async function fcSearch(q){
  let r;try{r=await tfetch('https://api.firecrawl.dev/v2/search',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+localStorage.getItem(FK)},body:JSON.stringify({query:q,limit:5})},15000)}catch(e){throw new Error(e.message==='timeout'?'Restaurant lookup too slow':e.message)}
  if(r.status===401||r.status===403)throw new Error('Firecrawl rejected the key');if(r.status===402)throw new Error('Firecrawl credits used up');if(!r.ok)throw new Error('Firecrawl error '+r.status);
  const j=await r.json(),w=(j.data&&(j.data.web||j.data))||[];return (Array.isArray(w)?w:[]).filter(x=>x&&x.url).map(x=>({url:x.url,text:((x.title||'')+' - '+(x.description||x.markdown||'')).slice(0,700)}))}
function parseMeal(t){const m=String(t).match(/\{[\s\S]*\}/);if(!m)throw new Error('Could not read the estimate - try again');const j=JSON.parse(m[0]);
  const items=(Array.isArray(j.items)?j.items:[]).map(x=>({name:String(x.name||'Food').slice(0,60),kcal:Math.max(0,Math.min(3000,Math.round(+x.kcal||0))),p:Math.max(0,Math.min(200,Math.round(+x.protein_g||+x.p||0))),f:Math.max(0,Math.min(300,Math.round(+x.fat_g||0))),c:Math.max(0,Math.min(500,Math.round(+x.carbs_g||0)))})).filter(x=>x.name).slice(0,12);
  if(!items.length)throw new Error('No food found in that text');return {items,note:String(j.note||'').slice(0,200),verdict:String(j.verdict||'').slice(0,240),used:!!j.used_sources}}
async function estimateMeal(){
  const t=meal.t.trim(),w=meal.w.trim();if(!t||meal.busy)return;if(t.length>400){meal.err='Keep it under 400 characters';render();return}
  meal.busy=true;meal.err='';meal.res=null;render();let hits=[],warn='';
  try{
    if(w&&localStorage.getItem(FK)&&!/^(home|mom|mum|ghar|homemade|self)$/i.test(w)){meal.stage='Looking up '+w.slice(0,25)+'...';render();try{hits=await fcSearch(w+' '+t.slice(0,80)+' calories protein nutrition')}catch(e){warn=e.message+' - used AI estimate. '}}
    meal.stage='Estimating...';render();
    const sys=`You are a strict, honest nutrition coach for a 24-year-old man in India on a fat-loss + muscle plan. Split the meal into items with realistic Indian portion sizes (restaurant portions are bigger and oilier than home food). COUNT ALL COOKING FAT: deep-fried food absorbs 10-20 g oil per piece/serving (about 90-180 kcal extra); restaurant curries, biryani, fried rice, parotta, rolls, street food carry 1-3 tbsp oil (120-350 kcal) - include it in kcal and fat_g, never ignore it. Never round calories down to be nice. Every item needs kcal, protein_g, carbs_g, fat_g (kcal should roughly equal 4*protein+4*carbs+9*fat). If search results below give official numbers for the item at that place, use them and set used_sources true; otherwise estimate and set used_sources false. VERDICT must be blunt and honest, not polite: if the meal is deep fried, oily, sugary, or low protein per kcal, say clearly it is NOT good for fat loss, give the kcal and fat g, and a better swap. Only say good when protein is high and fat is moderate. Reply ONLY with JSON: {"items":[{"name":"<item + portion>","kcal":<int>,"protein_g":<int>,"carbs_g":<int>,"fat_g":<int>}],"note":"<one short line, e.g. what you assumed incl. oil>","verdict":"<max 2 short sentences: honest rating (Good / Okay / Bad / Very bad for fat loss), why (oil, fried, protein per kcal), one better swap>","used_sources":<bool>}`;
    const ds=sums(today()),u='Already eaten today: '+ds.kcal+' kcal, '+ds.p+' g protein. Daily target: '+S.targets.kcal+' kcal, '+S.targets.protein+' g protein.\nMeal: '+t+(w?'\nWhere from: '+w:'')+(hits.length?'\nSearch results:\n'+hits.map((h,i)=>'['+i+'] '+h.url+'\n'+h.text).join('\n'):'');
    const a=await gem(sys,[{role:'user',parts:[{text:u}]}],{maxOutputTokens:2048,responseMimeType:'application/json'},20000);
    const r=parseMeal(a);const fried=/fried|fry|pakora|pakoda|samosa|vada|bhaji|puri|poori|parotta|paratha|chips|fries|nugget|crispy|biryani|burger|pizza|roll|cutlet|bajji|bonda/i.test(t),fat=r.items.reduce((a,x)=>a+x.f,0),tk=r.items.reduce((a,x)=>a+x.kcal,0),tp=r.items.reduce((a,x)=>a+x.p,0),bad=(fried&&fat>=25)||(tk>=400&&tp/tk<0.05);
    meal.res={items:r.items,note:warn+r.note,verdict:(bad&&!/bad|not good|poor|avoid/i.test(r.verdict)?'⚠ Not good for fat loss: '+fat+' g fat, only '+tp+' g protein for '+tk+' kcal. ':'')+r.verdict,src:r.used?hits.slice(0,2).map(h=>h.url):[]}}
  catch(e){meal.err=warn+e.message}
  meal.busy=false;render()}
function addMeal(){const r=meal.res;if(!r)return;const tag=meal.w.trim()?' ('+meal.w.trim().slice(0,20)+')':'';
  r.items.forEach(x=>S.food.push({date:today(),name:(x.name+tag).slice(0,60),kcal:Math.round(+x.kcal||0),p:Math.round(+x.p||0),f:Math.round(+x.f||0),c:Math.round(+x.c||0)}));
  meal={t:'',w:'',busy:false,res:null,err:'',stage:''};save();render();toast('Meal logged ✓')}
function saveFk(){const k=$('#fki').value.trim();if(!/^fc-\w{10,}$/.test(k)){alert('Paste a key that starts with fc-');return}localStorage.setItem(FK,k);render();toast('Firecrawl key saved')}
function removeFk(){localStorage.removeItem(FK);render()}
let dietDay=null;
const TAGS={P:'🥣 You prep · 2 min',M:'👩 Ask mom',O:'🍽 Order / buy'};
function dietCard(slot){const days=PLAN.diet,td=(new Date().getDay()+6)%7,di=dietDay===null?td:dietDay,D=days[di],tk=D.m.reduce((x,m)=>x+m[1],0),tp=D.m.reduce((x,m)=>x+m[2],0),names=['Breakfast','Lunch','Snack','Dinner'];
  return `<div class="eyebrow" style="margin-top:18px">// daily meal plan</div><h3 style="margin-top:4px">What to eat</h3>
  <div class="row" style="gap:6px;margin-bottom:10px">${days.map((x,i)=>`<button class="${i===di?'':'sec'} sm" style="flex:1;padding:0;min-height:38px;animation:none" onclick="dietDay=${i};render()">${x.d}${i===td?'•':''}</button>`).join('')}</div>
  ${D.m.map((m,i)=>`<div class="card" style="margin:8px 0;${names[i].toLowerCase()===slot&&di===td?'border-color:var(--a)':''}"><div class="row" style="align-items:flex-start"><div><div class="eyebrow">${names[i]} · ${TAGS[m[3]]}</div><div style="margin:4px 0;font-weight:600">${esc(m[0])}</div><div class="mut mono">${m[1]} kcal · ${m[2]} g protein</div></div><button class="sm sec fix" onclick="logPlan(${di},${i})">+ Ate it</button></div></div>`).join('')}
  <div class="mut" style="margin:6px 0">Day total ≈ ${tk} kcal · ${tp} g protein. Estimates - eat a bit less rice/roti if you feel stuffed.</div>
  <details class="card"><summary><b>🛒 Weekly shopping list</b></summary><ul style="padding-left:18px;margin:8px 0 0">${PLAN.shop.map(x=>`<li style="margin:5px 0">${esc(x)}</li>`).join('')}</ul></details>
  <details class="card"><summary><b>🔁 Swap ideas for ${slot}</b></summary><ul style="padding-left:18px;margin:8px 0 0">${PLAN.meals[slot].map(x=>`<li style="margin:5px 0">${esc(x)}</li>`).join('')}</ul></details>`}
function logPlan(d,i){const m=PLAN.diet[d].m[i];S.food.push({date:today(),name:m[0].slice(0,60),kcal:m[1],p:m[2]});save();render();toast('Logged ✓')}
function addFood(i){const x=PLAN.foods[i];S.food.push({date:today(),name:x[0],kcal:x[1],p:x[2]});save();render()}
function addCustom(){const n=$('#fn').value.trim(),k=+$('#fk').value,p=+$('#fp').value||0;if(!n||$('#fk').value===''||!(k>=0))return;S.food.push({date:today(),name:n,kcal:k,p});save();render()}
function delFood(i){S.food.splice(i,1);save();render()}

/* ---------- progress ---------- */
function trend(){const b=S.body.filter(x=>x.weight).sort((a,c)=>a.date.localeCompare(c.date));if(b.length<2)return null;
  const last=b[b.length-1],cut=new Date(last.date+'T00:00:00');cut.setDate(cut.getDate()-14);
  const base=b.find(x=>new Date(x.date+'T00:00:00')>=cut)||b[0];if(base===last)return null;
  const days=(new Date(last.date)-new Date(base.date))/864e5;if(days<5)return null;return {perWeek:(last.weight-base.weight)/days*7,days:Math.round(days)}}
function advice(){const t=trend();if(!t)return {msg:'Need 2 weigh-ins at least 5 days apart for a trend. Weigh weekly, same morning, same conditions.',d:0};const r=t.perWeek;
  if(r>-0.2)return {msg:(r>0.1?`Weight is rising ${r.toFixed(2)} kg/week`:`Weight change ${r.toFixed(2)} kg/week`)+' - too slow. Check logging honesty first; if food is logged right, cut 100 kcal.',d:-100};
  if(r<-1.0)return {msg:`Losing ${(-r).toFixed(2)} kg/week - too fast, risks muscle loss. Add 100 kcal.`,d:100};
  return {msg:`Losing ${(-r).toFixed(2)} kg/week - right on track (0.2-1.0). Keep going.`,d:0}}
function heat(){const W=new Set(S.workouts.map(w=>w.date)),F=new Set(S.food.map(f=>f.date)),d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7)-35);let h='';
  for(let i=0;i<42;i++){const k=ymd(d),fut=k>today();h+=`<i style="aspect-ratio:1;border-radius:6px;background:${fut?'transparent':W.has(k)?'var(--a)':F.has(k)?'rgba(129,140,248,.45)':'var(--ov)'};${k===today()?'outline:2px solid var(--b);':''}"></i>`;d.setDate(d.getDate()+1)}
  return `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${h}</div><div class="mut" style="margin-top:8px"><span style="color:var(--a)">■</span> trained · <span style="color:#818cf8">■</span> logged food · Mon-Sun, last 6 weeks</div>`}
function viewProgress(){
  const b=S.body.slice().sort((a,c)=>a.date.localeCompare(c.date)),w=b.filter(x=>x.weight),wa=b.filter(x=>x.waist);let chart='',delta='';
  if(w.length>=2){const W=320,H=130,min=Math.min(...w.map(x=>x.weight))-1,max=Math.max(...w.map(x=>x.weight))+1;
    const P=w.map((x,i)=>[(i/(w.length-1)*(W-24)+12),(H-14-(x.weight-min)/(max-min)*(H-28))]),pts=P.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
    chart=`<svg viewBox="0 0 ${W} ${H}" style="width:100%"><defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2dd4bf" stop-opacity=".35"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></linearGradient></defs><polygon points="${P[0][0]},${H} ${pts} ${P[P.length-1][0]},${H}" fill="url(#gr)"/><text x="2" y="12" font-size="10" fill="var(--mu)">${(max-1).toFixed(1)}</text><text x="2" y="${H-2}" font-size="10" fill="var(--mu)">${(min+1).toFixed(1)}</text><polyline fill="none" stroke="#2dd4bf" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/>${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" style="fill:var(--solid)" stroke="#2dd4bf" stroke-width="2"/>`).join('')}</svg><div class="row mut mono" style="font-size:11px"><span>${w[0].date.slice(5)}</span><span style="text-align:right">${w[w.length-1].date.slice(5)}</span></div>`;
    const d=w[w.length-1].weight-w[0].weight;delta=`<span class="pill">${d>0?'+':''}${d.toFixed(1)} kg since start</span>`}
  const wd=wa.length>=2?wa[wa.length-1].waist-wa[0].waist:null,now=w.length?w[w.length-1].weight:'-';
  return `<div class="eyebrow">// progress</div><h2>Progress</h2><div class="card hero"><div class="eyebrow">current weight</div><div class="big grad">${now}<span style="font-size:20px"> kg</span></div>
  <div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap">${delta}${wd!==null?`<span class="pill">waist ${wd>0?'+':''}${wd.toFixed(1)} cm</span>`:''}<span class="pill">${S.workouts.length} sessions</span></div></div>
  <div class="card">${chart||'<div class="mut">Add a second weigh-in to see your curve.</div>'}</div>
  <h3>Strength · personal bests</h3><div class="card">${strength()}</div>
  <h3>Consistency</h3><div class="card">${heat()}</div>
  <h3>Weekly check-in</h3><div class="card"><div class="mut">Same morning, after the toilet, before food. Waist at the navel, relaxed.</div>
  <div class="row" style="margin-top:10px"><input id="bw" type="number" step="0.1" inputmode="decimal" placeholder="weight kg"><input id="bwa" type="number" step="0.5" inputmode="decimal" placeholder="waist cm"></div>
  <button class="full" style="margin-top:10px" onclick="saveBody()">Save</button></div>
  <h3>History</h3><div class="card">${b.slice().reverse().map(x=>`<div class="row" style="padding:5px 0"><span class="mut mono">${x.date}</span><span style="text-align:right">${x.weight||'-'} kg · waist ${x.waist||'-'} cm</span></div>`).join('')}</div>
  <div class="card"><b>📸 Photos</b><div class="mut">Every 2 weeks: same light, front / side / back. Keep them on your phone only - the app never stores them.</div></div>`;
}
function strength(){const L=loggedEx();if(!L.length)return '<div class="mut">Finish a gym session to see your bests per exercise here.</div>';
  return L.map(n=>{const h=exHist(n),b=bestOf(n),f=h[0].top,l=h[h.length-1].top,u=timed(n),d=u?(+l.r)-(+f.r):(+l.w>0?(+l.w)-(+f.w):(+l.r)-(+f.r)),unit=u||(+l.w>0?'kg':'reps');
  return `<button class="sec full" style="animation:none;min-height:0;padding:10px 12px;margin:4px 0;text-align:left;font-weight:500" onclick="showHist(decodeURIComponent('${encN(n)}'))"><div class="row"><div><b>${esc(n)}</b><div class="mut mono">🏆 ${esc(setTxt(b.top,n))} · ${h.length} session${h.length>1?'s':''}</div></div><span class="fix mono" style="color:${d>0?'var(--a)':'var(--mu)'}">${d>0?'+':''}${+d.toFixed(1)} ${unit}</span></div></button>`}).join('')}
function showHist(n){const h=exHist(n),b=bestOf(n),d=document.createElement('div');d.className='sheet';d.onclick=e=>{if(e.target===d)d.remove()};
  const v=h.map(x=>score(x.top)),mn=Math.min(...v),mx=Math.max(...v),W=300,H=70,P=v.map((y,i)=>[(v.length>1?i/(v.length-1):.5)*(W-16)+8,H-8-(mx>mn?(y-mn)/(mx-mn):.5)*(H-16)]);
  d.innerHTML=`<div><div class="row" style="align-items:flex-start"><div><div class="eyebrow">history</div><div style="font-size:21px;font-weight:800">${esc(n)}</div></div><button class="sec sm fix" onclick="this.closest('.sheet').remove()">✕</button></div>
  <div class="pill" style="margin:8px 0">🏆 Best: ${esc(setTxt(b.top,n))} (${b.date})</div>
  ${v.length>1?`<svg viewBox="0 0 ${W} ${H}" style="width:100%;margin:6px 0"><polyline fill="none" stroke="#2dd4bf" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${P.map(p=>p.join(',')).join(' ')}"/>${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" style="fill:var(--solid)" stroke="#2dd4bf" stroke-width="2"/>`).join('')}</svg><div class="mut" style="font-size:12px">Line = your best set each session${timed(n)?'':' (weight and reps combined)'}.</div>`:''}
  ${h.slice().reverse().map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px dashed var(--bd)"><span class="mut mono fix">${x.date}</span><span style="text-align:right">${x.sets.map(s=>esc(setTxt(s,n))).join(', ')}${x===b?' 🏆':''}</span></div>`).join('')}</div>`;
  document.body.appendChild(d)}
function saveBody(){const w=+$('#bw').value,a=+$('#bwa').value;if(!w&&!a)return;
  const e=S.body.find(x=>x.date===today());if(e){if(w)e.weight=w;if(a)e.waist=a}else S.body.push({date:today(),weight:w||null,waist:a||null});save();render()}

/* ---------- chat (Gemini, free tier, user's own key) ---------- */
/* fastest first: 3.6 Flash + 3.5 Flash-Lite support 'minimal' (near-off) thinking; 3.8 Flash only 'low' (Gemini API thinking docs) */
const MODELS=['gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.8-flash'],THINK={'gemini-3.6-flash':'minimal','gemini-3.5-flash-lite':'minimal','gemini-3.8-flash':'low'};
const CHIPS=['I missed the gym today','Rate my food today','My weight is stuck','I feel very tired','Swap an exercise I dislike','What should I eat now?'];
function chatSetup(){return `<div class="eyebrow">// coach chat</div><h2>Set up your coach</h2>
  <div class="card"><b>Free Gemini coach</b><div class="mut" style="margin:6px 0">1. Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--a)">aistudio.google.com/apikey</a> and create a free key (Google login).<br>2. Paste it below. It stays on this phone only.</div>
  <input id="gk" type="password" placeholder="Paste Gemini API key" autocomplete="off">
  <label style="display:flex;gap:10px;margin:12px 0;font-size:13px;color:var(--mu)"><input id="gc" type="checkbox" style="width:22px;min-height:22px;flex:0 0 auto">I understand: on Google's free tier, chats may be used to improve Google products. I won't type my name, ID or medical details. Food photos I pick are sent only to estimate them (not saved).</label>
  <button class="full" onclick="saveKey()">Save &amp; start chatting</button></div>`}
function saveKey(){const k=$('#gk').value.trim();if(k.length<20||!$('#gc').checked){alert('Paste a valid key and tick the box');return}localStorage.setItem(GK,k);localStorage.setItem(GC,'1');render()}
function fmt(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^[-*] /gm,'• ').replace(/\n/g,'<br>')}
function msgHtml(m,i){if(m.live)return `<div class="msg m${m.t?'':' dots'}" id="live">${m.t?fmt(m.t):'<span></span><span></span><span></span> <small class="mut" id="secs"></small>'}</div>`;return `<div class="msg ${m.r}">${fmt(m.t)}${m.act&&!m.applied?`<div style="margin-top:8px"><button class="sm" onclick="applyAct(${i})">Apply: ${esc(actText(m.act))}</button></div>`:''}${m.applied?'<div class="mut" style="margin-top:6px">✓ applied</div>':''}${m.food&&!m.logged?`<div style="margin-top:8px"><button class="sm" onclick="logPhoto(${i})">Log it: ${esc(m.food.kcal)} kcal · ${esc(m.food.p)} g</button></div>`:''}${m.logged?'<div class="mut" style="margin-top:6px">✓ logged in Food</div>':''}</div>`}
function viewChat(){
  if(!localStorage.getItem(GK)||!localStorage.getItem(GC))return chatSetup();
  return `<div class="eyebrow">// coach</div><h2>Ask your coach</h2><div class="msgs">${S.chat.map(msgHtml).join('')||'<div class="mut">Ask anything - missed a day, sore, tired, food outside, swap an exercise. I know your plan and recent logs.</div>'}${busy&&!(S.chat.length&&S.chat[S.chat.length-1].live)?'<div class="msg m dots"><span></span><span></span><span></span></div>':''}</div>
  <div class="chips">${CHIPS.map(c=>`<button onclick="quick(this.textContent)">${c}</button>`).join('')}</div><div style="height:96px"></div>
  <div class="composer"><form onsubmit="return sendChat(event)"><label class="fix sec" title="Food photo" style="min-width:50px;display:flex;align-items:center;justify-content:center;border-radius:14px;border:1px solid var(--bd);cursor:pointer">📷<input id="cph" type="file" accept="image/*" hidden onchange="sendPhoto(this)"></label><input id="ci" placeholder="Message your coach..." autocomplete="off"><button class="fix" style="min-width:54px">➤</button></form></div>`}
function quick(t){$('#ci').value=t;sendChat()}
function summary(){const c=new Date();c.setDate(c.getDate()-14);const cut=ymd(c);
  return {today:today(),time_now:new Date().toTimeString().slice(0,5),phase:curPhase().name,energy_today:S.energy[today()]||'not set',profile:{...PLAN.profile,...S.profile},targets:S.targets,goals:S.goals,body:S.body.slice(-8),trend:trend(),
    sessions_last14d:S.workouts.filter(w=>w.date>=cut).map(w=>({date:w.date,name:w.name,light:!!w.light})),food_today:S.food.filter(f=>f.date===today()).map(f=>f.name+' '+f.kcal+'kcal '+f.p+'g'),swaps:S.swaps,trained_today:S.workouts.filter(w=>w.date===today()).map(w=>w.name),next_workout_in_app:(()=>{const w=nextWorkout();return {name:w.name,exercises:w.ex.map(e=>exName(e[0])+': '+e[1]+' sets x '+e[2]+(kgTag(e[0])?' @ '+kgTag(e[0]):''))}})()}}
function coachSystem(){const names=[...allEx()];
  return `You are a personal gym and nutrition coach for ONE user: a 24-year-old man in India, restarting training after a long break, so he fatigues easily. He is non-veg, does not cook (breakfast is OK, lunch is what his mom packs, other meals are often outside food). Goals: lose fat and build muscle, noticeable change for the date in goals, lean by May. Plan: ${curPhase().name} phase. Follow current evidence-based guidance (protein ~1.6-2.2 g/kg, ~500 kcal deficit, 0.5-1% bodyweight loss per week, progressive overload, RPE). Use time_now: never say 'this morning' in the evening; if he wants to skip a meal after a heavy one, that is fine for fat loss (meal timing matters little; daily totals do) - but if protein is still short, suggest a small protein-only option (whey, eggs, curd). Be honest, practical and brief (under 100 words, plain words, short bullets). If he missed a session or is tired, reduce volume, never shame. Never diagnose; for chest pain, dizziness or sharp pain tell him to stop and see a doctor.
WORKOUTS: the app shows him next_workout_in_app. When he asks what to train, or you mention a workout, use EXACTLY that workout name and those exercises, sets and reps - never invent a different routine. If he can't do one exercise, suggest a swap via ACTION. If trained_today is not empty, he already trained today.
If you want the app to change something, end your reply with ONE line exactly like: ACTION: {"kcal":1800} . Allowed keys: kcal, protein, steps, water_l, sleep_h, and swap:{"from":"<exact exercise name>","to":"<new exercise>"}. Exercise names in the plan: ${names.join('; ')}. Only add ACTION when he asks for a change or you clearly recommend one, and explain why in the reply.
Current data (JSON): ${JSON.stringify(summary())}`}
function callGemini(onText){return gemStream(coachSystem(),S.chat.filter(m=>!m.live&&!/^⚠️/.test(m.t)).slice(-10).map(m=>({role:m.r==='u'?'user':'model',parts:[{text:m.t}]})),{maxOutputTokens:1024},onText)}
async function gem(sys,contents,cfg,ms=60000){
  const key=localStorage.getItem(GK);
  const mk=(t,m)=>JSON.stringify({system_instruction:{parts:[{text:sys}]},contents,generationConfig:t?{...cfg,thinkingConfig:{thinkingLevel:THINK[m]||'low'}}:cfg});let last='',think=localStorage.getItem('gymcoach.nothink')!=='1';
  for(const m of MODELS){
    let r;try{r=await tfetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:mk(think,m)},ms)}catch(e){if(e.message==='timeout'){last='Gemini took too long - try again.';continue}throw e}
    if(r.status===400&&think){const tx=await r.text();if(!/API_KEY|api key/i.test(tx)){think=false;localStorage.setItem('gymcoach.nothink','1');try{r=await tfetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:mk(false,m)},ms)}catch(e){if(e.message==='timeout'){last='Gemini took too long - try again.';continue}throw e}}else r={status:400}}
    if(r.status===400||r.status===403){throw new Error('Gemini rejected the key. Remove it in the Review tab and paste again.')}
    if(r.ok){const j=await r.json(),t=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[]).map(p=>p.text||'').join('').trim();if(t)return t;last='Empty reply';continue}
    last=r.status===429?'Free limit reached for now - try again in a few minutes.':'Model unavailable ('+r.status+')'}
  throw new Error(last||'Gemini unavailable')}
/* streaming: text shows as it arrives; idle timeout (not total); one auto-retry on a dropped connection */
async function gemStream(sys,contents,cfg,onText){
  const key=localStorage.getItem(GK);let last='',think=localStorage.getItem('gymcoach.nothink')!=='1';
  const mk=(t,m)=>JSON.stringify({system_instruction:{parts:[{text:sys}]},contents,generationConfig:t?{...cfg,thinkingConfig:{thinkingLevel:THINK[m]||'low'}}:cfg});
  for(const m of MODELS){for(let attempt=0;attempt<3;attempt++){
    const c=new AbortController();let timer=setTimeout(()=>c.abort(),12000),acc='';const kick=ms=>{clearTimeout(timer);timer=setTimeout(()=>c.abort(),ms)};
    try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':streamGenerateContent?alt=sse',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:mk(think,m),signal:c.signal});
      if(r.status===400){const tx=await r.text();clearTimeout(timer);if(think&&!/API_KEY|api key/i.test(tx)){think=false;localStorage.setItem('gymcoach.nothink','1');continue}throw new Error('Gemini rejected the key. Remove it in the Review tab and paste again.')}
      if(r.status===403){clearTimeout(timer);throw new Error('Gemini rejected the key. Remove it in the Review tab and paste again.')}
      if(!r.ok||!r.body){clearTimeout(timer);last=r.status===429?'Free limit reached for now - try again in a few minutes.':'Model unavailable ('+r.status+')';break}
      const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
      for(;;){const {done,value}=await rd.read();if(done)break;kick(20000);buf+=dec.decode(value,{stream:true});let i;
        while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line.startsWith('data:'))continue;
          try{const j=JSON.parse(line.slice(5));const t=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[]).map(p=>p.thought?'':p.text||'').join('');if(t){acc+=t;onText&&onText(acc)}}catch(x){}}}
      clearTimeout(timer);if(acc.trim())return acc.trim();last='Empty reply';break}
    catch(e){clearTimeout(timer);if(e.message&&e.message.startsWith('Gemini rejected'))throw e;
      if(acc.trim())return acc.trim()+'\n\n(cut off - connection dropped)';
      last=e.name==='AbortError'?'Gemini took too long - try again.':'Connection dropped - check internet and try again.';
      if(e.name!=='AbortError'){if(attempt<2){await new Promise(z=>setTimeout(z,1500));continue}throw new Error(last)}break}}}
  throw new Error(last||'Gemini unavailable')}
async function sendChat(e){
  if(e)e.preventDefault();const el=$('#ci'),t=el.value.trim();if(!t||busy)return false;
  S.chat.push({r:'u',t});S.chat=S.chat.slice(-40);busy=true;save();const live={r:'m',t:'',live:true};S.chat.push(live);render();window.scrollTo(0,document.body.scrollHeight);
  const t0=Date.now(),tick=setInterval(()=>{const e=document.getElementById('secs');if(e)e.textContent=Math.round((Date.now()-t0)/1000)+'s'},1000);
  const show=x=>{live.t=x.replace(/ACTION:[\s\S]*$/,'').trim();const el=document.getElementById('live');if(el){el.classList.remove('dots');el.innerHTML=fmt(live.t)}};
  try{let a=await callGemini(show),act=null;const m=a.match(/ACTION:\s*(\{.*\})\s*$/m);
    if(m){try{act=JSON.parse(m[1]);a=a.replace(m[0],'').trim()}catch(x){}}
    Object.assign(live,{t:a,act:act&&validAct(act)?act:null})}catch(err){live.t='⚠️ '+err.message}
  clearInterval(tick);delete live.live;
  busy=false;save();render();window.scrollTo(0,document.body.scrollHeight);return false}
/* food photo (gallery or camera) in chat → estimate + suggestions → Log it */
function imgB64(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.8).split(',')[1])};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('Could not open that picture - try a JPG/PNG or a screenshot.'))};im.src=u})}
function photoPrompt(note){return 'The user sent a food photo for logging. It may be a real plate OR a screenshot of a food app (Swiggy/Zomato) or a nutrition label - if kcal/protein numbers are visible, use those exact numbers. Otherwise estimate the whole portion shown (Indian food). COUNT ALL FRYING/COOKING OIL: deep-fried items absorb 10-20 g oil each serving (+90-180 kcal), restaurant curries 1-3 tbsp oil; never underestimate calories to be nice, never call fried or oily food okay. '+
  'Reply ONLY JSON: {"food":true|false,"name":"short meal name max 60 chars","kcal":number,"p":number protein g,"fat":number fat g,"carbs":number carbs g,"verdict":"blunt honest line: Good/Okay/Bad/Very bad for fat loss + muscle, and why (fried, oil, low protein per kcal)","tips":["2-3 short specific tips: eat less of what in this meal, and what to eat for the rest of today to hit protein without going over kcal, using food_today and targets"]}. Not food → food:false, tips:[one line]. '+(note?'User note: '+note:'')}
function photoMsg(j){const v=j.food===false||!(+j.kcal>0);return {t:v?'That does not look like food - nothing to log.'+(j.tips&&j.tips[0]?'\n'+j.tips[0]:''):`**${j.name}** ≈ ${Math.round(+j.kcal)} kcal · ${Math.round(+j.p||0)} g protein${+j.carbs>0?' · '+Math.round(+j.carbs)+' g carbs':''}${+j.fat>0?' · '+Math.round(+j.fat)+' g fat':''}\n${j.verdict||''}\n${(j.tips||[]).slice(0,3).map(x=>'- '+x).join('\n')}`.trim(),food:v?null:{name:String(j.name||'Meal').slice(0,60),kcal:Math.round(+j.kcal),p:Math.round(+j.p||0)}}}
async function sendPhoto(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f||busy)return;const ci=$('#ci'),note=ci?ci.value.trim().slice(0,200):'';
  let b64;try{b64=await imgB64(f)}catch(e){toast(e.message);return}if(ci)ci.value='';
  S.chat.push({r:'u',t:'📷 Food photo'+(note?': '+note:'')});S.chat=S.chat.slice(-40);busy=true;save();const live={r:'m',t:'',live:true};S.chat.push(live);render();window.scrollTo(0,document.body.scrollHeight);
  try{const a=await gem(coachSystem(),[{role:'user',parts:[{inline_data:{mime_type:'image/jpeg',data:b64}},{text:photoPrompt(note)}]}],{responseMimeType:'application/json',maxOutputTokens:1024});
    let j;try{j=JSON.parse(a.replace(/^```(json)?|```$/g,'').trim())}catch(x){throw new Error('Could not read the estimate - try again.')}Object.assign(live,photoMsg(j))}catch(err){live.t='⚠️ '+err.message}
  delete live.live;busy=false;save();render();window.scrollTo(0,document.body.scrollHeight)}
function logPhoto(i){const m=S.chat[i];if(!m||!m.food||m.logged)return;S.food.push({date:today(),...m.food});m.logged=true;save();render();toast('Logged ✓')}
const LIM={kcal:[1500,2800],protein:[80,220],steps:[3000,20000],water_l:[1,6],sleep_h:[5,10]};
const allEx=()=>new Set(Object.values(PLAN.workouts).flatMap(w=>w.ex.map(e=>e[0])));
function validAct(a){const ks=Object.keys(a);if(!ks.length)return false;
  return ks.every(k=>k==='swap'?(a.swap&&allEx().has(a.swap.from)&&typeof a.swap.to==='string'&&a.swap.to.length<=40):LIM[k]&&typeof a[k]==='number'&&a[k]>=LIM[k][0]&&a[k]<=LIM[k][1])}
function actText(a){return Object.keys(a).map(k=>k==='swap'?'swap '+a.swap.from+' → '+a.swap.to:k+' '+a[k]).join(', ')}
function applyAct(i){const m=S.chat[i];if(!m||!m.act||m.applied||!validAct(m.act))return;
  for(const k in m.act){if(k==='swap')S.swaps[m.act.swap.from]=m.act.swap.to;else S.targets[k]=m.act[k]}m.applied=true;save();render();toast('Plan updated ✓')}

/* ---------- review tab ---------- */
function viewCoach(){
  const a=advice(),t=S.targets,ph=curPhase();
  return `<div class="eyebrow">// review</div><h2>Review</h2><div class="card"><b>Weekly review</b><div style="margin:6px 0">${esc(a.msg)}</div>
  ${a.d?`<button onclick="applyKcal(${a.d})">Apply ${a.d>0?'+':''}${a.d} kcal (to ${t.kcal+a.d})</button>`:''}</div>
  <div class="card"><div class="eyebrow">training phase</div><div style="font-size:19px;font-weight:800;margin:4px 0">${esc(ph.name)} · ${esc(ph.label)}</div><div class="mut">${esc(ph.why)}</div>
  <div class="row" style="margin-top:10px"><button class="${ph.id===1?'':'sec'}" onclick="setPhase(1)" style="animation:none">Foundation</button><button class="${ph.id===2?'':'sec'}" onclick="setPhase(2)" style="animation:none">Build</button></div>
  <div class="mut" style="margin-top:8px">Switches to Build automatically after 2 weeks. Feeling wrecked? Stay on Foundation longer - that's smart, not weak.</div></div>
  <details class="card"><summary><b>⚖️ All my weights (kg)</b></summary><div class="mut" style="margin:8px 0">${esc(PLAN.source)} Add 2.5 kg only when every set hits the top reps. Dumbbells are per hand.</div>${[...allEx()].map(n=>`<div class="row" style="padding:5px 0;border-bottom:1px dashed var(--bd)"><span>${esc(n)}</span><b class="mono fix">${kgTag(n)}</b></div>`).join('')}</details>
  <div class="card"><b>Targets</b><div class="mut">${t.kcal} kcal · protein ${t.protein} g · water ${t.water_l} L · sleep ${t.sleep_h} h</div></div>
  <div class="card"><b>Gym basics</b><ul style="padding-left:18px;margin:6px 0">${PLAN.rules.map(r=>`<li style="margin:5px 0">${esc(r)}</li>`).join('')}</ul></div>
  <div class="card"><b>Dates</b>${S.goals.map((g,i)=>`<div class="row" style="margin:8px 0"><span>${esc(g.name)}</span><input type="date" value="${g.date}" onchange="S.goals[${i}].date=this.value;save()"></div>`).join('')||'<div class="mut">No goals yet</div>'}</div>
  <div class="card"><b>Backup &amp; data</b><div class="mut">Last backup: ${localStorage.getItem(BK)||'never'}. Back up weekly - data lives only in this browser.</div><div class="row" style="margin-top:8px"><button class="sec" onclick="exportData()" style="animation:none">Export</button><button class="sec" onclick="$('#imp').click()" style="animation:none">Import</button></div><input id="imp" type="file" accept=".json" style="display:none" onchange="importData(this)">
  </div><div class="card"><b>Restaurant lookup (optional)</b><div class="mut" style="margin:6px 0">Free key from <a href="https://www.firecrawl.dev/app/api-keys" target="_blank" rel="noopener" style="color:var(--a)">firecrawl.dev</a> - used only when you type where a meal is from. Stays on this phone.</div>${localStorage.getItem(FK)?'<div class="row"><span class="mut">Key saved ✓</span><button class="sec sm fix" style="animation:none" onclick="removeFk()">Remove</button></div>':'<input id="fki" type="password" placeholder="fc-..." autocomplete="off"><button class="sec" style="margin-top:8px;animation:none" onclick="saveFk()">Save key</button>'}
  <div class="mut mono" style="margin-top:10px">App version v11.4</div>${localStorage.getItem(GK)?'<button class="sec sm" style="margin-top:10px;animation:none" onclick="removeKey()">Remove Gemini key</button>':''}</div>`}
function removeKey(){if(confirm('Remove Gemini key and chat?')){localStorage.removeItem(GK);localStorage.removeItem(GC);S.chat=[];save();render()}}
function applyKcal(d){S.targets.kcal=Math.max(1700,Math.min(2400,S.targets.kcal+d));save();render()}
function setPhase(p){S.phase=p;save();render()}
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='gymcoach-backup-'+today()+'.json';a.click();localStorage.setItem(BK,today());setTimeout(render,300);toast('Backup saved to Downloads')}
function importData(el){const f=el.files[0];if(!f)return;f.text().then(t=>{const d=JSON.parse(t);if(!d||d.v!==1)throw 0;S=fix(d);save();render()}).catch(()=>alert('Not a valid backup file'))}

/* ---------- setup + shell ---------- */
function viewSetup(){return `<div class="eyebrow">// welcome</div><h1>1-minute <span class="grad">setup</span></h1><div class="mut">Stays on this phone only. Nothing is uploaded.</div><div class="card">
  <div class="row"><input id="sw" type="number" step="0.1" inputmode="decimal" placeholder="weight kg"><input id="sh" type="number" inputmode="decimal" placeholder="height cm"></div>
  <input id="sa" type="number" inputmode="numeric" placeholder="age" style="margin-top:8px">
  <div class="mut" style="margin-top:12px">Goal 1 (e.g. wedding)</div><div class="row"><input id="g1n" placeholder="name"><input id="g1d" type="date"></div>
  <div class="mut" style="margin-top:12px">Goal 2 (optional)</div><div class="row"><input id="g2n" placeholder="name"><input id="g2d" type="date"></div>
  <button class="full" style="margin-top:14px" onclick="saveSetup()">Start</button></div>`}
function saveSetup(){const w=+$('#sw').value,h=+$('#sh').value;if(!(w>30&&w<250&&h>100&&h<250)){alert('Enter a valid weight and height');return}
  S.profile={weight:w,height_cm:h,age:+$('#sa').value||null,start_date:today()};S.body=[{date:today(),weight:w,waist:null}];
  S.goals=[['g1n','g1d'],['g2n','g2d']].map(([n,d])=>({name:$('#'+n).value.trim()||'Goal',date:$('#'+d).value})).filter(g=>g.date);save();render()}
const TABS=[['today','Today','🏠'],['food','Food','🍗'],['chat','Coach','💬'],['progress','Progress','📈'],['coach','Review','🧠']];
function go(t){tab=t;render();window.scrollTo(0,0);if(TABS.some(x=>x[0]===t))history.replaceState(null,'','#'+t)}
// open a tab from the Home screen link (…/gym-coach/#food)
const HOME='https://anishbh06.github.io/life-launcher/#go';
const hashTab=()=>{const h=location.hash.slice(1);return ['today','food','chat','progress','coach'].includes(h)?h:''};
if(hashTab())tab=hashTab();
addEventListener('hashchange',()=>{const h=hashTab();if(h&&h!==tab)go(h)});
function render(){
  const v=!S.profile?viewSetup:{today:viewToday,workout:viewWorkout,food:viewFood,progress:viewProgress,coach:viewCoach,chat:viewChat}[tab];
  $('#app').innerHTML=v();if(tab==='workout')updWo();
  $('#nav').style.display=S.profile?'flex':'none';
  $('#nav').innerHTML=TABS.map(([k,l,ic])=>`<button class="${k===tab||(tab==='workout'&&k==='today')?'on':''}" onclick="go('${k}')"><span>${ic}</span>${l}</button>`).join('')}
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
