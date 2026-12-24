/* Плоский Бетховен: голова с портрета Й. К. Штилера (1820), тело рисованное.
   window.Beet: cv — элемент, s — состояние, которым управляет страница. */
{
const EY=['norm','squint','glare','wide','soft','blink','left','right'],MO=['norm','tight','smile','ajar','half','shout'];
const strip=(id,src,x,y,w,h,n)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image id="${id}" href="${src}" width="${w}" height="${h*n}" preserveAspectRatio="none"/></svg>`;
const arm=(s,x)=>`<g id="a${s}" ><path d="M0 0v25" stroke="#6d83b3" stroke-width="19.500"/><path d="M0 0v25" stroke="#2c3c61" stroke-width="17"/><g id="f${s}"><path d="M0 0v18" stroke="#6d83b3" stroke-width="17.500"/><path d="M0 0v18" stroke="#33466f" stroke-width="15"/><path d="M-6 25h12" stroke="#f4efe6" stroke-width="7"/>
<g transform="translate(0 33)" stroke="#8a4a35" stroke-width="1.200" fill="#e3a182">${s==='R'?'<path d="M-2 3L30 -26" stroke="#f4efe6" stroke-width="2.600" fill="none"/>':''}<g id="o${s}"><path d="M-6 0L-9 11M-2 1L-3 14M2 1L3 14M6 0L9 11" stroke="#8a4a35" stroke-width="5.400" fill="none"/><path d="M-6 0L-9 11M-2 1L-3 14M2 1L3 14M6 0L9 11" stroke="#e3a182" stroke-width="3.600" fill="none"/></g><ellipse cy="1" rx="8" ry="7.500"/><path d="${s==='R'?'M-7 0l-6 5':'M7 0l6 5'}" stroke="#8a4a35" stroke-width="5.400"/><path d="${s==='R'?'M-7 0l-6 5':'M7 0l6 5'}" stroke="#e3a182" stroke-width="3.600"/></g></g></g>`;
const d=document.createElement('div');d.style.cssText='width:260px;height:248px';d.setAttribute('aria-hidden','true');
d.innerHTML=`<svg viewBox="0 0 260 248" width="260" height="248" style="display:block;overflow:visible" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="132" cy="244" rx="46" ry="4" fill="#000" opacity=".6"/>
<g id="all"><g id="l1"><path d="M116 208v24" stroke="#77707c" stroke-width="16"/><path d="M116 208v24" stroke="#544d5b" stroke-width="13.500"/><path d="M96 243q0-10 14-11h13v11z" fill="#241d21" stroke="#8d8389" stroke-width="1.300"/><path d="M108 236h9" stroke="#e8b64c" stroke-width="3"/></g>
<g id="l2"><path d="M148 208v24" stroke="#77707c" stroke-width="16"/><path d="M148 208v24" stroke="#544d5b" stroke-width="13.500"/><path d="M168 243q0-10-14-11h-13v11z" fill="#241d21" stroke="#8d8389" stroke-width="1.300"/><path d="M147 236h9" stroke="#e8b64c" stroke-width="3"/></g>
<g id="tor"><path d="M96 196L82 232 104 222zM168 196L182 232 160 222z" fill="#22304f" stroke="#6d83b3" stroke-width="1.300"/><path d="M88 160Q132 146 176 160Q186 190 178 219Q132 230 86 219Q78 190 88 160z" fill="#2c3c61" stroke="#6d83b3" stroke-width="1.500"/><path d="M104 160h56l-20 62h-16z" fill="#f4efe6"/></g>
<g id="hd"><g transform="translate(62 2) scale(.225)"><image href="beet_head.webp" width="720" height="870"/>${strip('ey','beet_eyes.webp',154,352,280,126,8)}${strip('mo','beet_mouth.webp',154,540,312,190,6)}</g></g>
<g id="lap"><path d="M96 158Q92 190 128 224L108 226Q88 224 86 219Q78 190 88 160z" fill="#2c3c61"/><path d="M168 158Q172 190 134 224L156 226Q176 224 178 219Q186 190 176 160z" fill="#2c3c61"/><path d="M95 157Q92 190 129 225L108 196 114 190 100 182z" fill="#3e5488" stroke="#6d83b3" stroke-width="1.200"/><path d="M169 157Q172 190 133 225L156 196 150 190 164 182z" fill="#3e5488" stroke="#6d83b3" stroke-width="1.200"/><g fill="#e8b64c" stroke="#8a6117"><circle cx="112" cy="212" r="3"/><circle cx="152" cy="212" r="3"/></g></g>
${arm('L')}${arm('R')}</g></svg>`;
const q=i=>d.querySelector('#'+i),n={};['all','l1','l2','hd','ey','mo','aL','aR','fL','fR','oL','oR'].forEach(i=>n[i]=q(i));
const s={anger:1,stop:0,walk:0,dir:0,hop:0,no:0,ear:0,glad:0,talk:0},c={stop:0,walk:0,ear:0,yaw:0};let last=0,bl=0,nb=2,mi=0,mt=0,look=0,ev=0,mv=0;
const mix=(a,b,k)=>a+(b-a)*k,put=(e,v)=>{if(e._v!==v){e._v=v;e.setAttribute('transform',v)}},fr=(e,i,h)=>{if(e._i!==i){e._i=i;e.setAttribute('y',-i*h)}};
const step=(t,snap)=>{const dt=snap||Math.min(.06,t-last);last=t;const k=v=>1-Math.exp(-dt*v),st=t<s.stop,wk=t<s.walk,gl=t<s.glad&&!st,tk=t<s.talk;
 c.stop=mix(c.stop,st?1:0,k(st?20:7));c.walk=mix(c.walk,wk?1:0,k(14));c.ear=mix(c.ear,s.ear,k(6));c.yaw=mix(c.yaw,wk?s.dir:0,k(9));if(wk)look=t+.7;
 const w=c.walk,p=c.stop,e=c.ear,sw=Math.sin(t*21),hop=t<s.hop?Math.sin((s.hop-t)/.42*Math.PI):0,a=s.anger;
 put(n.all,`translate(0 ${(-hop*20-Math.abs(sw)*5*w).toFixed(1)}) rotate(${(c.yaw*5).toFixed(1)} 132 244)`);
 put(n.l1,`rotate(${(sw*26*w).toFixed(1)} 116 206)`);put(n.l2,`rotate(${(-sw*26*w).toFixed(1)} 148 206)`);
 const no=t<s.no?Math.sin(t*26)*7:0,sh=p*Math.sin(t*46)*1.6;
 put(n.hd,`translate(0 ${(-p*4+Math.sin(t*2.1)*.7).toFixed(1)}) rotate(${(Math.sin(t*1.1)*1.6+no+sh+e*8+c.yaw*3).toFixed(1)} 131 168)`);
 const B=Math.sin(t*2.4)*5,j=p*Math.sin(t*38)*4;
 put(n.aL,`translate(90 172) rotate(${mix(mix(16+sw*22*w,62,e),142+j,p).toFixed(1)})`);put(n.fL,`translate(0 25) rotate(${mix(mix(-14,112,e),16,p).toFixed(1)})`);
 put(n.aR,`translate(174 172) rotate(${mix(-18+sw*22*w,-142-j,p).toFixed(1)})`);put(n.fR,`translate(0 25) rotate(${mix(-62+B,-16,p).toFixed(1)})`);
 const open=mix(0,1,p);n.oL.style.opacity=n.oR.style.opacity=1;put(n.oL,`scale(${(.8+.3*open).toFixed(2)} ${(.55+.55*open).toFixed(2)})`);put(n.oR,`scale(.8 ${(.35+.75*open).toFixed(2)})`);
 /* глаза */
 if(t>nb){bl=t;nb=t+2+Math.random()*3.5}
 let ei=st?(a>=3?'wide':'glare'):gl?'soft':t<bl+.12?'blink':t<look&&a<2?(s.dir<0?'left':'right'):a<.7?'soft':a<1.5?'norm':a<2.5?'squint':'wide';fr(n.ey,EY.indexOf(ei),126);
 /* рот: открывается по ступеням, при голосе шевелится */
 if(t>mv){mv=t+.075;ev=Math.random()}
 const goal=tk?(st?(ev<.3?4:5):[3,4,4,5][ev*4|0]):st?5:gl?2:a<1.5?0:a<2.5?1:3,O=[0,0,0,1,2,3],I=[0,3,4,5];
 if(goal!==mi&&t>mt){mt=t+.035;const f=O[mi],g=O[goal];mi=f===g?goal:g===0&&f===1?goal:I[f+Math.sign(g-f)]}
 if(snap)mi=goal;fr(n.mo,mi,190)};
const calm=matchMedia('(prefers-reduced-motion:reduce)');let f=0;
const loop=ms=>{requestAnimationFrame(loop);if(!d.isConnected||document.hidden||++f%(calm.matches?12:2))return;step(ms/1000)};
step(performance.now()/1000,9);requestAnimationFrame(loop);window.Beet={cv:d,s,step};
}
