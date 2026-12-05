'use strict';
const KEY='gymcoach.v1';
const $=s=>document.querySelector(s);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=load();let tab='today';let draft=null;
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)return s}catch(e){}
  return {v:1,profile:null,targets:{...PLAN.targets},goals:[],workouts:[],food:[],body:[],steps:{},water:{}}}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
const daysTo=d=>Math.ceil((new Date(d+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
function weekStart(){const d=new Date(today()+'T00:00:00');const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const weekSessions=()=>S.workouts.filter(w=>w.date>=weekStart()).length;
const gymCount=()=>S.workouts.filter(w=>w.type!=='H').length;
const nextWorkout=()=>PLAN.rotation[gymCount()%PLAN.rotation.length];
function lastSets(name){for(let i=S.workouts.length-1;i>=0;i--){const e=S.workouts[i].ex.find(x=>x.name===name);if(e)return e.sets.filter(s=>s.w||s.r).map(s=>(s.w||'BW')+'x'+(s.r||'?')).join(', ')}return ''}
function sums(date){const f=S.food.filter(x=>x.date===date);return {kcal:f.reduce((a,x)=>a+x.kcal,0),p:f.reduce((a,x)=>a+x.p,0),n:f.length}}
function bar(v,max,color){const pc=Math.min(100,Math.round(v/max*100));return `<div class="bar"><i style="width:${pc}%;${color?'background:'+color:''}"></i></div>`}

/* ---------- screens ---------- */
const QUOTES=['Show up. The plan does the rest.','A bad session beats a skipped one.','You are 1 session away from momentum.','Protein first, everything else second.','Small and daily beats big and rare.','Miss the gym? Home 20 min. Never zero.','Your future self is watching.','Discipline is just remembering what you want.','Walk after meals. Easy win.','Sleep is part of the plan.'];
function ring(p,size,sw,col,main,sub){const r=(size-sw)/2,c=2*Math.PI*r,d=c*Math.max(0,Math.min(1,p)),h=size/2;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="${sw}"/><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${d} ${c}"/></svg><div class="c"><b style="font-size:${Math.round(size/4)}px;line-height:1">${main}</b><span class="mut" style="font-size:11px">${sub}</span></div></div>`}
function streak(){const A=new Set([...S.workouts.map(w=>w.date),...S.food.map(f=>f.date),...Object.keys(S.steps),...Object.keys(S.water||{}),...S.body.map(b=>b.date)]);
  let n=0;const d=new Date();if(!A.has(ymd(d)))d.setDate(d.getDate()-1);while(A.has(ymd(d))){n++;d.setDate(d.getDate()-1)}return n}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}
function burst(){const e=['🔥','💪','⚡','🏆','✨'];for(let i=0;i<26;i++){const s=document.createElement('span');s.className='conf';s.textContent=e[i%5];s.style.left=Math.random()*96+'vw';s.style.animationDelay=Math.random()*.5+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),2600)}}
let restT=null;
function startRest(sec){stopRest();const end=Date.now()+sec*1000;$('#rest').style.display='flex';
  const tick=()=>{const l=Math.ceil((end-Date.now())/1000);if(l<=0){stopRest();toast('Rest over - next set 💪');navigator.vibrate&&navigator.vibrate(300)}else $('#rt').textContent='Rest '+l+'s'};tick();restT=setInterval(tick,250)}
function stopRest(){clearInterval(restT);$('#rest').style.display='none'}
function viewToday(){
  const ws=weekSessions(),t=S.targets,f=sums(today()),nw=nextWorkout(),h=new Date().getHours();
  const hi=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  const up=S.goals.filter(g=>daysTo(g.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
  const g=up[0],left=g?daysTo(g.date):null;
  let prog=0;if(g){const tot=(new Date(g.date)-new Date(S.profile.start_date))/864e5;prog=tot>0?1-left/tot:1}
  const water=(S.water||{})[today()]||0,wTarget=Math.round(t.water_l*4);
  const doneToday=S.workouts.some(w=>w.date===today());
  const chk=(on,txt,extra='')=>`<div class="chk"><div class="dot ${on?'on':''}">${on?'✓':''}</div><div style="flex:1">${txt}</div>${extra}</div>`;
  const q=QUOTES[Math.floor(Date.now()/864e5)%QUOTES.length],st=streak();
  return `<h1>${hi} 👋</h1><div class="mut">${esc(q)}</div>
  <div class="card hero"><div class="row"><div style="flex:1.3">${g?`<div class="mut" style="color:#bfe9e1">${esc(g.name)}</div><div class="big">${left}</div><div style="font-weight:600">days to go</div><div class="bar" style="margin-top:12px"><i style="width:${Math.round(prog*100)}%"></i></div>`:`<div class="mut">Add a goal date in Coach tab</div>`}
  <div style="margin-top:12px"><span class="pill">🔥 ${st}-day streak</span></div></div>
  <div style="flex:1;text-align:center">${ring(ws/PLAN.profile.target_days,112,10,'#34d399',ws+'/'+PLAN.profile.target_days,'this week')}</div></div>
  <div class="mut" style="margin-top:10px;color:#bfe9e1">${ws>=PLAN.profile.min_days?'Weekly floor reached ✅ - the rest is a bonus.':ws+' of '+PLAN.profile.min_days+' minimum sessions done this week.'}</div></div>
  <div class="card"><div class="row"><div><div class="mut">${doneToday?'Done today ✅':'Up next'}</div><div style="font-size:20px;font-weight:800">${esc(nw.name)}</div></div>
  <div class="fix mut">~45 min</div></div>
  <div style="margin:8px 0">${nw.ex.slice(0,4).map(e=>`<div class="ex"><b>${esc(e[0])}</b> ${e[1]}×${e[2]}</div>`).join('')}${nw.ex.length>4?`<div class="ex">+${nw.ex.length-4} more</div>`:''}</div>
  <button class="full" onclick="startWorkout('${nw.id}')">💪 Start gym session</button><div class="sp"></div>
  <button class="sec full" onclick="startWorkout('H')">🏠 Can't go - Home 20 min</button></div>
  <h3>Today's checklist</h3><div class="card">
  ${chk(doneToday,'Workout (gym or home)')}
  ${chk(f.p>=t.protein*.9,`Protein <b>${f.p}</b> / ${t.protein} g`,`<button class="sm sec fix" onclick="go('food')">Log</button>`)}
  ${chk(f.kcal>0&&f.kcal<=t.kcal*1.05,`Calories <b>${f.kcal}</b> / ${t.kcal}`)}
  ${chk((S.steps[today()]||0)>=t.steps,`Steps <b>${S.steps[today()]||0}</b> / ${t.steps}`,`<input id="steps" type="number" inputmode="numeric" placeholder="steps" style="width:84px;padding:8px"><button class="sm fix" onclick="saveSteps()">Save</button>`)}
  ${chk(water>=wTarget,`Water <b>${water}</b> / ${wTarget} glasses`,`<button class="sm sec fix" onclick="addWater(-1)">−</button><button class="sm fix" onclick="addWater(1)">+1 🥛</button>`)}
  </div>`;
}
function addWater(n){S.water=S.water||{};S.water[today()]=Math.max(0,(S.water[today()]||0)+n);save();render()}
function startWorkout(id){
  const w=id==='H'?PLAN.home:PLAN.rotation.find(r=>r.id===id);
  draft={id:w.id,name:w.name,ex:w.ex.map(e=>({name:e[0],target:e[1]+' × '+e[2],sets:Array.from({length:e[1]},()=>({w:'',r:'',done:false}))})),note:w.note||''};
  tab='workout';render();window.scrollTo(0,0);
}
function viewWorkout(){
  if(!draft)return viewToday();
  return `<div class="stick"><div class="row"><div><div style="font-size:20px;font-weight:800">${esc(draft.name)}</div><div class="mut" id="wp"></div></div><button class="sec sm fix" onclick="draft=null;stopRest();go('today')">✕</button></div><div class="bar" style="margin-top:8px"><i id="wb" style="width:0"></i></div></div>
  <div class="mut">${esc(draft.note)} Enter kg and reps, then tick the set - the rest timer starts.</div>`+
  draft.ex.map((e,i)=>`<div class="card"><div style="font-weight:700">${esc(e.name)} <span class="mut">${e.target}</span></div>${lastSets(e.name)?`<div class="mut">Last: ${esc(lastSets(e.name))}</div>`:''}
  ${e.sets.map((s,j)=>`<div class="set"><span class="mut">${j+1}</span><input type="number" inputmode="decimal" placeholder="kg" value="${s.w}" oninput="draft.ex[${i}].sets[${j}].w=this.value"><input type="number" inputmode="numeric" placeholder="reps" value="${s.r}" oninput="draft.ex[${i}].sets[${j}].r=this.value"><button class="tick ${s.done?'on':''}" onclick="tickSet(${i},${j},this)">✓</button></div>`).join('')}</div>`).join('')+
  `<button class="full" onclick="finishWorkout()">Finish &amp; save 🏁</button><div style="height:90px"></div>`;
}
function updWo(){if(!draft)return;let d=0,t=0;draft.ex.forEach(e=>e.sets.forEach(s=>{t++;if(s.done)d++}));const p=$('#wp');if(p){p.textContent=d+' / '+t+' sets done';$('#wb').style.width=(t?d/t*100:0)+'%'}}
function tickSet(i,j,el){const s=draft.ex[i].sets[j];s.done=!s.done;el.classList.toggle('on',s.done);if(s.done)startRest(90);updWo()}
function finishWorkout(){
  const ex=draft.ex.map(e=>({name:e.name,sets:e.sets.map(s=>({w:s.w,r:s.r}))}));
  const did=draft.ex.some(e=>e.sets.some(s=>s.done||s.r));
  if(!did&&!confirm('Nothing entered. Save as done anyway?'))return;
  S.workouts.push({date:today(),type:draft.id,name:draft.name,ex});save();draft=null;stopRest();go('today');
  burst();toast('Session saved 🔥 '+weekSessions()+'/'+PLAN.profile.target_days+' this week');
}
function saveSteps(){const v=+$('#steps').value;if($('#steps').value!==''&&v>=0){S.steps[today()]=v;save();render()}}
function viewFood(){
  const f=S.food.filter(x=>x.date===today()),t=sums(today()),T=S.targets,left=Math.max(0,T.protein-t.p);
  const tip=left>=40?'Need '+left+' g more: chicken breast (46 g) or paneer + whey.':left>0?'Need '+left+' g more: whey (24 g), 3 eggs (18 g) or curd (6 g).':'Protein target hit 🎯';
  return `<h2>Food</h2><div class="card hero"><div class="row" style="justify-content:space-around">
  <div style="text-align:center">${ring(t.p/T.protein,110,10,'#22d3ee',t.p,'of '+T.protein+' g')}<div class="mut" style="margin-top:6px;color:#bfe9e1">Protein</div></div>
  <div style="text-align:center">${ring(t.kcal/T.kcal,110,10,t.kcal>T.kcal?'#fb923c':'#34d399',t.kcal,'of '+T.kcal)}<div class="mut" style="margin-top:6px;color:#bfe9e1">Calories</div></div></div>
  <div style="margin-top:12px;font-weight:600">${tip}</div></div>
  <h3>Eaten today</h3><div class="card">${f.map(x=>`<div class="row" style="padding:6px 0"><span>${esc(x.name)}<br><span class="mut">${x.kcal} kcal · ${x.p} g protein</span></span><button class="sm sec fix" onclick="delFood(${S.food.indexOf(x)})">✕</button></div>`).join('')||'<div class="mut">Nothing logged yet - tap a food below.</div>'}</div>
  <h3>Quick add</h3><div class="chips">${PLAN.foods.map((x,i)=>`<button onclick="addFood(${i})">${esc(x[0])} <span class="mut">${x[2]}g</span></button>`).join('')}</div>
  <h3>Custom</h3><div class="card"><input id="fn" placeholder="What did you eat?"><div class="row" style="margin-top:8px"><input id="fk" type="number" inputmode="numeric" placeholder="kcal"><input id="fp" type="number" inputmode="numeric" placeholder="protein g"></div>
  <button class="full" style="margin-top:10px" onclick="addCustom()">Add</button></div><div class="mut">Numbers are rough estimates - close is good enough.</div>`;
}
function addFood(i){const x=PLAN.foods[i];S.food.push({date:today(),name:x[0],kcal:x[1],p:x[2]});save();render()}
function addCustom(){const n=$('#fn').value.trim(),k=+$('#fk').value,p=+$('#fp').value||0;if(!n||!(k>=0)||$('#fk').value==='')return;S.food.push({date:today(),name:n,kcal:k,p});save();render()}
function delFood(i){S.food.splice(i,1);save();render()}
function trend(){ // avg weekly change from body entries with weight (last 14 days)
  const b=S.body.filter(x=>x.weight).sort((a,c)=>a.date.localeCompare(c.date));if(b.length<2)return null;
  const last=b[b.length-1],cut=new Date(last.date+'T00:00:00');cut.setDate(cut.getDate()-14);
  const base=b.find(x=>new Date(x.date+'T00:00:00')>=cut)||b[0];if(base===last)return null;
  const days=(new Date(last.date)-new Date(base.date))/864e5;if(days<5)return null;
  return {perWeek:(last.weight-base.weight)/days*7,days:Math.round(days)};
}
function advice(){
  const t=trend();if(!t)return {msg:'Need 2 weigh-ins at least 5 days apart for a trend. Weigh weekly, same morning, same conditions.',d:0};
  const r=t.perWeek;
  if(r>-0.2)return {msg:(r>0.1?`Weight is rising ${r.toFixed(2)} kg/week`:`Weight change ${r.toFixed(2)} kg/week`)+' - too slow. Check logging honesty first; if food is logged right, cut 100 kcal.',d:-100};
  if(r<-1.0)return {msg:`Losing ${(-r).toFixed(2)} kg/week - too fast, risks muscle loss. Add 100 kcal.`,d:100};
  return {msg:`Losing ${(-r).toFixed(2)} kg/week - right on track (0.3-1.0). Keep going.`,d:0};
}
function viewProgress(){
  const b=S.body.slice().sort((a,c)=>a.date.localeCompare(c.date)),w=b.filter(x=>x.weight),wa=b.filter(x=>x.waist);
  let chart='',delta='';
  if(w.length>=2){const W=320,H=130,min=Math.min(...w.map(x=>x.weight))-1,max=Math.max(...w.map(x=>x.weight))+1;
    const P=w.map((x,i)=>[(i/(w.length-1)*(W-24)+12),(H-14-(x.weight-min)/(max-min)*(H-28))]),pts=P.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
    chart=`<svg viewBox="0 0 ${W} ${H}" style="width:100%"><defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399" stop-opacity=".35"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${P[0][0]},${H} ${pts} ${P[P.length-1][0]},${H}" fill="url(#gr)"/><polyline fill="none" stroke="#34d399" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/>${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#0b0f14" stroke="#34d399" stroke-width="2"/>`).join('')}</svg>`;
    const d=w[w.length-1].weight-w[0].weight;delta=`<span class="pill" style="background:${d<=0?'rgba(52,211,153,.2)':'rgba(251,146,60,.2)'}">${d>0?'+':''}${d.toFixed(1)} kg since start</span>`}
  const wd=wa.length>=2?wa[wa.length-1].waist-wa[0].waist:null;
  const now=w.length?w[w.length-1].weight:'-';
  return `<h2>Progress</h2><div class="card hero"><div class="mut" style="color:#bfe9e1">Current weight</div><div class="big">${now}<span style="font-size:18px"> kg</span></div>
  <div style="margin-top:10px">${delta}${wd!==null?` <span class="pill">Waist ${wd>0?'+':''}${wd.toFixed(1)} cm</span>`:''}</div></div>
  <div class="card">${chart||'<div class="mut">Add a second weigh-in to see your curve.</div>'}</div>
  <h3>Weekly check-in</h3><div class="card"><div class="mut">Same morning, after the toilet, before food. Waist at the navel, relaxed.</div>
  <div class="row" style="margin-top:10px"><input id="bw" type="number" step="0.1" inputmode="decimal" placeholder="weight kg"><input id="bwa" type="number" step="0.5" inputmode="decimal" placeholder="waist cm"></div>
  <button class="full" style="margin-top:10px" onclick="saveBody()">Save</button></div>
  <h3>History</h3><div class="card">${b.slice().reverse().map(x=>`<div class="row" style="padding:5px 0"><span class="mut">${x.date}</span><span style="text-align:right">${x.weight||'-'} kg · waist ${x.waist||'-'} cm</span></div>`).join('')}</div>
  <div class="card"><b>📸 Photos</b><div class="mut">Every 2 weeks: same light, front / side / back. Keep them on your phone only.</div></div>`;
}
function saveBody(){const w=+$('#bw').value,a=+$('#bwa').value;if(!w&&!a)return;
  const e=S.body.find(x=>x.date===today());if(e){if(w)e.weight=w;if(a)e.waist=a}else S.body.push({date:today(),weight:w||null,waist:a||null});save();render()}
function viewCoach(){
  const a=advice(),t=S.targets;
  return `<h2>Coach</h2><div class="card"><b>Weekly review</b><div style="margin:6px 0">${esc(a.msg)}</div>
  ${a.d?`<button onclick="applyKcal(${a.d})">Apply ${a.d>0?'+':''}${a.d} kcal (to ${t.kcal+a.d})</button>`:''}</div>
  <div class="card"><b>Targets</b><div class="mut">${t.kcal} kcal · protein ${t.protein} g · steps ${t.steps} · water ${t.water_l} L · sleep ${t.sleep_h} h · sat fat &lt; ${t.sat_fat_g_max} g · salt &lt; ${t.salt_g_max} g</div></div>
  <div class="card"><b>Rules</b><ul style="padding-left:18px;margin:6px 0">${PLAN.rules.map(r=>`<li style="margin:4px 0">${esc(r)}</li>`).join('')}</ul></div>
  <div class="card"><b>Ask the coach (free)</b><div class="mut">Tap copy, paste into the Claude chat and say what you want changed (injury, schedule, food). Claude updates plan.js, you reload.</div>
  <button style="margin-top:8px" onclick="copySummary()">Copy summary</button> <span id="cp" class="mut"></span></div>
  <div class="card"><b>Dates</b>${S.goals.map((g,i)=>`<div class="row" style="margin:6px 0"><span>${esc(g.name)}</span><input type="date" value="${g.date}" onchange="S.goals[${i}].date=this.value;save()"></div>`).join('')}</div>
  <div class="card"><b>Backup</b><div class="row" style="margin-top:6px"><button class="sec" onclick="exportData()">Export</button><button class="sec" onclick="$('#imp').click()">Import</button></div><input id="imp" type="file" accept=".json" style="display:none" onchange="importData(this)"></div>`;
}
function applyKcal(d){S.targets.kcal=Math.max(1700,Math.min(2400,S.targets.kcal+d));save();render()}
function summary(){
  const wk=S.workouts.filter(w=>w.date>=(()=>{const d=new Date();d.setDate(d.getDate()-14);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})());
  return JSON.stringify({today:today(),profile:{...PLAN.profile,...S.profile},targets:S.targets,goals:S.goals,body:S.body.slice(-8),trend:trend(),
    sessions_last14d:wk.map(w=>({date:w.date,name:w.name})),food_today:sums(today()),steps_last7:Object.entries(S.steps).slice(-7)},null,1);
}
function copySummary(){const t=summary();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>$('#cp').textContent='Copied!').catch(()=>{$('#cp').textContent='Copy failed - select manually';prompt('Copy:',t)})}
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='gymcoach-backup-'+today()+'.json';a.click()}
function importData(el){const f=el.files[0];if(!f)return;f.text().then(t=>{const d=JSON.parse(t);if(d.v!==1)throw 0;S=d;save();render()}).catch(()=>alert('Not a valid backup file'))}

function viewSetup(){
  return `<h2>Welcome - 1-minute setup</h2><div class="mut">Stays on this phone only. Nothing is uploaded.</div><div class="card">
  <div class="row"><input id="sw" type="number" step="0.1" inputmode="decimal" placeholder="weight kg"><input id="sh" type="number" inputmode="decimal" placeholder="height cm"></div>
  <input id="sa" type="number" inputmode="numeric" placeholder="age" style="margin-top:8px">
  <div class="mut" style="margin-top:10px">Goal 1 (e.g. wedding)</div><div class="row"><input id="g1n" placeholder="name"><input id="g1d" type="date"></div>
  <div class="mut" style="margin-top:10px">Goal 2 (optional)</div><div class="row"><input id="g2n" placeholder="name"><input id="g2d" type="date"></div>
  <button style="margin-top:12px" onclick="saveSetup()">Start</button></div>`;
}
function saveSetup(){
  const w=+$('#sw').value,h=+$('#sh').value;if(!(w>30&&w<250&&h>100&&h<250)){alert('Enter a valid weight and height');return}
  S.profile={weight:w,height_cm:h,age:+$('#sa').value||null,start_date:today()};
  S.body=[{date:today(),weight:w,waist:null}];
  S.goals=[['g1n','g1d'],['g2n','g2d']].map(([n,d])=>({name:$('#'+n).value.trim()||'Goal',date:$('#'+d).value})).filter(g=>g.date);
  save();render();
}
/* ---------- shell ---------- */
const TABS=[['today','Today','🏠'],['food','Food','🍗'],['progress','Progress','📈'],['coach','Coach','🧠']];
function go(t){tab=t;render();window.scrollTo(0,0)}
function render(){
  const v=!S.profile?viewSetup:{today:viewToday,workout:viewWorkout,food:viewFood,progress:viewProgress,coach:viewCoach}[tab];
  $('#app').innerHTML=v();if(tab==='workout')updWo();
  $('#nav').innerHTML=TABS.map(([k,l,ic])=>`<button class="${k===tab||(tab==='workout'&&k==='today')?'on':''}" onclick="go('${k}')"><span>${ic}</span>${l}</button>`).join('');
}
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
