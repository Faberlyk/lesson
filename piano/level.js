/* Уровни: лестница из пьес. Уровень взят, когда до конца выучена хотя бы одна его пьеса, ниже лежащие засчитываются вместе с ним.
   Пьеса выучена, когда выучены все её отрывки и она один раз сыграна целиком двумя руками */
export const LEVELS=[['Первые мелодии',['easy-ode-joy','easy-mozart-twinkle','easy-pierpont-jingle']],['Известные темы',['easy-dvorak-largo','easy-tchaikovsky-swan','easy-grieg-king','easy-shchedryk']],['Хиты в лёгкой версии',['easy-debussy-clair','easy-joplin-entertainer']],['Первые настоящие пьесы',['petzold-minuet-g','tchaikovsky-sick-doll','tchaikovsky-french-song']],['Быстрее и ярче',['schumann-soldiers-march','bach-musette-d','lmozart-bourlesque','aaron-splashes']],['Большая классика',['bach-prelude-c','satie-gymnopedie-1','beethoven-elise']],['Прелюдии Шопена',['chopin-028-7','chopin-028-20','chopin-028-4']],['Концертный зал',['beethoven-moonlight-1','chopin-009-2','mozart-turca']],['Сцена',['debussy-clair','joplin-entertainer']]];
const GO='<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',OK='<svg class="ar ok" viewBox="0 0 24 24" aria-label="Выучено"><path d="M5 13l4.5 4.5L19 7"/></svg>';
const parts=n=>n%10===1&&n%100!==11?'части':'частей';
/* find: пьеса по номеру, all: все пьесы, done: сколько отрывков выучено и сколько всего */
export function levels({$,el,all,find,done,stats,go}){
 const full=p=>done(p)[2],of=p=>{const i=LEVELS.findIndex(l=>l[1].includes(p.id));return i<0?{1:4,2:6,3:8,4:9,5:9}[p.l]||0:i+1};
 const L={full,now:()=>all().reduce((m,p)=>full(p)?Math.max(m,of(p)):m,0),name:n=>n?'Уровень '+n:'Новичок',
  scale(n){const s=el('div','lvs');s.setAttribute('aria-hidden','true');LEVELS.forEach((_,i)=>s.append(el('i',i<n?'on':'')));return s},
  next:n=>n>=LEVELS.length?'Все уровни пройдены':`До уровня ${n+1} одна пьеса`,
  strip(b){const n=L.now(),d=el('span');d.append(el('b','',L.name(n)),el('small','',!n?'Выучи первую пьесу':n<LEVELS.length?`Ещё пьеса до ${n+1}`:'Все пройдены'));b.replaceChildren(d,L.scale(n))},
  show(){const n=L.now(),w=el('div','w'),me=el('section','day'),started=[],know=[];for(const p of all()){const[a,b]=done(p);if(full(p))know.push(p);else if(a)started.push(p)}know.sort((a,b)=>of(b)-of(a));
   me.append(el('small','','Сейчас'),el('h3','',L.name(n)),L.scale(n),el('p','',n<LEVELS.length?`${L.next(n)}. Выучи любую: ${LEVELS[n][1].map(find).filter(Boolean).map(p=>`«${short(p.t)}»`).join(', ')}.`:L.next(n)+'.'));w.append(me);
   w.append(el('h2','hh',know.length?'Умею играть: '+know.length:'Умею играть'));if(know.length)w.append(list(know));else w.append(el('p','lvp','Здесь появятся пьесы, которые ты сыграешь целиком.'));
   if(started.length)w.append(el('h2','hh','Учу сейчас'),list(started));
   w.append(el('h2','hh','Все уровни'));LEVELS.forEach(([t,ids],i)=>{const d=el('details','lvd'),s=el('summary');d.open=i===n;s.append(el('i',i<n?'on':'',i+1),el('b','',t));d.append(s,list(ids.map(find).filter(Boolean)));w.append(d)});
   w.append(el('h2','hh','Уроки'));const u=el('ul','lvu');for(const[t,a,b]of stats()){const li=el('li');li.append(el('span','',t),el('b','',`${a} из ${b}`));u.append(li)}w.append(u);$('lv').replaceChildren(w)}};
 const short=t=>t.replace(/,.*$/,'').trim();
 function list(ps){const u=el('ul','rw');for(const p of ps){const[a,b]=done(p),li=el('li'),x=el('button'),s=el('span'),f=full(p);s.append(el('b','',short(p.t)),el('small','',f?'Повторить':a>=b?'Осталось сыграть целиком':a?`Выучено ${a} из ${b} ${parts(b)}`:p.c||'Мои ноты'));if(a&&!f){const m=el('i','lvb');m.style.setProperty('--w',a/b*100+'%');s.append(m)}x.append(s);x.insertAdjacentHTML('beforeend',f?OK:GO);x.onclick=()=>go(p.id);li.append(x);u.append(li)}return u}
 return L}
