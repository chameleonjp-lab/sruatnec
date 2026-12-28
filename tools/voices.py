"""Writes every human voice of the game: the narrator, the King, the losers and
the public. Text to speech with Kokoro-82M (Apache-2.0); no recording of a
person is used. Phonemes are kept in voices.json, so nothing else is needed.

  python3 tools/voices.py MODEL.onnx VOICES_DIR OUT_DIR [ffmpeg]

MODEL.onnx   the 32-bit export of hexgrad/Kokoro-82M v1.0
VOICES_DIR   its voice packs, one 510 x 256 float32 file per voice (.bin)
"""
import json,os,sys
import numpy as np, onnxruntime as ort
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mix
from mix import RATE,spectrum,level,hall,wet,save
HERE=os.path.dirname(os.path.abspath(__file__));BOOK=json.load(open(os.path.join(HERE,'voices.json')))
MODEL,VOICES,OUT=sys.argv[1:4];mix.setup(OUT,*sys.argv[4:5])
opt=ort.SessionOptions();opt.intra_op_num_threads=1
net=ort.InferenceSession(MODEL,opt,providers=['CPUExecutionProvider']);names=[i.name for i in net.get_inputs()]
packs={}
def say(phonemes,voice,speed=1.):
    ids=[BOOK['symbols'][c] for c in phonemes if c in BOOK['symbols']]
    if voice not in packs:packs[voice]=np.fromfile(f'{VOICES}/{voice}.bin',dtype=np.float32).reshape(-1,256)
    out=net.run(None,{names[0]:np.array([[0]+ids+[0]],np.int64),names[1]:packs[voice][len(ids)][None],names[2]:np.array([speed],np.float32)})[0].squeeze().astype(np.float32)
    assert np.isfinite(out).all(),(voice,phonemes)
    return trim(out)
def trim(x,edge=.012):
    loud=np.flatnonzero(np.abs(x)>.012*max(1e-6,np.abs(x).max()))
    if not len(loud):return x[:1]
    pad=int(.03*RATE);x=x[max(0,loud[0]-pad):loud[-1]+2*pad].copy();n=min(len(x)//2,int(edge*RATE))
    x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);return x
pool=ThreadPoolExecutor(os.cpu_count())
# ---- lines spoken by one person ----
def speech(entry):
    parts=[]
    for i,(text,gap) in enumerate(entry['say']):
        if i:parts.append(np.zeros(int(entry['say'][i-1][1]*RATE),np.float32))
        parts.append(say(text,entry['voice'],entry.get('speed',.92)))
    x=np.concatenate(parts);marks=[];at=0
    for i,p in enumerate(parts):
        if i%2==0:marks.append(round(at/RATE,2))
        at+=len(p)
    x=spectrum(x,lambda f:(f/(f+45))*(1+.25*np.exp(-((f-160)/90)**2)))
    if entry.get('hall'):x=wet(x,hall(5,1.1,.24,2600),entry['hall'])
    return level(x,.92,entry.get('rms',.155)),marks
times={}
for name,(x,marks) in zip(BOOK['lines'],pool.map(speech,BOOK['lines'].values())):times[name]=[round(save(name,x),2),marks]
json.dump(times,open(f'{OUT}/times.json','w'))
# ---- the public ----
C=BOOK['crowd'];jobs=[(kind,p,v) for kind,list_ in C['calls'].items() for k,p in enumerate(list_) for j,v in enumerate(C['voices']) if (j+k)%C['every'].get(kind,2)==0]
calls={}
for (kind,_,v),x in zip(jobs,pool.map(lambda j:say(j[1],j[2],1.),jobs)):
    if len(x)>RATE*.12:calls.setdefault(kind,[]).append(x/np.sqrt(np.mean(x*x)))
print({k:len(v) for k,v in calls.items()})
def place(to,x,at,wrap):
    if wrap:np.add.at(to,(np.arange(len(x))+at)%len(to),x)
    else:n=min(len(x),len(to)-at);to[at:at+n]+=x[:n]
def bend(x,r):
    i=np.arange(0,len(x)-1,r);k=i.astype(int);return x[k]+(x[np.minimum(k+1,len(x)-1)]-x[k])*(i-k)
def clap(r):
    n=int(.035*RATE);t=np.arange(n)/RATE;f=r.uniform(850,2100);return r.normal(size=n)*np.exp(-t/r.uniform(.004,.008))*np.sin(2*np.pi*f*t+r.uniform(0,6))*1.6
def mass(name,seconds,seed,groups,claps=0,wrap=False,when=None,shape=None,peak=.86,rms=.17,room=.5,kbps=64):
    """groups: kind, how many, how loud. Each person has a distance of their own."""
    r=np.random.default_rng(seed);n=int(seconds*RATE);near=np.zeros(n);far=np.zeros(n)
    for kind,count,gain in groups:
        for i in range(count):
            x=bend(calls[kind][r.integers(len(calls[kind]))],r.uniform(.9,1.13));d=r.uniform(0,1)**.7;at=int((r.uniform(0,seconds) if when is None else when(r))*RATE)
            if at<n:place(near if d<.34 else far,x*gain*(1.15-d)*.5,at,wrap)
    for i in range(claps):
        at=int((r.uniform(0,seconds) if when is None else min(seconds*.8,abs(r.normal(.5,.75))))*RATE);place(far if i%3 else near,clap(r)*r.uniform(.25,1),at,wrap)
    # The far ones lose their edge. Below 180 Hz many voices only make a drone.
    far=spectrum(far,lambda f:1/(1+(f/2300)**2),wrap);x=near+far;x=spectrum(x,lambda f:(f/180)**3/(1+(f/180)**3),wrap)
    x=wet(x,hall(seed,1.3,.34,3000),room,tail=False,wrap=wrap)
    if shape is not None:x=x*shape(np.arange(n)/RATE)
    x=level(x,peak,rms)
    if wrap:
        # Room for the padding that the format adds: the loop runs inside.
        e=int(.25*RATE);x=np.concatenate([x[-e:],x,x[:e]])
    else:e=int(.15*RATE);x[-e:]*=np.linspace(1,0,e)
    save(name,x,kbps)
fade=lambda a,b:lambda t:np.minimum(1,t/a)*np.clip((b-t)/(b*.55),0,1)**1.4
burst=lambda spread:lambda r:abs(r.normal(0,spread))
mass('crowd',9,11,[('shout',95,1.),('cheer',34,.8),('talk',60,.5)],claps=210,wrap=True,room=.45)
mass('cheer',3.6,12,[('cheer',105,1.),('shout',26,.8)],claps=230,when=burst(.55),shape=fade(.05,3.6),room=.5)
mass('hooray',5.4,13,[('cheer',170,1.),('shout',60,.8)],claps=420,when=lambda r:abs(r.normal(0,1.5)),shape=fade(.06,5.4),room=.55)
mass('groan',2.2,14,[('groan',56,1.)],when=burst(.16),shape=fade(.05,2.2),room=.5)
mass('laugh',2.9,15,[('laugh',46,1.)],when=burst(.6),shape=fade(.08,2.9),room=.45)
mass('huh',1.5,16,[('huh',30,1.)],when=burst(.22),shape=fade(.03,1.5),room=.5)
mass('hush',3.2,17,[('talk',42,1.)],when=lambda r:r.uniform(0,1.7),shape=fade(.4,3.2),room=.4,rms=.12)
