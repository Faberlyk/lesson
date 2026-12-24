"""«Брызги прибоя» для плеера, из данных прежнего урока splashes/. python3 tools/build_splashes.py
Две руки играют на одном стане, поэтому рука записана прямо в ноте: type="lh" или "rh"."""
import gzip,json,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent/'piano'
N='cdefgab'
def arp(r):return[r,r+2,r+4,r+7,r+9,r+11]
def run(r):return[r,r+1,r+2,r+2,r+3,r+4]
A=[5,3,1,1,3,5];S=[3,2,1,1,2,3]
B={1:dict(t=(7,3,'R'),b=arp(-9),ac=1,x='mf',p='se'),2:dict(m=run(5),cr=1),3:dict(t=(10,4,'R'),b=arp(-13),ac=1,p='s'),4:dict(t=(5,2,'L'),p='e'),
5:dict(t=(6,3,'R'),b=arp(-10),ac=1,p='se'),6:dict(m=run(4)),7:dict(t=(9,4,'R'),b=arp(-14),ac=1,p='s'),8:dict(t=(2,2,'L'),p='e'),
9:dict(t=(5,3,'R'),b=arp(-11),x='mp',p='se'),10:dict(m=run(3)),11:dict(t=(8,4,'R'),b=arp(-13),p='s'),12:dict(m=run(1),p='e'),
13:dict(t=(4,2,'R'),b=arp(-10),p='se'),14:dict(m=run(1),w='poco rit'),15:dict(t=(4,2,'R'),b=arp(-14),w='a tempo',p='s'),16:dict(m=arp(0),f=A,cr=1,p='e'),
30:dict(m=[1,2,3,3,2,1],f=[3,2,1,3,2,1],w='poco rit'),31:dict(t=(4,4,'R'),b=arp(-14),w='a tempo',p='s',tie=1),32:dict(t=(4,0,'R'),b=arp(0),f=[5,3,1,1,3,4],tc=1,tied=1),33:dict(last=1,tc=1,p='e')}
for n in range(17,30):B[n]=dict(B[n-16])
B[22]['cr']=1
fg={'R':[],'L':[]};o=[]
def note(d,h,dur,i,x=''):return f'<note xml:id="{i}" type="{"lh" if h=="L" else "rh"}" pname="{N[d%7]}" oct="{4+d//7}" {dur} {x}/>'
R6='<mRest/>'
for n in range(1,34):
    b=B[n];u=l=R6;c=''
    def beams(ds,fs,k):
        r=''
        for q in(0,3):
            h='R'if q else'L';r+='<beam>'+''.join(note(ds[q+i],h,'dur="8"',f'{k}{n}n{q+i}',f'stem.dir="{"up" if q else "down"}"')for i in range(3))+'</beam>';fg[h]+=fs[q:q+3]
        return r
    if'b'in b:l=beams(b['b'],b.get('f')or A,'b')
    if'm'in b:u=beams(b['m'],b.get('f')or S,'m')
    if't'in b:
        d,f,h=b['t'];u=note(d,h,'dur="2" dots="1"',f't{n}','artic="acc"'if b.get('ac')else'')
        if not b.get('tied'):fg[h].insert(len(fg[h])-(3 if'b'in b else 0),f)
    if b.get('last'):l=note(14,'L','dur="2" dots="1"','z33');fg['L'].append(2)
    if n==31:l+='<clef shape="G" line="2"/>'
    if'x'in b:c+=f'<dynam staff="1" tstamp="1">{b["x"]}</dynam>'
    if'w'in b:c+=f'<dir staff="1" tstamp="1" place="between"><rend fontstyle="normal">{b["w"]}</rend></dir>'
    if b.get('cr'):c+='<hairpin staff="1" form="cres" tstamp="3" tstamp2="0m+6"/>'
    if b.get('tie'):c+='<tie startid="#t31" endid="#t32"/>'
    if'p'in b:
        if b['p'][0]=='s':c+='<pedal staff="2" dir="down" tstamp="1"/>'
        if b['p'][-1]=='e':c+='<pedal staff="2" dir="up" tstamp="6.5"/>'
    o.append(f'<measure n="{n}" xml:id="mm{n}"{" right=\"end\"" if n==33 else ""}><staff n="1"><layer n="1">{u}</layer></staff><staff n="2"><layer n="1">{l}</layer></staff>{c}</measure>')
x='<?xml version="1.0" encoding="UTF-8"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef meter.count="6" meter.unit="8" midi.bpm="99"><staffGrp symbol="brace" bar.thru="true"><staffDef n="1" lines="5" clef.shape="G" clef.line="2"/><staffDef n="2" lines="5" clef.shape="F" clef.line="4"/></staffGrp></scoreDef><section>'+''.join(o)+'</section></score></mdiv></body></music></mei>'
(ROOT/'scores'/'aaron-splashes.mei.gz').write_bytes(gzip.compress(x.encode(),9,mtime=0))
p=ROOT/'library.json';L=json.loads(p.read_text())
e=dict(id='aaron-splashes',fg={h:' '.join(map(str,v))for h,v in fg.items()},c='М. Аарон',t='Брызги прибоя',a='аарон aaron splashes прибой',s='own',b=33,d=60,l=2)
old=p.read_text();new=json.dumps(e,ensure_ascii=False,separators=(',',':'))
if not any(q['id']==e['id'] for q in L):p.write_text(old.rstrip()[:-1].rstrip()+',\n'+new+']')
