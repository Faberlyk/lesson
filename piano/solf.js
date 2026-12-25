/* Уроки сольфеджио: интервалы (увидеть, сыграть, узнать на слух), разминки с аккордами и упражнения: ритм, мажор или минор, мелодия, голос.
   Ноты записаны номером белой клавиши от до: 0 это до, 7 до следующей октавы, -1 си под ним. Правая рука от первой октавы, левая от малой. */
import{CLEF,FCLEF,toward}from'./learn.js';
const NM=['до','ре','ми','фа','соль','ля','си'],mod=i=>(i%7+7)%7,nm=i=>NM[mod(i)],midi=(i,left)=>(left?48:60)+12*Math.floor(i/7)+[0,2,4,5,7,9,11][mod(i)];
/* название, сколько ступеней, от какой ноты показываем, полутонов, где услышать */
export const INT=[['Прима','Одна ступень',0,0,'Та же нота дважды. Так начинается припев Jingle Bells.'],['Секунда','Две ступени',0,2,'С неё начинается «Братец Яков».'],['Терция','Три ступени',0,4,'С неё начинается When the Saints.'],['Кварта','Четыре ступени',4,5,'С неё начинается гимн России.'],['Квинта','Пять ступеней',0,7,'Такой прыжок в начале Twinkle, Twinkle.'],['Секста','Шесть ступеней',4,9,'С неё начинается «В лесу родилась ёлочка».'],['Септима','Семь ступеней',0,11,'Звучит остро: до октавы не хватает одной ступени.'],['Октава','Восемь ступеней',0,12,'С неё начинается Over the Rainbow.']];
/* аккорд: название, на кнопке, ноты, пальцы правой и левой */
const T='135',C={C:['До мажор','До',[0,2,4],T,'531'],F:['Фа мажор','Фа',[3,5,7],T,'531'],G:['Соль мажор','Соль',[4,6,8],T,'531'],a:['Ля минор','Ля мин',[5,7,9],T,'531'],d:['Ре минор','Ре мин',[1,3,5],T,'531'],e:['Ми минор','Ми мин',[2,4,6],T,'531'],F2:['Фа мажор','Фа',[0,3,5],T,'521'],G1:['Соль мажор','Соль',[-1,1,4],'125','531']};
export const WARM=[['Три главных','До, Фа, Соль',['C','F','G','C'],0,10],['С минором','До, Ля минор, Фа, Соль',['C','a','F','G'],0,10],['Рука на месте','Те же аккорды, но рядом',['C','F2','G1','C'],-1,8],['Три минора','Ля, Ре, Ми',['a','d','e','a'],0,10]];
/* ритм: длительности в четвертях, такт на четыре */
const RH=[[1,1,1,1],[1,.5,.5,1,1],[2,1,1],[.5,.5,1,.5,.5,1],[1,1,2],[.5,.5,.5,.5,1,1]],RT=['Все ноты одинаковые. Считай вслух.','Две ноты под одной чертой вдвое быстрее.','Белая нота вдвое дольше чёрной.','Считай вслух: раз и, два.','Последнюю держи на три, четыре.','Четыре быстрых, потом две спокойных.'];
export const EX=[['Ритм','Простучи по нотам'],['Мажор или минор','Угадай на слух'],['Повтори мелодию','Послушай и сыграй'],['Спой ноту','Попади голосом']];
/* ---------- рисунки ---------- */
const W=358,GR='#8d8d93',MU='#b9b9be',BG='#0d0d0e',lines=(t,g)=>[0,1,2,3,4].map(k=>`<path d="M0 ${t+k*g}H${W}" stroke="${GR}" stroke-width="2"/>`).join(''),
 clef=(x,b,g,left)=>`<g transform="translate(${left?x+8:x},${b-(left?3:1)*g}) scale(${g/250})" fill="#fff" stroke="none">${left?FCLEF:CLEF}</g>`,
 oval=(x,y,g,c,open)=>`<ellipse cx="${x}" cy="${y}" rx="${g*.62}" ry="${g*.43}" transform="rotate(-14 ${x} ${y})" fill="${open?BG:c}" stroke="${c}" stroke-width="${open?g*.15:0}"/>`,
 text=(x,y,t,s,c='#fff',start)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="700" ${start?`text-anchor="start" stroke="${BG}" stroke-width="10" paint-order="stroke"`:'text-anchor="middle" stroke="none"'}>${t}</text>`,
 svg=(h,s,l)=>`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${l}">${s}</svg>`;
/* ступени лесенкой: крайние ноты яркие, между ними серые */
function ladder(a,k){const g=26,t=58,b=t+g*4,n=Math.max(2,k+1),st=n>6?242/(n-1):n<4?64:46,x=i=>(n<4?140:104)+i*st,y=d=>b-(d-2)*g/2,H='#ffb822',L=b+(a?46:62);let s=lines(t,g)+clef(-4,b,g);
 for(let i=0;i<n;i++){const d=k?a+i:a,e=!i||i===n-1,c=e?H:'#6d6d74';if(d===0)s+=`<path d="M${x(i)-24} ${y(d)}h48" stroke="${GR}" stroke-width="2"/>`;s+=oval(x(i),y(d),g*.92,c)+text(x(i),L,nm(d),e?20:n>6?14:17,e?H:MU)+text(x(i),L+29,k?i+1:1,e?24:18,e?H:MU)}
 return svg(L+34,s+(k?`<path d="M${x(0)} ${t-16}Q${(x(0)+x(n-1))/2} ${t-30-n*5} ${x(n-1)} ${t-16}" stroke="${H}" stroke-width="3"/>`:''),nm(a)+' и '+nm(a+k))}
function stack(ds,left){const g=left?25:30,t=left?74:56,b=t+g*4,p=d=>d+(left?3:-2),y=d=>b-p(d)*g/2,c=left?'#8cc8ff':'#ffb822';let s=lines(t,g)+clef(0,b,g,left);const lo=Math.min(...ds.map(p)),hi=Math.max(...ds.map(p));for(let q=-2;q>=lo;q-=2)s+=`<path d="M168 ${b-q*g/2}h64" stroke="${GR}" stroke-width="2"/>`;for(let q=10;q<=hi;q+=2)s+=`<path d="M168 ${b-q*g/2}h64" stroke="${GR}" stroke-width="2"/>`;
 for(const d of ds)s+=oval(200,y(d),g*.98,c,1)+text(262,y(d)+8,nm(d),left?22:25,'#fff',1);return svg(226,s,ds.map(nm).join(', '))}
/* ритм на одной линейке. cur: какую ноту стучать, er: какая не вовремя */
function beats(p,cur,er=-1){const wd=p.map(d=>d<1?.72:d>1?1.6:1),u=Math.min(97,288/wd.slice(0,-1).reduce((a,b)=>a+b)),g=Math.min(40,u*Math.min(...wd)*.8),Y=120,top=Y-92;let x=34,t=0,s=`<path d="M0 ${Y}H${W}" stroke="${GR}" stroke-width="2"/>`,b='';const at=[];
 p.forEach((d,i)=>{const c=i===er?'#ff5a64':i===cur?'#ffb822':'#fff',X=x+g*.55;at.push([X,t,d]);s+=oval(x,Y,g,c,d>1)+`<path d="M${X} ${Y-5}V${top}" stroke="${c}" stroke-width="5" stroke-linecap="butt"/>`+text(x,Y+66,d>1?`${t+1} ${t+2}`:t%1?'и':t+1,28,i===er||i===cur?c:MU);if(d<1&&t%1)b+=`<path d="M${at[i-1][0]-2.5} ${top+4}H${X+2.5}" stroke="#fff" stroke-width="12" stroke-linecap="butt"/>`;x+=wd[i]*u;t+=d});return svg(200,s+b,'Ритм')}
/* мелодия: сыгранное видно, остальное точками */
function tune(ds,k){const g=26,t=44,b=t+g*4,st=236/Math.max(3,ds.length-1);let s=lines(t,g)+clef(-4,b,g);ds.forEach((d,i)=>{const x=104+i*st*.98,y=b-(d-2)*g/2;if(i<k){if(d===0)s+=`<path d="M${x-24} ${y}h48" stroke="${GR}" stroke-width="2"/>`;s+=oval(x,y,g*.92,'#ffb822')+text(x,b+58,nm(d),20,'#ffb822')}else s+=text(x,b+58,'?',22,i===k?'#fff':'#77777e')});return svg(212,s,'Мелодия')}
const mini=s=>`<svg class="mi" viewBox="0 0 76 64" aria-hidden="true">${[12,22,32,42,52].map(y=>`<path d="M0 ${y}H76" stroke="${GR}" stroke-width="1.5"/>`).join('')}${s}</svg>`,
 M1=mini(oval(22,47,12,'#fff')+oval(54,22,12,'#ffb822')),M2=mini(oval(38,42,12,'#ffb822')+oval(38,32,12,'#fff')+oval(38,22,12,'#fff')),M3=`<svg class="mi" viewBox="0 0 76 64" aria-hidden="true">${[[10,'#fff'],[31,'#ffb822'],[49,'#ffb822'],[67,'#fff']].map(([x,c])=>oval(x,48,12,c)+`<path d="M${x+6.5} 47V19" stroke="${c}" stroke-width="2.4"/>`).join('')}<path d="M36.3 21H56.7" stroke="#ffb822" stroke-width="5" stroke-linecap="butt"/></svg>`;
const mix=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}return r},pick=a=>a[Math.random()*a.length|0];
const BACK='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',GO='<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',OK='<svg class="ar ok" viewBox="0 0 24 24" aria-label="Выучено"><path d="M5 13l4.5 4.5L19 7"/></svg>',PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
 TWO=`<div class="two"><button class="mc hr">${PLAY}<span>Послушать</span></button><button class="mc mi1" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg><span>Играть</span></button></div>`;

export function solfege({$,store,sound,play,mic,go,unlock}){
 const box=$('nt'),sf=$('sf');let run=0,job=null,back=()=>{},day=false;
 const got=k=>store(k)||[],add=(k,i)=>{const a=got(k);if(!a.includes(i))store(k,[...a,i])},today=()=>new Date().toLocaleDateString('sv');
 const nextInt=()=>INT.findIndex((_,i)=>!got('pianoInt').includes(i)),nextWarm=()=>{const i=WARM.findIndex((_,i)=>!got('pianoWarm').includes(i));return i<0?new Date().getDate()%WARM.length:i};
 /* job: что ждём от ученика. want все ноты шага, need какие осталось, key меняется с каждым шагом */
 const S={want:()=>job,active:()=>!box.hidden&&!!box.querySelector('.sfl'),hit(m,t){job?.on(m,t)},stop(){run++;job=null;day=false;if(box.querySelector('.sfl'))box.replaceChildren()},
  micState(v){const b=box.querySelector('.mi1');if(b){b.setAttribute('aria-pressed',v);b.querySelector('span').textContent=v?'Слушаю':box.className.startsWith('sg1')?'Петь':'Играть'}},menu,open};
 const later=(f,ms)=>{const r=run;setTimeout(()=>r===run&&f(),ms)},on=(q,f)=>box.querySelectorAll(q).forEach((b,i)=>b.onclick=()=>f(i,b));
 const key=m=>box.querySelector(`[data-m="${m}"]`),tell=(t,c='')=>{const p=box.querySelector('.nx p');p.textContent=t;p.className=c},bad=m=>{const k=key(m);if(k){k.classList.add('bad');setTimeout(()=>k.classList.remove('bad'),600)}};
 function draw({p,h,sub='',mid='',keys='',foot='',cls=''}){run++;job=null;box.className=cls;box.innerHTML=`<div class="nh sfl"><button class="ic" aria-label="Назад">${BACK}</button><div class="np" role="progressbar" aria-valuenow="${Math.round(p)}"><i style="width:${p}%"></i></div></div><div class="nx"><h2>${h}</h2><p role="status">${sub}</p></div><div class="nd">${mid}</div>${keys}<div class="nf">${foot}</div>`;
  box.querySelector('.nh .ic').onclick=()=>back();S.micState(mic.on());on('.mi1',async()=>{const r=await mic.toggle();if(mic.on())play([]);if(typeof r==='string'&&box.querySelector('.mi1'))tell(r)});scrollTo(0,0)}
 /* lit: [нота, палец]; нажатия ловит общий обработчик в learn.js по data-m */
 const kb=(from,n,left,lit)=>{const u=100/n;let w='',k='';for(let i=from;i<from+n;i++){const f=lit.find(x=>x[0]===i);w+=`<div class="wk${f?' nR':''}" data-m="${midi(i,left)}">${f?`<span class="kk"><em>${f[1]}</em>${nm(i)}</span>`:'<span></span>'}</div>`;if(![2,6].includes(mod(i))&&i<from+n-1)k+=`<div class="bk" data-m="${midi(i,left)+1}" style="left:${(i-from+1)*u}%;width:${u*.62}%"></div>`}return`<div class="nk" aria-label="Клавиатура">${w}${k}</div>`};
 const tones=(a,b)=>play([[a,0,.65],[b,.7,.65],[a,1.55,1.3],[b,1.55,1.3]]),gest=()=>navigator.userActivation?.hasBeenActive!==false;

 /* ---------- меню и списки ---------- */
 const row=(pic,t,s,end=GO)=>`<li><button>${pic}<span><b>${t}</b><small>${s}</small></span>${end}</button></li>`,bind=to=>sf.querySelectorAll('.rw button').forEach((b,i)=>b.onclick=()=>{unlock();go(to(i))});
 function menu(v){const a=got('pianoInt'),w=got('pianoWarm');
  if(v==='int'){sf.innerHTML=`<div class="w">${a.length>1?'<button class="main big">Проверить себя на слух</button>':''}<ul class="rw">${INT.map((x,i)=>row('',x[0],x[1],a.includes(i)?OK:GO)).join('')}</ul></div>`;bind(i=>'solf-int-'+i);const b=sf.querySelector('.main');if(b)b.onclick=()=>{unlock();go('solf-ear')};return}
  if(v==='ch'){sf.innerHTML=`<div class="w"><ul class="rw">${WARM.map((x,i)=>row('',x[0],x[1],w.includes(i)?OK:GO)).join('')}</ul></div>`;return bind(i=>'solf-ch-'+i)}
  if(v==='ex'){const x=got('pianoDrill');sf.innerHTML=`<div class="w"><ul class="rw">${EX.map((e,i)=>row('',e[0],e[1],x.includes(i)?OK:GO)).join('')}</ul></div>`;return bind(i=>'solf-ex-'+i)}
  const n=nextInt(),fin=store('pianoDay')===today();
  sf.innerHTML=`<div class="w"><section class="day"><small>${fin?'На сегодня готово':'Сегодня, 5 минут'}</small><h3>${n<0?'Повторение':INT[n][0]}</h3><p>${n<0?'Интервалы на слух':'Один интервал'}, аккорды и ритм</p><button class="main big">${fin?'Ещё урок':'Начать'}</button></section><ul class="rw">${row(M1,'Интервалы',a.length?`Выучено ${a.length} из ${INT.length}`:'Расстояние между нотами')}${row(M2,'Аккорды','Разминка для рук')}${row(M3,'Упражнения','Ритм, слух и голос')}</ul></div>`;
  bind(i=>['solf-int','solf-ch','solf-ex'][i]);sf.querySelector('.main').onclick=()=>{unlock();go('solf-day')}}
 function open(id){let m;if(id==='solf-day'){day=true;back=()=>go('solf');const n=nextInt();return n<0?ear(null,5):learn(n)}
  if(id==='solf-ear'&&got('pianoInt').length>1){back=()=>go('solf-int');return ear(null,10)}
  if((m=/^solf-int-([0-7])$/.exec(id))){back=()=>go('solf-int');return learn(+m[1])}
  if((m=/^solf-ch-([0-3])$/.exec(id))){back=()=>go('solf-ch');return warm(+m[1])}
  if((m=/^solf-ex-([0-3])$/.exec(id))){back=()=>go('solf-ex');return[rhythm,mode,echo,sing][+m[1]]()}go('solf')}

 /* ---------- интервал ---------- */
 function learn(k){const[t,st,a,,song]=INT[k],z=a+k,need=k?[a,z]:[a,a],after=()=>k?ear(k,5):won(k);
  draw({p:8,h:t,sub:`${st}${k?`: от ${nm(a)} до ${nm(z)}`:''}. ${song}`,mid:ladder(a,k),keys:kb(0,10,false,k?[[a,1],[z,Math.min(5,k+1)]]:[[a,1]]),cls:'bigk',foot:TWO+'<button class="main big">Дальше</button>'});
  const hear=()=>tones(midi(a),midi(z));on('.hr',hear);on('.main',after);if(gest())later(hear,350);let i=0;
  const next=()=>{const m=midi(need[i]);job={want:[m],need:new Set([m]),key:{},on(x){if(x!==m){bad(x);return tell(...toward(m,nm(need[i]),x))}key(m).classList.add('R');if(k)key(m).classList.remove('nR');i++;box.querySelector('.np i').style.width=8+i*8+'%';if(i<2){tell(k?`Теперь ${nm(z)}`:'И ещё раз');return next()}job=null;tell('Верно!');later(after,900)}}};next()}
 function won(k){add('pianoInt',k);finish(k)}
 function finish(k,sub){const n=nextInt();back=()=>go(day?'solf':'solf-int');const list=()=>go('solf-int');
  if(day)return end('Интервал выучен',sub||`${INT[k][0]}: ${INT[k][1].toLowerCase()}.`,[['К аккордам',()=>warm(nextWarm())]]);
  end(k==null?'Молодец':'Выучено',sub||`${INT[k][0]}: ${INT[k][1].toLowerCase()}.`,[...(n<0?[]:[['Дальше: '+INT[n][0].toLowerCase(),()=>go('solf-int-'+n)]]),['Все интервалы',list]])}
 function end(h,sub,b){draw({p:100,cls:'big1',h,sub,foot:b.map(([t],i)=>`<button class="${i?'qt':'main big'}">${t}</button>`).join('')});on('.nf button',i=>{unlock();b[i][1]()})}

 /* ---------- на слух: new чаще остальных, ошибка возвращается ещё раз ---------- */
 function ear(k,n){const known=[...new Set([...got('pianoInt'),...(k==null?[]:[k])])];if(known.length<2)known.push(k===1?0:k-1);const others=known.filter(x=>x!==k);
  let q=k==null?[]:[k,k];while(q.length<n)q.push(...mix(k==null?known:[...others.slice(0,2),k]));q=mix(q.slice(0,n));if(!q.some(x=>x!==q[0]))q[1]=pick(known.filter(x=>x!==q[0]));const total=n;let i=0,right=0;ask();
  function ask(){const c=q[i],opts=[c,...(k!=null&&c!==k?[k]:[]),...mix(known.filter(x=>x!==c&&x!==k))].slice(0,4).sort((a,b)=>a-b),semi=INT[c][3],from=pick([0,1,2,3,4,5,6].filter(a=>midi(a+c)-midi(a)===semi&&a+c<14)),a=midi(from),b=midi(from+c);let miss=false,done=false;
   draw({p:30+65*i/q.length,h:'Какой это интервал?',mid:`<button class="pl0" aria-label="Послушать ещё раз">${PLAY}</button><p>Послушать ещё раз</p>`,foot:`<div class="op">${opts.map(x=>`<button>${INT[x][0]}</button>`).join('')}</div><button class="qt">Не знаю</button>`});
   const hear=()=>tones(a,b),show=ms=>{done=true;box.querySelectorAll('.op button')[opts.indexOf(c)].classList.add('yes');tell(`${INT[c][0]}: ${c?`от ${nm(from)} до ${nm(from+c)}`:`${nm(from)} и ${nm(from)}`}`);later(()=>++i<q.length?ask():fin(),ms)},slip=()=>{if(!miss&&q.length<n+3)q.push(c);miss=true};
   on('.pl0',hear);later(hear,300);on('.op button',(j,e)=>{if(done)return;if(opts[j]===c){if(!miss)right++;return show(1100)}slip();e.classList.add('no');e.disabled=true;tell('Не он. Послушай ещё раз.');hear()});on('.qt',()=>{if(done)return;slip();hear();show(3200)})}
  function fin(){const s=`С первого раза ${right} из ${total}.`;if(k==null)return finish(null,s);if(right>=4){add('pianoInt',k);return finish(k,s)}
   end('Ещё разок',s+' Нужно хотя бы 4.',[['Повторить',()=>ear(k,n)],['Посмотреть интервал',()=>learn(k)],...(day?[['Сразу к аккордам',()=>warm(nextWarm())]]:[])])}}

 /* ---------- разминка: круг с подсказкой на клавишах, круг без неё ---------- */
 function warm(w,left=false){const[name,,seq,from,n]=WARM[w];let i=0;chord();
  function chord(){const j=i%seq.length,round=i/seq.length|0,[t,,ds,fr,fl]=C[seq[j]],f=left?fl:fr,lit=ds.map((d,x)=>[d,f[x]]),ms=ds.map(d=>midi(d,left)),need=new Set(ms);
   draw({p:100*i/(seq.length*2),h:t,sub:round?'Теперь без подсказки на клавишах.':'Нажми все три вместе и держи, пока считаешь до четырёх.',mid:`<div class="sq">${seq.map((c,x)=>`<span${x===j?' class="cu"':''}>${C[c][1]}</span>`).join('')}</div>`+stack(ds,left),keys:kb(from,n,left,round?[]:lit),cls:'bigk ch0'+(left?' lh':''),foot:TWO});
   on('.hr',()=>play(ms.map(m=>[m,0,2])));const hint=()=>ds.forEach((d,x)=>{const k=key(ms[x]);if(k.classList.contains('nR')||k.classList.contains('R'))return;k.classList.add('nR');k.innerHTML=`<span class="kk"><em>${f[x]}</em>${nm(d)}</span>`});
   job={want:ms,need,strict:true,key:{},on(m){if(!ms.includes(m)){bad(m);hint();const to=ds[ms.indexOf([...need].sort((a,b)=>Math.abs(a-m)-Math.abs(b-m))[0])];return tell(...toward(midi(to,left),nm(to),m))}if(!need.delete(m))return;const k=key(m);k.classList.remove('nR');k.classList.add('R');if(!need.size){job=null;return hold(1)}const z=need.size;later(()=>{if(job&&need.size===z)tell('Не хватает: '+ds.filter(d=>need.has(midi(d,left))).map(nm).join(', ')+'.')},800)}}}
  function hold(c){tell('');box.querySelector('.nx p').innerHTML=`Держи <span class="ct">${[1,2,3,4].map(x=>`<b${x<=c?' class="on"':''}>${x}</b>`).join('')}</span>`;later(()=>c<4?hold(c+1):++i<seq.length*2?chord():fin(),650)}
  function fin(){if(!left)return end('Правая рука готова',`${name}. Теперь то же самое левой.`,day?[['К ритму',close],['Левой рукой',()=>warm(w,true)]]:[['Левой рукой',()=>warm(w,true)],['Закончить',close]]);close()}
  function close(){add('pianoWarm',w);if(day)return rhythm();const x=(w+1)%WARM.length;end('Разминка готова',name+'.',[['Дальше: '+WARM[x][0].toLowerCase(),()=>go('solf-ch-'+x)],['Все разминки',()=>go('solf-ch')]])}}

 /* ---------- упражнения ---------- */
 const drilled=(k,sub)=>{add('pianoDrill',k);const x=(k+1)%EX.length;end('Готово',sub,[['Дальше: '+EX[x][0].toLowerCase(),()=>go('solf-ex-'+x)],['Все упражнения',()=>go('solf-ex')]])};
 /* ритм: темп берём у ученика, сравниваем только соотношения. Поэтому задержка звука и микрофона не мешает */
 function rhythm(){const set=day?[0,1,2]:RH.map((_,i)=>i);let q=0;one();
  function one(){const p=RH[set[q]],on0=[];let a=0;for(const d of p){on0.push(a);a+=d}let ts=[],tm;
   draw({p:100*q/set.length,h:'Простучи ритм',sub:RT[set[q]],mid:'<div class="pic"></div>',cls:'rh',foot:`<button class="tap">Стучи здесь</button>`+TWO});const pic=(c,e)=>box.querySelector('.pic').innerHTML=beats(p,c,e);pic(0);
   on('.hr',()=>{ts=[];clearTimeout(tm);pic(0);play(on0.map((t,i)=>[67,t*.62,p[i]*.5]))});box.querySelector('.tap').onpointerdown=e=>{e.preventDefault();sound(67,'nx')};
   const reset=()=>{ts=[];pic(0)},judge=()=>{clearTimeout(tm);const n=ts.length,mx=on0.reduce((a,b)=>a+b)/n,my=ts.reduce((a,b)=>a+b)/n;let u=0,v=0;on0.forEach((x,i)=>{u+=(x-mx)*(ts[i]-my);v+=(x-mx)**2});const beat=u/v;let w=0,wd=0;for(let i=1;i<n;i++){const d=(ts[i]-ts[i-1])/beat-(on0[i]-on0[i-1]);if(Math.abs(d)>Math.abs(wd)){w=i;wd=d}}
    if(beat>0&&Math.abs(wd)<.27){job=null;pic(-1);tell('Ровно!');return later(()=>++q<set.length?one():fin(),900)}pic(-1,w);tell(wd>0?'Красная нота опоздала. Ещё раз.':'Красная нота поспешила. Ещё раз.');job=null;later(()=>{ts=[];pic(0);arm()},1300)};
   const arm=()=>{job={tap:true,want:[],need:new Set(),key:{},on(m,t=performance.now()/1000){clearTimeout(tm);if(!ts.length)tell(RT[set[q]]);ts.push(t);if(ts.length===p.length)return judge();pic(ts.length);const r=run;tm=setTimeout(()=>{if(r===run){reset();tell('Остановка слишком длинная. Начни сначала.')}},3500)}}};arm()}
  function fin(){add('pianoDrill',0);if(!day)return drilled(0,'Все рисунки простучаны.');store('pianoDay',today());end('На сегодня всё','Интервал, аккорды и ритм сделаны.',[['К урокам',()=>go('solf')],['Сыграть пьесу',()=>go('')]])}}
 function mode(){const n=8,q=mix([0,0,0,0,1,1,1,1]);let i=0,right=0;ask();
  function ask(){const m=q[i],a=60+pick([0,2,4,5,7,9]),ch=[a,a+(m?3:4),a+7];let done=false;draw({p:100*i/n,h:'Мажор или минор?',sub:i?'':'Мажор звучит светло, минор грустно.',mid:`<button class="pl0" aria-label="Послушать ещё раз">${PLAY}</button><p>Послушать ещё раз</p>`,foot:'<div class="op"><button>Мажор</button><button>Минор</button></div>'});
   const hear=()=>play([...ch.map((x,k)=>[x,k*.42,.5]),...ch.map(x=>[x,1.4,1.5])]);on('.pl0',hear);later(hear,300);on('.op button',(k,e)=>{if(done)return;done=true;const b=box.querySelectorAll('.op button');b[m].classList.add('yes');if(k===m)right++;else{e.classList.add('no');hear()}tell(k===m?'Верно!':`Это ${m?'минор':'мажор'}. Послушай ещё раз.`);later(()=>++i<n?ask():right>=6?drilled(1,`Верно ${right} из ${n}.`):end('Ещё разок',`Верно ${right} из ${n}. Нужно хотя бы 6.`,[['Повторить',mode],['Все упражнения',()=>go('solf-ex')]]),k===m?900:3300)})}}
 function echo(){const L=[3,3,4,4,5];let i=0;one();
  function one(){const ds=[pick([0,2,4])];while(ds.length<L[i]){const d=ds.at(-1)+pick([-2,-1,1,2]);if(d>=0&&d<=6)ds.push(d)}let k=0,miss=0;draw({p:100*i/L.length,h:'Повтори мелодию',sub:`Послушай и сыграй. Первая нота ${nm(ds[0])}.`,mid:'<div class="pic"></div>',keys:kb(0,8,false,[]),cls:'bigk ch0',foot:TWO});
   const hear=()=>play(ds.map((d,x)=>[midi(d),x*.6,.55])),pic=()=>box.querySelector('.pic').innerHTML=tune(ds,k),lit=()=>{const e=key(midi(ds[k]));e.classList.add('nR');e.innerHTML=`<span class="kk">${nm(ds[k])}</span>`};pic();lit();on('.hr',hear);later(hear,350);
   const next=()=>{const m=midi(ds[k]);job={want:[m],need:new Set([m]),key:{},on(x){if(x!==m){bad(x);if(++miss>1)lit();return tell(...toward(m,nm(ds[k]),x))}const e=key(m);e.classList.remove('nR');e.classList.add('R');later(()=>{e.classList.remove('R');if(!e.classList.contains('nR'))e.replaceChildren()},350);k++;miss=0;pic();tell('');if(k<ds.length)return next();job=null;tell('Верно!');later(()=>++i<L.length?one():drilled(2,'Все пять мелодий повторены.'),1000)}}};next()}}
 /* голос: октава не важна, мужской и женский голос поют одну и ту же ноту по-своему */
 function sing(){const Q=mix([0,1,2,3,4,5]).slice(0,5);let i=0;one();
  function one(){const d=Q[i],m=midi(d);let ok=0,seen=0;draw({p:100*i/Q.length,h:'Спой '+(d===0?'до':nm(d)),sub:mic.on()?'Послушай и тяни на «а».':'Включи микрофон, послушай и тяни на «а».',mid:stack([d])+'<div class="ga"><i></i></div><p class="gt"><span>ниже</span><span>выше</span></p>',cls:'sg1',foot:TWO.replace('<span>Играть</span>','<span>Петь</span>')+'<button class="qt">Пропустить</button>'});
   S.micState(mic.on());const dot=box.querySelector('.ga i'),step=()=>{++i<Q.length?one():drilled(3,'Пять нот голосом.')};on('.hr',()=>play([[m,0,1.6]]));on('.nf .qt',step);later(()=>play([[m,0,1.6]]),350);
   job={sing:true,want:[],need:new Set(),key:{},on(f){if(typeof f!=='number'||f<60)return;const c=((12*Math.log2(f/440)+69-m)%12+18)%12-6;dot.style.left=50+c/6*48+'%';dot.classList.toggle('ok',Math.abs(c)<.5);seen++;if(Math.abs(c)<.5){if(++ok===3)tell('Держи!');if(ok>=9){job=null;tell('Попал!');later(step,1000)}}else{ok=Math.max(0,ok-2);if(seen%4===0)tell(c<0?'Чуть выше':'Чуть ниже')}}}}}
 return S}
