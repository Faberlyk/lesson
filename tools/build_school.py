"""Детские пьесы классиков, набранные вручную для этого сайта. python3 tools/build_school.py
Запись: длительность (4, 8., t = триоль восьмыми) действует до следующей; нота = буква, знак, октава (b = си); + аккорд, ~ лига, r пауза, s пустое место.
Знаки при ключе подставляются сами, случайные действуют до конца такта, как в нотах."""
import gzip,json,re,pathlib
from fractions import Fraction as F
ROOT=pathlib.Path(__file__).resolve().parent.parent/'piano'
A5='4 a5 16 g5 f5 e5 d5';BL='8 d2 d3 d2 d3';TR='16 f4 g4 8 a4 g4 f4';TL='16 f3 g3 8 a3 g3 f3';E4='8 e2 e3 e2 e3'
MM=['8 f5 a5 4 c5 c5 | 8 d5 f5 4 b4 b4 | 8 a4 c5 4 f4 e4 | 2 e4 4 f4']
def rep(s,n):return ' | '.join([s]*n)
VR='4 c5 g4 | 8 e4 16 e4 f4 4 g4 | 16 c5 b4 c5 d5 c5 b4 c5 d5 | 16 c5 b4 c5 d5 4 c5 | 8 c5 16 c5 d5 8 b4 16 b4 c5 | 8 a4 16 a4 b4 4 g4 | 8 f4 16 f4 g4 8 e4 16 e4 f4 | 8 d4 16 d4 e4 4 c4 | '+rep('16 c4 d4 e4 f4 8 g4 g4 | 16 c4 d4 e4 f4 4 g4',2)+' | 8 a4 16 a4 c5 8 b4 16 b4 d5 | 4 c5 c5'
VL='4 c4+e4 c4+e4 | c4 c4+e4 | c4+e4 c4+e4 | c4+e4 c4+e4 | c4 b3 | a3 g3 | f3 e3 | d3 c3 | '+rep('4 c3+g3 c3+g3',4)+' | f3 g3 | c4 c4+e4'
S1='8. g4+b4 16 g4+c5 8 g4+d5 r';S2='8 g4+e5 r g4+d5 r';S3='8 f4+c5 r g4+b4 r | 8 f4+a4 r g4 r';S4='8 e5+g5 r d5+f5 r | 8 c#5+e5 r d5 r'
Z1='8. g3 16 a3 8 b3 r';Z2='8 c4 r b3 r';Z3='8 a3 r g3 r | 8 d3+c4 r g3+b3 r';Z4='8 c#4 r d4 r | 8 a3+g4 r d4+f4 r'
FA='8 g4 a4 b4 c5 | 4. d5 8 d5 | 8 c5 d5 e5 c5 | 4. d5 8 d5 | 8 c5 d5 e5 c5 | 8 d5 16 e5 d5 8 c5 b4 | 4.. a4 16 g4'
FU='8 b3 c4 d4 c4 | 2 b3 | 4 e4 c4 | 4 b3 s | 4 e4 c4 | 4 b3 s';FL='2 g3~ | 4 g3 g3~ | 2 g3~ | 4 g3 g3~ | 2 g3~ | 4 g3 g3'
def up(s):return ' | '.join('8 r 4. '+x for x in s.split())
def low(s):return ' | '.join('2 '+x for x in s.split())
def late(s):return ' | '.join('4 r '+x for x in s.split())
P=[
dict(id='telemann-piece-c',c='Телеман',t='Пьеса до мажор',a='telemann телеманн',m=4,k=0,bpm=126,pu=2,
 R='4 c5 e5 | d5 g4 8 d5 e5 f5 d5 | 4 e5 c5 2 g5 | 2 f5 8 e5 d5 e5 f5 | 4 e5 d5 c5 e5 | d5 g4 8 d5 e5 f5 d5 | 4 e5 c5 2 f5 | 2 e5 8 d5 c5 d5 e5 | 2 c5',
 L='4 e3 c3 | 2 g3 b2 | 2 c3 4 e3 c4 | d3 b3 c4 c3 | 2 g3 4 e3 c3 | 2 g3 b2 | 2 c3 4 a3 c4 | g3 c4 g3 b3 | 2 c3'),
dict(id='mozart-minuet-f',c='Моцарт',t='Менуэт фа мажор, K. 2',a='mozart minuet детский',m=3,k=-1,bpm=112,
 R=MM[0]+' | 8 c4 e4 4 g4 g4 | 8 c4 f4 4 a4 a4 | t c4 e4 g4 4 b4 a4 | 2 a4 4 g4 | 8 c5 eb5 4 a4 a4 | 8 b4 d5 4 g4 g4 | 8 a4 c5 4 f#4 f4 | 2 f#4 4 g4 | 8 b4 d5 4 g4 g4 | 8 a4 c5 4 f4 f4 | 8 g4 b4 4 e4 e4 | 2 e4 4 f4 | '+MM[0]+' | '+MM[0],
 L='2 f3 4 a3 | 2 b3 4 b3 | 2 c4 4 c3 | f3 c3 f2 | 2. c3 | 2. c3 | 4 c3 e3 f3 | c4 g3 c3 | 2. f#3 | 2. g3 | 4 c4 d4 d3 | g3 d3 g2 | 2. e3 | 2. f3 | 4 b3 c4 c3 | f3 c3 f2 | 2. a3 | 2. b3 | 2 c4 4 c3 | 2. d3 | 2. a3 | 2. b3 | 2 c4 4 c3 | f3 c3 f2'),
dict(id='purcell-aria-dm',c='Пёрселл',t='Ария ре минор',a='purcell перселл aria',m=3,k=-1,bpm=84,
 R='4 d5 8 c#5 d5 4 a4 | a5 8 g5 a5 4 e5 | f5 8 e5 f5 4 d5 | 2 e5 4 a4 | d5 8 c#5 d5 4 a4 | a5 8 g5 a5 4 e5 | f5 8 e5 f5 4 c#5 | 2. d5 | 4 a4 8 g4 a4 4 f4 | c5 8 b4 c5 4 a4 | f5 8 e5 f5 4 d5 | 2 g5 4 a5 | b5 8 a5 b5 4 e5 | a5 8 g5 a5 4 d5 | e5 8 d5 e5 4 c#5 | 2. d5',
 L='4 d3 a3 d4 | c#4 bn3 a3 | d4 c4 b3 | a3 c#4 g3 | f3 e3 d3 | c#3 bn2 a2 | d3 g2 a2 | d3 a2 d2 | f2 c3 f3 | e3 c3 f3 | d3 a3 d4 | b3 d4 a3 | 2 g3 4 c4 | 2 f3 4 b3 | g3 a3 a2 | d3 a2 d2'),
dict(id='bach-musette-d',c='Бах',t='Волынка, ре мажор, BWV Anh. 126',a='bach musette тетрадь анны магдалены волынка мюзет',m=2,k=2,bpm=84,
 R=' | '.join([A5,A5,TR,'8 e4 a4 f4 d4',A5,A5,TR,'8 e4 a4 4 d4','16 c5 d5 8 e5 16 c5 d5 8 e5','8 a5 e5 4 e5','8 a5 e5 a5 e5','16 d5 c5 b4 a4 8 b4 e4','8 e5 d#5 e4 dn5~','8 d5 c5 a5 g#5','8 e5 d#5 e4 dn5~','8 d5 c5 a5 g#5','16 e5 d#5 c5 d5 e5 d5 c5 d5','8 e5 g#4 a4 d5','16 c5 d5 8 e5 a4 d4','16 c4 d4 8 e4 4 a3',A5,A5,TR,'8 e4 a4 f4 d4',A5,A5,TR,'8 e4 a4 4 d4']),
 L=' | '.join([BL,BL,TL,'8 e3 a3 f3 d3',BL,BL,TL,'8 e3 a3 4 d3',rep('8 a2 a3 a2 a3',3),'8 a2 a3 e2 e3',rep(E4,5),'8 e2 e3 c3 d3','4 e3 8 a2 d3','16 c3 d3 8 e3 4 a2',BL,BL,TL,'8 e3 a3 f3 d3',BL,BL,TL,'8 e3 a3 4 d3'])),
dict(id='krieger-bourree-am',c='Кригер',t='Бурре ля минор',a='krieger bourree',m=4,k=0,bpm=132,pu=1,
 R='8 e5 d5 | 4 c5 a4 d5 f5 | e5 8 d5 c5 4 b4 8 e5 d5 | 4 c5 8 b4 a4 4. g#4 8 a4 | 2. a4 8 c5 b4 | 4 c5 8 d5 e5 4 f5 8 b4 a4 | 4 b4 8 c5 d5 4 e5 8 a4 g4 | 4 a4 8 d5 c5 4. b4 8 c5 | 2. c5 8 e5 d5 | 4 c5 a4 d5 f5 | e5 8 d5 c5 4 b4 8 e5 d5 | 4 c5 8 b4 a4 4. g#4 8 a4 | 2. a4',
 L='4 r | r 8 a3 g3 4 f3 d3 | e3 f#3 g#3 e3 | a3 d4 e4 e3 | 2 a3 4 a2 8 a3 g#3 | 4 a3 8 f3 e3 4 d3 8 g3 f#3 | 4 g3 8 e3 d3 4 c3 8 f3 e3 | 4 f3 d3 g3 g2 | c3 8 c4 b3 4 a3 g#3 | a3 8 a3 g3 4 f3 d3 | e3 f#3 g#3 e3 | a3 d4 e4 e3 | 2 a3 4 a2'),
dict(id='lmozart-minuet-dm',c='Леопольд Моцарт',t='Менуэт ре минор',a='leopold mozart minuet нотная тетрадь наннерль',m=3,k=-1,bpm=116,
 R='4 d5 8 d5 e5 f5 d5 | 4 e5 a4 a4 | e5 8 e5 f5 g5 e5 | 4 f5 8 e5 f5 4 d5 | 2. r | 8 g5 f5 e5 f5 4 g5 | 2. r | 8 f5 e5 d5 e5 4 f5 | 2. r | 8 a4 c#5 e5 g5 f5 e5 | 4 f5 d5 c#5 | 2. d5 | 4 c5 c5 c5 | c5 8 d5 eb5 4 d5 | c5 8 c5 b4 a4 c5 | 4 b4 8 a4 b4 4 g4 | g5 8 e5 f5 4 g5 | g5 8 a5 b5 4 a5 | e5 8 g5 f5 e5 d5 | 4 c#5 8 bn4 c5 4 a4 | 2. r | 8 g5 f5 e5 f5 4 g5 | 2. r | 8 f5 e5 d5 e5 4 f5 | 2. r | 8 a4 c#5 e5 g5 f5 e5 | 4 f5 d5 c#5 | 2. d5',
 L='2. d4 | c#4 | a3 | 4 d4 a3 d3 | b3 b3 b3 | 2. r | 4 a3 a3 a3 | 2. r | 4 g3 g3 g3 | 2. r | 4 d3 a3 a3 | d4 a3 d3 | 2 f3 4 e3 | 2 f3 4 b3 | a3 g3 f#3 | g3 d3 g3 | 2. c#4 | a3 | g3 | 4 a3 e3 a2 | b3 b3 b3 | 2. r | 4 a3 a3 a3 | 2. r | 4 g3 g3 g3 | 2. r | 4 d3 a3 a3 | d4 a3 d3'),
dict(id='lmozart-bourlesque',c='Леопольд Моцарт',t='Волынка, бурлеска',a='leopold mozart burleske bourlesque волынка',m=2,k=0,bpm=92,
 R=VR+' | 8 eb5 16 c5 g4 8 e5 16 c5 g4 | 8 eb5 16 c5 g4 4 e5 | 8 f#5 16 c5 a4 8 f5 16 c5 a4 | 8 f#5 16 c5 a4 4 f5 | 8 g5 16 d5 b4 8 g5 16 d5 b4 | 8 g5 16 d5 b4 4 g5 | g5 d5 | 8 b4 16 b4 c5 4 d5 | 16 g5 f#5 g5 a5 g5 f5 g5 a5 | 16 g5 f#5 g5 a5 4 g5 | 8 g5 16 g5 a5 8 f#5 16 f5 g5 | 8 e5 16 e5 f#5 4 d5 | 8 c5 16 c5 d5 8 b4 16 b4 c5 | 8 a4 16 a4 b4 4 g4 | '+VR,
 L=VL+' | '+rep('4 c4+eb4 c4+e4',2)+' | '+rep('4 a3+c4 a3+c4',2)+' | '+rep('4 g3+b3 g3+b3',6)+' | g4 f#4 | e4 d4 | c4 b3 | a3 g3 | '+VL),
dict(id='schumann-soldiers-march',c='Шуман',t='Солдатский марш, ор. 68 № 2',a='schumann soldatenmarsch альбом для юношества марш',m=2,k=1,bpm=108,
 R=' | '.join([S1,S2,S3,S1,S2,S4,S1,S2,S3,S1,S2,S4,'8. d4 16 e4 4 f4','4 e4 d4','8 f4+e5 r g4+d5 r','8 a4+c5 r g4+b4 r','8. d4+f4+a4 16 e4 4 f4','4 e4 d4','8 a4+c5 r g4+b4 r','8 f4+a4 r g4+b4 r',S1,S2,S3,'8. c4 16 d4 4 e4','4 d4 c4','4 d4 8 a4+d5+f5 r','8 b4+d5+g5 r 4 r']),
 L=' | '.join([Z1,Z2,Z3,Z1,Z2,Z4,Z1,Z2,Z3,Z1,Z2,Z4,'8. d3 16 e3 4 f3','4 e3 d3',Z2,'8 f3+d4 r g3+d4 r','8. d3 16 e3 4 f3','4 e3 d3','8 f3+d4 r g3+d4 r','8 d3+d4 r g3+d4 r',Z1,Z2,Z3,'8. c3 16 d3 4 e3','4 d3 c3','4 d3 8 d4 r','8 g3 r 4 r'])),
dict(id='tchaikovsky-sick-doll',c='Чайковский',t='Болезнь куклы, ор. 39 № 6',a='tchaikovsky the sick doll детский альбом',m=2,k=-2,bpm=66,
 R=late('g5 f#5 d5 d5 g5 f#5 d5 d5')+' | '+low('b4+d5 a4 b4+d5 a4 e4 d4 g4 f#4')+' | '+late('g5 f#5 d5 d5 b5 a5 d5 d5 g5 e5 d5 c5 b4 f#4+a4 b3+g4 c4+f#4 b3+g4 c4+f#4 b3+g4 c4+g4 d4+g4 e4+g4 d4+g4 c4+g4 b3+g4~')+' | 2 b3+g4',
 R2='@8 | '+up('g4 d4 g4 d4 a3 a3 c4 d4')+' | @26',
 L=low('g3 a3 b3 a3 g3 a3 b3 a3')+' | '+late('g3 f#3 en3 d3+f#3 c3+g3 d3+f#3 e3+g3 d3+a3')+' | '+low('g3 a3 b3 a3 g3 a3 b3 bn3 c4 c#4 d4 e4 d4 d3 g2 e3 g2 e3 g2 g2 g2 g2 g2 g2 g2~ g2'),
 L2=up('b3+d4 c4+d4 d4+g4 c4+d4 b3+d4 c4+d4 d4+g4 c4+d4')+' | @8 | '+up('b3+d4 c4+d4 d4+g4 d4+f#4 d4+g4 d4+f#4 d4+g4 d4+g4 e4+g4 g4+b4 g4+b4 g4+a4 g4 c4 d3 a3 d3 a3 d3 e3 f3 g3 f3 e3 d3~')+' | 2 d3'),
dict(id='tchaikovsky-french-song',c='Чайковский',t='Старинная французская песенка, ор. 39 № 16',a='tchaikovsky old french song детский альбом',m=2,k=-2,bpm=72,pu=F(1,2),
 R='8 d4 | '+FA+' | 4. g4 8 d4 | '+FA+' | 2 g4 | 4 g4 8 g4 a4 | 4. b4 8 b4 | 4 c5 c5 | 4. a4 8 a4 | 4. d5 8 d5 | 8 e5 16 f5 e5 8 d5 c5 | 4 b4 8 a4 g4 | 4. f#4+a4 8 d4 | '+FA+' | 2 g4',
 R2='@31 | 4 e4 d4 | 2 b3',
 L='8 r | '+FL+' | 4 f#3 d3 | 4 g3+b3 g2 | '+FL+' | 4 f#3 d3 | 2 g3 | 8 c3 g3 c4 e4 | 8 g2 g3 b3 d4 | 8 c3 g3 c4 e4 | 8 d3 a3 c4 f#4 | 8 g3+b3 d4 g4 r | 2 c4+e4+g4 | 4 d4+g4 r | 4 d4 d3 | '+FL+' | 4 c3 d3 | 2 g2',
 L2='@1 | '+FU+' | 2 c4 | @1 | '+FU+' | 2 c4 | 2 b3 | @8 | '+FU+' | 4 g3 f#3 | 2 d3'),
]
def bars(s):
    """[[(длительность, точки, триоль, ноты, лига)]], длительность помнится через тактовую черту"""
    out=[];d=None
    for b in s.split('|'):
        b=b.strip()
        if b.startswith('@'):out+=[None]*int(b[1:]);continue
        x=[]
        for w in b.split():
            if re.fullmatch(r'(\d+)(\.*)|t',w):d=w;continue
            q=d.rstrip('.');dur=8 if d=='t' else int(q);dots=0 if d=='t' else len(d)-len(q)
            x.append((dur,dots,d=='t',w.rstrip('~'),w.endswith('~')))
        out.append(x)
    return out
def ln(e):return F(4,e[0])*{0:1,1:F(3,2),2:F(7,4)}[e[1]]*(F(2,3) if e[2] else 1)
def mei(p):
    m,k=p['m'],p['k'];sh='fcgdaeb'[:k] if k>0 else '';fl='beadgcf'[:-k] if k<0 else '';ids=[0]
    V={v:bars(p[v]) for v in('R','R2','L','L2') if v in p};N=len(V['R']);ties=[]
    for v,x in V.items():assert len(x)==N,(p['id'],v,len(x),N)
    # знаки действуют в такте на весь нотный стан, поэтому идём по времени через оба голоса
    txt={}
    for h in('R','L'):
        for i in range(N):
            size=p['pu'] if i==0 and 'pu' in p else m;ev=[]
            for v in(h,h+'2'):
                if v not in V or V[v][i] is None:continue
                t=F(0)
                for j,e in enumerate(V[v][i]):ev.append((t,v,j,e));t+=ln(e)
                if i==N-1 and 'pu' in p and t<size:assert t==size-p['pu'],(p['id'],v,i,t)
                else:assert t==size,(p['id'],v,i,str(t))
            st={}
            for t,v,j,e in sorted(ev,key=lambda x:(x[0],x[1])):
                ns=[]
                if e[3] not in'rs':
                    for w in e[3].split('+'):
                        g=re.fullmatch(r'([a-g])([#bn]?)(\d)',w);assert g,(p['id'],w);n,a,o=g.groups()
                        key='s' if n in sh else 'f' if n in fl else 'n';cur=st.get(n+o,key);want={'#':'s','b':'f','n':'n'}[a] if a else cur
                        if want!=cur:at=f' accid="{want}"'
                        else:at=f' accid.ges="{want}"' if want!='n' else ''
                        st[n+o]=want;ids[0]+=1;ns.append((f'n{ids[0]}',f'pname="{n}" oct="{o}"{at}',n+o+want))
                txt[v,i,j]=ns
    for v,x in V.items():
        seq=[(i,j) for i,b in enumerate(x) if b for j in range(len(b))]
        for q,(i,j) in enumerate(seq):
            if x[i][j][4]:
                nx=txt[(v,)+seq[q+1]]
                for a in txt[v,i,j]:
                    z=[c for c in nx if c[2]==a[2]];assert z,(p['id'],v,i+1,a);ties.append((i,a[0],z[0][0]))
    def layer(v,i,n):
        b=V[v][i]
        if b is None:return''
        stem=f' stem.dir="{"up" if n==1 else "down"}"' if V.get(v[0]+'2') and V[v[0]+'2'][i] else ''
        s='';g=[];gb=None;t=F(0);tup=False
        def put():
            nonlocal s,g,tup
            if not g:return
            y=''.join(g);y=f'<beam>{y}</beam>' if len(g)>1 else y
            s+=f'<tuplet num="3" numbase="2">{y}</tuplet>' if tup else y;g=[]
        for j,e in enumerate(b):
            d=f'dur="{e[0]}"'+(f' dots="{e[1]}"' if e[1] else '');ns=txt[v,i,j]
            if e[3]=='r' and ln(e)==m:x='<mRest/>'
            elif e[3]=='r':x=f'<rest {d}/>'
            elif e[3]=='s':x=f'<space {d}/>'
            elif len(ns)>1:x=f'<chord {d}{stem}>'+''.join(f'<note xml:id="{a}" {b_}/>' for a,b_,_ in ns)+'</chord>'
            else:x=f'<note xml:id="{ns[0][0]}" {d}{stem} {ns[0][1]}/>'
            if e[0]>=8 and ns:
                if int(t)!=gb or tup!=e[2]:put()
                g.append(x);tup=e[2]
            else:put();s+=x
            gb=int(t);t+=ln(e)
        put();return f'<layer n="{n}">{s}</layer>'
    M=''
    for i in range(N):
        n=i if 'pu' in p else i+1
        M+=f'<measure n="{n}"'+(' metcon="false"' if n==0 else '')+(' right="end"' if i==N-1 else '')+'>'
        for k_,h in enumerate('RL'):
            M+=f'<staff n="{k_+1}">'+(layer('L2',i,1)+layer('L',i,2) if h=='L' and V.get('L2') and V['L2'][i] else layer(h,i,1)+(layer(h+'2',i,2) if h+'2' in V else ''))+'</staff>'
        M+=''.join(f'<tie startid="#{a}" endid="#{z}"/>' for q,a,z in ties if q==i)+'</measure>'
    ks=f'{abs(k)}{"s" if k>0 else "f"}' if k else '0'
    return('<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score>'
     f'<scoreDef meter.count="{m}" meter.unit="4" keysig="{ks}" midi.bpm="{p["bpm"]}"><staffGrp symbol="brace" bar.thru="true"><staffDef n="1" lines="5" clef.shape="G" clef.line="2"/><staffDef n="2" lines="5" clef.shape="F" clef.line="4"/></staffGrp></scoreDef><section>{M}</section></score></mdiv></body></music></mei>'),N
# на сайте пока эти пять, остальные набраны про запас
ON={'tchaikovsky-french-song':2,'tchaikovsky-sick-doll':1,'bach-musette-d':2,'schumann-soldiers-march':2,'lmozart-bourlesque':2}
if __name__=='__main__':
    for p in P:
        if p['id'] not in ON:continue
        x,N=mei(p);(ROOT/'scores'/(p['id']+'.mei.gz')).write_bytes(gzip.compress(x.encode(),9,mtime=0));sec=(sum(ln(e) for b in bars(p['R']) for e in b))*60/p['bpm'];print(json.dumps(dict(id=p['id'],c=p['c'],t=p['t'],a=p['a'],s='own',b=N,d=round(float(sec)),l=ON[p['id']]),ensure_ascii=False,separators=(',',':')))
