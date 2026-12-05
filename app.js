'use strict';
const KEY='gymcoach.v1';
const $=s=>document.querySelector(s);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=load();let tab='today';let draft=null;
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)return s}catch(e){}
  return {v:1,profile:null,targets:{...PLAN.targets},goals:[],workouts:[],food:[],body:[],steps:{}}}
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
function viewToday(){
  const ws=weekSessions(),t=S.targets,f=sums(today()),nw=nextWorkout();
  const goals=S.goals.map(g=>`<span class="pill">${esc(g.name)}: <b>${Math.max(0,daysTo(g.date))}</b> days</span>`).join('');
  const kc=f.kcal>t.kcal?'var(--warn)':'';
  return `<h2>Today</h2><div>${goals}</div>
  <div class="card"><b>This week: ${ws}/${PLAN.profile.target_days} sessions</b> <span class="mut">(floor ${PLAN.profile.min_days})</span>${bar(ws,PLAN.profile.target_days)}
  <div class="mut" style="margin-top:6px">${ws>=PLAN.profile.min_days?'Floor reached - everything extra is a bonus.':'Missing a session? Do Home 20 min - never zero.'}</div></div>
  <div class="card"><b>Next: ${esc(nw.name)}</b><div class="mut">${nw.ex.map(e=>esc(e[0])).join(' · ')}</div>
  <div class="row" style="margin-top:10px"><button onclick="startWorkout('${nw.id}')">Start gym session</button><button class="sec" onclick="startWorkout('H')">Can't go - Home 20 min</button></div></div>
  <div class="card"><b>Food today</b><div class="mut">${f.kcal} / ${t.kcal} kcal</div>${bar(f.kcal,t.kcal,kc)}
  <div class="mut" style="margin-top:6px">Protein ${f.p} / ${t.protein} g</div>${bar(f.p,t.protein,'var(--ac)')}
  <div style="margin-top:8px"><button class="sec sm" onclick="go('food')">Log food</button></div></div>
  <div class="card"><b>Daily habits</b><div class="mut">Steps ${t.steps} · water ${t.water_l} L · sleep ${t.sleep_h} h · 10-min walk after meals</div>
  <div class="row" style="margin-top:8px"><input id="steps" type="number" inputmode="numeric" placeholder="steps today" value="${S.steps[today()]||''}"><button class="sm fix" onclick="saveSteps()">Save</button></div></div>`;
}
function startWorkout(id){
  const w=id==='H'?PLAN.home:PLAN.rotation.find(r=>r.id===id);
  draft={id:w.id,name:w.name,ex:w.ex.map(e=>({name:e[0],target:e[1]+' x '+e[2],sets:Array.from({length:e[1]},()=>({w:'',r:''}))})),note:w.note||''};
  tab='workout';render();
}
function viewWorkout(){
  if(!draft)return viewToday();
  return `<h2>${esc(draft.name)}</h2><div class="mut">${esc(draft.note)} Enter weight (kg) and reps. Leave blank = skipped.</div>`+
  draft.ex.map((e,i)=>`<div class="card"><b>${esc(e.name)}</b> <span class="mut">${e.target}</span>${lastSets(e.name)?`<div class="mut">Last: ${esc(lastSets(e.name))}</div>`:''}
  ${e.sets.map((s,j)=>`<div class="set"><span class="mut">#${j+1}</span><input type="number" inputmode="decimal" placeholder="kg" value="${s.w}" oninput="draft.ex[${i}].sets[${j}].w=this.value"><input type="number" inputmode="numeric" placeholder="reps" value="${s.r}" oninput="draft.ex[${i}].sets[${j}].r=this.value"></div>`).join('')}</div>`).join('')+
  `<div class="row"><button class="ok" onclick="finishWorkout()">Finish &amp; save</button><button class="sec" onclick="draft=null;go('today')">Cancel</button></div>`;
}
function finishWorkout(){
  const ex=draft.ex.map(e=>({name:e.name,sets:e.sets.map(s=>({w:s.w,r:s.r}))}));
  const did=ex.some(e=>e.sets.some(s=>s.r));
  if(!did&&!confirm('Nothing entered. Save as done anyway?'))return;
  S.workouts.push({date:today(),type:draft.id,name:draft.name,ex});save();draft=null;go('today');
}
function saveSteps(){const v=+$('#steps').value;if(v>=0){S.steps[today()]=v;save();render()}}
function viewFood(){
  const f=S.food.filter(x=>x.date===today()),t=sums(today());
  return `<h2>Food</h2><div class="card"><b>${t.kcal} / ${S.targets.kcal} kcal · ${t.p} / ${S.targets.protein} g protein</b>
  <div class="mut">Estimates are rough. Protein first, then fill calories.</div>
  ${f.map((x,i)=>`<div class="row" style="margin-top:6px"><span>${esc(x.name)} <span class="mut">${x.kcal} kcal · ${x.p} g</span></span><button class="sm sec fix" onclick="delFood(${S.food.indexOf(x)})">x</button></div>`).join('')||'<div class="mut">Nothing logged yet.</div>'}</div>
  <h3>Quick add</h3><div class="chips">${PLAN.foods.map((x,i)=>`<button onclick="addFood(${i})">${esc(x[0])}</button>`).join('')}</div>
  <h3>Custom</h3><div class="card"><input id="fn" placeholder="name"><div class="row" style="margin-top:6px"><input id="fk" type="number" inputmode="numeric" placeholder="kcal"><input id="fp" type="number" inputmode="numeric" placeholder="protein g"></div>
  <button style="margin-top:8px" onclick="addCustom()">Add</button></div>`;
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
  const b=S.body.slice().sort((a,c)=>a.date.localeCompare(c.date)),w=b.filter(x=>x.weight);
  let chart='';
  if(w.length>=2){const W=300,H=110,min=Math.min(...w.map(x=>x.weight))-1,max=Math.max(...w.map(x=>x.weight))+1;
    const pts=w.map((x,i)=>`${(i/(w.length-1)*(W-20)+10).toFixed(1)},${(H-10-(x.weight-min)/(max-min)*(H-20)).toFixed(1)}`).join(' ');
    chart=`<svg viewBox="0 0 ${W} ${H}" style="width:100%"><polyline fill="none" stroke="#4ade80" stroke-width="2.5" points="${pts}"/></svg><div class="mut">${w[0].weight} kg -> ${w[w.length-1].weight} kg</div>`}
  const ws=w.length?w[w.length-1].weight:'-';
  return `<h2>Progress</h2><div class="card"><b>Weekly check-in</b><div class="mut">Same morning, after the toilet, before food. Waist = at the navel, relaxed.</div>
  <div class="row" style="margin-top:8px"><input id="bw" type="number" step="0.1" inputmode="decimal" placeholder="weight kg"><input id="bwa" type="number" step="0.5" inputmode="decimal" placeholder="waist cm"></div>
  <button style="margin-top:8px" onclick="saveBody()">Save</button></div>
  <div class="card">${chart||'<div class="mut">Add a second weigh-in to see the chart.</div>'}<div class="mut">Now ${ws} kg · start ${w.length?w[0].weight:'-'} kg</div></div>
  <div class="card"><b>Entries</b>${b.slice().reverse().map(x=>`<div class="mut">${x.date} · ${x.weight||'-'} kg · waist ${x.waist||'-'} cm</div>`).join('')}</div>
  <div class="card"><b>Photos</b><div class="mut">Next set: every 2 weeks, same light, front / side / back. Keep them on your phone only (never in the app or git). Take a day-0 set now.</div></div>`;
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
const TABS=[['today','Today'],['food','Food'],['progress','Progress'],['coach','Coach']];
function go(t){tab=t;render();window.scrollTo(0,0)}
function render(){
  const v=!S.profile?viewSetup:{today:viewToday,workout:viewWorkout,food:viewFood,progress:viewProgress,coach:viewCoach}[tab];
  $('#app').innerHTML=v();
  $('#nav').innerHTML=TABS.map(([k,l])=>`<button class="${k===tab||(tab==='workout'&&k==='today')?'on':''}" onclick="go('${k}')">${l}</button>`).join('');
}
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
