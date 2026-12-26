/* Распознаватель нот для записи игры. Собирается в piano/vendor/hear/hear.js, см. README.md.
   Модель Basic Pitch (Spotify), считает на tfjs через wasm, в отдельном потоке. Звук с устройства не уходит */
import * as tf from '@tensorflow/tfjs-core';
import{loadGraphModel}from'@tensorflow/tfjs-converter';
import{setWasmPaths}from'@tensorflow/tfjs-backend-wasm';
import{noteFramesToTime,outputToNotesPoly}from'@spotify/basic-pitch/esm/toMidi.js';
const HOP=256,WIN=22050*2-HOP,LAP=30,STEP=WIN-LAP*HOP;let model;
const load=async()=>{setWasmPaths('./');await tf.setBackend('wasm');await tf.ready();
 /* в этой версии часть ядер не называет тип результата, для модели он всегда float32 */
 const b=tf.backend(),m=b.makeOutput.bind(b);b.makeOutput=(s,d,...r)=>m(s,d||'float32',...r);return loadGraphModel(new URL('model.json',self.location.href).href)};
/* строй пианино в центах: смотрим, насколько пики спектра в среднем сдвинуты от ровных полутонов. Модель сама терпит только пару десятков центов */
const N=16384,cosT=Float64Array.from({length:N/2},(_,i)=>Math.cos(2*Math.PI*i/N)),sinT=Float64Array.from({length:N/2},(_,i)=>Math.sin(2*Math.PI*i/N));
function fft(r,m){for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const t=r[i];r[i]=r[j];r[j]=t}}for(let l=2;l<=N;l<<=1){const h=l>>1,s=N/l;for(let i=0;i<N;i+=l)for(let k=0;k<h;k++){const a=i+k,b=a+h,c=cosT[k*s],d=-sinT[k*s],x=r[b]*c-m[b]*d,y=r[b]*d+m[b]*c;r[b]=r[a]-x;m[b]=m[a]-y;r[a]+=x;m[a]+=y}}}
function tuning(x){let cx=0,cy=0,w=0;const hz=22050/N,step=Math.max(N/2,Math.floor((x.length-N)/60));
 for(let a=0;a+N<=x.length;a+=step){const r=new Float64Array(N),m=new Float64Array(N);let e=0;for(let i=0;i<N;i++){r[i]=x[a+i]*(.5-.5*Math.cos(2*Math.PI*i/N));e+=r[i]*r[i]}if(e<1e-3)continue;fft(r,m);const lo=Math.ceil(200/hz),hi=Math.floor(1300/hz),p=[];let mx=0;for(let i=lo-1;i<=hi+1;i++){p[i]=Math.hypot(r[i],m[i]);if(p[i]>mx)mx=p[i]}
  for(let i=lo;i<=hi;i++)if(p[i]>mx*.08&&p[i]>=p[i-1]&&p[i]>p[i+1]){const A=Math.log(p[i-1]+1e-9),B=Math.log(p[i]),C=Math.log(p[i+1]+1e-9),d=(A-C)/(2*(A-2*B+C)),c=1200*Math.log2((i+d)*hz/440),t=2*Math.PI*c/100,q=Math.sqrt(p[i]/mx);cx+=q*Math.cos(t);cy+=q*Math.sin(t);w+=q}}
 return w&&Math.hypot(cx,cy)/w>.1?Math.round(Math.atan2(cy,cx)/2/Math.PI*100):0}
const stretch=(x,k)=>{const n=Math.floor(x.length/k)-1,y=new Float32Array(n);for(let i=0;i<n;i++){const p=i*k,j=p|0,f=p-j,a=x[j-1]||0,b=x[j],c=x[j+1]||0,d=x[j+2]||0;y[i]=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))}return y};
/* уверенные ноты: без тихих призраков и без призвуков, которые выше громкой ноты на октаву, дуодециму и так далее */
const clean=D=>D.filter(d=>d[3]>=.4&&!D.some(x=>x!==d&&[12,19,24,28,31].includes(d[2]-x[2])&&Math.abs(x[0]-d[0])<.1&&d[3]<x[3]*(d[2]-x[2]<20?.5:.65)));
self.onmessage=async({data:{id,x}})=>{try{const ct=tuning(x),k=Math.abs(ct)<6?1:2**(-ct/1200);if(k!==1)x=stretch(x,k);model=model||load().catch(e=>{model=null;throw e});const net=await model,F=[],O=[],pad=LAP/2*HOP,n=Math.ceil((x.length+pad)/STEP),need=Math.floor(x.length*86/22050);
  for(let i=0;i<n&&F.length<need;i++){const w=new Float32Array(WIN),a=i*STEP-pad;w.set(x.subarray(Math.max(0,a),Math.max(0,a+WIN)),Math.max(0,-a));
   const[f,o]=tf.tidy(()=>net.execute(tf.tensor(w,[1,WIN,1]),['Identity_1','Identity_2']).map(t=>tf.squeeze(tf.slice(t,[0,LAP/2,0],[1,t.shape[1]-LAP,-1]),[0])));
   const[p,q]=await Promise.all([f.array(),o.array()]);f.dispose();o.dispose();for(let k=0;k<p.length&&F.length<need;k++){F.push(p[k]);O.push(q[k])}self.postMessage({id,p:(i+1)/n})}
  const get=(on,fr,len)=>noteFramesToTime(outputToNotesPoly(F,O,on,fr,len,false,null,null,false)).map(d=>[+(d.startTimeSeconds*k).toFixed(3),+((d.startTimeSeconds+d.durationSeconds)*k).toFixed(3),d.pitchMidi,+d.amplitude.toFixed(2)]).sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
  self.postMessage({id,ct,sure:clean(get(.6,.35,5)),weak:get(.35,.25,4)})}catch(e){self.postMessage({id,err:String(e&&e.message||e)})}};
