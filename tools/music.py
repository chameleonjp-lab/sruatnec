"""Writes the music from arithmetic alone: no recording, no sample.

  python3 tools/music.py OUT_DIR [ffmpeg]

song     the song on the tombstone of Seikilos, 1st or 2nd century, the oldest
         complete composition known. Melody after the public domain score.
race     an own tune in 7/8 (3+2+2), the step of the kalamatianos.
victory  trumpets, then the song at full size.   dirge  the song in minor, alone.
"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, mix
from mix import RATE,spectrum,level,hall,wet,save
mix.setup(*sys.argv[1:3])
PI=np.pi;rng=np.random.default_rng(1883)
hz=lambda m:440*2**((m-69)/12)
def lyre(m,v=1,long=1.):
    # Gut strings over a tortoise shell: soft edge, short body, warm middle.
    f=hz(m)*(1+rng.normal(0,.0007));n=int((1.1+1.5*long)*RATE*min(1.5,(220/f)**.35+.25));t=np.arange(n)/RATE;x=np.zeros(n);spot=.21+rng.normal(0,.015)
    for k in range(1,18):
        g=f*k*np.sqrt(1+.00016*k*k)
        if g>9000:break
        x+=np.sin(PI*k*spot)/k**1.05*np.exp(-t*(1.5+.55*k+.05*k*k)*(f/220)**.45/long)*np.sin(2*PI*g*t+rng.uniform(0,.4))
    nail=rng.normal(size=n)*np.exp(-t/.004)*.16;x=x*np.minimum(1,t/.0018)+spectrum(nail,lambda f:1/(1+(f/2600)**2))
    x=spectrum(x,lambda f:1+.9*np.exp(-((f-310)/120)**2)+.5*np.exp(-((f-740)/200)**2));x[-600:]*=np.linspace(1,0,600);return x*v
def aulos(m,sec,v=1,glide=None,vib=1.):
    # A pipe with a double reed. Bright, nasal, never quite still.
    n=int((sec+.07)*RATE);t=np.arange(n)/RATE;f=np.full(n,hz(m))
    if glide is not None:f=f*2**((glide-m)/12*np.exp(-t/.028))
    drift=np.interp(t,np.arange(0,sec+.3,.11),rng.normal(0,.0022,len(np.arange(0,sec+.3,.11))))
    f=f*(1+drift+.0065*vib*np.clip((t-.22)/.35,0,1)*np.sin(2*PI*5.3*t+rng.uniform(0,6))-.012*np.exp(-t/.03))
    p=2*PI*np.cumsum(f)/RATE;x=np.zeros(n);f0=hz(m)
    for k in range(1,22):
        g=f0*k
        if g>8000:break
        a=k**-.55*(.16+np.exp(-((g-1050)/480)**2)+.55*np.exp(-((g-2700)/650)**2)+.55*np.exp(-((g-430)/260)**2));x+=a*np.sin(k*p+k*.4)
    air=spectrum(rng.normal(size=n),lambda f:np.exp(-((f-1800)/1300)**2))*.25
    e=np.minimum(1,t/.035)*np.clip((sec+.06-t)/.075,0,1);return (x*(1+.05*np.sin(2*PI*5.3*t))+air)*e*v*.42
def trumpet(m,sec,v=1):
    n=int((sec+.12)*RATE);t=np.arange(n)/RATE;e=np.minimum(1,t/.045)*np.clip((sec+.1-t)/.12,0,1)*(.8+.35*np.exp(-t/.12))
    f=hz(m)*(1-.018*np.exp(-t/.025)+.004*np.clip(t-.3,0,1)*np.sin(2*PI*5.6*t));p=2*PI*np.cumsum(f)/RATE;x=np.zeros(n)
    for k in range(1,20):
        if hz(m)*k>9000:break
        x+=np.sin(k*p)*k**-.25*e**(1+.28*k)*np.exp(-((hz(m)*k-1250)/1500)**2)
    return x*v*.3
def drum(v=1,kind='dum'):
    n=int(.62*RATE);t=np.arange(n)/RATE;x=np.zeros(n)
    if kind=='dum':
        for r,a,d in [(1,1,.17),(1.59,.62,.1),(2.14,.45,.07),(2.65,.3,.05),(3.5,.22,.03)]:
            f=118*r*(1+.16*np.exp(-t/.025));x+=a*np.sin(2*PI*np.cumsum(f)/RATE)*np.exp(-t/d)
        x+=spectrum(rng.normal(size=n),lambda f:1/(1+(f/1100)**2))*np.exp(-t/.018)*.9
    else:
        for r,a,d in [(1,.5,.05),(1.52,.6,.035),(2.4,.5,.022)]:x+=a*np.sin(2*PI*395*r*t)*np.exp(-t/d)
        x+=spectrum(rng.normal(size=n),lambda f:np.exp(-((f-2900)/1700)**2))*np.exp(-t/.013)*1.4
    return x*np.minimum(1,t/.0016)*v
def zil(v=1):
    n=int(.9*RATE);t=np.arange(n)/RATE;return sum(np.sin(2*PI*f*t+i)*np.exp(-t/d) for i,(f,d) in enumerate([(3140,.24),(4310,.2),(5230,.15),(6870,.1),(8150,.07)]))*v*.22*np.minimum(1,t/.001)
class Score:
    def __init__(self,sec,loop):self.n=int(round(sec*RATE));self.loop=loop;self.dry=np.zeros(self.n);self.sec=sec
    def put(self,x,at,gain=1.):
        i=int(round(at*RATE)) if self.loop else max(0,int(round(at*RATE)))
        if self.loop:np.add.at(self.dry,(np.arange(len(x))+i)%self.n,x*gain)
        elif i<self.n:m=min(len(x),self.n-i);self.dry[i:i+m]+=x[:m]*gain
    def done(self,name,room=.3,rms=.14,kbps=64,tail=1.5):
        x=wet(self.dry,hall(31,1.6,.42,3400),room,tail=False,wrap=self.loop)
        # Little below 110 Hz reaches anybody and it only eats the level.
        x=level(spectrum(x,lambda f:(f/75)**2/(1+(f/75)**2),self.loop),.9,rms)
        if self.loop:e=int(.25*RATE);x=np.concatenate([x[-e:],x,x[:e]])
        else:e=int(tail*RATE);x[-e:]*=np.linspace(1,0,e)**1.5
        save(name,x,kbps)
human=lambda s=.006:rng.normal(0,s)
# Midi number and eighths. Eight bars of six.
SONG=[[(69,1),(76,2),(76,3)],[(73,1),(74,1),(76,1),(74,3)],[(73,2),(74,1),(76,1),(74,1),(73,1)],[(71,1),(69,2),(71,1),(67,2)],[(69,1),(73,1),(76,1),(74,1),(73,1),(74,1)],[(73,1),(69,2),(71,1),(67,2)],[(69,1),(73,1),(71,1),(74,1),(76,1),(73,1)],[(69,1),(69,2),(69,1),(66,1),(64,1)]]
# Open fifths under each bar, as the strings of the lyre allow.
UNDER=[(45,52),(50,57),(45,52),(43,50),(45,52),(43,50),(45,52),(50,57)]
def song(name='song',e=.292):
    s=Score(e*48*3,True)
    for turn in range(3):
        at=turn*48*e
        for b,(bar,(lo,hi)) in enumerate(zip(SONG,UNDER)):
            t=at+b*6*e;pos=0;prev=None
            for m,d in bar:
                w=t+pos*e+human();accent=1 if pos in(0,3) else .8
                if turn!=1:s.put(lyre(m,.62*accent),w)
                if turn==2 and d>1:s.put(lyre(m-12,.25),w+.012)
                if turn>0:s.put(aulos(m,d*e*.96,.34 if turn==1 else .22,prev),w)
                prev=m;pos+=d
            s.put(lyre(lo,.5,1.3),t+human());s.put(lyre(hi,.36,1.2),t+3*e+human())
            if turn==1:
                for k,m in enumerate([lo+12,hi+12,lo+24,hi+12,lo+12,hi+12]):s.put(lyre(m,.2),t+k*e+human())
            if turn==2:
                for k,m in enumerate([lo+12,hi+12,lo+24]):s.put(lyre(m,.16),t+(k*2)*e+human())
            if turn>0:
                s.put(drum(.34),t+human());s.put(drum(.16,'tek'),t+3*e+human());s.put(drum(.09,'tek'),t+5*e+human())
                if turn==2:s.put(zil(.1),t+3*e)
        # The second pipe holds one note.
        if turn>0:s.put(aulos(57,24*e,.06,vib=.3),at);s.put(aulos(57,24*e-.1,.06,vib=.3),at+24*e)
    s.done(name,.34);return s.sec
H=[0,1,4,5,7,8,10] # D, E flat, F sharp, G, A, B flat, C
note=lambda d:62+12*(d//7)+H[d%7]
A=[[(4,3),(5,1),(4,1),(3,1),(4,1)],[(4,3),(3,1),(2,1),(1,1),(2,1)],[(3,3),(4,1),(3,1),(2,1),(1,1)],[(2,3),(1,2),(0,2)],[(4,2),(5,1),(4,1),(5,1),(6,1),(5,1)],[(7,3),(6,1),(5,1),(4,2)],[(5,2),(4,1),(3,1),(4,1),(2,1),(3,1)],[(1,3),(0,4)]]
B=[[(7,3),(8,1),(7,1),(6,1),(7,1)],[(8,3),(7,2),(6,2)],[(7,2),(6,1),(5,1),(6,1),(5,1),(4,1)],[(4,3),(4,1),(5,1),(4,2)],[(5,2),(5,1),(6,1),(5,1),(4,1),(3,1)],[(4,2),(4,1),(5,1),(4,1),(3,1),(2,1)],[(3,2),(4,1),(3,1),(2,1),(1,1),(2,1)],[(0,3),(0,2),(0,2)]]
RA=[0,0,1,0,0,3,1,0];RB=[0,1,3,0,3,0,1,0]
def race(e=.137):
    s=Score(e*7*32,True)
    for p,(tune,roots) in enumerate([(A,RA),(A,RA),(B,RB),(B,RB)]):
        for b,(bar,root) in enumerate(zip(tune,roots)):
            t=(p*8+b)*7*e;pos=0;prev=None;lo=note(root)-24;hi=note(root+4)-24
            for d,l in bar:
                w=t+pos*e+human(.003);m=note(d)
                s.put(lyre(m,.6 if pos in(0,3,5) else .46,.6),w)
                if l>1:s.put(lyre(m,.3,.5),w+e*(l-1)) # the string is struck again
                if p%2:s.put(aulos(m,l*e*.92,.27,prev),w)
                if p==3:s.put(aulos(m-12 if d>4 else m+0,l*e*.9,.1),w+.01)
                prev=m;pos+=l
            for k,(m,v) in {0:(lo,.62),3:(hi,.44),5:(lo+12,.44)}.items():s.put(lyre(m,v,.7),t+k*e+human(.003))
            for k in (1,2,4,6):s.put(lyre(hi+12,.15,.35),t+k*e)
            s.put(drum(.62),t);s.put(drum(.4,'tek'),t+3*e+human(.003));s.put(drum(.42,'tek' if b%2 else 'dum'),t+5*e+human(.003))
            for k in (1,2,4,6):s.put(drum(.12+.06*(k==2),'tek'),t+k*e+human(.003))
            if p>1:s.put(zil(.17),t+3*e);s.put(zil(.14),t+5*e)
            if b==7:
                for k in range(5):s.put(drum(.2+.07*k,'tek'),t+(4.5+k*.5)*e)
    s.done('race',.2,.15);return s.sec
def victory():
    e=.2;s=Score(15.6,False)
    for at,m,l in [(0,57,.7),(.8,57,.3),(1.2,64,.7),(2,69,1.6)]:
        for up,v in [(0,.6),(7,.35),(12,.3)]:s.put(trumpet(m+up,l*.8,v),at*.8+human())
        s.put(drum(.8),at*.8)
    for k in range(12):s.put(drum(.12+.04*k,'tek'),1.75+k*.1)
    t=3.05
    for b,(bar,(lo,hi)) in enumerate(zip(SONG,UNDER)):
        pos=0;prev=None
        for m,d in bar:
            w=t+pos*e+human();s.put(lyre(m,.55),w);s.put(lyre(m+12,.25),w);s.put(aulos(m,d*e*.95,.26,prev),w)
            if b in(0,1,4,7):s.put(trumpet(m,d*e*.85,.24),w)
            prev=m;pos+=d
        s.put(lyre(lo,.6),t);s.put(lyre(hi,.42),t+3*e);s.put(drum(.62),t);s.put(drum(.34,'tek'),t+3*e);s.put(drum(.2,'tek'),t+5*e);s.put(zil(.2),t);s.put(zil(.13),t+3*e);t+=6*e
    for m in (50,57,62,66,69,74):s.put(lyre(m,.5,1.6),t+.03*(m-50)/6)
    for m in (62,69,74):s.put(trumpet(m,1.3,.3),t)
    s.put(drum(.9),t);s.put(zil(.3),t);s.done('victory',.4,.15,tail=1.6)
def dirge():
    # Third, sixth and seventh are lowered. "While you live, shine."
    e=.47;s=Score(18.5,False);low={73:72,71:70,66:65,76:76}
    t=.15
    for b,(bar,(lo,hi)) in enumerate(zip([SONG[0],SONG[1],SONG[2],SONG[3],SONG[7]],[(45,52),(50,57),(45,52),(43,50),(45,52)])):
        pos=0;prev=None
        for m,d in bar:
            w=t+pos*e+human(.02);m=low.get(m,m);s.put(lyre(m,.5,1.3),w)
            if b>=2:s.put(aulos(m-12,d*e*1.02,.2,prev and prev-12),w)
            prev=m;pos+=d
        s.put(lyre(lo,.5,1.8),t);s.put(lyre(hi,.3,1.6),t+3*e)
        s.put(aulos(45,6*e,.05,vib=.3),t);t+=6*e*(1.02+.03*b)
    s.put(lyre(45,.5,2),t);s.put(lyre(57,.35,2),t+.5);s.put(lyre(64,.25,2),t+1.05);s.done('dirge',.55,.12,tail=3)
print('loops',{'song':round(song(),4),'race':round(race(),4)});victory();dirge()
