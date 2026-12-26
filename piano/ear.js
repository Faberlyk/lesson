/* Слух: по звуку с микрофона решает, сыграны ли ожидаемые ноты и что прозвучало вместо них.
   Ноты заранее известны, поэтому проверяем именно их, а не угадываем весь аккорд с нуля. */
const N=16384,cos=new Float32Array(N/2),sin=new Float32Array(N/2),rev=new Uint16Array(N);
for(let i=0;i<N/2;i++){cos[i]=Math.cos(2*Math.PI*i/N);sin[i]=Math.sin(2*Math.PI*i/N)}
for(let i=0;i<N;i++){let r=0;for(let b=0;b<14;b++)r|=(i>>b&1)<<(13-b);rev[i]=r}
const re=new Float32Array(N),im=new Float32Array(N);
function spectrum(x,a,L){re.fill(0);im.fill(0);for(let i=0;i<L;i++)re[rev[i]]=(x[a+i]||0)*(.5-.5*Math.cos(2*Math.PI*i/(L-1)));
 for(let s=2;s<=N;s*=2){const h=s/2,k=N/s;for(let i=0;i<N;i+=s)for(let j=0;j<h;j++){const c=cos[j*k],d=-sin[j*k],p=i+j,q=p+h,u=re[q]*c-im[q]*d,v=re[q]*d+im[q]*c;re[q]=re[p]-u;im[q]=im[p]-v;re[p]+=u;im[p]+=v}}
 const m=new Float32Array(N/2);for(let i=0;i<N/2;i++)m[i]=Math.hypot(re[i],im[i])/L*4;return m}
const freq=(m,c=0)=>440*2**((m-69+c/100)/12);
/* строй пианино: домашний инструмент часто ниже нормы. Верим сдвигу в центах, когда он повторился несколько ударов подряд */
export class Tune{constructor(v=0){this.v=v;this.l=[];this.n=0}/* n: сколько нот подряд узнали при этом строе; после трёх строй считаем верным */
 good(){this.n++;this.l=[]}
 add(c){this.l.push(c);if(this.l.length>6)this.l.shift();const need=this.n>2?5:Math.abs(c)>45?3:2,q=this.l.slice(-need);if(q.length<need||Math.max(...q)-Math.min(...q)>14)return false;const v=Math.round(q.sort((a,b)=>a-b)[need>>1]);if(Math.abs(v-this.v)<6)return false;this.v=v;this.n=0;return true}}
/* x: последние отсчёты, on: где началась нота, len: сколько отсчётов после начала брать, tune: сдвиг строя в центах.
   off в ответе: насколько ожидаемая нота прозвучала выше или ниже нормы */
export function hear(x,on,len,sr,want,tune=0,keep=.9){
 const L=Math.min(8192,len),a=on+Math.max(0,len-L),now=spectrum(x,a,L),pa=on-L-Math.round(sr*.012),D=now;
 if(pa>=0){const was=spectrum(x,pa,L);for(let i=0;i<D.length;i++)D[i]=Math.max(0,now[i]-was[i]*keep)}
 const hz=sr/N,lo=Math.ceil(50/hz),hi=Math.min(D.length-2,Math.floor(6000/hz));let mx=0;for(let i=lo;i<hi;i++)if(D[i]>mx)mx=D[i];
 let ring=0;for(let i=lo;i<hi;i++)if(now[i]>ring)ring=now[i];/* тот же удар или просто дозвучивает */
 if(mx<2.5e-5||mx<ring*.09)return{ok:[],best:null,extra:null,sure:0,off:null,rise:0};
 const amp=f=>{const t=Math.max(hz*1.1,f*.026),p=Math.max(lo-6,Math.floor((f-t)/hz)),q=Math.min(hi,Math.ceil((f+t)/hz));let b=0;for(let i=p;i<=q;i++)if(D[i]>b&&D[i]>=D[i-1]&&D[i]>=D[i+1]&&Math.abs(i*hz-f)<=t)b=D[i];return Math.sqrt(b/mx)};
 const part=m=>{const f=freq(m,tune),r=[];for(let h=1;h<=8;h++){const g=h*f*Math.sqrt(1+.0003*h*h);if(g>6000)break;r.push(amp(g))}return r};
 const sal=r=>{let s=0;r.forEach((v,i)=>s+=(v-.2)*.84**i);return s};
 let best=null,bs=0,bp=null;for(let m=24;m<=103;m++){const p=part(m),s=sal(p);if(s>bs){bs=s;best=m;bp=p}}
 const set=new Set(want),over=[12,19,24,28,31,34,36],ok=[];
 for(const m of want){const p=part(m),n=p.filter(v=>v>.17).length,body=m<48?p[2]>.17&&(p[1]>.17||p[3]>.17):p[0]>.24||m<60&&p[1]>.17&&p[2]>.17&&p[0]>.05;
  if(!body||n<Math.min(p.length,m<72?3:m<84?2:1))continue;
  /* призвук более низкой чужой ноты за верную не считаем */
  if(best!==null&&!set.has(best)&&best<m&&over.includes(m-best))continue;
  /* рядом звучит сосед, и он сильнее: это его края, а не наша нота */
  if(best!==null&&!set.has(best)&&Math.abs(best-m)<=2&&bp[0]>=p[0]*.8)continue;ok.push(m)}
 const n=bp?bp.filter(v=>v>.17).length:0;
 /* лишняя нота в аккорде: свой чистый тон, который не объясняется обертонами ожидаемых */
 let extra=null,eq=0,es=.12;if(want.length>1){const near=f=>want.some(w=>{for(let h=1;h<=8;h++)if(Math.abs(12*Math.log2(f/(freq(w,tune)*h)))<.55)return true});for(let m=40;m<=96;m++){if(set.has(m)||near(freq(m,tune)))continue;const q=part(m);if(q[0]>.26&&q.filter(v=>v>.17).length>=Math.min(q.length,2)&&sal(q)>es&&!(best!==null&&best<m&&!set.has(best))){es=sal(q);extra=m;eq=q[0]}}
  if(extra!==null){/* рядом с лишней нотой ожидаемая могла лишь почудиться: это обертон другой */
   let k=null,d=5;for(const m of ok)if(Math.abs(m-extra)<d&&want.some(w=>w<m&&[12,19,24,28,31,34,36].some(o=>Math.abs(m-w-o)<1))){d=Math.abs(m-extra);k=m}for(const m of[...ok])if(Math.abs(m-extra)<=2&&part(m)[0]<eq*.9&&m!==k)ok.splice(ok.indexOf(m),1);if(k!==null&&ok.includes(k))ok.splice(ok.indexOf(k),1)}}
 const offs=want.map(m=>{const c=[];for(let h=1;h<=5;h++){const f=freq(m)*h*Math.sqrt(1+.0003*h*h),p=Math.max(lo,Math.floor(f*.949/hz)),q=Math.min(hi,Math.ceil(f*1.053/hz));let k=0;for(let i=p;i<=q;i++)if(D[i]>mx*.03&&D[i]>D[i-1]&&D[i]>=D[i+1]&&(!k||D[i]>D[k]))k=i;if(!k)continue;const a=Math.log(D[k-1]+1e-9),b=Math.log(D[k]),d=Math.log(D[k+1]+1e-9),u=1200*Math.log2((k+.5*(a-d)/(a-2*b+d))*hz/f);if(Math.abs(u)<86)c.push(u)}
  if(!c.length)return null;const md=[...c].sort((a,b)=>a-b)[c.length>>1],y=c.filter(u=>Math.abs(u-md)<12);return y.length>=Math.min(2,m>83?1:2)&&y.length>c.length/2?y.reduce((a,b)=>a+b)/y.length:null}).filter(v=>v!==null);
 const off=offs.length&&Math.max(...offs)-Math.min(...offs)<14?offs.reduce((a,b)=>a+b)/offs.length:null;
 return{off,ok,best,extra,rise:mx/ring,sure:bp&&n>=Math.min(bp.length,best<70?3:2)?bs:0}}
/* начало звука: прирост в спектре поверх шума комнаты и ещё звенящих нот */
export class Onset{constructor(sr){this.sr=sr;this.p=[];this.h=[];this.last=-1;this.nz=0}
 push(db,t){const lo=2,hi=Math.min(db.length,Math.round(5000/(this.sr/2)*db.length)),m=new Float32Array(hi);let e=0;for(let i=lo;i<hi;i++){m[i]=10**(Math.max(-110,db[i])/20);e+=m[i]*m[i]}
  const med=[...m.subarray(lo)].sort((a,b)=>a-b)[(hi-lo)>>1];this.nz=this.nz?Math.min(this.nz*1.01,this.nz*.9+med*.1+1e-9):med;const ref=Math.max(3e-6,this.nz*5);let f=0;
  for(let i=lo;i<hi;i++){m[i]=Math.log1p(m[i]/ref);if(this.p.length===3){const d=m[i]-Math.max(this.p[1][i-1]||0,this.p[1][i],this.p[1][i+1]||0,this.p[2][i]);if(d>.12)f+=d}}
  this.p=[m,...this.p].slice(0,3);const s=[...this.h].sort((a,b)=>a-b),q=s[s.length>>1]||0,up=f>=(this.h.at(-1)||0)*.8;this.h.push(f);if(this.h.length>20)this.h.shift();this.level=Math.max(0,Math.min(1,(10*Math.log10(e+1e-12)+65)/50));this.f=f;
  if(this.h.length>5&&up&&f>q*2+ONSET&&e>4e-9&&t-this.last>.12){this.last=t;return true}return false}}
const ONSET=4;
/* решает по ходу дела, какие из ожидаемых нот прозвучали. Один и тот же код работает на сайте и в проверках.
   step: {id, want: все ноты шага, need: какие ещё ждём (Set), prev: ноты прошлого шага} */
const OCT=[12,19,24];
export class Ear{constructor(sr){this.sr=sr;this.on=new Onset(sr);this.e=null;this.heard=0;this.hid=null;this.beat=-9;this.look=0}
 push(now,db,wave,step,tune){const beat=this.on.push(db,now),s=step;if(!s)return null;const g=s.want,many=g.length>1;let e=this.e;
  if(e&&e.id!==s.id){/* следующую ноту ударили раньше, чем узнали прошлую: её удар не теряем */
   e=!many&&!e.many&&this.beat-e.t>.15&&now-this.beat<.4&&!e.want.includes(g[0])?this.start(this.beat,s):null;this.e=e}
  if(beat){this.heard=now;this.sus=null;this.hid=s.id;const gap=now-.025-this.beat;this.beat=now-.025;/* руки редко попадают вместе: второй удар аккорда продолжает первый, а не начинает заново */
   if(e&&many&&now-e.t<.42&&!e.bad)e.last=now-.025;else{e=this.e=this.start(now-.025,s);e.near=gap<.35}}
  if(!e)return this.quiet(now,wave,s,tune);
  const dt=now-e.t,dl=now-e.last;if(dl>.6){this.e=null;return null}if(dl<(many?.13:.1)||e.n++%2)return null;
  const x=wave(),len=Math.round(dt*this.sr);let h=hear(x,x.length-len,len,this.sr,g,tune.v);
  /* та же нота второй раз, а прошлая ещё звенит: вычитаем её мягче, но верим, только если она и есть самая слышная */
  if(!many&&!h.ok.length&&s.prev?.includes(g[0])&&(h.best===null||!h.sure||(h.best-g[0])%12===0)){const k=hear(x,x.length-len,len,this.sr,g,tune.v,.7);if(k.ok.length&&k.best===g[0])h=k}
  /* удар сразу за прошлым бывает призраком: ещё звенит прошлая нота. Верим, только если ожидаемая и есть самая слышная */
  if(e.near&&!many&&h.ok.length&&!(h.best===g[0]&&h.sure))h.ok=[];
  if(h.off!=null){if(dt>=.2&&!e.ad){e.ad=1;if(tune.add(h.off)){e.n=0;return{tuned:tune.v}}}
   if(tune.n<3&&!h.ok.length&&Math.abs(h.off-tune.v)>38)return dt>.4?{tuning:true}:null}
  if(h.ok.length&&h.off!=null&&Math.abs(h.off-tune.v)<22)tune.good();
  /* в аккорде вторая рука могла только начать: верим ноте, если видим её второй раз или аккорд уже раскрылся */const all=h.extra==null&&[...s.need].every(m=>h.ok.includes(m)),sure=many&&dt<.2&&!all?h.ok.filter(m=>e.seen.has(m)):h.ok;for(const m of h.ok)e.seen.add(m);const ok=sure.filter(m=>s.need.has(m));for(const m of sure)e.ok.add(m);
  /* у струны высота чёткая с первого мига, у голоса и стука нет: такому звуку верим, только если нота держится */
  if(ok.length&&!many){const o=e.o;e.o=h.off;if((h.off==null||Math.abs(h.off-tune.v)>45||/* тихий звук проверяем дважды */this.on.level<.2&&(o==null||Math.abs(h.off-o)>8))&&!(++e.dim>3))return null}
  if(ok.length)return{ok,lag:dt};
  let b=h.extra;if(b==null&&!h.ok.length&&!e.ok.size&&h.sure>.5&&h.best!==null){b=h.best;
   /* октава от ещё звенящей прошлой ноты или внутри аккорда: не придираемся. Бас телефон слышит плохо, октаву там не придираем */
   if(OCT.includes(Math.abs(b-g.reduce((x,m)=>Math.abs(m-b)%12===0?m:x,g[0])))&&(many||s.prev?.some(m=>Math.abs(m-b)%12===0)))return null;const l=b<57&&g.find(m=>m<48&&Math.abs(m-b)===12);if(l){if(b===e.b)e.c++;else{e.b=b;e.c=1}if(e.c<3)return null;this.e=null;return{ok:[l],lag:dt}}}
  /* весь аккорд взяли на октаву в стороне: alt разрешает поискать его там */
  if(s.alt&&many&&!g.every(m=>e.ok.has(m))&&dl>.2&&(e.al|0)<4){e.al=(e.al|0)+1;for(const d of[12,-12]){const w=g.map(m=>m+d);if(w.some(m=>m<28||m>100))continue;const k=hear(x,x.length-len,len,this.sr,w,tune.v);if(k.extra==null&&w.every(m=>k.ok.includes(m))&&w.includes(k.best)){this.e=null;return{oct:d,lag:dt}}}}
  if(b!=null&&!g.includes(b)){if(b===e.b)e.c++;else{e.b=b;e.c=1}}
  if(e.c>=3&&dl>.24){this.e=null;return{bad:b,lag:dt}}
  /* в аккорде одну ноту микрофон может не расслышать: остальные верны и чужих нет */
  if(!s.strict&&dl>.3&&h.extra==null&&g.length>2&&s.need.size===1&&e.ok.size>=g.length-1){this.e=null;return{ok:[...s.need],lag:dt}}
  return null}
 start(t,s){return{t,last:t,dim:0,o:null,id:s.id,want:s.want,many:s.want.length>1,n:0,c:0,b:null,seen:new Set(),ok:new Set()}}
 /* удар не заметили, а нота звучит: раз в 0,12 секунды смотрим, не появилось ли новое. Ноту прошлого шага так не засчитываем, она может просто звенеть */
 quiet(now,wave,s,tune){if(s.want.length>1||now-this.look<.12||now-this.heard<(this.hid===s.id?1.2:.45))return null;this.look=now;const need=[...s.need];if(need.some(m=>s.prev?.includes(m)))return null;const x=wave(),len=Math.round(.19*this.sr),h=hear(x,x.length-len,len,this.sr,s.want,tune.v);if(!(h.rise>.35)||h.extra!=null||h.off==null||Math.abs(h.off-tune.v)>30){this.sus=null;return null}const ok=h.ok.filter(m=>s.need.has(m)&&(h.best===m||s.want.length>1));if(!ok.length){this.sus=null;return null}/* верим со второго взгляда: первый мог застать самое начало чужого удара *//* и высота должна стоять на месте: голос плывёт, струна нет */const k=s.id+':'+ok;if(this.sus!==k||Math.abs(h.off-this.so)>6){this.sus=k;this.so=h.off;return null}this.sus=null;this.heard=now;return{ok,lag:.25}}}
/* высота голоса: где волна повторяет сама себя (метод YIN). Молчание и шум дают 0 */
export function voice(x,sr){const N=1024,hi=Math.floor(sr/75),lo=Math.floor(sr/900),q=2,o=x.length-(N+hi)*1-q;let e=0;for(let i=o;i<x.length;i++)e+=x[i]*x[i];if(e/(x.length-o)<1e-7)return 0;
 const d=new Float32Array(hi+1);let run=0,best=0;for(let t=1;t<=hi;t++){let s=0;for(let i=0;i<N;i+=q){const v=x[o+i]-x[o+i+t];s+=v*v}run+=s;d[t]=s*t/(run||1)}
 for(let t=lo;t<hi;t++)if(d[t]<.15&&d[t]<=d[t+1]){best=t;break}if(!best)return 0;const a=d[best-1],b=d[best],c=d[best+1],k=a-2*b+c;return sr/(best+(k?(a-c)/(2*k):0))}
