import{Ear,Tune,voice}from'./ear.js';import{lessons,toward,where,total}from'./learn.js';import{solfege,LESSON}from'./solf.js';import{levels}from'./level.js';import{score as pdfScore,keyboard,give}from'./pdf.js';import{homework,bars as tBars,hand as tHand}from'./hw.js';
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
 const mk=(id,a,set)=>{$(id).replaceChildren(...a.map(([v,t])=>new Option(t,v)));$(id).onchange=e=>{set(e.target.value);list()}};
 mk('comp',[['','Все авторы'],...cs.map(c=>[c,c])],v=>comp=v);mk('lev',LEV.map((t,i)=>[i,t]),v=>lev=+v)}
const LEV=['Все уровни','Начинающим','Попроще','Средние','Трудные','Очень трудные'],IC={pl:'<svg viewBox="0 0 24 24" class="i-pl"><path d="M8 5l11 7-11 7z"/></svg>',ok:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'},icon=k=>{const e=el('i');e.innerHTML=IC[k];return e};
/* что уже выучено: по отрывкам */
const cuts=n=>{const per=n>150?8:4,r=[];for(let a=0;a<n;a+=per)r.push([a,Math.min(n,a+per)-1]);return r},learned=id=>(store('pianoDone')||{})[id]||[],learn1=(id,a,b)=>{const d=store('pianoDone')||{},k=a+'-'+b;d[id]=d[id]||[];if(!d[id].includes(k))d[id].push(k);store('pianoDone',d)},
 /* пьеса выучена, когда выучены все отрывки И она сыграна целиком за один раз. Пьеса в один отрывок и так сыграна целиком */
 partsOk=(id,b)=>{const l=learned(id);return cuts(b).every(([a,z])=>l.includes(a+'-'+z))},wholeOk=(id,b)=>partsOk(id,b)&&(cuts(b).length<2||(store('pianoWhole')||[]).includes(id)),bt=(a,b)=>a===b?a+1:`${a+1}–${b+1}`;
let goSec=0;
/* обложки популярных пьес; остальным на главном экране достаётся одна из них */
const COV={'easy-pierpont-jingle':'jingle','easy-tchaikovsky-swan':'swan','easy-dvorak-largo':'largo','tchaikovsky-french-song':'french','tchaikovsky-sick-doll':'doll','bach-musette-d':'musette','schumann-soldiers-march':'march','lmozart-bourlesque':'burlesque','aaron-splashes':'splash','easy-ode-joy':'ode','easy-grieg-king':'king','easy-shchedryk':'shchedryk','petzold-minuet-g':'minuet','beethoven-moonlight-1':'moonlight','beethoven-elise':'elise','bach-prelude-c':'prelude','satie-gymnopedie-1':'gymnopedie','mozart-turca':'turca','debussy-clair':'clair','chopin-009-2':'nocturne','joplin-entertainer':'entertainer'};
/* «Сейчас в тренде» на главном экране: подборка вручную, порядок важен: сначала самое простое, выученное уходит в конец. Только музыка, на которую закончились права */
const TREND=[['easy-pierpont-jingle','Новогодний хит'],['easy-tchaikovsky-swan','Из «Чёрного лебедя»'],['easy-dvorak-largo','Дворжак, медленно'],['easy-ode-joy','Бетховен'],['tchaikovsky-french-song','Чайковский, грустная и красивая'],['tchaikovsky-sick-doll','Чайковский, медленно'],['bach-musette-d','Бах, бодро'],['schumann-soldiers-march','Шуман, чёткий марш'],['lmozart-bourlesque','Леопольд Моцарт, весело'],['easy-grieg-king','Из «Пер Гюнта»'],['easy-shchedryk','Рождественский хит'],['easy-debussy-clair','Из «Сумерек», легко'],['easy-joplin-entertainer','Из «Аферы», легко']];
/* эта пьеса стоит на главном всегда, на первой маленькой плитке */
const PIN='aaron-splashes';
const EASY={'easy-debussy-clair':'clair','easy-joplin-entertainer':'entertainer'};
const cover=id=>{const v=Object.values(COV);return`url(covers/${COV[id]||EASY[id]||v[[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%v.length]}.webp)`};
/* крупно только имя пьесы, опус и часть уходят в подпись */
const cutName=t=>{const m=/^([^,(]+?)\s*(?:,\s*|(?=\())(.*)$/.exec(t);return m&&!/«[^»]*$/.test(m[1])?[m[1],m[2]]:[t,'']};
/* уменьшает шрифт, пока текст не влезет */
const fit=(box,set,size,min)=>{set(size);while(size>min&&box.scrollWidth>box.clientWidth+1)set(size-=2)};
function home(){LV.strip($('hlv'));const x=store('pianoLast'),last=LIB.find(p=>p.id===x?.id)||mine.find(m=>m.id===x?.id),card=(id,sub)=>{const p=LIB.find(p=>p.id===id);return p&&{p,sub,full:wholeOk(id,p.b)}};
 const all=TREND.map(t=>card(...t)).filter(Boolean),[top,...more]=[...all.filter(c=>!c.full),...all.filter(c=>c.full)];if(!top)return;
 $('cov').style.backgroundImage=cover(top.p.id);$('ht').textContent=cutName(top.p.t)[0];$('hs').textContent=top.sub;const same=last&&last.id===top.p.id;$('hgo').textContent=top.full?'Повторить':same?'Продолжить':'Выучить';$('hgo').onclick=()=>{location.hash=top.p.id};
 {const size=()=>fit($('ht'),x=>$('ht').style.fontSize=x+'px',innerHeight<520?30:innerWidth<350?31:40,16);size();document.fonts?.ready.then(size)}
 {const pin=card(PIN,'М. Аарон');$('tr').replaceChildren(...[...(pin?[pin]:[]),...more].slice(0,2).map(({p,sub})=>tile(p,sub)))}
 const lv=store('pianoLevel'),kb=store('pianoBass')||0,left=lv!=='new'&&kb<total&&(kb>0||lv==='done'&&!last),k=left?kb:store('pianoNotes')||0,note=left||lv==='new'&&k<total;$('con').hidden=!note&&(!last||same);if($('con').hidden)return;
 if(note){const[t,n]=where(k);$('ct').textContent=left?'Ноты левой руки':'Учим ноты';$('cs').textContent=`Шаг ${n} из 4: ${t.toLowerCase()}`;$('cgo').onclick=()=>{location.hash=left?'bass':'notes'}}
 else{const c=cuts(x.n||last.b||4),ok=learned(last.id),z=spot(last.id),zi=z?c.findIndex(([a,b])=>a+'-'+b===z.k):-1,now=zi>=0?zi:c.findIndex(([a,b])=>!ok.includes(a+'-'+b));$('ct').textContent=cutName(last.t)[0];$('cs').textContent=now<0?(wholeOk(last.id,x.n||last.b||4)?'Пьеса выучена':'Осталось сыграть целиком'):'Такты '+bt(...c[now])+(zi>=0?`, повтор ${z.rep+1}`:'');$('cgo').onclick=()=>{goSec=now+1;location.hash=last.id}}}
const tile=(p,sub)=>{const li=el('li'),b=el('button');{const t=cutName(p.t)[0];/* длинное слово не должно вылезать за плитку */b.append(el('b',/\S{11}/.test(t)?'lw':'',t),el('span','',sub))}b.style.backgroundImage='linear-gradient(#0000 30%,#0d0d0ebf 66%,#0d0d0ee8),'+cover(p.id);b.onclick=()=>{location.hash=p.id};li.append(b);return li};
function tiles(){$('tiles').replaceChildren(...Object.keys(COV).map(id=>LIB.find(p=>p.id===id)).filter(Boolean).map(p=>{const n=learned(p.id).length,c=cuts(p.b).length;return tile(p,p.c+(n?`, выучено ${Math.min(n,c)} из ${c}`:''))}))}
function list(){const any=$('q').value.trim(),free=!any&&!lev&&!comp;let l=found();const total=l.length;$('tiles').hidden=!free;if(free){l=l.filter(p=>!COV[p.id]);tiles()}if(!any)l.sort((a,b)=>(b.top||0)-(a.top||0)||a.l-b.l);
 const card=(t,sub,on,full)=>{const li=el('li',full?'full':''),b=el(typeof on==='string'?'a':'button','go');b.append(icon(full?'ok':'pl'),el('b','',t),el('span','',sub));if(typeof on==='string')b.href=on;else b.onclick=on;li.append(b);return li};
 const items=l.map(p=>{const n=learned(p.id).length,c=cuts(p.b).length;return card(p.t,p.c+' • '+LEV[p.l].toLowerCase()+' • '+min(p.d)+(p.f?' • пальцы из издания':'')+(n?` • выучено ${Math.min(n,c)} из ${c}`:''),()=>{location.hash=p.id},wholeOk(p.id,p.b))});
 if(free){
  mine.slice().reverse().forEach(m=>{const li=card(m.t,'Мои ноты',()=>{location.hash=m.id}),d=el('button','del','Удалить');d.onclick=()=>{mine=mine.filter(x=>x!==m);store('pianoMine',mine);try{localStorage.removeItem(m.id)}catch(e){}list()};li.append(d);items.unshift(li)})}
 $('list').replaceChildren(...items);const tx=parseText(any);$('playtext').hidden=!tx;
 $('cnt').hidden=free;$('cnt').textContent=total?'Пьес: '+total:tx?'Похоже на ноты. Нажми «Открыть мои ноты».':'В архиве такого нет. Если у тебя есть файл MusicXML, загрузи его.';}

/* ---------- свои ноты ---------- */
const WORD={'до':'c','ре':'d','ми':'e','фа':'f','соль':'g','ля':'a','си':'b',c:'c',d:'d',e:'e',f:'f',g:'g',a:'a',b:'b',h:'b'};
function parseText(s){if(!s)return null;const st={R:[],L:[]};let h='R',cnt=0;const last={R:67,L:52};
 for(const raw of s.split(/\n/)){let line=raw.trim();const m=/^(л|l|лев\S*|п|r|прав\S*)\s*:\s*/i.exec(line);if(m){h=/^[лl]/i.test(m[1])?'L':'R';line=line.slice(m[0].length)}else if(line)h='R';
  for(const tk of line.split(/[\s,;|]+/).filter(Boolean)){const [body,len]=tk.split(':'),d=/^(1|2|4|8|16)(\.?)(~?)$/.exec(len??'4');if(!d)return null;const dur=+d[1],dot=!!d[2],tie=!!d[3];/* ~ лига к такой же следующей ноте */if(/^(-|—|пауза|r)$/i.test(body)){st[h].push({n:[],dur,dot});continue}
   const ns=[];for(const w of body.split('+')){const q=/^(соль|до|ре|ми|фа|ля|си|[a-h])(#|♯|b|♭)?(-1|\d)?$/i.exec(w);if(!q)return null;const p=WORD[q[1].toLowerCase()],ac=q[2]?(/[#♯]/.test(q[2])?'s':'f'):'',v=PC[p]+(ac==='s'?1:ac==='f'?-1:0);let oct;
     if(q[3])oct=+q[3]+3;else{oct=4;let bd=99;for(let o=1;o<8;o++){const x=Math.abs(12*(o+1)+v-last[h]);if(x<bd){bd=x;oct=o}}}
     last[h]=12*(oct+1)+v;ns.push({p,ac,oct})}st[h].push({n:ns,dur,dot,tie});cnt+=ns.length}}
 return cnt>1?st:null}
/* mt: четвертей в такте, unit: знаменатель размера */
function textMEI(st,mt=4,unit=4){let nid=0;const ties=[],beat=unit===8?1.5:1;for(const h of['R','L'])st[h].forEach((x,i,a)=>{if(x.tie)for(const n of x.n){const z=a[i+1]?.n.find(k=>k.p===n.p&&k.oct===n.oct&&k.ac===n.ac);if(z){n.id=n.id||'x'+ ++nid;z.id=z.id||'x'+ ++nid;ties.push([n.id,z.id])}}});const cut=a=>{const bars=[];let b=[],t=0;for(const x of a){const q=4/x.dur*(x.dot?1.5:1);if(t+q>mt+.001&&b.length){bars.push([b,t]);b=[];t=0}b.push(x);t+=q}if(b.length)bars.push([b,t]);return bars};
 const nt=n=>`${n.id?`xml:id="${n.id}" `:''}pname="${n.p}" oct="${n.oct}"${n.ac?` accid="${n.ac}"`:''}`,R=cut(st.R),L=cut(st.L),two=L.length>0,N=Math.max(R.length,L.length);
 const lay=b=>{let pos=0;const one=x=>{const d=`dur="${x.dur}"${x.dot?' dots="1"':''}`;return!x.n.length?`<rest ${d}/>`:x.n.length>1?`<chord ${d}>${x.n.map(n=>`<note ${nt(n)}/>`).join('')}</chord>`:`<note ${d} ${nt(x.n[0])}/>`};/* восьмые и мельче внутри одной доли под общим ребром */let s='',g=[],gb=-1;const put=()=>{const t=g.map(one).join('');s+=g.length>1?`<beam>${t}</beam>`:t;g=[]};for(const x of b?b[0]:[]){const k=Math.floor(pos/beat+.001);if(x.dur>=8&&x.n.length){if(k!==gb)put();g.push(x)}else{put();s+=one(x)}gb=k;pos+=4/x.dur*(x.dot?1.5:1)}put();let r=mt-(b?b[1]:0);for(const d of[1,2,4,8,16])while(r>=4/d-.001){s+=`<rest dur="${d}"/>`;r-=4/d}return s};let m='';
 for(let i=0;i<N;i++)m+=`<measure n="${i+1}"><staff n="1"><layer n="1">${lay(R[i])}</layer></staff>${two?`<staff n="2"><layer n="1">${lay(L[i])}</layer></staff>`:''}${ties.filter(([a])=>[R,L].some(h=>h[i]?.[0].some(x=>x.n.some(n=>n.id===a)))).map(([a,z])=>`<tie startid="#${a}" endid="#${z}"/>`).join('')}</measure>`;
 const sd=(n,c,l)=>`<staffDef n="${n}" lines="5" clef.shape="${c}" clef.line="${l}"/>`;
 return`<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef meter.count="${mt*unit/4}" meter.unit="${unit}" keysig="0" midi.bpm="100"><staffGrp symbol="brace" bar.thru="true">${sd(1,'G',2)}${two?sd(2,'F',4):''}</staffGrp></scoreDef><section>${m}</section></score></mdiv></body></music></mei>`}
const gz=async(u,C)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new C('gzip'))).arrayBuffer());
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
async function keep(title,mei){const id='my-'+Date.now().toString(36);temp[id]={t:title,mei};try{localStorage.setItem(id,b64(await gz(new TextEncoder().encode(mei),CompressionStream)));mine.push({id,t:title});store('pianoMine',mine)}catch(e){}location.hash=id}
const temp={};
async function openFile(file){$('note').textContent='Читаю файл…';try{if(file.size>8e6)throw 0;const tk=await engine(),zip=/\.mxl$/i.test(file.name);let ok;tk.resetOptions();if(zip)ok=tk.loadZipDataBuffer(await file.arrayBuffer());else{const s=await file.text();const t=/\.txt$/i.test(file.name)&&parseText(s);ok=tk.loadData(t?textMEI(t):s)}
  if(!ok||!tk.getPageCount())throw 0;const mei=tk.getMEI();if(!/<note[ >]/.test(mei))throw 0;$('note').textContent='';await keep(file.name.replace(/\.\w+$/,'').replace(/_/g,' ').slice(0,90),mei)}catch(e){$('note').textContent='Не получилось прочитать файл. Нужен MusicXML (.mxl, .musicxml), MEI или ABC. PDF, фото и MIDI не подходят.'}}

/* ---------- движок нот ---------- */
let eng;function engine(){return eng=eng||new Promise((y,n)=>{const s=document.createElement('script');s.onerror=()=>{eng=code=null;n(Error('engine'))};s.onload=()=>{const go=()=>y(new verovio.toolkit()),M=verovio.module;if(M.calledRun)go();else M.onRuntimeInitialized=go};bytes().then(b=>{s.src=URL.createObjectURL(b);document.head.append(s)},s.onerror)})}
/* рисовальщик нот весит 3,5 МБ: качаем его заранее, пока человек выбирает пьесу, и показываем, сколько осталось */
let code,got=0;const bytes=()=>code=code||(async()=>{const r=await fetch('vendor/verovio.js');if(!r.ok)throw 0;const d=r.body.getReader(),a=[];let n=0;for(;;){const{done,value}=await d.read();if(done)break;a.push(value);n+=value.length;got=Math.min(99,Math.round(n/82550));if(bytes.on)bytes.on()}return new Blob(a,{type:'text/javascript'})})().catch(e=>{code=null;throw e});
const early=()=>{if(!navigator.connection?.saveData)setTimeout(()=>bytes().catch(()=>{}),900)};
let tk,P=null,V={},cur=0,hand='B',usePed=true,alive=true,loop=false,per=4;
let T=null;
async function open(id,tid){shut();$('kbd').close();stop();endLearn();N.stop();$('nt').hidden=$('sf').hidden=$('lv').hidden=true;T=tid&&H.find(tid)||null;taskBar();const my=open.n=(open.n||0)+1,p=LIB.find(x=>x.id===id),m=mine.find(x=>x.id===id)||temp[id];
 if(!p&&!m){location.hash='';return}
 document.body.classList.add('pl');$('home').hidden=$('lib').hidden=$('hw').hidden=true;scrollTo(0,0);$('pl').hidden=false;$('back').hidden=false;{const[t,rest]=cutName(m?m.t:p.t);$('h').textContent=t;$('sub').textContent=[m?'Мои ноты':p.c,rest].filter(Boolean).join(', ')}document.title=m?m.t:p.t;$('rows').replaceChildren();$('keys').replaceChildren();$('secs').replaceChildren();$('print').disabled=$('give').disabled=$('play').disabled=$('learn').disabled=$('mic').disabled=true;say('Раскладываю ноты…');bytes.on=()=>{if(my===open.n&&!eng?.ok)say(`Загружаю ноты: ${got}%`)};if(code&&!eng?.ok&&got<99)bytes.on();
 try{let mei;if(p?.x)mei=textMEI(parseText(p.x),p.m,p.u);else if(m)mei=temp[id]?.mei||new TextDecoder().decode(await gz(Uint8Array.from(atob(localStorage.getItem(id)),c=>c.charCodeAt(0)),DecompressionStream));
  else{const r=await fetch('scores/'+id+'.mei.gz');if(!r.ok)throw 0;mei=new TextDecoder().decode(await gz(new Uint8Array(await r.arrayBuffer()),DecompressionStream))}
  tk=await engine();eng.ok=true;if(my!==open.n)return;say('Раскладываю ноты…');await new Promise(r=>setTimeout(r,30));
  let k=0;mei=mei.replace(/<measure(?=[ >])(?![^>]*xml:id)/g,()=>`<measure xml:id="bar${++k}x"`);P={id,mei,old:/Бах|Петцольд|Моцарт/.test(p?.c||''),rate:p?.r||1,fg:p?.fg,autoPed:!!p?.ped};unfold();layout();parse();cur=0;ranges();fragment(T?P.sec.length-1:Math.min(goSec,P.sec.length-1));goSec=0;store('pianoLast',{id,n:P.bars.length});setHand(T?T.h:'B');load().catch(()=>{});$('print').disabled=$('give').disabled=$('play').disabled=$('learn').disabled=$('mic').disabled=false;say(navigator.audioSession||!/iP(hone|ad)/.test(navigator.userAgent)?T?'Сыграй три раза чисто, и задание отметится само.':'Сначала послушай, потом играй.':'Если звука нет, выключи беззвучный режим.')}
 catch(e){console.error(e);if(my===open.n)say('Не получилось открыть ноты. Проверь интернет и попробуй ещё раз.')}}
/* dir: куда сдвинуть руку, рисует стрелку */
const say=(t,bad,dir='')=>{$('say').textContent=t;$('say').className=(bad?'err ':'')+dir};
/* порядок тактов с повторами и вольтами */
function unfold(){P.seq=null;if(!/rpt|<ending|<expansion/.test(P.mei))return;tk.resetOptions();tk.setOptions({breaks:'none',xmlIdSeed:11});if(tk.loadData(P.mei))P.seq=tk.renderToTimemap({includeMeasures:true}).filter(e=>e.measureOn).map(e=>e.measureOn.replace(/-rend\d+$/,''))}
function layout(){const w=$('rows').clientWidth-(innerWidth<700?16:32),scale=innerHeight<520?36:innerWidth<700?44:48;P.w=w;tk.setOptions({pageWidth:Math.round(w*100/scale),pageHeight:100,scale,header:'none',footer:'none',adjustPageHeight:true,breaks:'auto',pageMarginLeft:20,pageMarginRight:20,pageMarginTop:20,pageMarginBottom:20,spacingLinear:.34,spacingNonLinear:.58,svgViewBox:true,mnumInterval:0,expandNever:true,svgCss:'',xmlIdSeed:11});if(!tk.loadData(P.mei))throw Error('load')}
/* времена из таймера Verovio, высота и руки из MEI */
/* ---------- живое исполнение: громкость, дыхание темпа, штрихи, украшения ---------- */
const VOL={ppp:.26,pp:.33,p:.43,mp:.52,mf:.6,f:.72,ff:.85,fff:.95};
const FEEL={'Бах':.012,'Петцольд':.014,'Моцарт':.018,'Джоплин':.008,'Бетховен':.032,'Шопен':.055,'Лист':.055,'Шуберт':.045,'Дебюсси':.05,'Сати':.03};
function express({doc,by,ns,bars,all,at,of,upTo,ref,ix,qs}){const end=bars.at(-1).e,bl=(end-bars[0].t)/bars.length;
 /* громкость: знаки, вилочки, cresc. и dim. */
 const ev=[],hit=[];for(const d of doc.querySelectorAll('dynam')){const t=at(d),w=d.textContent.trim().toLowerCase();if(t==null)continue;const q=/^(ppp|pp|p|mp|mf|fff|ff|f)(?![a-z])/.exec(w);if(q)ev.push([t,'v',VOL[q[1]]]);else if(/^fp/.test(w)){hit.push(t);ev.push([t+.05,'v',VOL.p])}else if(/^(sf|fz|sfz|rf|rfz)/.test(w))hit.push(t);else if(/^cres/.test(w))ev.push([t,'h',.16,t+bl*3]);else if(/^(dim|decres|smorz)/.test(w))ev.push([t,'h',-.16,t+bl*3])}
 for(const d of doc.querySelectorAll('dir,tempo')){const t=at(d),w=d.textContent.trim().toLowerCase();if(t==null)continue;if(/^cres/.test(w))ev.push([t,'h',.16,t+bl*3]);else if(/^(dim|decres|smorz|calando|morendo)/.test(w))ev.push([t,'h',-.16,t+bl*3]);else if(/sotto voce/.test(w))ev.push([t,'v',.36]);else if(/con forza/.test(w))ev.push([t,'v',.74])}
 for(const d of doc.querySelectorAll('hairpin')){const t=at(d),e=upTo(d);if(t!=null&&e>t+.05)ev.push([t,'h',d.getAttribute('form')==='cres'?.13:-.13,Math.min(e,t+bl*8)])}
 ev.sort((a,b)=>a[0]-b[0]||(a[1]==='v'?-1:1));let K=[[-1,.55]];const lv=t=>{let a=0,b=K.length-1;while(a<b){const c=a+b+1>>1;K[c][0]<=t?a=c:b=c-1}const x=K[a],y=K[a+1];return y&&y[0]>x[0]?x[1]+(t-x[0])/(y[0]-x[0])*(y[1]-x[1]):x[1]};let base=.55,busy=-1;
 ev.forEach((e,i)=>{const t=e[0];if(e[1]==='h'&&t<busy-.02)return;const c=lv(t);K=K.filter(k=>k[0]<t);K.push([t-.001,c]);if(e[1]==='v'){base=e[2];busy=-1;K.push([t,base])}else{const n=ev.find((z,j)=>j>i&&z[1]==='v'&&z[0]>=t+.1&&z[0]<=e[3]+.4),T=Math.min(.95,Math.max(.26,n&&Math.sign(n[2]-c)===Math.sign(e[2])?n[2]:c+e[2]));busy=e[3];K.push([t,c],[e[3],T],[e[3]+bl*2.5,base+(T-base)*.35])}});
 for(const n of all){n.v=lv(n.t);n.pe=n.e;n.dt=0}
 /* голоса: мелодия поёт, бас держит, середина тише; чуть врозь, как живые пальцы */
 const seed=(n,k)=>{const x=Math.sin(n.t*127.1+n.m*311.7+k*74.7)*43758.5453;return(x-Math.floor(x))*2-1};let av=null;
 for(let i=0;i<all.length;){let j=i;while(j<all.length&&all[j].t-all[i].t<.004)j++;const g=all.slice(i,j),up=g.filter(n=>n.h==='R'),lo=g.filter(n=>n.h==='L'),top=up.at(-1),bass=lo[0],B=bars[g[0].bar],first=Math.abs(g[0].t-B.t)<.01;
  if(top){const c=av==null?0:Math.max(-9,Math.min(9,top.m-av));av=av==null?top.m:av+(top.m-av)*.18;top.v*=1.13+c*.009}
  g.forEach((n,k)=>{if(n!==top)n.v*=n===bass?(first?.9:.8):n.h==='L'?.68:.72;n.v*=(first?1.05:.98)*(1+seed(n,1)*.035);n.dt=n===top?0:.007+k*.0025+(seed(n,2)+1)*.004});i=j}
 /* фраза под лигой: набирает и уходит */
 for(const h of['R','L']){const N=all.filter(n=>n.h===h);for(const s of doc.querySelectorAll('slur')){const a=ref(s),z=by.get(s.getAttribute('endid')?.slice(1));if(!a||!z)continue;const g=x=>ns.get(x.getAttribute('xml:id'))||ns.get(x.querySelector?.('note')?.getAttribute('xml:id')),A=g(a),Z=g(z);if(!A||!Z||A.h!==h||Z.t-A.t<.3)continue;let l=0,r=N.length;while(l<r){const c=l+r>>1;N[c].t<A.t-.001?l=c+1:r=c}for(;l<N.length&&N[l].t<=Z.t+.001;l++){const x=(N[l].t-A.t)/(Z.t-A.t);N[l].v*=.96+.1*Math.sin(Math.PI*Math.min(1,x*.85+.08))}}}
 /* штрихи */
 for(const n of all){const e=by.get(n.id),p=e.closest('chord'),w=[e,p].filter(Boolean).map(x=>(x.getAttribute('artic')||'')+' '+[...x.children].filter(c=>c.localName==='artic').map(c=>c.getAttribute('artic')).join(' ')).join(' ');if(/stacciss/.test(w))n.pe=n.t+(n.e-n.t)*.3;else if(/stacc/.test(w))n.pe=n.t+(n.e-n.t)*(/ten/.test(w)?.75:.5);if(/marc/.test(w))n.v*=1.22;else if(/acc/.test(w.replace(/stacc\w*/g,'')))n.v*=1.16;else if(/ten/.test(w))n.v*=1.05;
  if(e.hasAttribute('grace')||p?.hasAttribute('grace')){n.v*=.82;n.gr=1}
  const bt=e.closest('bTrem');if(bt){const k=+(/(\d)slash/.exec(e.getAttribute('stem.mod')||p?.getAttribute('stem.mod')||'')?.[1]||0),u=+(bt.getAttribute('unitdur')||(k?4*2**k:0)),b=bars[n.bar],qn=(b.e-b.t)/Math.max(.5,((bars[n.bar+1]?.q??b.q+4)-b.q));if(u>4)n.tr=Math.max(.055,qn*4/u)}}
 for(const t of hit)for(const n of all)if(Math.abs(n.t-t)<.03)n.v*=1.25;
 /* арпеджио */
 for(const x of doc.querySelectorAll('arpeg')){let l=(x.getAttribute('plist')||'').split(' ').filter(Boolean).flatMap(i=>{const e=by.get(i.slice(1));return e?(e.localName==='chord'?[...e.querySelectorAll('note')]:[e]):[]}).map(n=>ns.get(n.getAttribute('xml:id'))).filter(Boolean);if(!l.length)l=of(x);l.sort((a,b)=>x.getAttribute('order')==='down'?b.m-a.m:a.m-b.m);const d=l.length>1?Math.min(.042,Math.min(...l.map(n=>n.e-n.t))*.5/l.length):0;l.forEach((n,i)=>n.dt=i*d)}
 /* украшения: соседняя ступень по знакам при ключе */
 const key=new Map();{let k=0;const w=doc.createTreeWalker(doc.documentElement,1);while(w.nextNode()){const n=w.currentNode,g=n.localName==='keySig'?n.getAttribute('sig'):n.getAttribute('keysig')||n.getAttribute('key.sig');if(g){const q=/^(\d)([sf]?)/.exec(g);if(q)k=+q[1]*(q[2]==='f'?-1:1)}if(n.localName==='measure')key.set(ix.get(n.getAttribute('xml:id')),k)}}
 const near=(n,d)=>{const L='cdefgab',p=by.get(n.id).getAttribute('pname'),q=L[(L.indexOf(p)+d+7)%7],k=key.get(n.bar)||0,a=k>0&&'fcgdaeb'.slice(0,k).includes(q)?1:k<0&&'beadgcf'.slice(0,-k).includes(q)?-1:0,x=((PC[q]+a-n.m)*d%12+12)%12;return n.m+d*(x>0&&x<4?x:2)};
 for(const[t,k]of[['trill','t'],['mordent','m'],['turn','u']])for(const x of doc.querySelectorAll(t)){const l=of(x),n=l.at(-1);if(!n||n.gr)continue;let u=near(n,1),lo=near(n,-1);const au=x.getAttribute('accidupper');if(au==='s'||au==='n'||au==='f'){const p='cdefgab',q=p[(p.indexOf(by.get(n.id).getAttribute('pname'))+1)%7],z=((PC[q]+(au==='s'?1:au==='f'?-1:0)-n.m)%12+12)%12;if(z>0&&z<4)u=n.m+z}n.or={k,u,lo,f:x.getAttribute('form')||(k==='u'?'upper':'lower'),d:x.getAttribute('delayed')==='true'}}
 /* дыхание темпа: фразы по четыре такта, замедления, ферматы */
 const amp=FEEL[LIB.find(p=>p.id===P.id)?.c]??.025,G=[],marks=[];for(const d of doc.querySelectorAll('tempo,dir,dynam')){const w=d.textContent.trim().toLowerCase(),t=at(d);if(t==null)continue;if(/^(a|in) tempo|tempo (i|1)/.test(w))marks.push([t,'0']);else if(/^(poco )?(rit|rall|slent|smorz|calando|morendo|ral)/.test(w))marks.push([t,'r']);else if(/^(poco )?(accel|string|stretto)/.test(w))marks.push([t,'a']);else if(/^ten\.?$/.test(w))marks.push([t,'n'])}marks.sort((a,b)=>a[0]-b[0]);
 const fe=[];for(const x of doc.querySelectorAll('fermata')){const l=of(x);if(l.length){const a=l[0].t,b=Math.max(...l.map(n=>n.e));if(!fe.some(f=>Math.abs(f[1]-b)<.05))fe.push([Math.max(a,b-1.2),b])}}
 const ph=bl<1.1?8:4,pick=bars.length>1&&bars[0].e-bars[0].t<(bars[1].e-bars[1].t)*.8?1:0,sp=(t,i,f)=>{let x=(((i-pick)%ph+ph)%ph+f)/ph,s=1+amp*(1.7*Math.sin(Math.PI*x)-1.05);const left=end-t;if(left<bl*2)s*=1-Math.min(.32,.1+amp*4)*(1-left/(bl*2));
  let m=null;for(const k of marks){if(k[0]>t+.01)break;if(k[1]==='n'){if(t-k[0]<bl*.3)s*=.8;continue}m=k}if(m&&m[1]!=='0'){const z=(t-m[0])/(bl*2);if(z<=1)s*=m[1]==='r'?1-.24*Math.min(1,z*1.2+.15):1+.14*Math.sin(Math.PI*z)}
  for(const[a,b]of fe)if(t>=a-.001&&t<b-.01)s*=.6;return s};
 let acc=0;bars.forEach((b,i)=>{const n=12,d=(b.e-b.t)/n;for(let j=0;j<n;j++){G.push([b.t+d*j,acc]);acc+=d/sp(b.t+d*(j+.5),i,(j+.5)/n)}});G.push([end,acc]);
 P.warp=t=>{let a=0,b=G.length-1;if(t<=0)return t;while(a<b){const c=a+b+1>>1;G[c][0]<=t?a=c:b=c-1}const A=G[a],B=G[a+1];return B&&B[0]>A[0]?A[1]+(t-A[0])/(B[0]-A[0])*(B[1]-A[1]):A[1]+t-A[0]}}
/* одна нота ленты превращается в трель, мордент, группетто или тремоло */
function spell(y,k){const n=y.n,o=n.or,d=y.e-y.t,out=[],put=(t,m,e,v)=>out.push({n:{...n,m,v:n.v*v,f:m===n.m?n.f:0},t:y.t+t,e:y.t+e,r:e>=d-.001?y.r:y.t+e,s:1});
 if(n.tr&&d>n.tr*1.5){const c=Math.round(d/n.tr),s=d/c;for(let i=0;i<c;i++)put(i*s,n.m,(i+.9)*s,i%2?.85:.95);return out}
 if(!o||d<.09*k)return[y];const seq=(a,st,t0)=>{a.forEach((m,i)=>put(t0+i*st,m,i===a.length-1?d:t0+(i+1)*st,i===a.length-1?1:.86))};
 if(o.k==='t'){if(d<.2*k){seq([n.m,o.u,n.m],d/4,0);return out}const old=P.old,st=Math.max(.074*k,d/60);let c=Math.max(3,Math.floor(d/st)),a=[];if((c%2===1)===old)c--;for(let i=0;i<c;i++)a.push((i%2===0)===old?o.u:n.m);let t=0;const w=a.map((_,i)=>1+.35*Math.max(0,1-i/4)),W=w.reduce((x,z)=>x+z,0);a.forEach((m,i)=>{const l=d*w[i]/W;put(t,m,t+l,.82+.16*Math.sin(Math.PI*(i+1)/(a.length+1)));t+=l})}
 else if(o.k==='m')seq([n.m,o.f==='upper'?o.u:o.lo,n.m],Math.min(.07*k,d/4),0);
 else{const a=o.f==='lower'?[o.lo,n.m,o.u,n.m]:[o.u,n.m,o.lo,n.m],st=Math.min(.1*k,d/(o.d?8:5));if(o.d){const t0=d-st*4.4;put(0,n.m,t0,1);seq(a,st,t0)}else seq(a,st,0)}return out}
function parse(){const doc=new DOMParser().parseFromString(tk.getMEI(),'application/xml'),by=new Map();for(const n of doc.querySelectorAll('note'))by.set(n.getAttribute('xml:id'),n);
 const ns=new Map(),bars=[],k=1/1000*P.rate,dyn=[],tm=tk.renderToTimemap({includeMeasures:true});let end=0;
 const tieEnd=new Map();for(const t of doc.querySelectorAll('tie')){const a=t.getAttribute('startid')?.slice(1),b=t.getAttribute('endid')?.slice(1);if(a&&b)tieEnd.set(b,a)}
 const stafs=[...new Set([...doc.querySelectorAll('staff')].map(s=>+s.getAttribute('n')||1))].sort((a,b)=>a-b),half=stafs.length>1?stafs[Math.ceil(stafs.length/2)-1]:99;
 /* высоту считаем сами: спрашивать движок про каждую ноту очень долго. Его спрашиваем только под знаком октавы */
 const AC={s:1,f:-1,x:2,ss:2,ff:-2},all8=new Map(),ms=[...doc.querySelectorAll('measure')],mi=x=>ms.indexOf(x?.closest('measure'));
 for(const o of doc.querySelectorAll('octave')){const a=mi(o),z=o.getAttribute('endid'),e=z?mi(by.get(z.slice(1))):a+(parseInt(o.getAttribute('tstamp2'))||0),st=o.getAttribute('staff')||'1',v=(o.getAttribute('dis')==='15'?24:12)*(o.getAttribute('dis.place')==='below'?-1:1);
  for(let i=Math.max(0,a);i<=Math.max(a,e);i++)if(ms[i]){const k=st+'|'+ms[i].getAttribute('xml:id');all8.set(k,i>a&&i<e&&!all8.has(k)?v:NaN)}}
 const st0=/<!--p:([0-9a-f]+)-->/.exec(P.mei)?.[1],nl=[...doc.querySelectorAll('note')],pit=st0&&st0.length===nl.length*2?new Map(nl.map((n,i)=>[n,parseInt(st0.substr(i*2,2),16)])):null;
 const pitch=(n,id)=>{if(pit)return pit.get(n);let o8=0;if(all8.size){const k=n.closest('staff')?.getAttribute('n')+'|'+n.closest('measure')?.getAttribute('xml:id');o8=all8.get(k)||0;if(all8.has(k)&&!o8)return tk.getMIDIValuesForElement(id).pitch}const c=n.querySelector('accid'),g=(x,k)=>x?.getAttribute(k),a=g(n,'accid.ges')||g(n,'accid')||g(c,'accid.ges')||g(c,'accid');return 12*(+(g(n,'oct.ges')||g(n,'oct'))+1)+PC[g(n,'pname')]+(AC[a]||0)+o8};
 const qs=[];for(const e of tm){const t=e.tstamp*k;qs.push([e.qstamp,t]);end=Math.max(end,t);if(e.measureOn)bars.push({id:e.measureOn,t,q:e.qstamp});
  for(const id of e.on||[]){const n=by.get(id);if(!n)continue;const m=pitch(n,id);if(!(m>20&&m<109))continue;const src=n.getAttribute('staff')||n.closest('[staff]')?.getAttribute('staff')||n.closest('staff')?.getAttribute('n')||1;
   const pn=n.getAttribute('pname'),d=((m-PC[pn])%12+12)%12,ac=d===1?'♯':d===11?'♭':d===2?'𝄪':d===10?'𝄫':'';ns.set(id,{id,m,t,e:t+.2,nm:RU[pn]+ac,h:({lh:'L',rh:'R'})[n.getAttribute('type')]||(+src>half?'L':'R'),bar:bars.length-1})}
  for(const id of e.off||[]){const n=ns.get(id);if(n)n.e=t}}
 for(const [b,a] of tieEnd){let x=a;while(!ns.has(x)&&tieEnd.has(x))x=tieEnd.get(x);const A=ns.get(x),Bn=ns.get(b);if(A&&Bn&&A.m===Bn.m&&A!==Bn){Bn.tied=A;A.e=Math.max(A.e,Bn.e)}}
 bars.forEach((b,i)=>b.e=bars[i+1]?.t??end);const ix=new Map(bars.map((b,i)=>[b.id,i]));
 /* tstamp внутри такта → секунды */
 const unit=new Map();{let u=4;const w=doc.createTreeWalker(doc.documentElement,1);while(w.nextNode()){const n=w.currentNode,l=n.localName;if(l==='meterSig'&&n.getAttribute('unit'))u=+n.getAttribute('unit');else if((l==='scoreDef'||l==='staffDef')&&n.getAttribute('meter.unit'))u=+n.getAttribute('meter.unit');else if(l==='measure')unit.set(n.getAttribute('xml:id'),u)}}
 const qt=q=>{let a=0,b=qs.length-1;while(a<b){const c=a+b+1>>1;qs[c][0]<=q?a=c:b=c-1}const A=qs[a],Bq=qs[a+1];return Bq&&Bq[0]>A[0]?A[1]+(q-A[0])/(Bq[0]-A[0])*(Bq[1]-A[1]):A[1]};
 const at=x=>{const s=x.getAttribute('startid')?.slice(1);if(s&&ns.has(s))return ns.get(s).t;const id=x.closest('measure')?.getAttribute('xml:id'),b=bars[ix.get(id)];return b&&x.hasAttribute('tstamp')?qt(b.q+(+x.getAttribute('tstamp')-1)*4/unit.get(id)):null};
 const all=[...ns.values()].sort((a,b)=>a.t-b.t||a.m-b.m);const ref=x=>{const i=x.getAttribute('startid')?.slice(1);return i?by.get(i):null},hd=x=>{const s=x.getAttribute('staff');return!s||/ /.test(s)?'B':+s>half?'L':'R'};
 const upTo=x=>{const z=x.getAttribute('endid')?.slice(1);if(z)return ns.get(z)?.e??ns.get(by.get(z)?.querySelector?.('note')?.getAttribute('xml:id'))?.e??null;const q=/^(\d+)m\+([\d.]+)/.exec(x.getAttribute('tstamp2')||''),i=ix.get(x.closest('measure')?.getAttribute('xml:id'));if(!q||i==null)return null;const b=bars[i+ +q[1]];return b?qt(b.q+(+q[2]-1)*4/unit.get(b.id)):null};
 const of=x=>{const e=ref(x);if(e){const l=e.localName==='chord'?[...e.querySelectorAll('note')]:[e];return l.map(n=>ns.get(n.getAttribute('xml:id'))).filter(Boolean)}const t=at(x),h=hd(x);return t==null?[]:all.filter(n=>Math.abs(n.t-t)<.01&&(h==='B'||n.h===h))};
 express({doc,by,ns,bars,all,at,of,upTo,ref,ix,qs});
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
function finger(h){const sg=h==='R'?1:-1,gs=[],mine=P.all.filter(n=>n.h===h);
 /* вся рука помещается на пяти белых клавишах: ладонь стоит на месте, каждому пальцу своя клавиша */
 {const W=[0,,1,,2,3,,4,,5,,6],st=n=>W[n.m%12]===undefined?NaN:Math.floor(n.m/12)*7+W[n.m%12],s=mine.map(st),lo=Math.min(...s),hi=Math.max(...s);if(hi-lo<5&&!mine.some(n=>n.fix)){mine.forEach((n,i)=>n.f=h==='R'?s[i]-lo+1:hi-s[i]+1);return}}
 P.fg?.[h]&&P.fg[h].split(' ').forEach((f,i)=>{if(mine[i])mine[i].fix=+f});
 for(const n of P.all){if(n.h!==h)continue;const g=gs.at(-1);if(g&&n.t-g.t<.012)g.n.push(n);else gs.push({t:n.t,n:[n]})}
 let prev=null;for(const g of gs){g.n.sort((a,b)=>sg*(a.m-b.m));g.x=g.n.filter((n,i,a)=>!i||a[i-1].m!==n.m);if(g.x.length>5){g.c=null;prev=null;continue}
  const x=g.x,wide=x.length>1&&Math.abs(x.at(-1).m-x[0].m)>16;g.c=COM[x.length].map(f=>{let s=0;x.forEach((n,i)=>{if(f[i]===1&&isB(n.m))s+=x.length>1?.6:2;if(f[i]===4)s+=.5;if(f[i]===5)s+=.4;if(n.fix&&n.fix!==f[i])s+=P.fg?400:40;if(i&&!wide)s+=pair(f[i-1],f[i],sg*(n.m-x[i-1].m))*1.2});if(x.length>1&&x.at(-1).m!==x[0].m&&Math.abs(x.at(-1).m-x[0].m)>6&&(f[0]!==1||f.at(-1)!==5))s+=1;if(x.length>1)s+=pair(f[0],f.at(-1),Math.min(15,sg*(x.at(-1).m-x[0].m)));return{f,s,p:null}});
  if(prev){const w=g.t-prev.t>.9?.3:1,A=prev.x,k=A.length>1&&x.length>1;for(const c of g.c){let bs=1e9,bp=null;for(const q of prev.c){const t=k?(pair(q.f[0],c.f[0],sg*(x[0].m-A[0].m))+pair(q.f.at(-1),c.f.at(-1),sg*(x.at(-1).m-A.at(-1).m)))*.3:A.length>1||x.length>1?Math.min(...A.map((a,i)=>Math.min(...x.map((b,j)=>pair(q.f[i],c.f[j],sg*(b.m-a.m))))))*.6:pair(q.f[0],c.f[0],sg*(x[0].m-A[0].m));const v=q.s+t*w;if(v<bs){bs=v;bp=q}}c.s+=bs;c.p=bp}g.pv=prev}prev=g}
 for(let i=gs.length-1,c=null;i>=0;i--){const g=gs[i];if(!g.c){c=null;continue}if(!c)c=g.c.reduce((a,b)=>a.s<b.s?a:b);g.x.forEach((n,j)=>n.f=c.f[j]);c=g.pv?c.p:null}}

/* ---------- отрывки и строки ---------- */
function ranges(){const N=P.bars.length;per=N>150?8:4;P.sec=[[0,N-1]];for(let a=0;a<N;a+=per)P.sec.push([a,Math.min(N,a+per)-1]);if(T)P.sec.push([Math.min(T.a,N-1),Math.min(T.b,N-1)]);
 $('secs').replaceChildren(...P.sec.map(([a,b],i)=>{const x=el('button',(i?learned(P.id).includes(a+'-'+b):wholeOk(P.id,N))?'ok':'',T&&i===P.sec.length-1?'Задание':i?bt(a,b):'Вся пьеса');x.onclick=()=>{const l=!!L;spotSet(P.id);endLearn(true);fragment(i);if(l)startLearn()};return x}));
 const pg=tk.getPageCount();P.rows=Array.from({length:pg},(_,i)=>{const d=el('div','sys');d.p=i+1;d.style.minHeight='230px';return d});P.bars.forEach(b=>b.p=tk.getPageWithElement(b.id));$('rows').replaceChildren(...P.rows);
 io?.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)row(e.target)}),{root:$('sc'),rootMargin:'500px'});P.rows.forEach(r=>io.observe(r))}
let io;
function fragment(i){stop();cur=i;const[a,b]=P.sec[i];P.a=a;P.b=b;P.from=P.bars[a].t;P.to=P.bars[b].e;P.run=i?Array.from({length:b-a+1},(_,j)=>a+j):P.ord;P.pos=0;[...$('secs').children].forEach((c,j)=>c.setAttribute('aria-pressed',i===j));$('secs').children[i].scrollIntoView({block:'nearest',inline:'center'});
 const p1=P.bars[a].p,p2=P.bars[b].p;P.rows.forEach(r=>{r.hidden=r.p<p1||r.p>p2;if(r.done)dim(r)});row(P.rows[p1-1]);$('sc').scrollTop=0;keys()}
function row(r){if(!r||r.done||r.hidden)return;r.done=true;const low=innerHeight<520,sv=score(r,tk.renderToSVG(r.p),low?1.1:1.32,low?62:112,true);
 sv.addEventListener('click',e=>{const m=e.target.closest('g.measure');let i=m?.i;if(i==null)return;i=Math.min(P.b,Math.max(P.a,i));if(L)return;begin(Math.max(0,P.run.indexOf(i)))});dim(r)}
/* строка нот с подписями; nmOn названия, fgOn пальцы; z размер подписей, lim высота для них, live: на экране игры, иначе для печати */
function score(r,svg,z,lim,live,nmOn=true,fgOn=true){const d=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;const sv=document.importNode(d,true);sv.removeAttribute('width');sv.removeAttribute('height');r.style.minHeight='';r.append(sv);
 const NS='http://www.w3.org/2000/svg',box=r.getBoundingClientRect(),mk=(t,a,p,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;p.append(e);return e};
 const hl=document.createElementNS(NS,'svg'),ov=document.createElementNS(NS,'svg');hl.setAttribute('class','hl');ov.setAttribute('class','ov');r.L=ov;r.H=hl;const h1=Math.round(14*z);r.style.setProperty('--nf',Math.round(13*z)+'px');
 const g={R:new Map(),L:new Map()},H=sv.getBoundingClientRect().height;r.cir=[];
 for(const e of sv.querySelectorAll('g.note')){const n=P.ns.get(e.id);if(!n)continue;e.classList.add(n.h);if(!live&&n.tied)continue;const q=(e.querySelector('.notehead')||e).getBoundingClientRect(),x=q.left-box.left+q.width/2,y=q.top-box.top+q.height/2;if(live){r.cir.push([mk('circle',{cx:x,cy:y,r:Math.max(8,q.height*1.05)},hl),n]);n.c=r.cir.at(-1)[0];if(n.er)n.c.classList.add('er');if(n.tied)continue}const k=Math.round(n.t*200);if(!g[n.h].has(k))g[n.h].set(k,[]);g[n.h].get(k).push([x,n])}
 /* подписи: правая рука над строкой, левая под ней; соседние не налезают */
 const lane=(h,up)=>{let mx=0;const pl=[];if(nmOn||fgOn)for(const a of [...g[h].values()].sort((p,q)=>p[0][0]-q[0][0])){a.sort((p,q)=>q[1].m-p[1].m);const u=a.filter((z,i)=>!i||a[i-1][1].m!==z[1].m);if(u.length>5)continue;const x=u.reduce((s,z)=>s+z[0],0)/u.length,one=u.length===1,w=(nmOn?Math.max(...u.map(z=>z[1].nm.length)):1)*8*z+(one||!nmOn||!fgOn?2:14),R=one?nmOn+fgOn:u.length;
   /* самое низкое место, где подпись не задевает соседние */let base=0;const nb=pl.slice(-14).filter(q=>q.x+q.w/2+2>x-w/2).sort((p,q)=>p.s-q.s);for(const q of nb)if(q.s<base+R*h1+1&&q.b>base+.01)base=q.b;if(base+R*h1>lim)continue;pl.push({x,w,b:base+R*h1+1,s:base,u,one});mx=Math.max(mx,base+R*h1+1)}
  for(const q of pl){const t0=(up?mx-q.b:q.s)+Math.round(12*z);if(q.one){const n=q.u[0][1],G=mk('g',{class:h},ov);G.n=n;const y=up?-mx-6+t0:H+4+t0;if(nmOn)mk('text',{x:q.x,y,class:'nm'},G,n.nm);if(fgOn&&n.f)mk('text',{x:q.x,y:y+(nmOn?Math.round(13*z):0),class:'fg'},G,n.f)}
   else q.u.forEach(([,n],i)=>{const G=mk('g',{class:h},ov);G.n=n;const y=(up?-mx-6+t0:H+4+t0)+i*h1;if(nmOn)mk('text',{x:fgOn?q.x-6:q.x,y,class:'nm'},G,n.nm);if(fgOn&&n.f)mk('text',{x:nmOn?q.x+n.nm.length*3.9*z+3:q.x,y,class:'fg'},G,n.f)})}return mx};
 const t=lane('R',true),b=lane('L',false),top=t+22;r.style.paddingTop=top+'px';r.style.paddingBottom=b+10+'px';ov.style.top=hl.style.top=top+'px';ov.style.overflow=hl.style.overflow='visible';
 for(const m of sv.querySelectorAll('g.measure')){const i=P.bars.findIndex(z=>z.id===m.id);if(i<0)continue;m.i=i;const q=(m.querySelector('.staff')||m).getBoundingClientRect();mk('text',{x:q.left-box.left+10,y:-t-9,class:'bn'},ov,i+1)}
 if(live)r.prepend(hl);r.append(ov);return sv}
function dim(r){const off=n=>hand!=='B'&&n.h!==hand||n.bar<P.a||n.bar>P.b;for(const e of r.querySelectorAll('g.note')){const n=P.ns.get(e.id);if(n)e.classList.toggle('dim',off(n))}for(const G of r.L?.children||[])if(G.n)G.classList.toggle('dim',off(G.n))}
const show=n=>{const r=P.rows[P.bars[n].p-1];row(r);if(show.r===r)return;show.r=r;const s=$('sc'),a=r.getBoundingClientRect(),b=s.getBoundingClientRect();/* когда учим, в центре сам нотный стан: названия и так крупно сверху */const v=r.querySelector('svg:not(.hl):not(.ov)')?.getBoundingClientRect(),y=L&&v&&a.height>b.height?Math.max(0,v.top-a.top+v.height/2-b.height/2):-4;s.scrollTo({top:s.scrollTop+a.top-b.top+y,behavior:smooth()})};

/* ---------- клавиатура ---------- */
let K=new Map();
function keys(){const w=$('kb').clientWidth,fr=P.every.filter(n=>n.bar>=P.a&&n.bar<=P.b&&(hand==='B'||n.h===hand));let lo=P.lo,hi=P.hi;if(w<900&&fr.length){lo=Math.min(...fr.map(n=>n.m));hi=Math.max(...fr.map(n=>n.m))}
 lo=Math.max(21,lo-lo%12);hi=Math.min(108,hi+11-hi%12);const mn=w<700?12:w<900?24:48;while(hi-lo<mn-1){if(lo>=33)lo-=12;if(hi-lo<mn-1&&hi<=96)hi+=12}if(w>=900){lo=Math.min(lo,36);hi=Math.max(hi,83)}
 const wh=[];for(let m=lo;m<=hi;m++)if(!isB(m))wh.push(m);let kw=w/wh.length;const wide=L&&kw<26;if(wide)kw=32;const N=Object.keys(PC),box=$('keys');K=new Map();const f=document.createDocumentFragment();
 for(const m of wh){const k=el('div','wk');k.append(el('b'),el('span','',kw>31?RU[N.find(x=>PC[x]===m%12)]:m%12===0&&kw>15?'до':''));k.m=m;K.set(m,k);f.append(k)}
 for(let m=lo;m<=hi;m++)if(isB(m)){const k=el('div','bk');k.append(el('b'));k.style.left=wh.filter(x=>x<m).length/wh.length*100+'%';k.style.width=60/wh.length+'%';k.m=m;K.set(m,k);f.append(k)}box.replaceChildren(f);box.style.maxWidth=w<900?'':wh.length*46+'px';box.style.width=wide?wh.length*32+'px':'';$('kb').classList.toggle('wide',!!wide)}
const press=(n,on)=>{const k=K.get(n.m);if(k&&(on||k.o===n)){if(on){k.o=n;k.classList.remove('L','R');k.classList.add(n.h);k.firstChild.textContent=n.f&&k.clientWidth>9?n.f:''}else if(k.classList.contains(n.h)){k.classList.remove('L','R');k.firstChild.textContent=''}}n.c?.classList.toggle('on',on)};
const wipe=()=>{for(const k of K.values()){k.classList.remove('L','R','nL','nR');k.firstChild.textContent=''}P?.rows?.forEach(r=>r.cir?.forEach(([c])=>c.classList.remove('on')))};

/* ---------- звук ---------- */
let ac,out,buf=null,loading;const SN=[];for(let o=0;o<9;o++)for(const[n,p]of[['A',9],['C',0],['Ds',3],['Fs',6]]){const m=12*(o+1)+p;if(m>=21&&m<=108&&!(o===0&&n!=='A'))SN.push([n+o,m])}
/* три силы удара: тихий, средний и громкий рояль звучат по-разному, а не просто тише */
const LAY=[[4,.33,2.19],[8,.56,1.38],[12,.82,1]],bank=new Map();
function sample(l,n,m){const id=l+n;if(!bank.has(id))bank.set(id,(async()=>{const O=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,32000),r=await fetch('snd/'+l+'/'+n+'.mp3');if(!r.ok)throw 0;const a=await r.arrayBuffer(),q=await new Promise((y,x)=>{const p=O.decodeAudioData(a,y,x);p?.catch?.(x)}),d=q.getChannelData(0);let pk=0;for(let i=0;i<9000&&i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));let i=0;while(i<d.length&&Math.abs(d[i])<pk*.03)i++;const z={b:q,o:Math.max(0,i/q.sampleRate-.003),m};buf=buf||LAY.map(()=>new Map());buf[LAY.findIndex(x=>x[0]===l)].set(m,z)})().catch(e=>{bank.delete(id);throw e}));return bank.get(id)}
/* сначала средний слой, чтобы играть сразу, остальные догоняют; берём только нужные пьесе звуки */
function load(){const lo=(P?.lo??40)-2,hi=(P?.hi??90)+4,need=SN.filter(([,m])=>m>=lo-1&&m<=hi);const mid=Promise.all(need.map(([n,m])=>sample(8,n,m)));loading=mid.then(()=>Promise.all(need.flatMap(([n,m])=>[sample(4,n,m),sample(12,n,m)]))).catch(()=>{});return mid}
let lock;const awake=async v=>{try{if(v){lock=lock||await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null,{once:true})}else{const l=lock;lock=null;await l?.release()}}catch(e){lock=null}};
function audio(){if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=2.2;const cp=ac.createDynamicsCompressor(),wet=ac.createGain(),cv=ac.createConvolver(),n=ac.sampleRate*1.6|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let q=0;q<2;q++){const a=ir.getChannelData(q);let l=0;for(let i=0;i<n;i++){l+=.35*(Math.random()*2-1-l);a[i]=i<ac.sampleRate*.012?0:l*(1-i/n)**3.2}}cv.buffer=ir;wet.gain.value=.15;cp.threshold.value=-8;cp.knee.value=10;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.2;out.connect(cp);out.connect(cv).connect(wet).connect(cp);cp.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});return ac}
function strike(m,v,t,end){v=Math.max(.12,Math.min(1,v));let li=v<.44?0:v<.7?1:2;if(!buf[li].size)li=1;const L0=buf[li];let near=60,bd=99;for(const k of L0.keys()){const d=Math.abs(k-m);if(d<bd){bd=d;near=k}}const x=L0.get(near),[,nom,lg]=LAY[li],s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=x.b;s.playbackRate.value=2**((m-near)/12);f.type='lowpass';f.Q.value=.3;f.frequency.value=Math.min(15000,(2600+v*9000)*2**((v-nom)*3)*(1+Math.max(0,m-60)/40));const a=v**1.7*lg;t=Math.max(t,ac.currentTime);g.gain.setValueAtTime(a,t);s.connect(f).connect(g).connect(out);s.start(t,x.o);if(end!=null){const e=Math.max(end,t+.05),c=m>88?.6:m<45?.13:.075;g.gain.setTargetAtTime(0,e,c);s.stop(e+c*7)}s.g=g;return s}

/* ---------- прослушивание ---------- */
let on=0,raf,wake,live=new Set(),tok=0;
function stop(){on=0;awake(false);tok++;cancelAnimationFrame(raf);clearTimeout(wake);document.body.classList.remove('on');if(ac)for(const s of live){try{s.g.gain.cancelScheduledValues(ac.currentTime);s.g.gain.setTargetAtTime(0,ac.currentTime,.03);s.stop(ac.currentTime+.2)}catch(e){}}live.clear();wipe();show.r=null;$('plt').textContent='Послушать'}
async function begin(at){stop();endLearn();const my=tok;audio();{$('plt').textContent='Настраиваю…';try{await load()}catch(e){$('plt').textContent='Послушать';return say('Звук не загрузился. Проверь интернет и нажми ещё раз.')}if(my!==tok)return}
 if(ac.state!=='running'){try{await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,800))])}catch(e){}if(my!==tok)return}
 on=1;awake(true);document.body.classList.add('on');say('Слушай и смотри на клавиши.');$('plt').textContent='Стоп';const k=$('tempo').value/100,t0=ac.currentTime+.12;
 const rel=n=>{let e=n.pe;if(usePed)for(let a=0,b=P.ped.length-1;a<=b;){const c=a+b>>1,[d,u]=P.ped[c];if(n.pe<d)b=c-1;else if(n.pe>u)a=c+1;else{e=Math.max(e,u);break}}return e};
 /* одна лента времени: по ней идут и звук, и клавиши */
 const W=alive?P.warp:t=>t,q=[],bs=[];let end=0;for(let x=at;x<P.run.length;x++){const B=P.bars[P.run[x]],d=end-W(B.t);bs.push([end,x]);for(const n of P.byBar[P.run[x]])if(hand==='B'||n.h===hand){const y={n,t:Math.max(0,W(n.t)+d+(alive?n.dt*k:0)),e:W(n.pe)+d,r:W(rel(n))+d};if(y.e<y.t+.03)y.e=y.t+.03;q.push(...spell(y,k))}end+=W(B.e)-W(B.t)}q.sort((a,b)=>a.t-b.t);
 let i=0,j=0,b=-1;const act=[];const feed=()=>{if(!on||my!==tok)return;const now=(ac.currentTime-t0+1.3)*k;while(i<q.length&&q[i].t<now){const x=q[i++],s=strike(x.n.m,Math.min(1,x.n.v),t0+x.t/k,t0+x.r/k);live.add(s);s.onended=()=>live.delete(s)}wake=setTimeout(feed,250)};feed();
 const tick=()=>{if(!on||my!==tok)return;const now=(ac.currentTime-t0-(ac.outputLatency||0))*k;
  for(let a=act.length-1;a>=0;a--)if(act[a].x<=now){press(act[a].n,false);act.splice(a,1)}
  while(j<q.length&&q[j].t<=now){const y=q[j++],n=y.n;act.push({n,x:Math.max(y.t+Math.min(.05,(y.e-y.t)*.6),y.e-Math.min(.05,(y.e-y.t)*.25))});press(n,true)}
  while(b+1<bs.length&&bs[b+1][0]<=Math.max(now,0)){b++;P.pos=bs[b][1];show(P.run[P.pos])}
  if(now>end+(loop?0:.6*k)){if(loop)return begin(0);stop();P.pos=0;say('Теперь попробуй ты.');return}raf=requestAnimationFrame(tick)};tick()}

/* ---------- учить по шагам: программа ждёт верные клавиши ---------- */
let L=null;const REP=3;
/* подсказки: ведут по шагам (правая, левая, вместе), каждый шаг три раза чисто. Всплывают в верхней строке и сворачиваются в счётчик.
   Руку выбрали сами или это задание: порядок не навязываем, показываем только счётчик */
let hints=store('pianoHints')!==false;const inCut=h=>P.all.some(n=>n.bar>=P.a&&n.bar<=P.b&&n.h===h);
const plan=()=>{L.plan=inCut('R')&&inCut('L')?['R','L','B']:['B'];L.st=0;swap(L.plan[0])};
const swap=h=>{hand=h;document.querySelectorAll('[data-h]').forEach(b=>press2(b,b.dataset.h===h));P?.rows?.forEach(r=>r.done&&dim(r))};
const tipOff=()=>{clearTimeout(tip.t);$('tip').hidden=true};
function tip(){tipOff();const v=hints&&!!L;document.body.classList.toggle('hin',v);if(!v)return;const n=L.plan?.length>1?L.st:-1;$('hch').textContent={R:'Правая',L:'Левая',B:n<0&&!(inCut('R')&&inCut('L'))?'Повторы':'Обе'}[hand];count();
 $('tips').textContent=(isTask()?'Задание':(P.a===P.b?'Такт ':'Такты ')+bt(P.a,P.b))+(n<0?'':`, шаг ${n+1} из 3`);$('tipb').textContent=L.whole?'Вся пьеса, 1 раз':(n>0?['','Теперь левая','Соедини руки'][n]:{R:'Правая рука',L:'Левая рука',B:inCut('R')&&inCut('L')?'Обе руки':'Сыграй чисто'}[hand])+', 3 раза';$('tip').hidden=false;tip.t=setTimeout(tipOff,4500)}
const count=()=>[...$('hcn').children].forEach((x,i)=>(x.hidden=L.whole&&i>0,x).style.setProperty('--w',Math.max(0,Math.min(1,L.rep+L.i/L.s.length-i))*100+'%'));
/* целиком играем один раз, двумя руками и без перерыва: место не запоминаем, только поворот телефона игру не сбивает */
function startLearn(turn){stop();audio();load().catch(()=>say('Звук не загрузился, но учить можно.'));const z=isTask()?null:spot(P.id);if(cur===0){const s=z?P.sec.findIndex(([a,b],i)=>i&&a+'-'+b===z.k):-1,k=s>0?s:P.sec.findIndex(([a,b],i)=>i&&!learned(P.id).includes(a+'-'+b));fragment(k>0?k:0)}for(const n of P.all){n.er=0;n.c?.classList.remove('er')}L={rep:0,err:0,log:[],whole:!cur&&!isTask()};if(L.whole)swap('B');else if(hints&&!isTask()&&hand==='B')plan();let bk='';const zz=z&&z.k===P.a+'-'+P.b&&(L.plan?z.st>=0&&z.st<L.plan.length:z.st<0&&z.h===hand);if(zz&&L.plan&&z.st){L.st=z.st;swap(L.plan[z.st])}awake(true);document.body.classList.add('lrn');if($('more').open)$('more').close();keys();$('learn').setAttribute('aria-pressed',true);$('lrt').textContent='Закончить';L.mic=!!mic;if(turn?.i&&L.whole)bk=spotBack(turn);else if(zz&&!L.whole)bk=spotBack(z);else prep();if(L){want(bk||(L.whole?ALL():''));tip()}}
const most=()=>cuts(P.bars.length).length,ALL=()=>`Сыграй целиком и без остановок. Ошибок не больше ${most()}. `;
const isTask=()=>T&&cur===P.sec.length-1;
/* место в пьесе: такты, шаг, повтор и нота. Продолжаем с начала того же такта */
const spot=id=>(store('pianoAt')||{})[id],spotSet=(id,v)=>{const a=store('pianoAt')||{};if(v)a[id]=v;else delete a[id];store('pianoAt',a)};
const spotKeep=()=>{if(!isTask()&&!L.whole)spotSet(P.id,(L.rep||L.i||L.st)&&{k:P.a+'-'+P.b,st:L.plan?L.st:-1,h:hand,rep:L.rep,i:L.i,err:L.err,log:L.log})};
function spotBack(z){L.rep=Math.min(REP-1,z.rep|0);prep();if(!L)return'';L.i=Math.min(z.i|0,L.s.length-1);while(L.i&&L.s[L.i-1][0].bar===L.s[L.i][0].bar)L.i--;L.err=z.err|0;L.log=z.log||[];L.rt=z.rt||[];return`Продолжаем с такта ${L.s[L.i][0].bar+1}. `}
function taskBar(){$('tk').hidden=!T;if(!T)return;$('tkt').textContent=`Задание: ${tBars(T)}, ${tHand(T)}`;$('tkd').textContent=T.done?'Выполнено':'Отметить';$('tkd').setAttribute('aria-pressed',!!T.done)}
function endLearn(keep){if(!keep)micOff();if(!L)return;if(!keep&&isTask()&&L.log.length)H.record(T,L.err,0,L.log);if(L.plan)swap('B');L=null;tip();awake(false);document.body.classList.remove('lrn');$('learn').setAttribute('aria-pressed',false);$('lrt').textContent='Играть';if(P?.rows)keys();wipe()}
function prep(){const s=[];for(const n of P.all)if(n.bar>=P.a&&n.bar<=P.b&&(hand==='B'||n.h===hand)){const g=s.at(-1);if(g&&n.t-g[0].t<.012)g.push(n);else s.push([n])}L.s=s;L.i=0;L.err=0;L.log=[];L.tm=[];L.rt=[];L.held=0;L.badAt=-1;if(!s.length){say('В этом отрывке для выбранной руки нот нет.');endLearn()}}
function want(x){wipe();spotKeep();const g=L.s[L.i];L.need=new Set(g.map(n=>n.m));for(const n of g){const k=K.get(n.m);if(k){k.classList.add('n'+n.h);k.firstChild.textContent=n.f||''}n.c?.classList.add('on')}{const b=$('kb'),x=g.map(n=>K.get(n.m)).filter(Boolean).map(k=>k.offsetLeft);if(b.scrollWidth>b.clientWidth&&x.length){const lo=Math.min(...x),hi=Math.max(...x)+32;if(lo<b.scrollLeft+10||hi>b.scrollLeft+b.clientWidth-10)b.scrollTo({left:hi-lo<b.clientWidth-20?(lo+hi-b.clientWidth)/2:lo-10,behavior:smooth()})}}show(g[0].bar);for(const n of g)n.c?.classList.add('on');
 const u=[...g].sort((a,b)=>a.m-b.m),one=u.length<2,low=innerHeight<520;$('cards').classList.toggle('many',!one);
 $('cards').replaceChildren(...u.map(n=>{const c=el('div','card '+n.h);c.m=n.m;c.append(el('b','',n.nm));if(n.f){const f=el('span');f.append(el('em','',n.f),el('small','','палец'));c.append(f)}return c}));fit($('cards'),x=>$('cards').style.setProperty('--cf',x+'px'),low?one?52:34:one?88:60,12);
 document.querySelector('#prog i').style.width=(L.rep+L.i/L.s.length)/(L.whole?1:REP)*100+'%';count();
 say((x||'').trim()||(g.length>1?'Сыграй вместе':''))}
const OCT=['','','контроктава','большая октава','малая октава','1-я октава','2-я октава','3-я октава','4-я октава'];
function party(){$('say').classList.add('good');clearTimeout(party.t);party.t=setTimeout(()=>$('say').classList.remove('good'),2600)}
const NOTE=['до','до♯','ре','ре♯','ми','фа','фа♯','соль','соль♯','ля','ля♯','си'];
/* поправка словами: что прозвучало, что нужно и куда сдвинуть руку */
function wrong(m,src){if(src==='mic'&&mic&&L.badAt!==L.i)L.fk={i:L.i,beat:mic.ear.beat};if(L.badAt!==L.i){L.err++;L.badAt=L.i}const k=K.get(m),first=L.log.length<L.err;if(k){k.classList.add('bad');setTimeout(()=>k.classList.remove('bad'),src==='mic'?1200:400)}
 const w=L.s[L.i].filter(n=>L.need.has(n.m)).sort((a,b)=>Math.abs(a.m-m)-Math.abs(b.m-m))[0];if(!w)return;w.er=1;w.c?.classList.add('er');if(first)L.log.push([w.bar+1,w.nm,NOTE[m%12]]);const[t,dir]=toward(w.m,w.nm,m);say(t,true,dir)}
/* ровность: сравниваем паузы между нотами с нотами, темп берём твой */
function pace(){const s=L.s,t=L.tm,r=[];for(let i=1;i<s.length;i++){const e=s[i][0].t-s[i-1][0].t;if(e>.02&&t[i]&&t[i-1])r.push([(t[i]-t[i-1])/e,s[i][0].bar+1])}if(r.length<4)return'';const med=r.map(x=>x[0]).sort((a,b)=>a-b)[r.length>>1];let w=null,wd=.55;for(const[x,b]of r){const d=Math.abs(Math.log2(x/med));if(d>wd){wd=d;w=[x>med,b]}}return w?`Ноты верные, но в такте ${w[1]} ${w[0]?'задержка':'поспешил'}. `:'И ровно! '}
/* темп, только в игре целиком. Скорость у каждого своя, берём её у ученика: ошибка, если пауза вдвое длиннее обычной и хотя бы на секунду. Медленнее трети живого темпа не принимаем.
   Если перед нотой был промах, он уже посчитан, задержку к нему не добавляем */
const SLOW=.3,mid=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
function stall(src){const i=L.i,e=i&&L.s[i][0].t-L.s[i-1][0].t,t=L.tm[i]-L.tm[i-1];if(!(e>.02&&t>0))return;const usual=e*(L.rt.length>3?Math.min(1/SLOW,mid(L.rt)):1/SLOW);const lim=Math.max(usual*2,usual+1);L.rt.push(t/e);if(L.badAt===i||t<lim)return;
 /* по микрофону остановка это тишина. Если удары были, значит ученик играл, а не расслышал микрофон */
 if(src==='mic'&&mic){const z=ac.currentTime-mic.lag,p=[z-t,...mic.bt.filter(x=>x>z-t&&x<z),z];if(Math.max(...p.slice(1).map((x,j)=>x-p[j]))<lim)return}L.err++;L.log.push([L.s[i][0].bar+1,'','долгая остановка']);L.held=1}
function hit(m,src){const g=L.s[L.i],k=K.get(m);if(!L.need.has(m)){if(!g.some(n=>n.m===m))wrong(m,src);return}
 if(!L.tm[L.i]){L.tm[L.i]=performance.now()/1000-(src==='mic'&&mic?mic.lag:0);if(L.whole)stall(src)}/* микрофон сначала услышал чужую ноту, а потом в том же самом ударе верную: ослышался он, а не ученик */if(src==='mic'&&mic&&L.fk?.i===L.i&&L.fk.beat===mic.ear.beat&&L.badAt===L.i){L.err--;L.log.pop();L.badAt=-1}L.need.delete(m);for(const c of $('cards').children)if(c.m===m)c.classList.add('got');const n=g.find(x=>x.m===m);k?.classList.remove('nL','nR');k?.classList.add(n.h);if(L.need.size)return;if(L.badAt!==L.i)for(const x of g)if(x.er){x.er=0;x.c?.classList.remove('er')}const me=L,go=()=>{if(L!==me)return;if(++L.i<L.s.length){const h=L.held;L.held=0;return want(h?'Долгая остановка, это ошибка.':'')}const er=L.err,log=L.log,pc=src?pace():'';if(isTask()){H.record(T,er,1,log);L.log=[]}
  /* одну ошибку в повторе прощаем, но показываем. Задание на дом принимаем только чисто */
  const good=er?`Засчитано, но была ошибка: такт ${log[0]?.[0]}, ${log[0]?.[2]} вместо ${log[0]?.[1]}. `:'Чисто! ';if(er>(L.whole?most():1)||er&&isTask())return prep(),L&&want(`Ошибок: ${er} (${log.slice(0,2).map(x=>`такт ${x[0]}: ${x[2]}${x[1]&&' вместо '+x[1]}`).join(', ')}${log.length>2?' и ещё':''}). ${L.whole?`Можно не больше ${most()}. Ещё раз с начала.`:'Повтор не считаем.'} `);if(++L.rep<REP&&!L.whole)return prep(),L&&want(er?good:good+pc);if(isTask()){const full=hand===T.h;if(full)party();if(full&&!T.done)H.mark(T,1,1);taskBar();endLearn();return say(full?'Задание выполнено: три раза чисто. Отмечено в домашке.':'Чисто! Теперь сыграй так, как задано: '+tHand(T)+'.')}if(L.plan&&L.st<L.plan.length-1){party();L.st++;L.rep=0;swap(L.plan[L.st]);keys();prep();if(L){want(good);tip()}return}const both=hand==='B'||!P.all.some(n=>n.bar>=P.a&&n.bar<=P.b&&n.h!==hand);const lv=LV.now();if(L.whole){const id=P.id,w=store('pianoWhole')||[];if(!both){L.rep=0;prep();return L&&want('Одной рукой не считается. Сыграй двумя. ')}const sp=L.rt.length>3?1/mid(L.rt):1;if(sp<SLOW){L.rep=0;prep();return L&&want(`Ноты верные, но слишком медленно: ${Math.round(sp*100)}% темпа. Нужно хотя бы ${SLOW*100}%.`)}if(!w.includes(id))store('pianoWhole',[...w,id]);$('secs').children[0].classList.add('ok');party();endLearn();return say(`Пьеса сыграна целиком${er?`, ошибок: ${er}`:' и чисто'}! ${LV.now()>lv?`Новый уровень: ${LV.now()}.`:'Теперь ты её умеешь.'}`)}if(both){learn1(P.id,P.a,P.b);$('secs').children[cur].classList.add('ok')}const n=P.bars.length,all=both&&wholeOk(P.id,n),toAll=both&&!all&&partsOk(P.id,n)&&!(T&&cur>=P.sec.length-1),nw=LV.now()>lv?` Новый уровень: ${LV.now()}.`:'';party();if(toAll){const l=L;spotSet(P.id);fragment(0);L=l;L.rep=0;L.plan=null;L.whole=true;swap('B');keys();prep();if(L){want('Все части выучены! '+ALL());tip()}return}if(cur+1<P.sec.length-(T?1:0)){const c=cur+1;L.rep=0;const l=L;fragment(c);L=l;if(L.plan)plan();keys();prep();if(L){want(nw?'Пьеса выучена!'+nw:both?'Отрывок выучен, идём дальше.':'Отрывок одной рукой готов, идём дальше.');tip()}}else{const id=P.id;endLearn();spotSet(id);say(all?`Пьеса выучена!${nw||' Послушай её целиком.'}`:'Пьеса пройдена до конца! Послушай её целиком.')}};src?go():setTimeout(go,140)}

/* ---------- микрофон: слушает настоящее пианино и поправляет ---------- */
let mic=null,mute=0;const tune=new Tune(+store('pianoTune')||0);
const micUI=v=>{$('mic').setAttribute('aria-pressed',v);$('mic').style.setProperty('--lv',0);N.micState(v)};
function micOff(){if(!mic)return;clearInterval(mic.iv);mic.st.getTracks().forEach(t=>t.stop());try{mic.src.disconnect();if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}mic=null;micUI(false)}
const fail=t=>{say(t,true);return t};let useMic=store('pianoMic')!==false,midiOn=false;
/* одна кнопка «Играть»: слушаем пианино, а если нельзя, играем по экрану */
async function playMe(){if(!useMic||midiOn)return startLearn();const my=open.n,r=await micOn();if(r===true||my!==open.n||!P||L)return;startLearn();if(L&&r)say(r+' Пока играй на экране.',true)}
async function micOn(){if(!navigator.mediaDevices?.getUserMedia)return fail('Микрофон здесь не работает. Открой сайт в Safari или Chrome.');
 stop();audio();const my=open.n;say('Разреши доступ к микрофону.');$('learn').disabled=$('mic').disabled=true;let st;try{if(navigator.audioSession)navigator.audioSession.type='play-and-record';st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(x){}return fail(e.name==='NotFoundError'?'Микрофон не найден.':'Нет доступа к микрофону. Разреши его в настройках браузера.')}finally{$('learn').disabled=$('mic').disabled=false}
 if(my!==open.n||!P&&!N.active()){st.getTracks().forEach(t=>t.stop());return}
 const src=ac.createMediaStreamSource(st),A=ac.createAnalyser(),Q=ac.createAnalyser(),z=ac.createGain();A.fftSize=32768;Q.fftSize=2048;Q.smoothingTimeConstant=0;z.gain.value=0;src.connect(A).connect(z).connect(ac.destination);src.connect(Q).connect(z);
 mic={st,src,x:new Float32Array(32768),q:new Float32Array(1024),ear:new Ear(ac.sampleRate),bt:[],A,Q,lag:0,told:ac.currentTime,k:[],id:0,want:[],prev:[]};mic.iv=setInterval(listen,25);st.getTracks()[0].onended=()=>{micOff();say('Микрофон отключился. Нажми кнопку ещё раз.')};micUI(true);if(!P)return true;if(L){L.mic=true;want('Слушаю. ')}else{startLearn();if(L){say('Слушаю. '+$('say').textContent)}}return true}
const wave=()=>{mic.A.getFloatTimeDomainData(mic.x);return mic.x};
/* что ждём сейчас. Новый номер у каждого шага, чтобы звук прошлой ноты не засчитался следующей */
function step(w,need,...k){if(k.some((v,i)=>v!==mic.k[i])){mic.k=k;mic.id++;mic.prev=mic.want;mic.want=[...new Set(w)]}return{id:mic.id,want:mic.want,need,prev:mic.prev}}
function listen(){if(!mic)return;const now=ac.currentTime,ear=mic.ear,w=!L&&N.active()?N.want():null;mic.Q.getFloatFrequencyData(mic.q);let s=null;if(w?.tap||w?.sing){ear.e=null;const b=ear.on.push(mic.q,now);if(now<mute)return;if(w.tap)return b&&N.hit(null,performance.now()/1000);if((mic.sg=(mic.sg||0)+1)%3===0){const f=voice(wave(),ac.sampleRate);if(f){const v=mic.x;let e=0;for(let i=v.length-2048;i<v.length;i++)e+=v[i]*v[i];N.hit(f,Math.sqrt(e/2048))}}return}if(now<mute){ear.e=null;ear.heard=now}else if(L)s=step(L.s[L.i].map(n=>n.m),L.need,L,L.tm,L.i);else if(w){s=step(w.want,w.need,w.key,mic.seq);s.strict=w.strict}
 const r=ear.push(now,mic.q,wave,s,tune);if(ear.beat!==mic.bt.at(-1)){mic.bt.push(ear.beat);if(mic.bt.length>60)mic.bt.shift()}$('mic').style.setProperty('--lv',ear.on.level.toFixed(2));if(!s)return;
 if(L&&now-Math.max(ear.heard,mic.told)>9){mic.told=now;say('Плохо слышно. Положи телефон ближе к струнам или динамику пианино. Жду: '+L.s[L.i].map(n=>n.nm).join(', ')+'.')}
 if(!r)return;/* только что принятая нота ещё звенит, и её призвук похож на новый удар: это не ошибка */if(r.ok)mic.okAt=now;if(r.bad!=null&&ear.beat-mic.okAt<(mic.prev.includes(r.bad)?.5:0))return;mic.lag=r.lag||0;if(r.tuned!=null)store('pianoTune',r.tuned);if(r.tuning&&L)return say('Подстраиваюсь под твоё пианино. Сыграй ещё раз.');
 if(!L){if(!r.ok&&r.bad==null)return;if(w.want.length<2){mic.seq=(mic.seq||0)+1;ear.e=null}if(r.ok){mic.hit=performance.now();for(const m of r.ok)if(N.want()?.key===w.key)N.hit(m)}else N.hit(r.bad);return}
 if(r.bad!=null)return wrong(r.bad,'mic');const l=L,i=L.i,t=L.tm;for(const m of r.ok||[]){if(!L||L!==l||L.i!==i||L.tm!==t)return;if(L.need.has(m))hit(m,'mic')}}
$('mic').onclick=()=>{if(mic){micOff();if(L){L.mic=false;want('Микрофон выключен, играй на экране.')}}else micOn()};
/* свежая версия: перечитываем файлы мимо памяти браузера */
$('ref').onclick=async()=>{$('ref').classList.add('spin');await Promise.all(['./','app.js','learn.js','pdf.js','ear.js','hw.js','solf.js','level.js','style.css','library.json','glyphs.json'].map(u=>fetch(u,{cache:'reload'}).catch(()=>{})));location.reload()};

/* ввод: экран и цифровое пианино */
const held=new Map(),down=(m,v=.7,id=m)=>{if(m<21||m>108)return;audio();if(id!==m)mute=Math.max(mute,ac.currentTime+.7);if(buf?.[1].size){held.get(id)?.();const s=strike(m,v,ac.currentTime);held.set(id,()=>{const t=Math.max(ac.currentTime,0);s.g.gain.setTargetAtTime(0,t+.05,.1);s.stop(t+.9)})}else load().catch(()=>{});const k=K.get(m);k?.classList.add('you');setTimeout(()=>k?.classList.remove('you'),250);if(L)hit(m,id===m?'midi':undefined);else N.hit(m)},up=id=>{held.get(id)?.();held.delete(id)};
$('keys').addEventListener('pointerdown',e=>{const k=e.target.closest('.wk,.bk');if(!k)return;e.preventDefault();down(k.m,.7,'p'+e.pointerId)});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>up('p'+e.pointerId));
$('midi').onclick=async()=>{$('more').close();if(!navigator.requestMIDIAccess)return say('Этот браузер не умеет подключать пианино. Открой страницу в Chrome или Edge на компьютере или Android.');try{const a=await navigator.requestMIDIAccess(),bind=()=>{let c=0;for(const i of a.inputs.values()){c++;i.onmidimessage=e=>{const[s,m,v]=e.data;if((s&240)===144&&v)down(m,.25+v/127*.7);else if((s&240)===128||(s&240)===144)up(m)}}midiOn=c>0;say(c?'Пианино подключено. Нажми «Играть».':'Пианино не найдено. Подключи его кабелем USB и включи.')};a.onstatechange=bind;bind()}catch(e){say('Браузер не разрешил доступ к пианино.')}};

/* ---------- кнопки ---------- */
const press2=(b,v)=>b.setAttribute('aria-pressed',v);
$('play').onclick=()=>on||$('plt').textContent==='Настраиваю…'?stop():begin(P.pos);
$('learn').onclick=()=>{if(L){endLearn();say('Нажми «Играть», когда захочешь.')}else playMe()};
$('gear').onclick=()=>$('more').showModal();$('mx').onclick=()=>$('more').close();$('more').onclick=e=>{if(e.target===$('more'))$('more').close()};
const tempo=v=>{$('tempo').value=v;$('tv').textContent=v+'%';document.querySelectorAll('[data-t]').forEach(b=>press2(b,b.dataset.t==v))},again=()=>{if(on)begin(P.pos)};
$('tempo').oninput=e=>tempo(e.target.value);$('tempo').onchange=again;document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tempo(b.dataset.t);again()});
const setHand=h=>{if(!P?.rows)return;swap(h);keys();if(L){L.plan=null;L.rep=0;prep();if(L){want();tip()}}else again()};$('tip').onclick=tipOff;document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>setHand(b.dataset.h));
const tog=(id,v,f)=>{const b=$(id);press2(b,v);b.onclick=()=>{v=!v;press2(b,v);f(v)}};
tog('kns',true,v=>kn=v);tog('pnm',true,v=>{pNm=v;sheet()});tog('pfg',true,v=>{pFg=v;sheet()});tog('names',true,v=>$('rows').classList.toggle('hn',!v));tog('fings',true,v=>$('rows').classList.toggle('hf',!v));tog('ped',true,v=>{usePed=v;again()});tog('alive',true,v=>{alive=v;again()});tog('loop',false,v=>loop=v);tog('hints',hints,v=>{hints=v;store('pianoHints',v);if(!L)return;if(!v&&L.plan)return setHand('B');if(v&&!isTask()&&hand==='B'){plan();L.rep=0;keys();prep();if(L)want()}tip()});tog('umic',useMic,v=>{useMic=v;store('pianoMic',v)});
$('back').onclick=()=>{location.hash=T?'hw':tab};let tab='';
const tapNote=(m,id)=>{down(m,.7,id);if(id==='nx')setTimeout(()=>up(id),450)},toMic={on:()=>!!mic,toggle:async()=>mic?micOff():micOn(),
 /* держат ли аккорд: у цифрового пианино смотрим клавиши, у настоящего звук не должен оборваться. По экрану не проверяем: трёх клавиш разом там не удержать */
 hold(ms){if(ms.every(m=>held.has(m)))return()=>ms.every(m=>held.has(m));const lv=()=>{if(!mic)return 1;const v=wave();let e=0;for(let i=v.length-4096;i<v.length;i++)e+=v[i]*v[i];return Math.sqrt(e/4096)};if(!mic||performance.now()-(mic.hit||0)>200)return()=>true;/* струна затихает плавно, а глушитель обрывает её за пару десятых секунды */let ok=true,l=[],n=0;const t=setInterval(()=>{l.push(lv());if(++n>4&&l.at(-1)<l.at(-3)*.25)ok=false;if(!ok||n>24||!mic)clearInterval(t)},100);return()=>ok}},toHash=h=>{if(location.hash.slice(1)===h)route();else location.hash=h},NL=lessons({$,store,sound:tapNote,mic:toMic,go:toHash});
/* проиграть ноты урока: [нота, когда, сколько]. Пока звучит динамик, микрофон не слушает */
let pq=0;const playNotes=async q=>{const my=++pq,pg=open.n;audio();try{await load()}catch(e){return}if(my!==pq||pg!==open.n)return;for(const s of live){try{s.g.gain.cancelScheduledValues(ac.currentTime);s.g.gain.setTargetAtTime(0,ac.currentTime,.03);s.stop(ac.currentTime+.2)}catch(e){}}live.clear();mute=ac.currentTime+.3;const t=ac.currentTime+.08;for(const[m,a,d,v=.62]of q){const s=strike(m,v,t+a,t+a+d);live.add(s);s.onended=()=>live.delete(s);mute=Math.max(mute,t+a+d+.35)}};
const SL=solfege({$,store,sound:tapNote,play:playNotes,mic:toMic,go:toHash,unlock:audio,done:id=>H.lesson(id)});let U=NL;
/* в уроке нот ждём одну ноту, в сольфеджио шаг сам говорит, что ждёт */
const N={want(){if(U===SL)return SL.want();const m=NL.want();return m===null?null:{want:[m],need:new Set([m]),key:m}},active:()=>U.active(),hit:(m,t)=>U.hit(m,t),micState:v=>U.micState(v),stop(){NL.stop();SL.stop()}};
for(const b of document.querySelectorAll('.left'))b.onclick=()=>{if($('more').open)$('more').close();location.hash='bass'};
for(const b of document.querySelectorAll('.again'))b.onclick=()=>{store('pianoLevel','new');store('pianoNotes',0);if($('more').open)$('more').close();location.hash='notes'};
const H=homework({$,el,store,gz,lessons:LESSON,title:p=>LESSON[p]||LIB.find(x=>x.id===p)?.t||mine.find(x=>x.id===p)?.t||'Пьеса удалена',playable:p=>p in LESSON||LIB.some(x=>x.id===p)});
/* уровни: считаем по выученным отрывкам */
const LV=levels({$,el,go:toHash,all:()=>LIB,find:id=>LIB.find(p=>p.id===id),done:p=>{const c=cuts(p.b),l=learned(p.id);return[c.filter(([a,b])=>l.includes(a+'-'+b)).length,c.length,wholeOk(p.id,p.b)]},stats:()=>[['Ноты',store('pianoNotes')||0,total],['Интервалы',(store('pianoInt')||[]).length,8],['Аккорды',(store('pianoWarm')||[]).length,4],['Упражнения',(store('pianoDrill')||[]).length,4]]});$('hlv').onclick=()=>{location.hash='level'};
$('tkd').onclick=()=>{H.mark(T,!T.done);taskBar()};$('give').onclick=()=>{const ok=H.add({p:P.id,a:P.a,b:P.b,h:hand});$('more').close();badge();say((ok?'Добавлено в домашку: ':'Такое задание уже есть: ')+tBars(P)+', '+tHand({h:hand})+'.')};const badge=()=>{const n=H.left();$('hwn').hidden=!n;$('hwn').textContent=n};
/* ---------- печать: любые такты на белом листе. Второй движок, чтобы не трогать ноты на экране ---------- */
let tk2=null,pNm=true,pFg=true;const shut=()=>{if(!document.body.classList.contains('pr'))return;document.body.classList.remove('pr');$('pr').hidden=true;$('paper').replaceChildren();dispatchEvent(new Event('resize'))};
const sheet=()=>sheet.p=lay();
async function lay(){const N=P.bars.length,num=(i,d)=>Math.min(N,Math.max(1,Math.round(+$(i).value)||d));let a=num('pa',1),b=num('pz',N);if(a>b)[a,b]=[b,a];$('pa').value=a;$('pz').value=b;press2($('pall'),a===1&&b===N);
 const box=$('paper'),nmOn=pNm&&!plain(),fgOn=pFg&&!plain(),key=[P.id,a,b,nmOn,fgOn].join();if(key===sheet.k&&box.children.length)return sheet.ok;sheet.k=key;let done;sheet.ok=new Promise(r=>done=r);const my=sheet.n=(sheet.n||0)+1;$('pst').textContent='Готовлю лист…';await new Promise(r=>setTimeout(r,40));if(my!==sheet.n||!P)return done();
 try{tk2=tk2||new verovio.toolkit();tk2.resetOptions();tk2.select({});tk2.setOptions({pageWidth:1700,pageHeight:100,scale:40,header:'none',footer:'none',adjustPageHeight:true,breaks:'auto',pageMarginLeft:20,pageMarginRight:20,pageMarginTop:20,pageMarginBottom:20,spacingLinear:.34,spacingNonLinear:.58,svgViewBox:true,mnumInterval:0,expandNever:true,svgCss:''});
  if(!tk2.select({measureRange:a+'-'+b})||!tk2.loadData(P.xml=P.xml||tk.getMEI()))throw Error('print');const h=el('header');h.append(el('h2','',$('h').textContent),el('p','',$('sub').textContent+(a===1&&b===N?'':a===b?', такт '+a:`, такты ${a}–${b}`)));
  box.style.zoom=1;box.replaceChildren(h);const n=tk2.getPageCount();for(let i=1;i<=n;i++){const r=el('div','sys');box.append(r);score(r,tk2.renderToSVG(i),.94,400,false,nmOn,fgOn);if(i%12===0){$('pst').textContent=`Готовлю лист, строка ${i} из ${n}`;await new Promise(r=>setTimeout(r));if(my!==sheet.n||!P)return done()}}
  $('pst').textContent='Собираю PDF…';sheet.b=null;sheet.t=$('h').textContent+(a===1&&b===N?'':a===b?', такт '+a:`, такты ${a}–${b}`);const pdf=await pdfScore([...box.querySelectorAll('.sys')],$('h').textContent,h.lastChild.textContent,async()=>{await new Promise(r=>setTimeout(r));return my!==sheet.n||!P});if(!pdf||my!==sheet.n)return done();sheet.b=pdf;
  box.style.zoom='';$('pst').textContent=''}catch(e){console.error(e);sheet.k='';box.replaceChildren();$('pst').textContent='Не получилось подготовить лист. Попробуй другие такты.'}done()}
$('print').onclick=()=>{$('more').close();endLearn();stop();$('pnm').hidden=$('pfg').hidden=plain();$('pa').max=$('pz').max=P.bars.length;$('pa').value=P.a+1;$('pz').value=P.b+1;$('pr').hidden=false;document.body.classList.add('pr');scrollTo(0,0);sheet()};
$('pa').onchange=$('pz').onchange=sheet;$('pall').onclick=()=>{$('pa').value=1;$('pz').value=P.bars.length;sheet()};$('pback').onclick=shut;const ready=async print=>{let n;do{n=sheet.n;await sheet()}while(n!==sheet.n);if($('paper').children.length&&sheet.b)await give(sheet.b,sheet.t,print)};$('pgo').onclick=()=>ready();$('ppr').onclick=()=>ready(true);
/* трудные пьесы печатаем чистыми нотами, без названий и пальцев */
const plain=()=>(LIB.find(p=>p.id===P?.id)?.l||0)>=4;
/* бумажная клавиатура */
let k3=false,kn=true;const kset=v=>{k3=v;press2($('k2s'),!v);press2($('k3s'),v)};kset(false);$('k2s').onclick=()=>kset(false);$('k3s').onclick=()=>kset(true);for(const b of document.querySelectorAll('.kbp'))b.onclick=()=>{if($('more').open)$('more').close();$('kst').textContent='';$('kbd').showModal()};$('kx').onclick=()=>$('kbd').close();$('kbd').onclick=e=>{if(e.target===$('kbd'))$('kbd').close()};
for(const[id,print]of[['kgo'],['kpr',true]])$(id).onclick=async()=>{try{await give(await keyboard(k3,kn),'Клавиатура для стола',print);$('kst').textContent=''}catch(e){console.error(e);$('kst').textContent='Не получилось. Проверь интернет и попробуй ещё раз.'}};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!P?.rows||$('pl').hidden||document.body.classList.contains('pr'))return;const w=$('rows').clientWidth-(innerWidth<700?16:32);if(Math.abs(w-P.w)<3)return keys();const c=cur,l=!!L;const tn=L?.whole&&{i:L.i,err:L.err,log:L.log,rt:L.rt};endLearn(true);stop();layout();parse();ranges();fragment(c);if(l)startLearn(tn)},250)});
$('q').oninput=()=>{list();$('note').textContent=''};$('q').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!/^\s*(п|л|r|l)[^\s]*:/i.test($('q').value)){e.preventDefault();$('f').requestSubmit()}};
$('f').onsubmit=e=>{e.preventDefault();const t=parseText($('q').value.trim()),l=found();if(t)keep('Мои ноты: '+$('q').value.trim().replace(/\s+/g,' ').slice(0,40),textMEI(t));else if(l.length===1)location.hash=l[0].id};
$('up').onclick=()=>$('file').click();$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openFile(f)};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&!$('lib').hidden)openFile(f)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(on)stop();if(mic){endLearn();say('Микрофон выключен.')}}});
function page(v,h,sub){shut();N.stop();$('nt').hidden=v!=='notes';document.body.dataset.v=v;open.n=(open.n||0)+1;stop();endLearn();P=null;T=null;document.body.classList.remove('pl');$('pl').hidden=true;$('lib').hidden=v!=='lib';$('hw').hidden=v!=='hw';$('sf').hidden=v!=='solf';$('lv').hidden=v!=='level';$('home').hidden=v!=='home';$('back').hidden=true;if($('more').open)$('more').close();tab={lib:'list',hw:'hw',solf:'solf'}[v]||'';document.querySelectorAll('#nav a').forEach(a=>a.dataset.v===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));badge();$('h').textContent=h;$('sub').textContent=sub;scrollTo(0,0)}
async function route(){const id=decodeURIComponent(location.hash.slice(1)),q=/^(hw|res)(?:=(.*))?$/.exec(id);
 if(q){page('hw','Домашка','');document.title='Домашка по фортепиано';if(q[1]==='hw'&&!q[2])return H.show();try{if(q[1]==='hw'){const n=await H.take(q[2]);history.replaceState(null,'','#hw');return H.show(null,n?'Новых заданий: '+n:'Эти задания уже есть.')}return H.show(await H.result(q[2]))}catch(e){if(q[1]==='hw')history.replaceState(null,'','#hw');return H.show(null,'Ссылка не прочиталась. Попроси прислать её ещё раз целиком.')}}
 if(id==='level'){page('level','Мой уровень','');$('back').hidden=false;document.title='Мой уровень';return LV.show()}
 if(id==='list'){page('lib','Классика на фортепиано','');document.title='Пьесы для фортепиано';return list()}
 if(id==='notes'||id==='bass'||!id&&!store('pianoLevel')){page('notes','','');document.title='Ноты на пианино';load().catch(()=>{});U=NL;return id?NL.learn(id==='bass'):NL.test()}
 if(/^solf(-|$)/.test(id)){document.title='Сольфеджио для пианиста';load().catch(()=>{});const v={solf:'','solf-int':'int','solf-ch':'ch','solf-ex':'ex'}[id];if(v!=null){page('solf',{int:'Интервалы',ch:'Аккорды',ex:'Упражнения'}[v]||'Сольфеджио','');$('back').hidden=!v;return SL.menu(v)}page('notes','','');U=SL;return SL.open(id)}
 if(id){const[p,t]=id.split('~');return open(p,t)}
 page('home','Что сыграем сегодня?','');document.title='Классика на фортепиано: ноты, звук, разучивание';home();early()}
tempo(100);setHand('B');
try{const r=await fetch('library.json');if(!r.ok)throw 0;LIB=await r.json();LIB.forEach(p=>p.k=norm(p.t+' '+p.c+' '+p.a));chips()}catch(e){$('note').textContent=$('hs').textContent='Архив не загрузился. Проверь интернет и обнови страницу.'}
addEventListener('hashchange',route);route();
