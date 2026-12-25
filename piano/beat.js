/* Счёт: доли такта над нотами и какие из них занимает нота, которую играем.
   Всё считаем в четвертях по самим нотам (q начало, qe конец), а не по секундам: темп пьесы может гулять */
const near=(a,b)=>Math.abs(a-b)<.04;
/* сетка такта: сколько клеток, длина клетки в четвертях, сдвиг затакта */
export function grid(P,i){const b=P.bars[i],[c,u]=b.m||[4,4],full=c*4/u,len=j=>(P.bars[j+1]?.q??P.qend)-P.bars[j].q,l=len(i),big=u===8&&c%3===0&&c>6,n=big?c/3:c;if(!(l>0)||l>full+.05||n>8)return null;
 const prev=i?len(i-1):0,off=l<full-.05?i===0?full-l:prev<full-.05&&near(prev+l,full)?prev:0:0;return{n,u:full/n,q:b.q-off,end:b.q+l}}
/* что звучит в каждой руке в момент шага: взятая сейчас нота или та, что ещё держится */
function lanes(P,g,G,hand){const q=g[0].q,o=[];for(const h of['R','L']){if(hand!=='B'&&h!==hand)continue;const now=g.filter(n=>n.h===h),l=now.length?now:P.byBar[g[0].bar].filter(n=>n.h===h&&n.q<q-.02&&n.qe>q+.05);if(!l.length)continue;
  const s=now.length?q:Math.max(...l.map(n=>n.q)),e=Math.max(...l.filter(n=>now.length||near(n.q,s)).map(n=>n.qe));o.push({h,held:!now.length,a:(s-G.q)/G.u,z:(Math.min(e,G.end)-G.q)/G.u})}return o}
/* словами, для одной ноты */
export function words({a,z}){const d=z-a,s=Math.round(a),on=near(a,s),n=s+1,last=Math.ceil(z-.04);
 if(d<=0)return'';if(!on){const k=Math.floor(a)+1;return d<.96?`Коротко, после ${k}`:`Нажми после ${k}, держи до конца ${last}`}
 if(d<.96)return`Коротко, на ${n}`;if(near(d,1))return`Нажми на ${n}`;const half=!near(z,Math.round(z));if(half)return last===n+1?`Держи ${n} и половину ${last}`:`Держи с ${n} до половины ${last}`;return last===n+1?`Держи на ${n} и ${last}`:`Держи с ${n} до ${last}`}
export function beats({box,P,text}){let T=0;
 const el=(c,t)=>{const e=document.createElement('i');e.className=c;if(t!=null)e.textContent=t;return e};
 /* two: в отрывке заняты обе руки, тогда у каждой своя полоса. run: секунды, за которые проходит взятая нота; next: где следующая */
 function draw(g,hand,two,run,next){const p=P(),G=grid(p,g[0].bar);box.hidden=!G;box.classList.toggle('two',two);if(!G)return null;const L=lanes(p,g,G,hand),o=[];
  for(const x of L){const e=el('bl '+x.h+(x.held?' held':'')),w=x.z-x.a;e.style.left=x.a/G.n*100+'%';e.style.width=w/G.n*100+'%';e.style.setProperty('--k',Math.min(1,1/w)*100+'%');if(run&&!x.held){e.classList.add('run');const f=el('fl');f.style.animationDuration=Math.max(.12,run*w*G.u)+'s';e.append(f)}o.push(e)}
  for(let i=0;i<G.n;i++){const c=el('bc',i+1),in1=L.some(x=>!x.held&&x.a<i+.96&&x.z>i+.04);if(in1)c.classList.add('in');if(next!=null&&next<G.end-.02&&Math.floor((next-G.q)/G.u+.04)===i)c.classList.add('nx');o.push(c)}
  box.replaceChildren(...o);return L}
 return{off(){clearTimeout(T);box.hidden=true;box.replaceChildren()},
  /* prev: только что сыгранный шаг, sec: сколько секунд длится четверть у этого ученика */
  step(g,prev,hand,two,sec){clearTimeout(T);const now=()=>{const l=draw(g,hand,two);text(g.length<2&&l?words(l.find(x=>!x.held)||{a:0,z:0}):'')};
   const gap=prev?g[0].q-prev[0].q:0;if(!(gap>0)||gap*sec>6)return now();const l=draw(prev,hand,two,sec,g[0].q);if(!l)return now();const x=l.find(x=>!x.held);text(x&&x.z-x.a>1.04?'Держи':'');T=setTimeout(now,gap*sec*1000)}}}
