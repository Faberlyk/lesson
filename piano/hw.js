/* Домашка: задания из пьес архива, отметка о выполнении, ошибки каждой попытки, обмен ссылками.
   Всё хранится в браузере ученика, преподавателю результат уходит ссылкой. */
const HAND={B:'обе руки',L:'левая рука',R:'правая рука'},plural=(n,a,b,c)=>n+' '+(n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c);
export const bars=t=>t.a===t.b?`такт ${t.a+1}`:`такты ${t.a+1}–${t.b+1}`,hand=t=>HAND[t.h];
export function homework({$,el,store,title,playable,gz,lessons,view}){const isLes=t=>t.p in lessons;
 const get=()=>store('hwTasks')||[];let tasks=get();const save=()=>store('hwTasks',tasks);
 const pack=async o=>{const u=await gz(new TextEncoder().encode(JSON.stringify(o)),CompressionStream);let s='';for(const b of u)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
 const unpack=async s=>{if(s.length>60000)throw 0;const u=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(await gz(u,DecompressionStream)))};
 /* из ссылки берём только то, что понимаем */
 const int=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m?x:0,str=(x,n)=>String(x??'').slice(0,n);
 const clean=x=>{const id=str(x.i,24),p=str(x.p,60);if(!/^[a-z0-9]+$/.test(id)||!playable(p))return null;const a=int(x.a,2000),b=Math.max(a,int(x.b,2000));return{id,p,a,b,h:HAND[x.h]?x.h:'B',note:str(x.n,300),done:0,auto:0,tries:[]}};
 const tries=l=>(Array.isArray(l)?l:[]).slice(-20).map(r=>({d:Number(r.d)||0,e:int(r.e,9999),ok:r.ok?1:0,x:(Array.isArray(r.x)?r.x:[]).slice(0,40).map(z=>[int(z[0],2000),str(z[1],8),str(z[2],8)])}));
 /* запись: когда, сколько секунд, счёт и сами ноты [начало, длина, высота, сила], время в сотых */
 const rec=q=>{if(!q||typeof q!=='object')return;const id=str(q.id,16),n=(Array.isArray(q.n)?q.n:[]).slice(0,900).map(z=>[int(z?.[0],40000),int(z?.[1],40000),int(z?.[2],127),int(z?.[3],100)]).filter(z=>z[2]>20&&z[2]<109).sort((a,b)=>a[0]-b[0]);if(!/^[a-z0-9]+$/.test(id)||n.length<2)return;return{id,d:Number(q.d)||0,s:int(q.s,400),ok:int(q.ok,9999),all:int(q.all,9999),n}};
 const H={
  attach(p,q,z){let t=tasks.find(t=>t.p===p&&!t.done)||tasks.findLast(t=>t.p===p);if(!t){H.add({p,a:z.a,b:z.b,h:z.h});t=tasks.at(-1)}t.rec=q;save();H.fl=`Запись прикреплена: ${title(p)}. Преподавателю её отправит кнопка внизу.`},
  find:id=>tasks.find(t=>t.id===id),left:()=>tasks.filter(t=>!t.done).length,size:()=>tasks.length,
  add(o){if(tasks.some(t=>t.p===o.p&&t.a===o.a&&t.b===o.b&&t.h===o.h))return false;tasks.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),note:'',done:0,auto:0,tries:[],...o});save();return true},
  mark(t,v,auto){t.done=v?Date.now():0;t.auto=v&&auto?1:0;save()},
  lesson(id){const l=tasks.filter(t=>t.p===id&&!t.done);l.forEach(t=>H.mark(t,1,1));return l.length},
  record(t,e,ok,x){t.tries.push({d:Date.now(),e,ok:ok?1:0,x:x.slice(0,40)});t.tries=t.tries.slice(-20);save()},
  async take(s){const o=await unpack(s),l=(Array.isArray(o.t)?o.t:[]).slice(0,50).map(clean).filter(Boolean);if(!l.length)throw 0;let n=0;for(const t of l){const old=H.find(t.id);if(old)old.note=t.note;else{tasks.push(t);n++}}save();return n},
  async result(s){const o=await unpack(s);return{name:str(o.w,40),l:(Array.isArray(o.t)?o.t:[]).slice(0,50).map(x=>{const t=clean(x);return t&&Object.assign(t,{done:Number(x.o)||0,auto:x.u?1:0,tries:tries(x.r),rec:rec(x.q)})}).filter(Boolean)}},
  show(res,flash){flash=flash||H.fl;H.fl='';const box=$('hwbox'),ro=!!res,l=res?res.l:tasks,done=l.filter(t=>t.done).length,redraw=()=>H.show();
   const head=el('div','hwh');if(ro)head.append(el('h2','','Результат: '+(res.name||'ученик')));head.append(el('p','mut',l.length?`Сделано ${done} из ${l.length}`:'Заданий пока нет.'));if(flash)head.append(el('p','flash',flash));
   const ul=el('ul','hwl');l.forEach(t=>ul.append(card(t,ro,redraw)));box.replaceChildren(head,ul);
   if(ro)return;
   const how=el('p','mut','Чтобы задать пьесу, открой её, выбери такты и руку, затем в настройках «Задать этот отрывок на дом».');box.append(how);
   const r=el('div','row hwa'),s=el('select'),b=el('button','','Задать урок');s.setAttribute('aria-label','Какой урок задать');for(const[k,t]of Object.entries(lessons))s.append(new Option(t,k));b.onclick=()=>H.show(null,H.add({p:s.value,a:0,b:0,h:'B'})?'Урок добавлен.':'Этот урок уже задан.');r.append(s,b);box.append(r);
   if(l.length)box.append(sender());}};
 function card(t,ro,redraw){const li=el('li','hwc'+(t.done?' done':'')),lab=el('label','chk'),c=el('input');c.type='checkbox';c.checked=!!t.done;c.disabled=ro;c.onchange=()=>{H.mark(t,c.checked);redraw()};lab.append(c,el('b','',title(t.p)));li.append(lab);
  const b=bars(t);li.append(el('p','mut',isLes(t)?'Урок':b[0].toUpperCase()+b.slice(1)+', '+hand(t)));if(t.note)li.append(el('p','nt',t.note));
  const n=t.tries.length,last=t.tries.at(-1),err=x=>x?plural(x,'ошибка','ошибки','ошибок'):'без ошибок';
  li.append(el('p','st',(t.done?(t.auto?isLes(t)?'Урок пройден.':'Выполнено: три раза чисто. ':'Отмечено учеником. '):'')+(isLes(t)?t.done?'':'Отметится сам, когда пройдёшь.':n?`${plural(n,'попытка','попытки','попыток')}, последняя ${last.ok?'':'не доиграна, '}${err(last.e)}.`:t.done?'На сайте не играл.':t.rec?'Три раза чисто ещё не сыграно.':'Ещё не играл.')));
  const m=new Map();for(const r of t.tries)for(const[k,w,g]of r.x){const q=`Такт ${k}: вместо «${w}» сыграно «${g}»`;m.set(q,(m.get(q)||0)+1)}
  if(m.size){const u=el('ul','er');[...m].sort((a,b)=>b[1]-a[1]).slice(0,5).forEach(([q,k])=>u.append(el('li','',q+(k>1?', '+plural(k,'раз','раза','раз'):''))));li.append(el('p','eh','Где ошибался'),u)}
  if(t.rec){const q=t.rec,b=el('button','rcq');b.append(el('i','ro'),el('span','',`Запись: ${q.ok} из ${q.all}`),el('small','',new Date(q.d).toLocaleDateString('ru',{day:'numeric',month:'long'})));b.onclick=()=>view(t.p,q);li.append(b)}
  if(ro)return li;
  const row=el('div','row'),go=el('button','main',isLes(t)?'Открыть урок':n?'Играть ещё':'Играть');go.onclick=()=>{location.hash=isLes(t)?t.p:t.p+'~'+t.id};row.append(go);li.append(row);
  const d=el('details'),s=el('summary','','Комментарий и удаление'),ta=el('textarea');ta.rows=2;ta.maxLength=300;ta.value=t.note;ta.setAttribute('aria-label','Комментарий к заданию');ta.placeholder='Например: не спеши во втором такте';ta.onchange=()=>{t.note=ta.value.trim();save();redraw()};const del=el('button','','Удалить задание');del.onclick=()=>{tasks=tasks.filter(x=>x!==t);save();redraw()};d.append(s,ta,del);li.append(d);return li}
 function sender(){const w=el('div','snd'),out=el('div','out'),name=el('input');name.id='hwname';name.maxLength=40;name.value=store('hwName')||'';name.onchange=()=>store('hwName',name.value.trim());
  const link=async(k,o,t)=>{const u=location.href.split('#')[0]+'#'+k+'='+await pack(o),i=el('input'),c=el('button','','Скопировать');i.readOnly=true;i.value=u;i.setAttribute('aria-label',t);c.onclick=async()=>{try{await navigator.clipboard.writeText(u);c.textContent='Скопировано'}catch(e){i.select();document.execCommand?.('copy');c.textContent='Скопировано'}};const r=el('div','row');r.append(i,c);if(navigator.share){const s=el('button','main','Поделиться');s.onclick=()=>navigator.share({title:t,url:u}).catch(()=>{});r.append(s)}out.replaceChildren(el('p','',t),r)};
  const own=()=>tasks.filter(t=>!t.p.startsWith('my-')),bad=()=>out.replaceChildren(el('p','','Свои загруженные ноты ссылкой не передаются. Добавь задание из архива.'));
  const base=t=>({i:t.id,p:t.p,a:t.a,b:t.b,h:t.h,n:t.note});
  const b1=el('button','','Отправить задания ученику'),b2=el('button','','Отправить результат преподавателю');b1.onclick=()=>own().length?link('hw',{t:own().map(base)},'Ссылка с заданиями'):bad();
  b2.onclick=()=>{store('hwName',name.value.trim());own().length?link('res',{w:name.value.trim(),t:own().map(t=>({...base(t),o:t.done,u:t.auto,q:t.rec,r:t.tries.slice(-8).map(r=>({...r,x:r.x.slice(0,12)}))}))},'Ссылка с результатом'):bad()};
  const lab=el('label','','Имя ученика');lab.append(name);const r=el('div','row');r.append(b1,b2);w.append(el('h3','','Обменяться'),lab,r,out);return w}
 return H}
