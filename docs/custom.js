/* Custom plans: day id = weekday number (1 Monday to 7 Sunday), so edits never shift logged workouts. */
const TYPES={
 Cardio:[4,['bike','treadmill','toeTaps','ladderSide','ropes','ladderQuick','tankPush','elliptical','rower','climber','burpee']],
 Arms:[6,['altCurl','ropeTri','hammer','seatTri','preacher1','revTri','ezCurl','cgBench','preacherEZ','incPushTri']],
 Legs:[6,['legExt','stepUp','hipThrust','backLunge','calfRaise','bridge','bosuSquat','machDead','frog','frontLunge']],
 Chest:[5,['dbPress','decChestPress','incMach','cableFly','incPush','chestDip','incFly','decFly']],
 Back:[5,['cableRow','pulldown1','highRow','facePull','lbExt','cablePullover','bbRow','vbarPull','ropePullover']],
 Shoulders:[5,['shPress','facePull','frontRaise','revFly','shrug','cableRow','highRow','cableShPress','ropeFront']],
 Core:[5,['plank','crunch','bridge','legRaise','sidePlank','bicycle','kneeRaise','declineSitup','ballHyper','abRoller','hipDrop']],
 'Full body':[6,['dbPress','cableRow','legExt','hipThrust','altCurl','ropeTri','plank','stepUp','highRow','bridge']],
 Stretch:[3,['catCow','quadStretch','hockey']]};
const SHORT={Shoulders:'Shldr','Full body':'Full'},PFIX=Object.assign({},FIXREP,{bike:'15 min',treadmill:'15 min',elliptical:'15 min',rower:'10 min',quadStretch:'hold',hockey:'hold',ropes:'30 s',climber:'20/side',burpee:'7',bicycle:'15/side',kneeRaise:'12',declineSitup:'15',ballHyper:'10',abRoller:'15',hipDrop:'12',ladderSide:'1 length',ladderKick:'1 length',ladderCross:'1 length',ladderKnee:'1 length',tankPull:'x1',frog:'12'});
Object.assign(PFIX,LIBFIX);for(const t in LIBTYPE)TYPES[t][1].push(...LIBTYPE[t]);
const ONE=id=>EX[id][3]===2||['catCow','quadStretch','hockey','pendulum'].includes(id)?1:0;
const mk=id=>['',id,PFIX[id]||'','',ONE(id)],relab=a=>{a.forEach((x,i)=>x[0]=String(i+1));return a;};
function fill(t){const [n,l]=TYPES[t],ids=l.filter(k=>risk(k).lv<2).slice(0,n);if(!['Cardio','Stretch'].includes(t)&&risk('catCow').lv<2)ids.push('catCow');return relab(ids.map(mk));}
const isC=ph=>!!(PH[ph]&&PH[ph].custom);
function syncPlans(){for(const k in PH)if(PH[k].custom&&!(S.plans||{})[k])delete PH[k];Object.assign(PH,S.plans||{});}
/* Workouts not yet started follow the edited plan. Anything with logged sets keeps the exercises it was logged with. */
function touch(id){for(const k in S.logs){const l=S.logs[k],r=S.runs.find(r=>r.id===k.split('|')[0]);if(r&&r.ph===id&&!l.done&&!l.v.some(x=>x&&x.some(y=>y))){if(l.skip){delete l.its;}else delete S.logs[k];}}save();}
const setDay=(p,d,t)=>{if(t==='Rest')delete p.d[d];else p.d[d]=[t,fill(t),t];};
function startPlan(id){const t=today(),r={id:'r'+Date.now(),ph:id,start:t,from:t,first:1,days:[]};S.runs.push(r);S.run=r.id;save();}
Object.assign(viewers,{
builder(){const p=PH[V.id],r=run(),act=r&&r.ph===V.id,n=days(V.id).length;
 return hdr(act?'Edit my plan':'Build my plan')+`<h2 style="margin-top:4px">Plan name</h2><input class="f" id="pname" maxlength="30" aria-label="Plan name" value="${esc(p.n)}">
 <h2>Quick start</h2><div class="chips"><button data-a="quick" data-v="0">Cardio, arms, legs: 3 days</button><button data-a="quick" data-v="1">Cardio, arms, legs, twice: 6 days</button></div>
 <h2>Your week</h2>${DL.map((dn,i)=>{const x=p.d[i+1],a=x?x[1].filter(q=>risk(q[1]).lv===2).length:0;return `<div class="area"><div class="row"><b style="width:44px">${DN[i]}</b><select class="f gr" data-type="${i+1}" aria-label="Workout type for ${dn}">${['Rest'].concat(Object.keys(TYPES)).map(t=>`<option ${(x?x[2]:'Rest')===t?'selected':''}>${t}</option>`).join('')}</select></div>
 ${x?`<button class="row" style="min-height:48px;margin-top:4px" data-a="day" data-d="${i+1}"><span class="gr sm">${x[0]!==x[2]?'<b>'+esc(x[0])+'</b>, ':''}${x[1].length} exercise${x[1].length===1?'':'s'}${a?`, <span style="color:var(--cor)">${a} to avoid</span>`:''}</span><span class="lk" style="min-height:0">Change exercises</span></button>`:''}</div>`;}).join('')}
 <p class="sm mut">${n?n+' workout'+(n>1?'s':'')+' a week for 8 weeks. Changes save by themselves.':'Choose a type for at least one day.'}${injOn()?' Exercises your injury filter says to avoid are left out when a day is filled.':''}</p>
 ${n===7?'<div class="note">There is no rest day in this week. Consider leaving at least one.</div>':''}
 ${act?'<button class="btn" data-a="back">Done</button>':`<button class="btn" data-a="pstart">Start this plan today</button>${r?`<p class="sm mut">Your ${esc(PH[r.ph].n)} progress is kept, and you can go back to it from Plan.</p>`:''}${S.runs.some(q=>q.ph===V.id)?'':'<button class="btn txt" data-a="pdel">Delete this plan</button>'}`}`;},
day(){const p=PH[V.id],x=p.d[V.d],R=['','6','8','10','12','15','20','20 s','30 s','40 s','60 s','10/side','15/side','20/side','1 length','2 lengths','5 min','10 min','15 min','20 min','30 min','45 min'];
 return hdr(DL[V.d-1],p.n)+`<h2 style="margin-top:4px">Workout name</h2><input class="f" id="dname" maxlength="24" aria-label="Workout name" value="${esc(x[0])}"><h2>Exercises</h2>
 ${x[1].map((it,i)=>{const o=R.includes(it[2])?R:R.concat(it[2]);return `<div class="card"><div class="row"><button class="row gr" data-a="ex" data-id="${it[1]}">${thumb(it[1])}<div class="gr"><b>${EX[it[1]][0]}</b><div class="sm mut">${EX[it[1]][2]}</div></div>${rtag(it[1])}</button></div>
 <div class="two"><select class="f" data-sets="${i}" aria-label="Sets of ${EX[it[1]][0]}">${[0,1,2,3,4,5].map(n=>`<option value="${n}" ${it[4]===n?'selected':''}>${n?n+' set'+(n>1?'s':''):'Weekly sets'}</option>`).join('')}</select><select class="f" data-reps="${i}" aria-label="Reps of ${EX[it[1]][0]}">${o.map(v=>`<option value="${v}" ${it[2]===v?'selected':''}>${v?rp(v):'Weekly reps'}</option>`).join('')}</select></div>
 <div class="two"><button data-a="mv" data-i="${i}" data-v="-1" ${i?'':'disabled'}>Move up</button><button data-a="mv" data-i="${i}" data-v="1" ${i<x[1].length-1?'':'disabled'}>Move down</button><button data-a="rm" data-i="${i}">Remove</button></div></div>`;}).join('')||'<p class="mut">No exercises yet. Add at least one.</p>'}
 <button class="btn sec" data-a="pick">Add exercises</button><button class="btn" data-a="back">Done</button><p class="sm mut">“Weekly” follows the 8-week pattern: light in weeks 1 and 5, then heavier with fewer reps.</p>`;},
pick(){const x=PH[V.id].d[V.d],q=(V.q||'').toLowerCase(),c=V.c||'',ids=(c?TYPES[c][1]:Object.keys(EX).sort((a,b)=>EX[a][0]<EX[b][0]?-1:1)).filter(k=>(EX[k][0]+' '+EX[k][2]).toLowerCase().includes(q));
 return hdr('Add exercises',DL[V.d-1]+', '+x[1].length+' chosen')+`<input class="f" id="q" type="search" aria-label="Search exercises" placeholder="Search by name or muscle" value="${esc(V.q||'')}"><div class="chips">${['All'].concat(Object.keys(TYPES)).map(t=>`<button data-a="pc" data-v="${t==='All'?'':t}" class="${c===(t==='All'?'':t)?'on':''}">${t}</button>`).join('')}</div>
 <div id="dl">${ids.map(k=>{const on=x[1].some(i=>i[1]===k);return `<button class="row" style="padding:9px 0;border-bottom:1px solid var(--line)" data-a="padd" data-id="${k}" aria-pressed="${on}">${thumb(k)}<div class="gr"><b>${EX[k][0]}</b><div class="sm mut">${EX[k][2]}</div>${rtag(k)}</div><span class="tag ${on?'':'m'}">${on?'✓ Added':'Add'}</span></button>`;}).join('')||'<p class="mut">Nothing matches.</p>'}</div><button class="btn" data-a="back">Done</button>`;}});
const newPlan=()=>{S.plans=S.plans||{};const id='c'+Date.now(),p={n:'My plan'+(Object.keys(S.plans).length?' '+(Object.keys(S.plans).length+1):''),info:'Your own plan.',custom:1,full:1,d:{}};S.plans[id]=p;[1,3,5].forEach((d,i)=>setDay(p,d,['Cardio','Arms','Legs'][i]));syncPlans();save();return id;};
Object.assign(ACT,{
 build:()=>go({t:'builder',id:newPlan()}),pedit:b=>go({t:'builder',id:b.dataset.id}),
 quick:b=>{const p=PH[V.id];if(days(V.id).some(d=>p.d[d][3])&&!confirm('This replaces the exercises you changed. Continue?'))return;p.d={};(+b.dataset.v?[1,2,3,4,5,6]:[1,3,5]).forEach((d,i)=>setDay(p,d,['Cardio','Arms','Legs'][i%3]));touch(V.id);keep();},
 day:b=>go({t:'day',id:V.id,d:+b.dataset.d}),pick:()=>go({t:'pick',id:V.id,d:V.d}),pc:b=>{V.c=b.dataset.v;keep();},
 padd:b=>{const x=PH[V.id].d[V.d],i=x[1].findIndex(q=>q[1]===b.dataset.id);if(i>=0)x[1].splice(i,1);else x[1].push(mk(b.dataset.id));relab(x[1]);x[3]=1;touch(V.id);keep();},
 mv:b=>{const x=PH[V.id].d[V.d],i=+b.dataset.i,j=i+ +b.dataset.v;[x[1][i],x[1][j]]=[x[1][j],x[1][i]];relab(x[1]);x[3]=1;touch(V.id);keep();},
 rm:b=>{const x=PH[V.id].d[V.d];x[1].splice(+b.dataset.i,1);relab(x[1]);x[3]=1;touch(V.id);keep();},
 pstart:()=>{const ds=days(V.id);if(!ds.length||ds.some(d=>!PH[V.id].d[d][1].length)){alert(ds.length?'One of your days has no exercises. Add some or set it to Rest.':'Choose a type for at least one day first.');return;}startPlan(V.id);st=[];V={t:'today'};render();M.scrollTop=0;},
 pdel:()=>{if(!confirm('Delete this plan?'))return;const id=V.id;delete S.plans[id];st=st.filter(x=>x[0].id!==id);syncPlans();save();if(!back()){V={t:run()?'plan':'setup'};render();}},
 resume:b=>{const r=S.runs.find(x=>x.id===b.dataset.id),n=nextS(r);if(n){r.start=add(monday(today()),-(n.w-r.first)*7);delete r.from;}S.run=r.id;save();st=[];V={t:'today'};render();M.scrollTop=0;}});
document.addEventListener('change',e=>{const t=e.target,p=PH[V.id];if(t.dataset.type){const d=+t.dataset.type;if(p.d[d]&&p.d[d][3]&&!confirm('This replaces the exercises you changed for this day. Continue?')){keep();return;}setDay(p,d,t.value);touch(V.id);keep();}
 else if(t.id==='pname'){p.n=t.value.trim()||'My plan';save();}else if(t.id==='dname'){const x=p.d[V.d];x[0]=t.value.trim()||x[2];touch(V.id);}
 else if(t.dataset.sets){const x=p.d[V.d];x[1][+t.dataset.sets][4]=+t.value;x[3]=1;touch(V.id);}else if(t.dataset.reps){const x=p.d[V.d];x[1][+t.dataset.reps][2]=t.value;x[3]=1;touch(V.id);}});
syncPlans();render();autoCheck();
