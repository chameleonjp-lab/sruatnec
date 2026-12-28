"""Shared by voices.py and music.py: filters, the echo of the stadium, mp3."""
import os,subprocess
import numpy as np
RATE=24000
out='dist/assets/sounds';ffmpeg='ffmpeg'
def setup(to,program='ffmpeg'):
    global out,ffmpeg
    out,ffmpeg=to,program;os.makedirs(to,exist_ok=True)
def spectrum(x,gain,wrap=False):
    n=len(x) if wrap else int(2**np.ceil(np.log2(len(x)+RATE//4)));f=np.fft.rfftfreq(n,1/RATE)
    return np.fft.irfft(np.fft.rfft(x,n)*gain(f),n)[:len(x)].astype(np.float32)
def level(x,peak,rms):
    # Even out the loudness first, then keep the peaks below full scale.
    x=x*(rms/max(1e-6,np.sqrt(np.mean(x[np.abs(x)>.02*np.abs(x).max()]**2))));return np.tanh(x/peak)*peak
def hall(seed,seconds,decay,dark):
    # Reflections of an open stone stand.
    r=np.random.default_rng(seed);n=int(seconds*RATE);t=np.arange(n)/RATE
    h=r.normal(size=n)*np.exp(-t/decay)*np.minimum(1,t/.02);h=spectrum(h,lambda f:1/(1+(f/dark)**2));return h/np.sqrt((h**2).sum())
def wet(x,h,amount,tail=True,wrap=False):
    n=len(x)+(len(h) if tail and not wrap else 0)
    if wrap:return x+amount*np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h,len(x)),len(x))
    m=int(2**np.ceil(np.log2(len(x)+len(h))));w=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m),m)[:n];out=np.zeros(n,np.float32);out[:len(x)]=x;return out+amount*w
def save(name,x,kbps=64):
    path=f'{out}/{name}.mp3';data=(np.clip(x,-1,1)*32767).astype('<i2').tobytes()
    subprocess.run([ffmpeg,'-y','-loglevel','error','-f','s16le','-ar',str(RATE),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kbps}k','-map_metadata','-1',path],input=data,check=True)
    print(f'{name:10} {len(x)/RATE:6.2f} s {os.path.getsize(path):7d} bytes');return len(x)/RATE
