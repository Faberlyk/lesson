/* Мой репертуар: главный экран, выбор пьесы, победа и «просят сыграть».
   Цель идёт тройками: три пьесы, потом шесть и так далее. Готова только пьеса, сыгранная целиком (full в app.js) */
const OK='<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 7"/></svg>';
const FIRST=['easy-pierpont-jingle','easy-tchaikovsky-swan','easy-ode-joy'];
const err=n=>!n?'чисто':n+(n===1?' ошибка':n<5?' ошибки':' ошибок');
const ago=t=>{const d=x=>new Date(x).setHours(0,0,0,0),n=Math.round((d(Date.now())-d(t))/864e5);return n<1?'Сегодня':n<2?'Вчера':n<7?'На этой неделе':n<14?'Неделю назад':n<31?'Давно, пора освежить':'Очень давно, пора освежить'};
const last=n=>n%10===1&&n%100!==11?'готова':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'готовы':'готово';
/* давно не играл: про ошибки уже неважно, главное освежить */
const when=t=>{const a=ago(t.t);return/освежить/.test(a)?a:a+', '+err(t.er)};
/* full: пьеса готова, place: где остановился {text,sec}, parts: [выучено, всего] */
export function repertoire({$,el,store,all,find,full,parts,place,cover,name,trend,open,level}){
 const played=id=>(store('pianoPlay')||{})[id];
 const known=()=>{const w=store('pianoWhole')||[],t=p=>played(p.id)?.first||w.indexOf(p.id);return all().filter(full).sort((a,b)=>t(a)-t(b))};
 /* учу сейчас: выбранные пьесы и те, где уже что-то выучено; последняя открытая впереди */
 const learning=()=>{const pick=store('pianoRep')||[],l=store('pianoLast')?.id,at=store('pianoAt')||{};return all().filter(p=>!full(p)&&(pick.includes(p.id)||at[p.id]||parts(p)[0])).sort((a,b)=>(b.id===l)-(a.id===l)||pick.indexOf(b.id)-pick.indexOf(a.id))};
 const fresh=()=>{const no=new Set(learning().map(p=>p.id)),ok=p=>p&&!full(p)&&!no.has(p.id);return[...new Set([...FIRST,...trend.map(t=>t[0])])].map(find).filter(ok).slice(0,3)};
 const btn=(cls,t,f)=>{const b=el('button',cls,t);b.onclick=f;return b};
 const row=(p,sub,f,extra)=>{const b=btn('pc','',f),i=el('i'),s=el('span');if(p){i.style.backgroundImage=cover(p.id);s.append(el('b','',name(p)))}else{i.textContent='+';s.append(el('b','','Выбрать пьесу'))}s.append(el('small','',sub));b.append(i,s);if(extra===true)b.insertAdjacentHTML('beforeend',OK);else if(extra){const m=el('em');m.style.setProperty('--w',extra[0]/extra[1]*100+'%');b.append(m)}return b};
 const go=p=>open(p.id,place(p).sec),take=p=>{store('pianoRep',[...(store('pianoRep')||[]).filter(x=>x!==p.id),p.id]);open(p.id,0)};
 function picker(box,title,q){const ps=fresh();let on=ps[0];const list=el('div','pcs'),rows=ps.map(p=>{const b=row(p,p.c+', '+Math.round(p.d)+' секунд',()=>{on=p;mark()});list.append(b);return b}),mark=()=>rows.forEach((b,i)=>b.setAttribute('aria-pressed',ps[i]===on));mark();
  const a=el('div','rpa');if(ps.length)a.append(btn('main big','Начать',()=>take(on)));a.append(btn('','Другие пьесы',()=>{location.hash='list'}));box.append(el('h2','hh',title),el('p','rpq',q),list,a)}
 return{
  home(){if(!all().length)return;const w=$('rp'),k=known(),l=learning();w.replaceChildren();w.className=k.length||l.length?'':'first';
   if(!k.length&&!l.length)return picker(w,'Собери три пьесы, которые сыграешь в любой момент','С какой начнём?');
   const n=k.length,base=l.length||n%3?Math.floor(n/3)*3:Math.max(0,n-3),goal=base+3,list=el('div','pcs'),mine=k.slice(base),now=l.slice(0,3-mine.length);
   for(const p of mine){const t=played(p.id);list.append(row(p,t?when(t):'Готова',()=>open(p.id,0),true))}
   for(const p of now)list.append(row(p,place(p).text,()=>go(p),parts(p)));
   for(let i=mine.length+now.length;i<3;i++)list.append(row(null,i===mine.length+now.length?'Место свободно':'Ещё одно место',()=>{location.hash='pick'}));
   const h=el('div','rph');h.append(el('h2','hh','Мой репертуар'),el('p','',`${n} из ${goal}`));
   const a=el('div','rpa');a.append(btn('main big',l.length?'Учить дальше':'Выбрать пьесу',()=>l.length?go(l[0]):location.hash='pick'));if(n)a.append(btn('','Просят сыграть?',()=>{location.hash='ready'}));w.append(h,list,a)},
  pick(){const w=el('div','w first');picker(w,known().length+learning().length?'Следующая пьеса':'Первая пьеса','Выбери ту, которую хочется сыграть людям.');$('rv').replaceChildren(w)},
  ready(){const w=el('div','w'),k=known();if(!k.length)w.append(el('p','rpq','Пока сыграть нечего. Доведи до конца хотя бы одну пьесу, и она появится здесь.'),btn('main big','К репертуару',()=>{location.hash=''}));
   else{const u=el('div','hr');for(const p of [...k].sort((a,b)=>(played(b.id)?.t||0)-(played(a.id)?.t||0))){const t=played(p.id),b=btn('','',()=>open(p.id,0));b.style.backgroundImage='linear-gradient(#0000 20%,#0d0d0ebf 60%,#0d0d0ef0),'+cover(p.id);b.append(el('b','',name(p)),el('span','',t?when(t):'Сыграна целиком'));u.append(b)}w.append(el('p','rpq','Нажми, и откроются ноты.'),u)}$('rv').replaceChildren(w)},
  /* целиком сыграно: запоминаем когда и с каким счётом */
  note(id,er){const a=store('pianoPlay')||{};a[id]={first:a[id]?.first||Date.now(),t:Date.now(),er};store('pianoPlay',a)},
  won(id,up){const p=find(id),w=el('div','w won'),n=known().length,s=el('div','lvs');if(!p)return location.hash='';for(let i=0;i<3;i++)s.append(el('i',i<(n%3||3)?'on':''));const c=el('div','wc');c.style.backgroundImage=cover(id);
   const goal=Math.ceil(n/3)*3,t=el('div','wt');t.append(el('p','','Сыграно целиком'),el('h2','hh',n===1?'Теперь тебе есть что сыграть':n%3?name(p)+' в репертуаре':`${n===3?'Три пьесы':'Пьес: '+n}. Сыграешь в любой момент`),s,el('p','mut',`${n} из ${goal} ${last(n)}`+(up?`. Новый уровень: ${up}`:'')));
   const a=el('div','rpa');a.append(btn('main big',learning().length?'Учить дальше':'Выбрать следующую',()=>{const l=learning();l.length?go(l[0]):location.hash='pick'}),btn('','К репертуару',()=>{location.hash=''}));w.append(c,t,a);$('rv').replaceChildren(w)}}}
