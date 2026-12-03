{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const parse=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const shift=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const WD=['Ravivar','Somvar','Mangalvar','Budhvar','Guruvar','Shukravar','Shanivar'];
const dlabel=s=>{const d=parse(s);return d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()};
const rs=n=>'₹'+(Math.round(n*100)/100).toLocaleString('en-IN',{maximumFractionDigits:2});
const srs=n=>(n<-0.004?'−':'')+rs(Math.abs(n));
const gid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const T={sale:{l:'Sale',ic:'₹',sign:0,cash:1},in:{l:'Payment aaya',ic:'↓',sign:-1,cash:1},out:{l:'Payment gaya',ic:'↑',sign:1,cash:1},cg:{l:'Udhaar diya',ic:'U↗',sign:1,cash:0},ct:{l:'Udhaar liya',ic:'U↙',sign:-1,cash:0},sal:{l:'Salary / advance diya',ic:'₹',sign:0,cash:1}};
let W={},ATT={},P={},E={},loading=false,me='';
const NM={};
const who=id=>!id?'':id===me?'Aap':(NM[id]||'').split(' ')[0];
function names(){}
const V={tab:'day',day:today(),pid:null,q:'',aq:'',at:'',am:'',wid:null,wm:today().slice(0,7),hd:today()};

const all=()=>Object.keys(E).map(id=>({id,...E[id]}));
const tot=list=>{const t={sale:0,in:0,out:0,cg:0,ct:0,sal:0,ic:0,ip:0,oc:0,op:0};for(const e of list){if(t[e.type]==null)continue;t[e.type]+=e.amt;if(T[e.type].cash){const ph=e.mode==='phone',inn=e.type==='sale'||e.type==='in';t[(inn?'i':'o')+(ph?'p':'c')]+=e.amt}}t.in+=t.sale;t.out+=t.sal;return t};
const mtxt=e=>T[e.type]&&T[e.type].cash?(e.mode==='phone'?'Phone se':'Cash'):'';
function bals(){const b={};for(const id in P)b[id]=0;for(const e of all())if(e.pid in b&&T[e.type])b[e.pid]+=T[e.type].sign*e.amt;return b}
const pname=id=>id&&P[id]?P[id].name:'Bina party';
const ename=e=>e.type==='sale'?(e.mode==='phone'?'Phone sale':'Cash sale'):e.type==='sal'?(W[e.wid]?W[e.wid].name:'Worker')+' (worker)':pname(e.pid);
const findParty=n=>{n=n.trim().toLowerCase();return Object.keys(P).find(id=>(P[id].name||'').trim().toLowerCase()===n)||''};
const empty=t=>`<li class="empty">${t}</li>`;
const SHOP='Shree Bhagawati Electricals';
const isum=e=>(e.items||[]).map(i=>i.n+(i.q?' '+i.q+(i.r?' × '+rs(i.r):''):i.r?' '+rs(i.r):'')).join(', ');
const idet=e=>e.items&&e.items.length?' · '+esc(isum(e)):'';
function rates(){const m={};all().sort((a,b)=>(a.ts||0)-(b.ts||0)).forEach(e=>(e.items||[]).forEach(i=>{if(i.n&&i.r)m[i.n.trim().toLowerCase()]=i.r}));return m}
function addItem(i){const d=document.createElement('div');d.className='irow';
  d.innerHTML=`<input class="in" list="idl" maxlength="60" placeholder="Item ka naam (jaise: 1.5mm wire)" aria-label="Item ka naam" value="${esc(i&&i.n||'')}"><input class="iq" type="number" inputmode="decimal" step="any" min="0" placeholder="Qty" aria-label="Quantity" value="${i&&i.q||''}"><input class="ir" type="number" inputmode="decimal" step="any" min="0" placeholder="Rate ₹" aria-label="Rate" value="${i&&i.r||''}"><span class="it">₹0</span><button type="button" class="ix" data-act="delitem" aria-label="Item hatayein">×</button>`;
  $('#ilist').appendChild(d);return d}
function readItems(){return[...document.querySelectorAll('#ilist .irow')].map(r=>({n:r.querySelector('.in').value.trim(),q:+r.querySelector('.iq').value||0,r:+r.querySelector('.ir').value||0})).filter(i=>i.n)}
function recalc(){let s=0,any=false;document.querySelectorAll('#ilist .irow').forEach(r=>{const q=+r.querySelector('.iq').value||0,rt=+r.querySelector('.ir').value||0,v=rt?(q||1)*rt:0;r.querySelector('.it').textContent=rs(v);if(v){s+=v;any=true}});
  if(any){$('#eamt').value=Math.round(s*100)/100;$('#ahint').textContent='Items ka total — chahein to rakam badal sakte hain.'}else $('#ahint').textContent=''}

function note(t){$('#note').textContent=t}
let tt;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),2200)}

function row(e){const t=T[e.type]||T.in;const c=e.type==='in'||e.type==='sale'?'cin':e.type==='out'||e.type==='sal'?'cout':'cud';
  return `<li><button class="row" data-act="edit" data-id="${esc(e.id)}"><span class="ic ${esc(e.type)}" aria-hidden="true">${t.ic}</span><span class="who"><b>${esc(ename(e))}</b><small>${e.type==='sale'?'':t.l}${e.type==='sale'?mtxt(e)==='Cash'?'Counter':'UPI / phone':mtxt(e)?' · '+mtxt(e):''}${idet(e)}${e.note?' · '+esc(e.note):''}${who(e.by)?' · '+esc(who(e.by))+' ki entry':''}</small></span><span class="amt ${c}">${e.type==='in'||e.type==='sale'?'+':e.type==='out'||e.type==='sal'?'−':''}${rs(e.amt)}${t.cash?'':'<small>udhaar</small>'}</span></button></li>`}

function dayView(){
  const d=V.day,list=all().filter(e=>e.date===d).sort((a,b)=>(a.ts||0)-(b.ts||0)),t=tot(list),isT=d===today();
  let wk='',wi=0,wo=0;
  for(let i=0;i<7;i++){const x=shift(d,-i),tx=tot(all().filter(e=>e.date===x));wi+=tx.in;wo+=tx.out;
    wk+=`<tr data-act="goday" data-d="${x}" tabindex="0"><td>${WD[parse(x).getDay()].slice(0,-3)}, ${dlabel(x).replace(/ \d{4}$/,'')}</td><td class="cin">${rs(tx.in)}</td><td class="cout">${rs(tx.out)}</td><td>${srs(tx.in-tx.out)}</td></tr>`}
  const mk=d.slice(0,7),mt=tot(all().filter(e=>(e.date||'').startsWith(mk)));
  return `<section class="hero">
   <div class="datebar"><button class="nav" data-act="prev" aria-label="Pichhla din">‹</button>
    <label class="dl"><span>${isT?'Aaj · ':''}${WD[parse(d).getDay()]}</span><b>${dlabel(d)}</b><input type="date" id="dpick" value="${d}" aria-label="Tareekh chunein"></label>
    <button class="nav" data-act="next" aria-label="Agla din">›</button>${isT?'':'<button class="todayb" data-act="today">Aaj</button>'}</div>
   <div class="figs"><div class="fig"><span>Kul aaya</span><b class="cin">${rs(t.in)}</b></div>
    <div class="fig"><span>Kul gaya</span><b class="cout">${rs(t.out)}</b></div>
    <div class="fig net"><span>Din ka bacha (aaya − gaya)</span><b class="${t.in-t.out<0?'cout':'cin'}">${srs(t.in-t.out)}</b></div></div>
   <p class="udh">Sale ${rs(t.sale)} · Aaya cash ${rs(t.ic)} · phone ${rs(t.ip)}${t.out?` · Gaya cash ${rs(t.oc)} · phone ${rs(t.op)}`:''}</p>
   ${t.cg||t.ct?`<p class="udh">Is din udhaar diya ${rs(t.cg)} · udhaar liya ${rs(t.ct)}</p>`:''}
  </section>
  <main><h3>${list.length} entries is din</h3>
   <ul class="list">${list.length?list.map(row).join(''):empty(loading?'Khata khul raha hai…':'Is din koi entry nahi. Neeche “+ Nayi entry” dabayein.')}</ul>
   ${list.length?(SH.d=dShare(d),`<div class="plinks share">${shareBtns('d','')}</div>`):''}
   <h3>Pichhle 7 din</h3>
   <table class="tbl"><thead><tr><th>Din</th><th>Aaya</th><th>Gaya</th><th>Bacha</th></tr></thead><tbody>${wk}</tbody>
   <tfoot><tr><td>7 din total</td><td class="cin">${rs(wi)}</td><td class="cout">${rs(wo)}</td><td>${srs(wi-wo)}</td></tr></tfoot></table>
   <p class="sumline" style="margin-top:12px">${MON[+mk.slice(5)-1]} ${mk.slice(0,4)} ka total: aaya <b class="cin">${rs(mt.in)}</b> · gaya <b class="cout">${rs(mt.out)}</b> · bacha <b>${srs(mt.in-mt.out)}</b></p>
  </main>`}

function partyView(){
  const b=bals();let lena=0,dena=0;for(const id in b){if(b[id]>0)lena+=b[id];else dena-=b[id]}
  return `<section class="hero"><h2 class="ht">Kisko kitna baaki hai</h2>
   <div class="figs"><div class="fig"><span>Kul lena hai</span><b class="cin">${rs(lena)}</b><small>Log aapko denge</small></div>
   <div class="fig"><span>Kul dena hai</span><b class="cout">${rs(dena)}</b><small>Aapko dena hai</small></div></div></section>
  <main><div class="tools"><input id="pq" type="search" placeholder="Party ka naam dhoondhein" value="${esc(V.q)}" aria-label="Party dhoondhein"><button class="btn ghost" data-act="newparty">+ Nayi party</button></div>
  <ul class="list" id="plist"></ul></main>`}
function fillParties(){
  const el=$('#plist');if(!el)return;const b=bals(),q=V.q.trim().toLowerCase(),last={};
  for(const e of all())if(e.pid&&(!last[e.pid]||e.date>last[e.pid]))last[e.pid]=e.date;
  const ids=Object.keys(P).filter(id=>(P[id].name||'').toLowerCase().includes(q)).sort((x,y)=>Math.abs(b[y])-Math.abs(b[x])||(P[x].name||'').localeCompare(P[y].name||''));
  el.innerHTML=ids.length?ids.map(id=>{const v=b[id],st=Math.abs(v)<0.005?['cud','Hisab barabar']:v>0?['cin','Lena hai']:['cout','Dena hai'];
    return `<li><button class="row" data-act="party" data-id="${esc(id)}"><span class="av" aria-hidden="true">${esc((P[id].name||'?').trim().charAt(0).toUpperCase())}</span><span class="who"><b>${esc(P[id].name)}</b><small>${last[id]?'Aakhri entry: '+dlabel(last[id]):'Abhi koi entry nahi'}</small></span><span class="amt ${st[0]}">${rs(Math.abs(v))}<small>${st[1]}</small></span></button></li>`}).join('')
   :empty(loading?'Khata khul raha hai…':q?'Is naam ki koi party nahi.':'Abhi koi party nahi. Entry karte waqt naam likhenge to party apne aap ban jayegi.')}

function partyDetail(id){
  const p=P[id],list=all().filter(e=>e.pid===id).sort((a,c)=>a.date<c.date?-1:a.date>c.date?1:(a.ts||0)-(c.ts||0));
  let run=0;const rows=list.map(e=>{run+=(T[e.type]?.sign||0)*e.amt;return{...e,run}}).reverse();
  const v=run,lab=Math.abs(v)<0.005?'Hisab barabar':v>0?'Inse lena hai':'Inko dena hai';
  const ph=String(p.phone||'').replace(/\D/g,''),wa=ph.length>=10?(ph.length===10?'91'+ph:ph):'';
  const msg=`Namaste ${p.name} ji, aapke khate me ${rs(v)} baaki hai. Kripya payment kar dein. Dhanyavaad — ${SHOP}`;
  return `<section class="hero"><button class="back" data-act="back">‹ Sab party</button>
   <h2 class="ht" style="margin-top:4px">${esc(p.name)}</h2>
   <div class="figs"><div class="fig net"><span>${lab}</span><b class="${v>0?'cin':v<0?'cout':''}">${rs(Math.abs(v))}</b></div></div>
   <div class="quick"><button data-act="quick" data-type="in">↓ Payment aaya</button><button data-act="quick" data-type="out">↑ Payment gaya</button><button data-act="quick" data-type="cg">Udhaar diya</button><button data-act="quick" data-type="ct">Udhaar liya</button></div>
   <div class="plinks">${ph?`<span>Mob: ${esc(p.phone)}</span>`:''}${wa&&v>0?`<a href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Payment yaad dilayein</a>`:''}${(SH.p=pShare(id),shareBtns('p',p.phone))}<button data-act="editparty">Naam / number badlein</button></div>
  </section>
  <main><h3>${list.length} entries</h3>${list.length?`<div class="scroll"><table class="tbl stack"><thead><tr><th>Tareekh</th><th>Detail</th><th>Rakam</th><th>Baaki</th></tr></thead><tbody>${rows.map(e=>{const t=T[e.type]||T.in;
    return `<tr data-act="edit" data-id="${esc(e.id)}" tabindex="0"><td>${dlabel(e.date)}</td><td class="wrapc">${t.l}${mtxt(e)?' · '+mtxt(e):''}${idet(e)}${e.note?' · '+esc(e.note):''}${who(e.by)?' · '+esc(who(e.by)):''}</td><td class="${e.type==='in'?'cin':e.type==='out'?'cout':''}">${rs(e.amt)}</td><td>${rs(Math.abs(e.run))} <small class="${e.run>0?'cin':e.run<0?'cout':'cud'}">${e.run>0.004?'lena':e.run<-0.004?'dena':''}</small></td></tr>`}).join('')}</tbody></table></div>`
   :'<ul class="list">'+empty('Is party ki koi entry nahi. Upar ke button se entry karein.')+'</ul>'}</main>`}

function allView(){
  return `<section class="hero"><h2 class="ht">Sab entries</h2><div class="figs" id="afigs"></div></section>
  <main><div class="tools"><input id="aq" type="search" placeholder="Party, item ya note dhoondhein" value="${esc(V.aq)}" aria-label="Dhoondhein">
   <select id="at" aria-label="Type"><option value="">Sab type</option>${Object.keys(T).map(k=>`<option value="${k}"${V.at===k?' selected':''}>${T[k].l}</option>`).join('')}</select>
   <input id="am" type="month" value="${esc(V.am)}" aria-label="Mahina"></div>
  <p class="sumline" id="acount"></p><ul class="list" id="alist"></ul></main>`}
function fillAll(){
  const el=$('#alist');if(!el)return;const q=V.aq.trim().toLowerCase();
  const list=all().filter(e=>(!V.at||e.type===V.at)&&(!V.am||(e.date||'').startsWith(V.am))&&(!q||ename(e).toLowerCase().includes(q)||(e.note||'').toLowerCase().includes(q)||isum(e).toLowerCase().includes(q)))
    .sort((a,b)=>a.date>b.date?-1:a.date<b.date?1:(b.ts||0)-(a.ts||0));
  const t=tot(list);
  $('#afigs').innerHTML=`<div class="fig"><span>Kul aaya</span><b class="cin">${rs(t.in)}</b></div><div class="fig"><span>Kul gaya</span><b class="cout">${rs(t.out)}</b></div><div class="fig net"><span>Bacha (aaya − gaya)</span><b>${srs(t.in-t.out)}</b></div>`;
  $('#acount').textContent=list.length+' entries'+(t.cg||t.ct?` · udhaar diya ${rs(t.cg)} · udhaar liya ${rs(t.ct)}`:'')+(list.length>400?' · pehli 400 dikh rahi hain':'');
  let h='',last='';for(const e of list.slice(0,400)){if(e.date!==last){last=e.date;h+=`<li class="sumline" style="margin:0;padding:10px 14px 4px;font-weight:700">${dlabel(e.date)}</li>`}h+=row(e)}
  el.innerHTML=h||empty(loading?'Khata khul raha hai…':'Koi entry nahi mili.')}

function render(){
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===V.tab?'page':'false'));
  if(V.pid&&!P[V.pid])V.pid=null;
  if(V.wid&&!W[V.wid])V.wid=null;SH={};
  $('#app').innerHTML=V.tab==='day'?dayView():V.tab==='party'?(V.pid?partyDetail(V.pid):partyView()):V.tab==='work'?(V.wid?workerDetail(V.wid):workView()):allView();
  fillParties();fillAll();
  $('#pdl').innerHTML=Object.keys(P).map(id=>`<option value="${esc(P[id].name)}"></option>`).join('');
  const inames={};all().forEach(e=>(e.items||[]).forEach(i=>{if(i.n)inames[i.n.trim().toLowerCase()]=i.n.trim()}));
  $('#idl').innerHTML=Object.values(inames).sort().map(n=>`<option value="${esc(n)}"></option>`).join('');
}

/* ---- workers ---- */
const curM=()=>today().slice(0,7);
const mShift=(m,n)=>{const[y,mo]=m.split('-').map(Number);const d=new Date(y,mo-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const mLabel=m=>MON[+m.slice(5)-1]+' '+m.slice(0,4);
const dim=m=>{const[y,mo]=m.split('-').map(Number);return new Date(y,mo,0).getDate()};
function salFor(w,m){const all_=Object.keys(w.sal||{}).sort(),ks=all_.filter(k=>k<=m);return ks.length?+w.sal[ks[ks.length-1]]:all_.length?+w.sal[all_[0]]:0}
const attOf=(wid,date)=>(ATT[wid+'_'+date.slice(0,7)]||{})[date.slice(8)]||'';
const wPays=wid=>all().filter(e=>e.type==='sal'&&e.wid===wid);
function mCalc(wid,m){const w=W[wid],a=ATT[wid+'_'+m]||{},jd=w.join&&w.join.slice(0,7)===m?+w.join.slice(8):1,pre=jd-1;let A=0,H=0,Pr=0;for(const k in a){if(+k<jd)continue;if(a[k]==='A')A++;else if(a[k]==='H')H++;else if(a[k]==='P')Pr++}
  const S=salFor(w,m),cut=Math.round((A+H/2+pre)*S/30),earn=Math.max(0,S-cut);return{S,A,H,P:Pr,pre,cut,earn}}
function wLedger(wid){const w=W[wid],ms=[];let m=w.start||curM();const end=curM();for(let g=0;m<=end&&g<240;g++){ms.push(m);m=mShift(m,1)}
  const pays={};for(const e of wPays(wid)){let k=(e.date||'').slice(0,7);if(ms.length){if(k<ms[0])k=ms[0];if(k>ms[ms.length-1])k=ms[ms.length-1]}pays[k]=(pays[k]||0)+e.amt}
  let run=0;const rows=ms.map(x=>{const c=mCalc(wid,x),paid=pays[x]||0;run+=c.earn-paid;return{m:x,...c,paid,run}});
  if(!ms.length)run=-Object.values(pays).reduce((s,v)=>s+v,0);return{rows,bal:run}}
const wbal=wid=>wLedger(wid).bal;
const balTxt=v=>Math.abs(v)<0.5?'Hisab barabar':v>0?rs(v)+' dena hai':rs(-v)+' advance zyada diya';
function workView(){
  const ids=Object.keys(W).sort((a,b)=>W[a].name.localeCompare(W[b].name)),m=curM();let tb=0;ids.forEach(id=>{const b=wbal(id);if(b>0)tb+=b});
  const pm=all().filter(e=>e.type==='sal'&&(e.date||'').startsWith(m)).reduce((s,e)=>s+e.amt,0),d=V.hd,isT=d===today();
  const hz=ids.map(id=>{const s=attOf(id,d),c=mCalc(id,d.slice(0,7));return `<li class="hz"><span class="who"><b>${esc(W[id].name)}</b><small>${mLabel(d.slice(0,7))}: ${c.A} chhutti · ${c.H} half</small></span><span class="seg">${[['P','Aaya'],['H','Half'],['A','Chhutti']].map(([k,l])=>`<button class="${k}" data-act="hz" data-w="${esc(id)}" data-s="${k}" aria-pressed="${s===k}">${l}</button>`).join('')}</span></li>`}).join('');
  return `<section class="hero"><h2 class="ht">Workers</h2><div class="figs"><div class="fig"><span>Kul salary baaki</span><b class="cout">${rs(tb)}</b><small>Workers ko dena hai</small></div>
   <div class="fig"><span>${mLabel(m)} me diya</span><b>${rs(pm)}</b><small>Salary + advance</small></div></div></section>
  <main><h3>Hazri</h3>
   <div class="datebar" style="margin:0 0 10px"><button class="nav" style="background:var(--paper);color:var(--ink)" data-act="hprev" aria-label="Pichhla din">‹</button>
    <label class="dl"><span>${isT?'Aaj · ':''}${WD[parse(d).getDay()]}</span><b>${dlabel(d)}</b><input type="date" id="hpick" value="${d}" aria-label="Tareekh chunein"></label>
    <button class="nav" style="background:var(--paper);color:var(--ink)" data-act="hnext" aria-label="Agla din">›</button>${isT?'':'<button class="todayb" data-act="htoday">Aaj</button>'}</div>
   <ul class="list">${hz||empty(loading?'Khata khul raha hai…':'Abhi koi worker nahi. Neeche “+ Naya worker” dabayein.')}</ul>
   <p class="legend">Jis din kuch mark nahi kiya, us din worker ko aaya hua maana jayega.</p>
   <div class="tools"><h3 style="margin:8px 4px 0;flex:1">Sab workers</h3><button class="btn ghost" data-act="newworker">+ Naya worker</button></div>
   <ul class="list">${ids.map(id=>{const b=wbal(id);return `<li><button class="row" data-act="worker" data-id="${esc(id)}"><span class="av" aria-hidden="true">${esc(W[id].name.trim().charAt(0).toUpperCase())}</span><span class="who"><b>${esc(W[id].name)}</b><small>Salary ${rs(salFor(W[id],m))} / mahina · Joining ${W[id].join?dlabel(W[id].join):mLabel(W[id].start)}</small></span><span class="amt ${b>0.5?'cout':b<-0.5?'cin':'cud'}">${rs(Math.abs(b))}<small>${Math.abs(b)<0.5?'Barabar':b>0?'Dena hai':'Advance zyada'}</small></span></button></li>`}).join('')||empty('Koi worker nahi.')}</ul></main>`}
function workerDetail(id){
  const w=W[id],L=wLedger(id),m=V.wm,c=mCalc(id,m),pays=wPays(id).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(b.ts||0)-(a.ts||0)),pm=pays.filter(e=>(e.date||'').startsWith(m)).reduce((s,e)=>s+e.amt,0);
  const n=dim(m),off=parse(m+'-01').getDay(),td=today();let cal=['Ra','So','Ma','Bu','Gu','Shu','Sha'].map(x=>`<span class="wd">${x}</span>`).join('')+'<span></span>'.repeat(off);
  for(let i=1;i<=n;i++){const dd=pad(i),s=attOf(id,m+'-'+dd);if(w.join&&m+'-'+dd<w.join){cal+=`<button class="fut" disabled aria-label="${i}: joining se pehle">${i}<small>—</small></button>`;continue}cal+=`<button class="${s}${m+'-'+dd>td?' fut':''}" data-act="cal" data-d="${dd}" aria-label="${i} ${mLabel(m)}: ${({P:'aaya',H:'half day',A:'chhutti'})[s]||'mark nahi'}">${i}<small>${({P:'Aaya',H:'Half',A:'Chhutti'})[s]||''}</small></button>`}
  const v=L.bal;SH.w=wShare(id);
  return `<section class="hero"><button class="back" data-act="wback">‹ Sab workers</button><h2 class="ht" style="margin-top:4px">${esc(w.name)}</h2>
   <div class="figs"><div class="fig net"><span>${Math.abs(v)<0.5?'Hisab barabar':v>0?'Kul salary baaki (dena hai)':'Advance zyada diya'}</span><b class="${v>0.5?'cout':'cin'}">${rs(Math.abs(v))}</b></div></div>
   <div class="quick"><button data-act="paysal">₹ Salary / advance diya</button><button data-act="editworker">Salary / naam badlein</button></div>
   <div class="plinks">${w.phone?`<span>Mob: ${esc(w.phone)}</span>`:''}<span>Salary ${rs(salFor(w,m))} / mahina</span><span>Joining: ${w.join?dlabel(w.join):mLabel(w.start)}</span>${shareBtns('w',w.phone)}</div></section>
  <main><div class="mbar" style="margin-top:4px"><button class="nav" style="background:var(--paper);color:var(--ink)" data-act="wprev" aria-label="Pichhla mahina">‹</button><b>${mLabel(m)}</b><button class="nav" style="background:var(--paper);color:var(--ink)" data-act="wnext" aria-label="Agla mahina">›</button></div>
   <div class="fig" style="margin-bottom:12px"><div class="wk"><span>Salary<b>${rs(c.S)}</b></span><span>Chhutti / half<b>${c.A} / ${c.H}</b>${c.pre?`<small>+ joining se pehle ${c.pre} din</small>`:''}</span><span>Katauti<b class="cout">−${rs(c.cut)}</b></span>
    <span>Is mahine ki banti<b>${rs(c.earn)}</b></span><span>Is mahine diya<b>${rs(pm)}</b></span><span>Is mahine ka baaki<b>${srs(c.earn-pm)}</b></span></div></div>
   <div class="cal">${cal}</div><p class="legend">Din par tap karein: Chhutti → Half → Aaya → khali. Khali din ko aaya maana jata hai. 1 din = salary ÷ 30.</p>
   <h3>Mahine-wise hisab</h3>${L.rows.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Mahina</th><th>Banti</th><th>Diya</th><th>Baaki</th></tr></thead><tbody>${L.rows.slice().reverse().map(r=>`<tr><td>${mLabel(r.m)}</td><td>${rs(r.earn)}</td><td>${rs(r.paid)}</td><td>${srs(r.run)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sumline">Kaam shuru hone ke baad yahan hisab dikhega.</p>'}
   <h3>Diye gaye paise</h3><ul class="list">${pays.map(row).join('')||empty('Abhi tak kuch nahi diya.')}</ul></main>`}
function openWorker(id){pEdit=id||null;const w=id?W[id]:null;$('#wft').textContent=w?'Worker badlein':'Naya worker';$('#wname').value=w?w.name:'';$('#wphone').value=w?w.phone:'';
  $('#wsal').value=w?salFor(w,curM())||'':'';$('#wmon').value=curM();$('#wml').hidden=!w;$('#wjoin').value=w?(w.join||w.start+'-01'):today();
  $('#werr').textContent='';$('#wdel').hidden=!w;setDel($('#wdel'),'Worker delete');$('#wsheet').hidden=false;setTimeout(()=>$('#wname').focus(),50)}
$('#wf').addEventListener('submit',async ev=>{ev.preventDefault();const nm=$('#wname').value.trim(),S=parseFloat($('#wsal').value),jn=$('#wjoin').value,er=$('#werr');
  if(!nm)return er.textContent='Naam likhein.';if(!(S>=0)||$('#wsal').value==='')return er.textContent='Mahine ki salary likhein.';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(jn))return er.textContent='Joining date chunein.';
  const old=pEdit?W[pEdit]:null,mo=old?($('#wmon').value||curM()):jn.slice(0,7),sal={...(old?old.sal:{})};if(!old||salFor(old,mo)!==S)sal[mo]=S;
  $('#wsave').disabled=true;try{await put('workers',pEdit||gid(),{name:nm,phone:$('#wphone').value.trim(),start:jn.slice(0,7),join:jn,sal,ts:old&&old.ts||Date.now()});closeSheets();toast('Worker save ho gaya')}
  catch(e){er.textContent=dbErr(e)}finally{$('#wsave').disabled=false}});
$('#wdel').addEventListener('click',async()=>{const b=$('#wdel');if(armed!=='w'){armed='w';b.textContent='Pakka? Hazri bhi hategi — dobara dabayein';return}
  try{for(const k of Object.keys(ATT).filter(k=>k.startsWith(pEdit+'_')))await del('att',k);await del('workers',pEdit);V.wid=null;closeSheets();render();toast('Worker delete ho gaya')}catch(e){$('#werr').textContent=dbErr(e)}});

/* ---- share ---- */
let SH={};
function shareBtns(k,phone){const ph=String(phone||'').replace(/\D/g,''),wa=ph.length===10?'91'+ph:ph.length>10?ph:'';
  return `<a href="https://wa.me/${wa}?text=${encodeURIComponent(SH[k]||'')}" target="_blank" rel="noopener">WhatsApp pe hisab bhejein</a>${AB&&AB.share?`<button data-act="sharetxt" data-k="${k}">Share karein</button>`:''}<button data-act="copytxt" data-k="${k}">Copy karein</button>`}
async function copyTxt(t){if(AB&&AB.copy){AB.copy(t);return toast('Copy ho gaya — kahin bhi paste karein')}try{await navigator.clipboard.writeText(t);toast('Copy ho gaya — kahin bhi paste karein')}catch(e){toast('Copy nahi ho paya')}}
function pShare(id){const p=P[id],list=all().filter(e=>e.pid===id).sort((a,c)=>a.date<c.date?-1:a.date>c.date?1:(a.ts||0)-(c.ts||0));let v=0,lines=[];
  const cut=Math.max(0,list.length-40);list.forEach((e,i)=>{v+=(T[e.type]?.sign||0)*e.amt;if(i===cut-1)lines.push(`Pichhla baaki: ${srs(v)}`);if(i>=cut)lines.push(`${dlabel(e.date)} · ${T[e.type].l}${mtxt(e)?' ('+mtxt(e)+')':''} ${rs(e.amt)}${e.items&&e.items.length?' ['+isum(e)+']':''}${e.note?' ('+e.note+')':''}`)});
  return [SHOP,`Hisab: ${p.name}`,`${dlabel(today())} tak`,'----------',...lines,'----------',Math.abs(v)<0.005?'Hisab barabar hai.':v>0?`Kul baaki: ${rs(v)} (aapko dena hai)`:`Kul baaki: ${rs(-v)} (humein aapko dena hai)`].join('\n')}
function wShare(id){const w=W[id],L=wLedger(id),m=V.wm,c=mCalc(id,m),pm=wPays(id).filter(e=>(e.date||'').startsWith(m));
  return [SHOP,`Salary hisab: ${w.name} — ${mLabel(m)}`,...(w.join?[`Joining date: ${dlabel(w.join)}`]:[]),`Salary: ${rs(c.S)}`,`Chhutti: ${c.A}, Half day: ${c.H}${c.pre?`, joining se pehle ${c.pre} din`:''} (katauti ${rs(c.cut)})`,`Banti: ${rs(c.earn)}`,...pm.map(e=>`${dlabel(e.date)} diya ${rs(e.amt)} (${mtxt(e)})${e.note?' ('+e.note+')':''}`),'----------',`Kul baaki: ${balTxt(L.bal)}`].join('\n')}
function dShare(d){const list=all().filter(e=>e.date===d).sort((a,b)=>(a.ts||0)-(b.ts||0)),t=tot(list);
  return [SHOP,`Roz ka Hisab — ${dlabel(d)}`,`Sale: ${rs(t.sale)}`,`Kul aaya: ${rs(t.in)} (cash ${rs(t.ic)}, phone ${rs(t.ip)})`,`Kul gaya: ${rs(t.out)} (cash ${rs(t.oc)}, phone ${rs(t.op)})`,`Bacha: ${srs(t.in-t.out)}`,'',...list.map(e=>`${ename(e)}: ${e.type==='sale'?'':T[e.type].l+(mtxt(e)?' ('+mtxt(e)+')':'')+' '}${rs(e.amt)}${e.items&&e.items.length?' ['+isum(e)+']':''}${e.note?' ('+e.note+')':''}`)].join('\n')}

/* ---- entry sheet ---- */
let editId=null,pEdit=null,armed=null;
function closeSheets(){['esheet','psheet','wsheet','asheet'].forEach(s=>$('#'+s).hidden=true);armed=null}
function setDel(btn,label){btn.textContent=label;armed=null}
function openEntry(o){
  editId=o.id||null;const e=editId?E[editId]:null;
  $('#eft').textContent=e?'Entry badlein':'Nayi entry';
  const ty=e?e.type:(o.type||'sale');document.querySelectorAll('[name=md]').forEach(r=>r.checked=r.value===(e&&e.mode==='phone'?'phone':'cash'));document.querySelectorAll('[name=ty]').forEach(r=>r.checked=r.value===ty);
  $('#eamt').value=e?e.amt:'';$('#eparty').value=e?(e.pid&&P[e.pid]?P[e.pid].name:''):(o.pid&&P[o.pid]?P[o.pid].name:'');
  $('#edate').value=e?e.date:(V.tab==='day'?V.day:today());$('#enote').value=e?e.note||'':'';
  $('#ilist').innerHTML='';(e&&e.items||[]).forEach(i=>addItem(i));document.querySelectorAll('#ilist .irow').forEach(r=>{const q=+r.querySelector('.iq').value||0,rt=+r.querySelector('.ir').value||0;r.querySelector('.it').textContent=rs(rt?(q||1)*rt:0)});$('#ahint').textContent='';
  const wsel=e?e.wid:(o.wid||V.wid||'');$('#ewk').innerHTML=Object.keys(W).sort((a,b)=>W[a].name.localeCompare(W[b].name)).map(id=>`<option value="${esc(id)}"${id===wsel?' selected':''}>${esc(W[id].name)}</option>`).join('')||'<option value="">— Pehle Workers me worker jodein —</option>';syncType();
  $('#eerr').textContent='';$('#edel').hidden=!e;setDel($('#edel'),'Delete');hint();
  $('#esheet').hidden=false;setTimeout(()=>($('#eparty').value?$('#eamt'):$('#eparty')).focus(),50)}
function syncType(){const ty=document.querySelector('[name=ty]:checked').value,s=ty==='sal',sl=ty==='sale';$('#wwrap').hidden=!s;$('#pwrap').hidden=s||sl;$('#iwrap').hidden=s;$('#ehint').hidden=s||sl;$('#mwrap').hidden=!T[ty].cash}
function hint(){const id=findParty($('#eparty').value);if(!id){$('#ehint').textContent=$('#eparty').value.trim()?'Nayi party ban jayegi.':'';return}
  const v=bals()[id];$('#ehint').textContent='Abhi: '+(Math.abs(v)<0.005?'hisab barabar':v>0?rs(v)+' inse lena hai':rs(-v)+' inko dena hai')}
$('#ef').addEventListener('submit',async ev=>{ev.preventDefault();
  const type=document.querySelector('[name=ty]:checked').value,amt=parseFloat($('#eamt').value),nm=$('#eparty').value.trim(),er=$('#eerr');
  if(!(amt>0))return er.textContent='Sahi rakam likhein.';
  const isSal=type==='sal',wid=isSal?$('#ewk').value:'';if(isSal&&!W[wid])return er.textContent='Pehle Workers tab me worker jodein.';
  if(!T[type].cash&&!nm)return er.textContent='Udhaar ke liye party ka naam zaroori hai.';
  const sb=$('#esave');sb.disabled=true;
  const isSale=type==='sale',mode=T[type].cash?(document.querySelector('[name=md]:checked')||{}).value||'cash':'';
  try{let pid='';if(nm&&!isSal&&!isSale){pid=findParty(nm);if(!pid){pid=gid();await put('parties',pid,{name:nm,phone:'',ts:Date.now()})}}
    const old=editId?E[editId]:null;
    await put('entries',editId||gid(),{date:$('#edate').value||today(),pid,type,amt:Math.round(amt*100)/100,note:$('#enote').value.trim(),ts:old&&old.ts||Date.now(),by:old&&old.by||me,wid,mode,items:isSal?[]:readItems()});
    closeSheets();toast(old?'Entry badal di':'Entry save ho gayi')}catch(e){er.textContent=dbErr(e)}finally{sb.disabled=false}});
$('#edel').addEventListener('click',async()=>{const b=$('#edel');if(armed!=='e'){armed='e';b.textContent='Pakka? Dobara dabayein';return}
  try{await del('entries',editId);closeSheets();toast('Entry delete ho gayi')}catch(e){$('#eerr').textContent=dbErr(e)}});

/* ---- party sheet ---- */
function openParty(id){pEdit=id||null;const p=id?P[id]:null;$('#pft').textContent=p?'Party badlein':'Nayi party';
  $('#pname').value=p?p.name:'';$('#pphone').value=p?p.phone||'':'';$('#perr').textContent='';$('#pdel').hidden=!p;setDel($('#pdel'),'Party delete');
  $('#psheet').hidden=false;setTimeout(()=>$('#pname').focus(),50)}
$('#pf').addEventListener('submit',async ev=>{ev.preventDefault();const nm=$('#pname').value.trim(),er=$('#perr');
  if(!nm)return er.textContent='Naam likhein.';const dup=findParty(nm);if(dup&&dup!==pEdit)return er.textContent='Is naam ki party pehle se hai.';
  $('#psave').disabled=true;
  try{const id=pEdit||gid(),old=pEdit?P[pEdit]:null;await put('parties',id,{name:nm,phone:$('#pphone').value.trim(),ts:old&&old.ts||Date.now()});closeSheets();toast('Party save ho gayi')}
  catch(e){er.textContent=dbErr(e)}finally{$('#psave').disabled=false}});
$('#pdel').addEventListener('click',async()=>{const b=$('#pdel'),ids=all().filter(e=>e.pid===pEdit).map(e=>e.id);
  if(armed!=='p'){armed='p';b.textContent=ids.length?`Party aur uski ${ids.length} entries delete hongi — dobara dabayein`:'Pakka? Dobara dabayein';return}
  try{for(const i of ids)await del('entries',i);await del('parties',pEdit);V.pid=null;closeSheets();render();toast('Party delete ho gayi')}catch(e){$('#perr').textContent=dbErr(e)}});

async function copyDay(){const d=V.day,list=all().filter(e=>e.date===d).sort((a,b)=>(a.ts||0)-(b.ts||0)),t=tot(list);
  const txt=[SHOP,`Roz ka Hisab — ${dlabel(d)}`,`Payment aaya: ${rs(t.in)}`,`Payment gaya: ${rs(t.out)}`,`Bacha: ${srs(t.in-t.out)}`,'',...list.map(e=>`${ename(e)}: ${T[e.type].l} ${rs(e.amt)}${e.items&&e.items.length?' ['+isum(e)+']':''}${e.note?' ('+e.note+')':''}`)].join('\n');
  try{await navigator.clipboard.writeText(txt);toast('Copy ho gaya — WhatsApp me paste karein')}catch(e){toast('Copy nahi ho paya')}}

document.addEventListener('click',ev=>{const t=ev.target.closest('[data-act]');if(!t)return;const a=t.dataset.act,id=t.dataset.id;
  if(a==='prev'){V.day=shift(V.day,-1);render()}else if(a==='next'){V.day=shift(V.day,1);render()}else if(a==='today'){V.day=today();render()}
  else if(a==='tab'){V.tab=t.dataset.tab;V.pid=null;render();scrollTo(0,0)}else if(a==='party'){V.pid=id;render();scrollTo(0,0)}
  else if(a==='back'){V.pid=null;render()}else if(a==='edit')openEntry({id});else if(a==='quick')openEntry({type:t.dataset.type,pid:V.pid})
  else if(a==='add')openEntry(V.tab==='work'?{type:'sal',wid:V.wid}:V.tab==='party'&&V.pid?{type:'in',pid:V.pid}:{});
  else if(a==='worker'){V.wid=id;V.wm=curM();render();scrollTo(0,0)}else if(a==='wback'){V.wid=null;render()}
  else if(a==='newworker')openWorker();else if(a==='editworker')openWorker(V.wid);else if(a==='paysal')openEntry({type:'sal',wid:V.wid})
  else if(a==='wprev'){V.wm=mShift(V.wm,-1);render()}else if(a==='wnext'){V.wm=mShift(V.wm,1);render()}
  else if(a==='hprev'){V.hd=shift(V.hd,-1);render()}else if(a==='hnext'){V.hd=shift(V.hd,1);render()}else if(a==='htoday'){V.hd=today();render()}
  else if(a==='hz'){const cur=attOf(t.dataset.w,V.hd);setAtt(t.dataset.w,V.hd,cur===t.dataset.s?'':t.dataset.s)}
  else if(a==='cal'){const dt=V.wm+'-'+t.dataset.d,cur=attOf(V.wid,dt);setAtt(V.wid,dt,{'':'A',A:'H',H:'P',P:''}[cur])}
  else if(a==='copytxt'){copyTxt(SH[t.dataset.k]||'')}else if(a==='sharetxt'){AB&&AB.share(SH[t.dataset.k]||'')}
  else if(a==='settings')openAcct();else if(a==='toreg'){$('#lf').hidden=true;$('#rf').hidden=false;$('#rerr').textContent='';sb.rpc('has_owner').then(({data})=>{$('#rhint').textContent=data===false?'Aap is dukaan ke pehle user hain — aap Malik (owner) banenge.':'Malik ne jo number joda hai, usi number se account banayein.'}).catch(()=>{})}else if(a==='tologin')showAuth();
  else if(['madd','mrem','mpw','mpwset','chpw','logout'].includes(a))acct(a,t)
  else if(a==='newparty')openParty();else if(a==='editparty')openParty(V.pid)
  else if(a==='additem'){addItem().querySelector('.in').focus()}else if(a==='delitem'){t.closest('.irow').remove();recalc()}
  else if(a==='close')closeSheets();else if(a==='copy')copyDay();else if(a==='goday'){V.day=t.dataset.d;render();scrollTo(0,0)}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeSheets();if(ev.key==='Enter'&&ev.target.matches('tr[data-act]'))ev.target.click()});
document.addEventListener('input',ev=>{const id=ev.target.id;if(id==='pq'){V.q=ev.target.value;fillParties()}else if(id==='aq'){V.aq=ev.target.value;fillAll()}else if(id==='eparty')hint();else if(ev.target.closest('#ilist .irow')&&!ev.target.matches('.in'))recalc()});
document.addEventListener('change',ev=>{const id=ev.target.id;
  if(ev.target.name==='ty'){syncType();return}if(id==='hpick'&&ev.target.value){V.hd=ev.target.value;render();return}
  if(ev.target.matches('#ilist .in')){const r=ev.target.closest('.irow'),ri=r.querySelector('.ir'),k=ev.target.value.trim().toLowerCase(),m=rates();if(!ri.value&&m[k]){ri.value=m[k];if(!r.querySelector('.iq').value)r.querySelector('.iq').value=1;recalc()}return}if(id==='dpick'&&ev.target.value){V.day=ev.target.value;render()}else if(id==='at'){V.at=ev.target.value;fillAll()}else if(id==='am'){V.am=ev.target.value;fillAll()}});
['esheet','psheet','wsheet','asheet'].forEach(s=>$('#'+s).addEventListener('click',ev=>{if(ev.target.id===s)closeSheets()}));

/* ---- server (Supabase) ---- */
const SB_URL='https://vphkfifpyvxtovvwdyyr.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwaGtmaWZweXZ4dG92dndkeXlyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjk4ODMsImV4cCI6MjExMTgwNTg4M30.dFTVn_iPyFDEukKma-hQow4xdYReFGCdyCx5HNM9tYc';
const DOM='@bhagawati-hisab.app',CK='bh-cache-v1';
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'bh-auth'}});
const SAN={
  parties:v=>({name:String(v.name||'?'),phone:String(v.phone||''),ts:+v.ts||0}),
  workers:v=>{const sal={};if(v.sal&&typeof v.sal==='object')for(const k in v.sal)if(/^\d{4}-\d{2}$/.test(k))sal[k]=+v.sal[k]||0;return{name:String(v.name||'?'),phone:String(v.phone||''),start:/^\d{4}-\d{2}$/.test(v.start)?v.start:curM(),join:/^\d{4}-\d{2}-\d{2}$/.test(v.join)?v.join:'',sal,ts:+v.ts||0}},
  att:v=>{const d={};if(v.d&&typeof v.d==='object')for(const k in v.d)if(/^\d{2}$/.test(k)&&['P','H','A'].includes(v.d[k]))d[k]=v.d[k];return d},
  entries:v=>T[v.type]?{date:String(v.date||''),pid:String(v.pid||''),type:v.type,amt:+v.amt||0,note:String(v.note||''),ts:+v.ts||0,by:String(v.by||''),wid:String(v.wid||''),mode:v.mode==='phone'?'phone':'cash',items:Array.isArray(v.items)?v.items.slice(0,60).map(i=>({n:String(i&&i.n||''),q:+(i&&i.q)||0,r:+(i&&i.r)||0})).filter(i=>i.n):[]}:null};
const ST={parties:()=>P,entries:()=>E,workers:()=>W,att:()=>ATT};
function applyDoc(k,id,data){const f=SAN[k];if(!f)return;const v=f(data||{});if(v==null)delete ST[k]()[id];else ST[k]()[id]=v}
function cacheSave(){try{localStorage.setItem(CK,JSON.stringify({me,p:P,e:E,w:W,a:ATT}))}catch(e){}}
function cacheLoad(){try{const o=JSON.parse(localStorage.getItem(CK)||'{}');if(o.me===me){P=o.p||{};E=o.e||{};W=o.w||{};ATT=o.a||{}}}catch(e){}}
let rq=0;function soon(){if(!rq)rq=requestAnimationFrame(()=>{rq=0;render()})}
async function put(k,id,o){const had=id in ST[k](),prev=ST[k]()[id];applyDoc(k,id,o);render();
  const{error}=await sb.from('docs').upsert({coll:k,id,data:o});if(error){if(had)ST[k]()[id]=prev;else delete ST[k]()[id];render();throw error}cacheSave()}
async function del(k,id){const had=id in ST[k](),prev=ST[k]()[id];delete ST[k]()[id];render();
  const{error}=await sb.from('docs').delete().eq('coll',k).eq('id',id);if(error){if(had)ST[k]()[id]=prev;render();throw error}cacheSave()}
const chain={};
function setAtt(wid,date,s){const m=date.slice(0,7),k=wid+'_'+m,cur={...(ATT[k]||{})};if(s)cur[date.slice(8)]=s;else delete cur[date.slice(8)];ATT[k]=cur;render();
  chain[k]=(chain[k]||Promise.resolve()).then(()=>put('att',k,{w:wid,m,d:{...ATT[k]}})).catch(e=>toast(dbErr(e)))}
function dbErr(e){const m=String(e&&e.message||e||'');if(/fetch|network|Load failed/i.test(m))return 'Internet nahi mil raha. Net chalu karke dobara try karein.';
  if(e&&(e.code==='42501'||/row-level security/i.test(m)))return 'Aapko entry karne ki permission nahi hai.';return 'Save nahi hua. Dobara try karein.'}
async function loadAll(){const o={parties:{},entries:{},workers:{},att:{}};
  for(let from=0;;from+=1000){const{data,error}=await sb.from('docs').select('coll,id,data').order('coll').order('id').range(from,from+999);if(error)throw error;
    for(const r of data){const f=SAN[r.coll];if(!f)continue;const v=f(r.data||{});if(v!=null)o[r.coll][r.id]=v}if(data.length<1000)break}
  P=o.parties;E=o.entries;W=o.workers;ATT=o.att;loading=false;note('');cacheSave();render()}
let chan=null;
function subscribe(){if(chan)sb.removeChannel(chan);
  chan=sb.channel('docs-live').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{
    if(p.eventType==='DELETE'){const o=p.old||{};if(ST[o.coll])delete ST[o.coll]()[o.id]}else{const n=p.new||{};applyDoc(n.coll,n.id,n.data)}cacheSave();soon()})
  .subscribe(st=>{if(st==='SUBSCRIBED')loadAll().catch(()=>{});else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT')setTimeout(subscribe,5000)})}
async function sync(){try{await loadAll()}catch(e){note('Internet nahi hai — purana saved hisab dikh raha hai.')}}

/* ---- login ---- */
let MEM=[],ME=null;
const isOwner=()=>!!ME&&ME.role==='owner';
function showAuth(msg){$('#auth').hidden=false;$('#lf').hidden=false;$('#rf').hidden=true;$('#lerr').textContent=msg||'';if(chan){sb.removeChannel(chan);chan=null}}
async function loadMembers(){const{data,error}=await sb.from('members').select('mobile,name,role,user_id').order('added_at');if(error)throw error;
  MEM=data||[];ME=MEM.find(m=>m.user_id===me)||null;for(const m of MEM)if(m.user_id)NM[m.user_id]=m.name||''}
async function start(session){me=session.user.id;$('#auth').hidden=true;cacheLoad();loading=!Object.keys(E).length&&!Object.keys(P).length;render();
  try{await loadMembers();if(!ME){await sb.auth.signOut();return showAuth('Aapka number is khate me joda nahi gaya hai. Malik se apna number judwayein.')}}
  catch(e){note('Internet nahi hai — purana saved hisab dikh raha hai.')}
  render();subscribe();sync()}
const toEmail=m=>m+DOM;
const cleanMob=v=>String(v||'').replace(/\D/g,'').slice(-10);
$('#lf').addEventListener('submit',async ev=>{ev.preventDefault();const mob=cleanMob($('#lmob').value),pw=$('#lpw').value,er=$('#lerr');
  if(mob.length!==10)return er.textContent='10 ank ka mobile number likhein.';if(!pw)return er.textContent='Password likhein.';
  $('#lbtn').disabled=true;er.textContent='';
  try{const{data,error}=await sb.auth.signInWithPassword({email:toEmail(mob),password:pw});if(error)throw error;$('#lpw').value='';await start(data.session)}
  catch(e){er.textContent=/invalid/i.test(e.message||'')?'Mobile number ya password galat hai.':dbErr(e)}finally{$('#lbtn').disabled=false}});
$('#rf').addEventListener('submit',async ev=>{ev.preventDefault();const mob=cleanMob($('#rmob').value),nm=$('#rname').value.trim(),pw=$('#rpw').value,er=$('#rerr');
  if(mob.length!==10)return er.textContent='10 ank ka mobile number likhein.';if(!nm)return er.textContent='Apna naam likhein.';
  if(pw.length<6)return er.textContent='Password kam se kam 6 akshar ka rakhein.';if(pw!==$('#rpw2').value)return er.textContent='Dono password ek jaise nahi hain.';
  $('#rbtn').disabled=true;er.textContent='';
  try{const{data:r,error}=await sb.rpc('register',{p_mobile:mob,p_name:nm,p_password:pw});if(error)throw error;
    const msg={not_allowed:'Ye number abhi khate me joda nahi gaya. Pehle Malik app me “Account” me jaake aapka number jode.',exists:'Is number ka account pehle se bana hai — Login karein.',bad_mobile:'Mobile number sahi nahi hai.',short_password:'Password kam se kam 6 akshar ka rakhein.'}[r];
    if(r!=='ok')return er.textContent=msg||'Account nahi ban paya.';
    const{data,error:e2}=await sb.auth.signInWithPassword({email:toEmail(mob),password:pw});if(e2)throw e2;['rpw','rpw2'].forEach(i=>$('#'+i).value='');await start(data.session);toast('Account ban gaya')}
  catch(e){er.textContent=dbErr(e)}finally{$('#rbtn').disabled=false}});

/* ---- account sheet ---- */
let rArm=null,pwFor=null;
function renderAcct(){const b=$('#abody');if(!ME){b.innerHTML='';return}
  b.innerHTML=`<p class="me"><b>${esc(ME.name||'Aap')}</b><br><span>${esc(ME.mobile)} · ${ME.role==='owner'?'Malik (owner)':'Member'}</span></p>
  <h5>Khate ke log</h5><ul class="mlist">${MEM.map(m=>`<li><span><b>${esc(m.name||'—')}</b><small>${esc(m.mobile)} · ${m.role==='owner'?'Malik':m.user_id?'Account bana hua':'Account abhi nahi bana'}</small></span>${isOwner()&&m.role!=='owner'?`<span class="mact">${m.user_id?`<button type="button" data-act="mpw" data-m="${esc(m.mobile)}">Password</button>`:''}<button type="button" class="dang" data-act="mrem" data-m="${esc(m.mobile)}">${rArm===m.mobile?'Pakka?':'Hatayein'}</button></span>`:''}
   ${pwFor===m.mobile?`<span class="mpw"><input id="mpwin" type="text" placeholder="Naya password (6+)" aria-label="Naya password"><button type="button" data-act="mpwset" data-m="${esc(m.mobile)}">Set</button></span>`:''}</li>`).join('')}</ul>
  ${isOwner()?`<h5>Naya member jodein</h5><div class="arow"><input id="amob" type="tel" inputmode="numeric" maxlength="10" placeholder="Mobile number" aria-label="Mobile number"><input id="aname" maxlength="40" placeholder="Naam (jaise: Papa)" aria-label="Naam"><button type="button" class="btn pri" data-act="madd">Jodein</button></div>
   <p class="hint">Jodne ke baad wo apne phone pe app kholke “Naya account banayein” se isi number se account banayenge.</p>`:''}
  <h5>Apna password badlein</h5><div class="arow"><input id="npw" type="password" placeholder="Naya password (6+)" aria-label="Naya password"><button type="button" class="btn ghost" data-act="chpw">Badlein</button></div>
  <p class="err" id="aerr"></p><button type="button" class="btn danger" data-act="logout" style="width:100%;margin-top:6px">Logout</button>`}
async function openAcct(){rArm=null;pwFor=null;renderAcct();$('#asheet').hidden=false;try{await loadMembers();renderAcct()}catch(e){}}
async function acct(a,t){const er=()=>$('#aerr'),mob=t.dataset.m;
  try{if(a==='madd'){const m=cleanMob($('#amob').value),n=$('#aname').value.trim();if(m.length!==10)return er().textContent='10 ank ka mobile number likhein.';
      const{data,error}=await sb.rpc('add_member',{p_mobile:m,p_name:n});if(error)throw error;if(data!=='ok')return er().textContent='Member nahi jud paya.';await loadMembers();renderAcct();toast('Member jud gaya')}
    else if(a==='mrem'){if(rArm!==mob){rArm=mob;return renderAcct()}const{data,error}=await sb.rpc('remove_member',{p_mobile:mob});if(error)throw error;rArm=null;await loadMembers();renderAcct();toast(data==='ok'?'Member hata diya':'Nahi hata')}
    else if(a==='mpw'){pwFor=pwFor===mob?null:mob;renderAcct()}
    else if(a==='mpwset'){const p=$('#mpwin').value;if(p.length<6)return er().textContent='Password kam se kam 6 akshar ka rakhein.';const{data,error}=await sb.rpc('reset_member_password',{p_mobile:mob,p_password:p});if(error)throw error;pwFor=null;renderAcct();toast(data==='ok'?'Password badal diya — unhe naya password bata dein':'Password nahi badla')}
    else if(a==='chpw'){const p=$('#npw').value;if(p.length<6)return er().textContent='Password kam se kam 6 akshar ka rakhein.';const{error}=await sb.auth.updateUser({password:p});if(error)throw error;$('#npw').value='';toast('Aapka password badal gaya')}
    else if(a==='logout'){await sb.auth.signOut();closeSheets();P={};E={};W={};ATT={};try{localStorage.removeItem(CK)}catch(e){}render();showAuth()}}
  catch(e){er().textContent=dbErr(e)}}

/* ---- android bridge, back button ---- */
const AB=window.AndroidBridge||null;
window.appBack=()=>{for(const s of ['esheet','psheet','wsheet','asheet'])if(!$('#'+s).hidden){closeSheets();return true}
  if(!$('#auth').hidden&&!$('#rf').hidden){showAuth();return true}if(!$('#auth').hidden)return false;
  if(V.pid){V.pid=null;render();return true}if(V.wid){V.wid=null;render();return true}if(V.tab!=='day'){V.tab='day';render();return true}return false};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&me&&$('#auth').hidden)sync()});

/* ---- start ---- */
render();
sb.auth.getSession().then(({data})=>{if(data&&data.session)start(data.session);else showAuth()}).catch(()=>showAuth());
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&$('#auth').hidden)showAuth()});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
