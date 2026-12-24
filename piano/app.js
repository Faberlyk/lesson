const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const RU={c:'до',d:'ре',e:'ми',f:'фа',g:'соль',a:'ля',b:'си'},ACC={s:'♯',f:'♭',x:'𝄪',ss:'𝄪',ff:'𝄫',n:''},PC={c:0,d:2,e:4,f:5,g:7,a:9,b:11},isB=m=>[1,3,6,8,10].includes(m%12);
const smooth=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return null}};

/* ---------- библиотека ---------- */
let LIB=[],mine=store('pianoMine')||[],comp='',lev=0;
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[«»"№.,()]/g,' ').replace(/\s+/g,' ').trim();
const min=s=>s<60?s+' с':Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
function found(){const w=norm($('q').value).split(' ').filter(x=>x.length>1||/\d/.test(x));
 return LIB.filter(p=>(!comp||p.c===comp)&&(!lev||p.l===lev)&&w.every(x=>p.k.includes(x)||(x.length>4&&p.k.includes(x.slice(0,-1)))));}
function chips(){const cs=[...new Set(LIB.map(p=>p.c))].sort((a,b)=>LIB.filter(p=>p.c===b).length-LIB.filter(p=>p.c===a).length);
 const mk=(box,a,cur,set)=>{box.replaceChildren(...a.map(([v,t])=>{const b=el('button','',t);b.type='button';b.setAttribute('aria-pressed',v===cur());b.onclick=()=>{set(v);chips();list()};return b}))};
 mk($('comp'),[['','Все'],...cs.map(c=>[c,c])],()=>comp,v=>comp=v);mk($('lev'),[[0,'Любая сложность'],[1,'Начинающим'],[2,'Попроще'],[3,'Средние'],[4,'Трудные'],[5,'Очень трудные']],()=>lev,v=>lev=v);}
function list(){const any=$('q').value.trim(),l=found();if(!any)l.sort((a,b)=>(b.top||0)-(a.top||0)||a.l-b.l);
 const items=l.map(p=>{const li=el('li'),b=el('button');b.append(el('b','',p.t),Object.assign(el('span','lv','●'.repeat(p.l)+'○'.repeat(5-p.l)),{title:'Сложность, оценка программы'}),el('span','',p.c+(p.f?' · пальцы из издания':'')),el('span','',min(p.d)));b.onclick=()=>{location.hash=p.id};li.append(b);return li});
 if(!any&&!lev&&!comp){const li=el('li'),a=el('a');a.href='../';a.append(el('b','','Брызги прибоя'),el('span'),el('span','','М. Аарон · отдельный урок'));li.append(a);items.splice(3,0,li);
  mine.slice().reverse().forEach(m=>{const li=el('li'),b=el('button'),d=el('button','del','Удалить');b.append(el('b','',m.t),el('span'),el('span','','Мои ноты'));b.onclick=()=>{location.hash=m.id};d.onclick=()=>{mine=mine.filter(x=>x!==m);store('pianoMine',mine);try{localStorage.removeItem(m.id)}catch(e){}list()};li.append(b,d);items.unshift(li)})}
 $('list').replaceChildren(...items);const tx=parseText(any);$('playtext').hidden=!tx;
 $('cnt').textContent=l.length?'Пьес: '+l.length:tx?'Похоже на ноты. Нажми «Открыть мои ноты».':'В архиве такого нет. Если у тебя есть файл MusicXML, загрузи его.';}

/* ---------- свои ноты ---------- */
const WORD={'до':'c','ре':'d','ми':'e','фа':'f','соль':'g','ля':'a','си':'b',c:'c',d:'d',e:'e',f:'f',g:'g',a:'a',b:'b',h:'b'};
function parseText(s){if(!s)return null;const st={R:[],L:[]};let h='R',cnt=0;const last={R:67,L:52};
 for(const raw of s.split(/\n/)){let line=raw.trim();const m=/^(л|l|лев\S*|п|r|прав\S*)\s*:\s*/i.exec(line);if(m){h=/^[лl]/i.test(m[1])?'L':'R';line=line.slice(m[0].length)}else if(line)h='R';
  for(const tk of line.split(/[\s,;|]+/).filter(Boolean)){const [body,len]=tk.split(':'),d=/^(1|2|4|8|16)(\.?)$/.exec(len??'4');if(!d)return null;const dur=+d[1],dot=!!d[2];if(/^(-|—|пауза|r)$/i.test(body)){st[h].push({n:[],dur,dot});continue}
   const ns=[];for(const w of body.split('+')){const q=/^(соль|до|ре|ми|фа|ля|си|[a-h])(#|♯|b|♭)?(\d)?$/i.exec(w);if(!q)return null;const p=WORD[q[1].toLowerCase()],ac=q[2]?(/[#♯]/.test(q[2])?'s':'f'):'',v=PC[p]+(ac==='s'?1:ac==='f'?-1:0);let oct;
     if(q[3])oct=+q[3]+3;else{oct=4;let bd=99;for(let o=1;o<8;o++){const x=Math.abs(12*(o+1)+v-last[h]);if(x<bd){bd=x;oct=o}}}
     last[h]=12*(oct+1)+v;ns.push({p,ac,oct})}st[h].push({n:ns,dur,dot});cnt+=ns.length}}
 return cnt>1?st:null}
function textMEI(st){const cut=a=>{const bars=[];let b=[],t=0;for(const x of a){const q=4/x.dur*(x.dot?1.5:1);if(t+q>4.001&&b.length){bars.push([b,t]);b=[];t=0}b.push(x);t+=q}if(b.length)bars.push([b,t]);return bars};
 const nt=n=>`pname="${n.p}" oct="${n.oct}"${n.ac?` accid="${n.ac}"`:''}`,R=cut(st.R),L=cut(st.L),two=L.length>0,N=Math.max(R.length,L.length);
 const lay=b=>{let s=b?b[0].map(x=>{const d=`dur="${x.dur}"${x.dot?' dots="1"':''}`;return!x.n.length?`<rest ${d}/>`:x.n.length>1?`<chord ${d}>${x.n.map(n=>`<note ${nt(n)}/>`).join('')}</chord>`:`<note ${d} ${nt(x.n[0])}/>`}).join(''):'',r=4-(b?b[1]:0);for(const d of[1,2,4,8,16])while(r>=4/d-.001){s+=`<rest dur="${d}"/>`;r-=4/d}return s};let m='';
 for(let i=0;i<N;i++)m+=`<measure n="${i+1}"><staff n="1"><layer n="1">${lay(R[i])}</layer></staff>${two?`<staff n="2"><layer n="1">${lay(L[i])}</layer></staff>`:''}</measure>`;
 const sd=(n,c,l)=>`<staffDef n="${n}" lines="5" clef.shape="${c}" clef.line="${l}"/>`;
 return`<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef meter.count="4" meter.unit="4" keysig="0" midi.bpm="100"><staffGrp symbol="brace" bar.thru="true">${sd(1,'G',2)}${two?sd(2,'F',4):''}</staffGrp></scoreDef><section>${m}</section></score></mdiv></body></music></mei>`}
const gz=async(u,C)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new C('gzip'))).arrayBuffer());
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
async function keep(title,mei){const id='my-'+Date.now().toString(36);temp[id]={t:title,mei};try{localStorage.setItem(id,b64(await gz(new TextEncoder().encode(mei),CompressionStream)));mine.push({id,t:title});store('pianoMine',mine)}catch(e){}location.hash=id}
const temp={};
async function openFile(file){$('note').textContent='Читаю файл…';try{if(file.size>8e6)throw 0;const tk=await engine(),zip=/\.mxl$/i.test(file.name);let ok;tk.resetOptions();if(zip)ok=tk.loadZipDataBuffer(await file.arrayBuffer());else{const s=await file.text();const t=/\.txt$/i.test(file.name)&&parseText(s);ok=tk.loadData(t?textMEI(t):s)}
  if(!ok||!tk.getPageCount())throw 0;const mei=tk.getMEI();if(!/<note[ >]/.test(mei))throw 0;$('note').textContent='';await keep(file.name.replace(/\.\w+$/,'').replace(/_/g,' ').slice(0,90),mei)}catch(e){$('note').textContent='Не получилось прочитать файл. Нужен MusicXML (.mxl, .musicxml), MEI или ABC. PDF, фото и MIDI не подходят.'}}

/* ---------- движок нот ---------- */
let eng;function engine(){return eng=eng||new Promise((y,n)=>{const s=document.createElement('script');s.src='vendor/verovio.js';s.onerror=()=>{eng=null;n(Error('engine'))};s.onload=()=>{const go=()=>y(new verovio.toolkit()),M=verovio.module;if(M.calledRun)go();else M.onRuntimeInitialized=go};document.head.append(s)})}
let tk,P=null,V={},cur=0,hand='B',usePed=true,loop=false,per=4;
async function open(id){stop();endLearn();const my=open.n=(open.n||0)+1,p=LIB.find(x=>x.id===id),m=mine.find(x=>x.id===id)||temp[id];
 if(!p&&!m){location.hash='';return}
 document.body.classList.add('pl');$('lib').hidden=true;$('pl').hidden=false;$('back').hidden=false;$('h').textContent=m?m.t:p.t;document.title=$('h').textContent;$('sub').textContent=m?'Мои ноты':p.c;$('rows').replaceChildren();$('keys').replaceChildren();$('secs').replaceChildren();$('play').disabled=$('learn').disabled=true;say(eng?'Раскладываю ноты…':'Раскладываю ноты… Первый раз это дольше.');load().catch(()=>{});
 try{let mei;if(p?.x)mei=textMEI(parseText(p.x));else if(m)mei=temp[id]?.mei||new TextDecoder().decode(await gz(Uint8Array.from(atob(localStorage.getItem(id)),c=>c.charCodeAt(0)),DecompressionStream));
  else{const r=await fetch('scores/'+id+'.mei.gz');if(!r.ok)throw 0;mei=new TextDecoder().decode(await gz(new Uint8Array(await r.arrayBuffer()),DecompressionStream))}
  tk=await engine();if(my!==open.n)return;await new Promise(r=>setTimeout(r,30));
  let k=0;mei=mei.replace(/<measure(?=[ >])(?![^>]*xml:id)/g,()=>`<measure xml:id="bar${++k}x"`);P={id,mei,rate:p?.r||1,autoPed:!!p?.ped};unfold();layout();parse();cur=0;ranges();fragment(0);$('play').disabled=$('learn').disabled=false;say(navigator.audioSession||!/iP(hone|ad)/.test(navigator.userAgent)?'Нажми на такт, и музыка начнётся с него.':'Если звука нет, выключи беззвучный режим.')}
 catch(e){console.error(e);if(my===open.n)say('Не получилось открыть ноты. Проверь интернет и попробуй ещё раз.')}}
const say=t=>{$('say').textContent=t};
/* порядок тактов с повторами и вольтами */
function unfold(){P.seq=null;if(!/rpt|<ending|<expansion/.test(P.mei))return;tk.resetOptions();tk.setOptions({breaks:'none',xmlIdSeed:11});if(tk.loadData(P.mei))P.seq=tk.renderToTimemap({includeMeasures:true}).filter(e=>e.measureOn).map(e=>e.measureOn.replace(/-rend\d+$/,''))}
function layout(){const w=$('rows').clientWidth-(innerWidth<700?16:32),scale=innerWidth<700?34:42;P.w=w;tk.setOptions({pageWidth:Math.round(w*100/scale),pageHeight:100,scale,header:'none',footer:'none',adjustPageHeight:true,breaks:'auto',pageMarginLeft:20,pageMarginRight:20,pageMarginTop:20,pageMarginBottom:20,spacingLinear:.34,spacingNonLinear:.58,svgViewBox:true,mnumInterval:0,expandNever:true,svgCss:'',xmlIdSeed:11});if(!tk.loadData(P.mei))throw Error('load')}
/* времена из таймера Verovio, высота и руки из MEI */
function parse(){const doc=new DOMParser().parseFromString(tk.getMEI(),'application/xml'),by=new Map();for(const n of doc.querySelectorAll('note'))by.set(n.getAttribute('xml:id'),n);
 const ns=new Map(),bars=[],k=1/1000*P.rate,dyn=[],tm=tk.renderToTimemap({includeMeasures:true});let end=0;
 const tieEnd=new Map();for(const t of doc.querySelectorAll('tie')){const a=t.getAttribute('startid')?.slice(1),b=t.getAttribute('endid')?.slice(1);if(a&&b)tieEnd.set(b,a)}
 const stafs=[...new Set([...doc.querySelectorAll('staff')].map(s=>+s.getAttribute('n')||1))].sort((a,b)=>a-b),half=stafs.length>1?stafs[Math.ceil(stafs.length/2)-1]:99;
 /* высоту считаем сами: спрашивать движок про каждую ноту очень долго. Его спрашиваем только под знаком октавы */
 const AC={s:1,f:-1,x:2,ss:2,ff:-2},all8=new Map(),ms=[...doc.querySelectorAll('measure')],mi=x=>ms.indexOf(x?.closest('measure'));
 for(const o of doc.querySelectorAll('octave')){const a=mi(o),z=o.getAttribute('endid'),e=z?mi(by.get(z.slice(1))):a+(parseInt(o.getAttribute('tstamp2'))||0),st=o.getAttribute('staff')||'1',v=(o.getAttribute('dis')==='15'?24:12)*(o.getAttribute('dis.place')==='below'?-1:1);
  for(let i=Math.max(0,a);i<=Math.max(a,e);i++)if(ms[i]){const k=st+'|'+ms[i].getAttribute('xml:id');all8.set(k,i>a&&i<e&&!all8.has(k)?v:NaN)}}
 const pitch=(n,id)=>{let o8=0;if(all8.size){const k=n.closest('staff')?.getAttribute('n')+'|'+n.closest('measure')?.getAttribute('xml:id');o8=all8.get(k)||0;if(all8.has(k)&&!o8)return tk.getMIDIValuesForElement(id).pitch}const c=n.querySelector('accid'),g=(x,k)=>x?.getAttribute(k),a=g(n,'accid.ges')||g(n,'accid')||g(c,'accid.ges')||g(c,'accid');return 12*(+(g(n,'oct.ges')||g(n,'oct'))+1)+PC[g(n,'pname')]+(AC[a]||0)+o8};
 const qs=[];for(const e of tm){const t=e.tstamp*k;qs.push([e.qstamp,t]);end=Math.max(end,t);if(e.measureOn)bars.push({id:e.measureOn,t,q:e.qstamp});
  for(const id of e.on||[]){const n=by.get(id);if(!n)continue;const m=pitch(n,id);if(window.CHECK&&(CHECK[0]++,m!==tk.getMIDIValuesForElement(id).pitch))CHECK[1]++;if(!(m>20&&m<109))continue;const src=n.getAttribute('staff')||n.closest('[staff]')?.getAttribute('staff')||n.closest('staff')?.getAttribute('n')||1;
   const pn=n.getAttribute('pname'),d=((m-PC[pn])%12+12)%12,ac=d===1?'♯':d===11?'♭':d===2?'𝄪':d===10?'𝄫':'';ns.set(id,{id,m,t,e:t+.2,nm:RU[pn]+ac,h:+src>half?'L':'R',bar:bars.length-1})}
  for(const id of e.off||[]){const n=ns.get(id);if(n)n.e=t}}
 for(const [b,a] of tieEnd){let x=a;while(!ns.has(x)&&tieEnd.has(x))x=tieEnd.get(x);const A=ns.get(x),Bn=ns.get(b);if(A&&Bn&&A.m===Bn.m&&A!==Bn){Bn.tied=A;A.e=Math.max(A.e,Bn.e)}}
 bars.forEach((b,i)=>b.e=bars[i+1]?.t??end);const ix=new Map(bars.map((b,i)=>[b.id,i]));
 /* tstamp внутри такта → секунды */
 const unit=new Map();{let u=4;const w=doc.createTreeWalker(doc.documentElement,1);while(w.nextNode()){const n=w.currentNode,l=n.localName;if(l==='meterSig'&&n.getAttribute('unit'))u=+n.getAttribute('unit');else if((l==='scoreDef'||l==='staffDef')&&n.getAttribute('meter.unit'))u=+n.getAttribute('meter.unit');else if(l==='measure')unit.set(n.getAttribute('xml:id'),u)}}
 const qt=q=>{let a=0,b=qs.length-1;while(a<b){const c=a+b+1>>1;qs[c][0]<=q?a=c:b=c-1}const A=qs[a],Bq=qs[a+1];return Bq&&Bq[0]>A[0]?A[1]+(q-A[0])/(Bq[0]-A[0])*(Bq[1]-A[1]):A[1]};
 const at=x=>{const s=x.getAttribute('startid')?.slice(1);if(s&&ns.has(s))return ns.get(s).t;const id=x.closest('measure')?.getAttribute('xml:id'),b=bars[ix.get(id)];return b&&x.hasAttribute('tstamp')?qt(b.q+(+x.getAttribute('tstamp')-1)*4/unit.get(id)):null};
 const vol={ppp:.3,pp:.36,p:.45,mp:.54,mf:.63,f:.76,ff:.9,fff:1,sf:.8,fz:.8,sfz:.85,fp:.6};for(const d of doc.querySelectorAll('dynam')){const v=vol[d.textContent.trim().split(/[\s.]/)[0]],t=at(d);if(v&&t!=null)dyn.push([t,v])}dyn.sort((a,b)=>a[0]-b[0]);
 const all=[...ns.values()].sort((a,b)=>a.t-b.t||a.m-b.m);let v=.56,di=0;for(const n of all){while(di<dyn.length&&dyn[di][0]<=n.t+.01)v=dyn[di++][1];n.v=v}
 /* мелодия чуть громче сопровождения */
 for(let i=0;i<all.length;){let j=i;while(j<all.length&&all[j].t-all[i].t<.004)j++;const g=all.slice(i,j),top=g.filter(n=>n.h==='R').at(-1);g.forEach(n=>n.v*=n===top?1.08:n.h==='L'?.8:.86);i=j}
 /* педаль: [нажал, снял] */
 const pd=[];{const ev=[];for(const x of doc.querySelectorAll('pedal')){const t=at(x);if(t!=null)ev.push([t,x.getAttribute('dir')])}ev.sort((a,b)=>a[0]-b[0]||(a[1]==='up'?-1:1));let dn=null;for(const[t,d]of ev){if(dn!==null&&(d==='up'||d==='bounce'||d==='down')){pd.push([dn,t]);dn=null}if(d!=='up')dn=t}if(dn!==null)pd.push([dn,Math.min(end,dn+4)])}
 P.pedReal=pd.length>0;if(!pd.length&&P.autoPed){const c=new Set(bars.map(b=>b.t));for(const n of all)if(n.h==='L'&&n.m<50&&n.e-n.t>.35)c.add(n.t);const s=[...c].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.05);s.forEach((t,i)=>pd.push([t+.03,s[i+1]??end]))}
 /* пальцы из издания */
 for(const f of doc.querySelectorAll('fing')){const c=/[1-5]/.exec(f.textContent)?.[0];if(!c)continue;let n=ns.get(f.getAttribute('startid')?.slice(1))||by.get(f.getAttribute('startid')?.slice(1));
  if(n&&!n.m){const q=n.localName==='chord'?n:null;n=q?ns.get(q.querySelector('note')?.getAttribute('xml:id')):null}if(!n){const t=at(f),h=+(f.getAttribute('staff')||1)>half?'L':'R';if(t!=null)n=all.find(x=>Math.abs(x.t-t)<.01&&x.h===h&&!x.fix)}if(n)n.fix=+c}
 P.ns=ns;const od=P.seq?.map(x=>ix.get(x));P.ord=od&&od.length>=bars.length*.8&&!od.includes(undefined)?od:bars.map((_,i)=>i);P.all=all.filter(n=>!n.tied);P.every=all;P.bars=bars;P.end=end;P.ped=pd;finger('R');finger('L');
 for(const n of all)if(n.tied)n.f=0;P.byBar=bars.map(()=>[]);for(const n of P.all)P.byBar[n.bar].push(n);P.lo=Math.min(...all.map(n=>n.m));P.hi=Math.max(...all.map(n=>n.m))}

/* ---------- пальцы: самый удобный путь руки (диапазоны по Парнкатту) ---------- */
const TB={12:[-5,-3,1,5,8,10],13:[-4,-2,3,7,10,12],14:[-3,-1,5,9,12,14],15:[-1,1,7,10,13,15],23:[1,1,1,2,3,5],24:[1,1,3,4,5,7],25:[2,2,5,6,8,10],34:[1,1,1,2,2,4],35:[1,1,3,4,5,7],45:[1,1,1,2,3,5]};
const pair=(a,b,d)=>{if(a===b)return d===0?0:9+Math.abs(d)*.6;if(d===0)return 4;if(a>b){[a,b]=[b,a];d=-d}const[p,c,r,R,C,Q]=TB[a*10+b];let s=0;if(d<r)s+=(r-d)*1.1;if(d>R)s+=(d-R)*1.1;if(d<c)s+=(c-d)*2;if(d>C)s+=(d-C)*2;if(d<p)s+=(p-d)*8;if(d>Q)s+=(d-Q)*6;if(a===1&&d<0)s+=1;return s};
const COM=[[],[],[],[],[],[]];for(let k=1;k<32;k++){const a=[1,2,3,4,5].filter(f=>k>>(f-1)&1);COM[a.length].push(a)}
function finger(h){const sg=h==='R'?1:-1,gs=[];for(const n of P.all){if(n.h!==h)continue;const g=gs.at(-1);if(g&&n.t-g.t<.012)g.n.push(n);else gs.push({t:n.t,n:[n]})}
 let prev=null;for(const g of gs){g.n.sort((a,b)=>sg*(a.m-b.m));g.x=g.n.filter((n,i,a)=>!i||a[i-1].m!==n.m);if(g.x.length>5){g.c=null;prev=null;continue}
  const x=g.x,wide=x.length>1&&Math.abs(x.at(-1).m-x[0].m)>16;g.c=COM[x.length].map(f=>{let s=0;x.forEach((n,i)=>{if(f[i]===1&&isB(n.m))s+=x.length>1?.6:2;if(f[i]===4)s+=.5;if(f[i]===5)s+=.4;if(n.fix&&n.fix!==f[i])s+=40;if(i&&!wide)s+=pair(f[i-1],f[i],sg*(n.m-x[i-1].m))*1.2});if(x.length>1&&x.at(-1).m!==x[0].m&&Math.abs(x.at(-1).m-x[0].m)>6&&(f[0]!==1||f.at(-1)!==5))s+=1;if(x.length>1)s+=pair(f[0],f.at(-1),Math.min(15,sg*(x.at(-1).m-x[0].m)));return{f,s,p:null}});
  if(prev){const w=g.t-prev.t>.9?.3:1,A=prev.x,k=A.length>1&&x.length>1;for(const c of g.c){let bs=1e9,bp=null;for(const q of prev.c){const t=k?(pair(q.f[0],c.f[0],sg*(x[0].m-A[0].m))+pair(q.f.at(-1),c.f.at(-1),sg*(x.at(-1).m-A.at(-1).m)))*.3:A.length>1||x.length>1?Math.min(...A.map((a,i)=>Math.min(...x.map((b,j)=>pair(q.f[i],c.f[j],sg*(b.m-a.m))))))*.6:pair(q.f[0],c.f[0],sg*(x[0].m-A[0].m));const v=q.s+t*w;if(v<bs){bs=v;bp=q}}c.s+=bs;c.p=bp}g.pv=prev}prev=g}
 for(let i=gs.length-1,c=null;i>=0;i--){const g=gs[i];if(!g.c){c=null;continue}if(!c)c=g.c.reduce((a,b)=>a.s<b.s?a:b);g.x.forEach((n,j)=>n.f=c.f[j]);c=g.pv?c.p:null}}

/* ---------- отрывки и строки ---------- */
function ranges(){const N=P.bars.length;per=N>150?8:4;P.sec=[[0,N-1]];for(let a=0;a<N;a+=per)P.sec.push([a,Math.min(N,a+per)-1]);
 $('secs').replaceChildren(...P.sec.map(([a,b],i)=>{const x=el('button','',i?(a===b?a+1:`${a+1}–${b+1}`):'Вся пьеса');x.onclick=()=>{const l=!!L;endLearn();fragment(i);if(l)startLearn()};return x}));
 const pg=tk.getPageCount();P.rows=Array.from({length:pg},(_,i)=>{const d=el('div','sys');d.p=i+1;d.style.minHeight='230px';return d});P.bars.forEach(b=>b.p=tk.getPageWithElement(b.id));$('rows').replaceChildren(...P.rows);
 io?.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)row(e.target)}),{root:$('sc'),rootMargin:'500px'});P.rows.forEach(r=>io.observe(r))}
let io;
function fragment(i){stop();cur=i;const[a,b]=P.sec[i];P.a=a;P.b=b;P.from=P.bars[a].t;P.to=P.bars[b].e;P.run=i?Array.from({length:b-a+1},(_,j)=>a+j):P.ord;P.pos=0;[...$('secs').children].forEach((c,j)=>c.setAttribute('aria-pressed',i===j));$('secs').children[i].scrollIntoView({block:'nearest',inline:'center'});
 const p1=P.bars[a].p,p2=P.bars[b].p;P.rows.forEach(r=>{r.hidden=r.p<p1||r.p>p2;if(r.done)dim(r)});row(P.rows[p1-1]);$('sc').scrollTop=0;keys()}
function row(r){if(!r||r.done||r.hidden)return;r.done=true;const d=new DOMParser().parseFromString(tk.renderToSVG(r.p),'image/svg+xml').documentElement;const sv=document.importNode(d,true);sv.removeAttribute('width');sv.removeAttribute('height');r.style.minHeight='';r.append(sv);
 const NS='http://www.w3.org/2000/svg',box=r.getBoundingClientRect(),mk=(t,a,p,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;p.append(e);return e};
 const hl=document.createElementNS(NS,'svg'),ov=document.createElementNS(NS,'svg');hl.setAttribute('class','hl');ov.setAttribute('class','ov');r.L=ov;r.H=hl;
 const g={R:new Map(),L:new Map()},H=sv.getBoundingClientRect().height;r.cir=[];
 for(const e of sv.querySelectorAll('g.note')){const n=P.ns.get(e.id);if(!n)continue;e.classList.add(n.h);const q=(e.querySelector('.notehead')||e).getBoundingClientRect(),x=q.left-box.left+q.width/2,y=q.top-box.top+q.height/2;r.cir.push([mk('circle',{cx:x,cy:y,r:Math.max(8,q.height*1.05)},hl),n]);n.c=r.cir.at(-1)[0];if(n.tied)continue;const k=Math.round(n.t*200);if(!g[n.h].has(k))g[n.h].set(k,[]);g[n.h].get(k).push([x,n])}
 /* подписи: правая рука над строкой, левая под ней; соседние не налезают */
 const lane=(h,up)=>{let mx=0;const pl=[];for(const a of [...g[h].values()].sort((p,q)=>p[0][0]-q[0][0])){a.sort((p,q)=>q[1].m-p[1].m);const u=a.filter((z,i)=>!i||a[i-1][1].m!==z[1].m);if(u.length>5)continue;const x=u.reduce((s,z)=>s+z[0],0)/u.length,one=u.length===1,w=Math.max(...u.map(z=>z[1].nm.length))*8+(one?2:12),R=one?2:u.length;
   let base=0;for(const q of pl.slice(-8))if(q.x+q.w/2+2>x-w/2&&q.b>base-.01)base=Math.max(base,q.b);if(base+R*14>98)continue;pl.push({x,w,b:base+R*14+1,s:base,u,one});mx=Math.max(mx,base+R*14+1)}
  for(const q of pl){const t0=up?mx-q.b+12:q.s+12;if(q.one){const n=q.u[0][1],G=mk('g',{class:h},ov);G.n=n;const y=up?-mx-6+t0:H+4+t0;mk('text',{x:q.x,y,class:'nm'},G,n.nm);if(n.f)mk('text',{x:q.x,y:y+13,class:'fg'},G,n.f)}
   else q.u.forEach(([,n],i)=>{const G=mk('g',{class:h},ov);G.n=n;const y=(up?-mx-6+t0:H+4+t0)+i*14;mk('text',{x:q.x-5,y,class:'nm'},G,n.nm);if(n.f)mk('text',{x:q.x+n.nm.length*3.7+2,y,class:'fg'},G,n.f)})}return mx};
 const t=lane('R',true),b=lane('L',false),top=t+22;r.style.paddingTop=top+'px';r.style.paddingBottom=b+10+'px';ov.style.top=hl.style.top=top+'px';ov.style.overflow=hl.style.overflow='visible';
 for(const m of sv.querySelectorAll('g.measure')){const i=P.bars.findIndex(z=>z.id===m.id);if(i<0)continue;m.i=i;const q=(m.querySelector('.staff')||m).getBoundingClientRect();mk('text',{x:q.left-box.left+10,y:-t-9,class:'bn'},ov,i+1)}
 r.prepend(hl);r.append(ov);sv.addEventListener('click',e=>{const m=e.target.closest('g.measure');let i=m?.i;if(i==null)return;i=Math.min(P.b,Math.max(P.a,i));if(L)return;begin(Math.max(0,P.run.indexOf(i)))});dim(r)}
function dim(r){const off=n=>hand!=='B'&&n.h!==hand||n.bar<P.a||n.bar>P.b;for(const e of r.querySelectorAll('g.note')){const n=P.ns.get(e.id);if(n)e.classList.toggle('dim',off(n))}for(const G of r.L?.children||[])if(G.n)G.classList.toggle('dim',off(G.n))}
const show=n=>{const r=P.rows[P.bars[n].p-1];row(r);if(show.r===r)return;show.r=r;const s=$('sc'),a=r.getBoundingClientRect(),b=s.getBoundingClientRect();s.scrollTo({top:s.scrollTop+a.top-b.top-4,behavior:smooth()})};

/* ---------- клавиатура ---------- */
let K=new Map();
function keys(){const w=$('kb').clientWidth,fr=P.every.filter(n=>n.bar>=P.a&&n.bar<=P.b&&(hand==='B'||n.h===hand));let lo=P.lo,hi=P.hi;if(w<900&&fr.length){lo=Math.min(...fr.map(n=>n.m));hi=Math.max(...fr.map(n=>n.m))}
 lo=Math.max(21,lo-lo%12);hi=Math.min(108,hi+11-hi%12);const mn=w<700?24:48;while(hi-lo<mn-1){if(lo>=33)lo-=12;if(hi-lo<mn-1&&hi<=96)hi+=12}if(w>=900){lo=Math.min(lo,36);hi=Math.max(hi,83)}
 const wh=[];for(let m=lo;m<=hi;m++)if(!isB(m))wh.push(m);let kw=w/wh.length;const wide=L&&kw<26;if(wide)kw=32;const N=Object.keys(PC),box=$('keys');K=new Map();const f=document.createDocumentFragment();
 for(const m of wh){const k=el('div','wk');k.append(el('b'),el('span','',kw>31?RU[N.find(x=>PC[x]===m%12)]:m%12===0&&kw>15?'до':''));k.m=m;K.set(m,k);f.append(k)}
 for(let m=lo;m<=hi;m++)if(isB(m)){const k=el('div','bk');k.append(el('b'));k.style.left=wh.filter(x=>x<m).length/wh.length*100+'%';k.style.width=60/wh.length+'%';k.m=m;K.set(m,k);f.append(k)}box.replaceChildren(f);box.style.maxWidth=wh.length*46+'px';box.style.width=wide?wh.length*32+'px':'';$('kb').classList.toggle('wide',!!wide)}
const press=(n,on)=>{const k=K.get(n.m);if(k){if(on){k.classList.remove('L','R');k.classList.add(n.h);k.firstChild.textContent=n.f&&k.clientWidth>9?n.f:''}else if(k.classList.contains(n.h)){k.classList.remove('L','R');k.firstChild.textContent=''}}n.c?.classList.toggle('on',on)};
const wipe=()=>{for(const k of K.values()){k.classList.remove('L','R','nL','nR');k.firstChild.textContent=''}P?.rows?.forEach(r=>r.cir?.forEach(([c])=>c.classList.remove('on')))};

/* ---------- звук ---------- */
let ac,out,buf=null,loading;const SN=[];for(let o=0;o<9;o++)for(const[n,p]of[['A',9],['C',0],['Ds',3],['Fs',6]]){const m=12*(o+1)+p;if(m>=21&&m<=108&&!(o===0&&n!=='A'))SN.push([n+o,m])}
function load(){return loading=loading||(async()=>{const O=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100),b=new Map();await Promise.all(SN.map(async([n,m])=>{const r=await fetch('snd/'+n+'.mp3');if(!r.ok)throw 0;const a=await r.arrayBuffer();const q=await new Promise((y,x)=>{const p=O.decodeAudioData(a,y,x);p?.catch?.(x)});const d=q.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.004)i++;b.set(m,{b:q,o:Math.max(0,i/q.sampleRate-.004)})}));buf=b})().catch(e=>{loading=null;throw e})}
let lock;const awake=async v=>{try{if(v){lock=lock||await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null,{once:true})}else{const l=lock;lock=null;await l?.release()}}catch(e){lock=null}};
function audio(){if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=1.5;const cp=ac.createDynamicsCompressor(),wet=ac.createGain(),cv=ac.createConvolver(),n=ac.sampleRate*1.6|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let q=0;q<2;q++){const a=ir.getChannelData(q);let l=0;for(let i=0;i<n;i++){l+=.35*(Math.random()*2-1-l);a[i]=l*(1-i/n)**3.2}}cv.buffer=ir;wet.gain.value=.13;cp.threshold.value=-10;cp.ratio.value=4;out.connect(cp);out.connect(cv).connect(wet).connect(cp);cp.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});return ac}
function strike(m,v,t,end){let near=60,bd=99;for(const k of buf.keys()){const d=Math.abs(k-m);if(d<bd){bd=d;near=k}}const x=buf.get(near),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=x.b;s.playbackRate.value=2**((m-near)/12);f.type='lowpass';f.frequency.value=900+v*v*9500;const a=v**1.5*.95;t=Math.max(t,ac.currentTime);g.gain.setValueAtTime(a,t);s.connect(f).connect(g).connect(out);s.start(t,x.o);if(end!=null){const e=Math.max(end,t+.06);g.gain.setTargetAtTime(0,e,.08);s.stop(e+.6)}s.g=g;return s}

/* ---------- прослушивание ---------- */
let on=0,raf,wake,live=new Set(),tok=0;
function stop(){on=0;awake(false);tok++;cancelAnimationFrame(raf);clearTimeout(wake);if(ac)for(const s of live){try{s.g.gain.cancelScheduledValues(ac.currentTime);s.g.gain.setTargetAtTime(0,ac.currentTime,.03);s.stop(ac.currentTime+.2)}catch(e){}}live.clear();wipe();show.r=null;$('play').textContent='Прослушать'}
async function begin(at){stop();endLearn();const my=tok;audio();if(!buf){$('play').textContent='Настраиваю…';try{await load()}catch(e){$('play').textContent='Прослушать';return say('Звук не загрузился. Проверь интернет и нажми ещё раз.')}if(my!==tok)return}
 if(ac.state!=='running'){try{await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,800))])}catch(e){}if(my!==tok)return}
 on=1;awake(true);$('play').textContent='Стоп';const k=$('tempo').value/100,t0=ac.currentTime+.12;
 const rel=n=>{let e=n.e;if(usePed)for(let a=0,b=P.ped.length-1;a<=b;){const c=a+b>>1,[d,u]=P.ped[c];if(n.e<d)b=c-1;else if(n.e>u)a=c+1;else{e=Math.max(e,u);break}}return e};
 /* одна лента времени: по ней идут и звук, и клавиши */
 const q=[],bs=[];let end=0;for(let x=at;x<P.run.length;x++){const B=P.bars[P.run[x]],d=end-B.t;bs.push([end,x]);for(const n of P.byBar[P.run[x]])if(hand==='B'||n.h===hand)q.push({n,t:Math.max(0,n.t+d),e:n.e+d,r:rel(n)+d});end+=B.e-B.t}q.sort((a,b)=>a.t-b.t);
 let i=0,j=0,b=-1;const act=[];const feed=()=>{if(!on||my!==tok)return;const now=(ac.currentTime-t0+1.3)*k;while(i<q.length&&q[i].t<now){const x=q[i++],s=strike(x.n.m,Math.min(1,x.n.v),t0+x.t/k,t0+x.r/k);live.add(s);s.onended=()=>live.delete(s)}wake=setTimeout(feed,250)};feed();
 const tick=()=>{if(!on||my!==tok)return;const now=(ac.currentTime-t0-(ac.outputLatency||0))*k;
  for(let a=act.length-1;a>=0;a--)if(act[a].x<=now){press(act[a].n,false);act.splice(a,1)}
  while(j<q.length&&q[j].t<=now){const y=q[j++],n=y.n;act.push({n,x:Math.max(y.t+.05,y.e-Math.min(.05,(y.e-y.t)*.25))});press(n,true)}
  while(b+1<bs.length&&bs[b+1][0]<=Math.max(now,0)){b++;P.pos=bs[b][1];show(P.run[P.pos])}
  if(now>end+(loop?0:.6*k)){if(loop)return begin(0);stop();P.pos=0;return}raf=requestAnimationFrame(tick)};tick()}

/* ---------- учить по шагам: программа ждёт верные клавиши ---------- */
let L=null;const REP=3;
function startLearn(){stop();audio();load().catch(()=>say('Звук не загрузился, но учить можно.'));if(cur===0)fragment(1);L={rep:0,err:0};awake(true);$('ctl').classList.add('lrn');$('more').open=false;keys();$('learn').setAttribute('aria-pressed',true);$('learn').textContent='Закончить';prep();if(L)want()}
function endLearn(){if(!L)return;L=null;awake(false);$('ctl').classList.remove('lrn');$('learn').setAttribute('aria-pressed',false);$('learn').textContent='Учить по шагам';if(P?.rows)keys();wipe()}
function prep(){const s=[];for(const n of P.all)if(n.bar>=P.a&&n.bar<=P.b&&(hand==='B'||n.h===hand)){const g=s.at(-1);if(g&&n.t-g[0].t<.012)g.push(n);else s.push([n])}L.s=s;L.i=0;L.err=0;if(!s.length){say('В этом отрывке для выбранной руки нот нет.');endLearn()}}
function want(x){wipe();const g=L.s[L.i];L.need=new Set(g.map(n=>n.m));for(const n of g){const k=K.get(n.m);if(k){k.classList.add('n'+n.h);k.firstChild.textContent=n.f||''}n.c?.classList.add('on')}{const b=$('kb'),x=g.map(n=>K.get(n.m)).filter(Boolean).map(k=>k.offsetLeft);if(b.scrollWidth>b.clientWidth&&x.length){const lo=Math.min(...x),hi=Math.max(...x)+32;if(lo<b.scrollLeft+10||hi>b.scrollLeft+b.clientWidth-10)b.scrollTo({left:hi-lo<b.clientWidth-20?(lo+hi-b.clientWidth)/2:lo-10,behavior:smooth()})}}show(g[0].bar);for(const n of g)n.c?.classList.add('on');
 const w=[...g].sort((a,b)=>a.m-b.m).map(n=>n.nm+(n.f?' ('+n.f+')':'')).join(', ');say(`${x||''}${g.length>1?'Вместе':'Нажми'}: ${w}. Повтор ${L.rep+1} из ${REP}`)}
function hit(m){const g=L.s[L.i],k=K.get(m);if(!L.need.has(m)){if(g.some(n=>n.m===m))return;L.err++;k?.classList.add('bad');setTimeout(()=>k?.classList.remove('bad'),300);return}
 L.need.delete(m);const n=g.find(x=>x.m===m);k?.classList.remove('nL','nR');k?.classList.add(n.h);if(L.need.size)return;const me=L;setTimeout(()=>{if(L!==me)return;if(++L.i<L.s.length)return want();const er=L.err;
  if(er)return prep(),L&&want(`Ошибок: ${er}, этот повтор не считаем. `);if(++L.rep<REP)return prep(),L&&want('Чисто! ');if(cur+1<P.sec.length){const c=cur+1;L.rep=0;const l=L;fragment(c);L=l;keys();prep();if(L)want('Отрывок выучен, идём дальше. ')}else{endLearn();say('Вся пьеса пройдена! Теперь послушай её целиком и попробуй в темпе.')}},140)}

/* ввод: экран и цифровое пианино */
const held=new Map(),down=(m,v=.7,id=m)=>{if(m<21||m>108)return;audio();if(buf){held.get(id)?.();const s=strike(m,v,ac.currentTime);held.set(id,()=>{const t=Math.max(ac.currentTime,0);s.g.gain.setTargetAtTime(0,t+.05,.1);s.stop(t+.9)})}else load().catch(()=>{});const k=K.get(m);k?.classList.add('you');setTimeout(()=>k?.classList.remove('you'),250);if(L)hit(m)},up=id=>{held.get(id)?.();held.delete(id)};
$('keys').addEventListener('pointerdown',e=>{const k=e.target.closest('.wk,.bk');if(!k)return;e.preventDefault();down(k.m,.7,'p'+e.pointerId)});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>up('p'+e.pointerId));
$('midi').onclick=async()=>{if(!navigator.requestMIDIAccess)return say('Этот браузер не умеет подключать пианино. Открой страницу в Chrome или Edge на компьютере или Android.');try{const a=await navigator.requestMIDIAccess(),bind=()=>{let c=0;for(const i of a.inputs.values()){c++;i.onmidimessage=e=>{const[s,m,v]=e.data;if((s&240)===144&&v)down(m,.25+v/127*.7);else if((s&240)===128||(s&240)===144)up(m)}}say(c?'Пианино подключено. Нажми «Учить по шагам» и играй.':'Пианино не найдено. Подключи его кабелем USB и включи.')};a.onstatechange=bind;bind()}catch(e){say('Браузер не разрешил доступ к пианино.')}};

/* ---------- кнопки ---------- */
const press2=(b,v)=>b.setAttribute('aria-pressed',v);
$('play').onclick=()=>on||$('play').textContent==='Настраиваю…'?stop():begin(P.pos);
$('learn').onclick=()=>L?endLearn():startLearn();
const tempo=v=>{$('tempo').value=v;$('tv').textContent=v+'%';document.querySelectorAll('[data-t]').forEach(b=>press2(b,b.dataset.t==v))},again=()=>{if(on)begin(P.pos)};
$('tempo').oninput=e=>tempo(e.target.value);$('tempo').onchange=again;document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tempo(b.dataset.t);again()});
const setHand=h=>{hand=h;document.querySelectorAll('[data-h]').forEach(b=>press2(b,b.dataset.h===h));if(P?.rows){P.rows.forEach(r=>r.done&&dim(r));keys();if(L){L.rep=0;prep();if(L)want()}else again()}};document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>setHand(b.dataset.h));
const tog=(id,v,f)=>{const b=$(id);press2(b,v);b.onclick=()=>{v=!v;press2(b,v);f(v)}};
tog('names',true,v=>$('rows').classList.toggle('hn',!v));tog('fings',true,v=>$('rows').classList.toggle('hf',!v));tog('ped',true,v=>{usePed=v;again()});tog('loop',false,v=>loop=v);
$('back').onclick=()=>{location.hash=''};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!P?.rows||$('pl').hidden)return;const w=$('rows').clientWidth-(innerWidth<700?16:32);if(Math.abs(w-P.w)<3)return keys();const c=cur;endLearn();stop();layout();parse();ranges();fragment(c)},250)});
$('q').oninput=()=>{list();$('note').textContent=''};$('q').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!/^\s*(п|л|r|l)[^\s]*:/i.test($('q').value)){e.preventDefault();$('f').requestSubmit()}};
$('f').onsubmit=e=>{e.preventDefault();const t=parseText($('q').value.trim()),l=found();if(t)keep('Мои ноты: '+$('q').value.trim().replace(/\s+/g,' ').slice(0,40),textMEI(t));else if(l.length===1)location.hash=l[0].id};
$('up').onclick=()=>$('file').click();$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openFile(f)};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&!$('lib').hidden)openFile(f)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)stop()});
function route(){const id=decodeURIComponent(location.hash.slice(1));if(id)return open(id);open.n=(open.n||0)+1;stop();endLearn();P=null;document.body.classList.remove('pl');$('pl').hidden=true;$('lib').hidden=false;$('back').hidden=true;$('h').textContent='Классика на фортепиано';document.title='Классика на фортепиано: ноты, звук, разучивание';$('sub').textContent='Выбери пьесу, слушай и учи по нотам';list()}
tempo(100);setHand('B');
try{const r=await fetch('library.json');if(!r.ok)throw 0;LIB=await r.json();LIB.forEach(p=>p.k=norm(p.t+' '+p.c+' '+p.a));chips()}catch(e){$('note').textContent='Архив не загрузился. Проверь интернет и обнови страницу.'}
addEventListener('hashchange',route);route();
