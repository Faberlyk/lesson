/* Полоски: ноты падают на клавиши, как в играх про пианино. Когда учим, полоска долетает и ждёт верную клавишу */
export function strips({box,rect,data}){
 const cv=box.querySelector('canvas'),g=cv.getContext('2d'),css=getComputedStyle(document.documentElement),col=n=>css.getPropertyValue(n).trim();
 const C={R:col('--rk'),L:col('--lk'),ok:col('--gk'),bad:col('--badt'),line:col('--y')},still=matchMedia('(prefers-reduced-motion:reduce)');
 let raf=0,last=0,pos=null,goal=null,W=0,H=0,X=new Map(),lanes=[],key='';
 /* где на экране каждая клавиша */
 function place(){const b=box.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);W=b.width;H=b.height;if(!W||!H)return;cv.width=Math.round(W*d);cv.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);X=new Map();lanes=[];for(const[m,r,black]of rect()){X.set(m,[r.left-b.left,r.width]);if(!black)lanes.push(r.left-b.left)}}
 /* сколько точек на секунду: чтобы на короткой ноте помещались название и палец */
 function scale(a){const k=a.length+'|'+a[0]?.t+'|'+H;if(k===key)return scale.v;key=k;const t=[...new Set(a.map(x=>Math.round(x.t*100)))].sort((p,q)=>p-q),d=t.slice(1).map((x,i)=>(x-t[i])/100).filter(x=>x>.05).sort((p,q)=>p-q);return scale.v=Math.max(H/7,Math.min(H/1.5,48/(d[d.length*.15|0]||.5)))}
 function bar(x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
 function draw(a,now){g.clearRect(0,0,W,H);g.fillStyle='#222225';for(const x of lanes)g.fillRect(Math.round(x),0,1,H);const z=H-4,s=scale(a),tag=[];g.textAlign='center';g.textBaseline='alphabetic';
  for(const n of a){const p=X.get(n.m);if(!p||n.e<=now)continue;const y2=z-(n.t-now)*s;if(y2<0)continue;const y1=Math.min(y2-14,z-(n.e-now)*s+3),x=p[0]+2,w=p[1]-4;bar(x,y1,w,y2-y1-1,7);g.fillStyle=n.ok?C.ok:C[n.h];g.fill();if(n.now||n.er){g.lineWidth=2.5;g.strokeStyle=n.er?C.bad:'#fff';g.stroke()}
tag.push([n,x+w/2,y2,y1,w])}
  /* название ноты на нижнем конце полоски, шире самой полоски, чтобы читалось; у соседних нот аккорда поднимаем выше */
  const fs=X.size&&lanes[1]-lanes[0]<20?12:Math.min(20,Math.max(17,(lanes[1]-lanes[0])*.36)),h=fs+8,put=[];
  for(const[n,x,y2,y1,w]of tag){if(y2>z+2&&n.ok)continue;const yb=Math.min(y2-1,z-1);g.font=`700 ${fs}px Inter,sans-serif`;const W2=Math.max(w,g.measureText(n.nm).width+10);let y=yb;for(let i=0;i<4;i++){const c=put.find(q=>Math.abs(q[0]-x)<(q[2]+W2)/2&&Math.abs(q[1]-y)<h);if(!c)break;y=c[1]-h-1}put.push([x,y,W2]);
   bar(x-W2/2,y-h,W2,h,7);g.fillStyle=n.ok?C.ok:C[n.h];g.fill();g.lineWidth=n.now||n.er?2.5:1.5;g.strokeStyle=n.er?C.bad:n.now?'#fff':'#0d0d0e';g.stroke();const ink=n.h==='R'&&!n.ok?'#1a1200':'#fff';g.fillStyle=ink;g.fillText(n.nm,x,y-h/2+fs*.36);
   if(n.f&&w>=13&&y-h-y1>=fs+4){g.font=`700 ${Math.min(24,Math.max(15,w*.6))}px Inter,sans-serif`;g.fillText(n.f,x,y-h-5)}}
  g.fillStyle=C.line;g.fillRect(0,z,W,4)}
 function step(ts){raf=0;if(box.hidden||!W)return;const d=data();if(!d){g.clearRect(0,0,W,H);return}if(d.live){pos=null;draw(d.a,d.now);return}
  const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;if(goal!==d.now){if(pos===null)pos=d.now;else if(d.now<pos-.01)pos=d.now-Math.min(1.4,H/scale(d.a)*.55);goal=d.now}
  pos=still.matches||Math.abs(goal-pos)<.004?goal:pos+(goal-pos)*(1-Math.exp(-dt*9));draw(d.a,pos);if(pos!==goal)kick()}
 function kick(){if(!raf&&!box.hidden)raf=requestAnimationFrame(step)}
 return{kick,place(){if(box.hidden)return;place();key='';kick()},reset(){pos=goal=null;kick()}}}
