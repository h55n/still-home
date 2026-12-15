"""Render original mono Foley, radio processing and score. Called by sounds.ps1."""
from pathlib import Path
import re
import wave
import numpy as np

root = Path(__file__).resolve().parents[1]
out = root / "src/catalog"
out.mkdir(exist_ok=True)
rate = 12000
rng = np.random.default_rng(462200)
sin = lambda x: np.sin(2*np.pi*x)
clock = lambda duration: np.arange(int(rate*duration))/rate

def save(path, audio, gain=.74):
    audio = audio / np.max(np.abs(audio)) * gain
    # Add triangular dither when writing compact unsigned PCM.
    data = np.clip(np.rint(128+audio*126+rng.triangular(-.6,0,.6,len(audio))),0,255)
    with wave.open(str(path),'wb') as f:
        f.setparams((1,1,rate,0,'NONE','not compressed'))
        f.writeframes(data.astype('uint8').tobytes())

def noise(t, width):
    return np.convolve(rng.normal(size=t.size),np.ones(width)/np.sqrt(width),'same')

def add(t0, x, gain=1):
    a = int(t0*rate)
    n = min(len(x),len(track)-a)
    if n>0:
        track[a:a+n] += x[:n] * gain

def ping(start, pitch, duration, gain=1, metal=False):
    t=clock(duration)
    a, b=(2.712,4.15) if metal else (2.01,3.98)
    y=sin(t*pitch)+.33*sin(t*pitch*a)+.11*sin(t*pitch*b)
    add(start,y*np.minimum(1,t*470)*np.exp(-6*t/duration),gain)

def air(start, duration, width, gain=1):
    t=clock(duration)
    add(start,noise(t,width)*np.sin(np.pi*t/duration)**1.9,gain)

def knock(start,pitch,gain=1,metal=False):
    ping(start,pitch,.42 if metal else .23,gain,metal)
    air(start,.038,2,gain*.25)
    ping(start,pitch*.51,.14,gain*.6)

def slide(start, freq, end, duration, gain):
    t=clock(duration)
    a=freq*t+t*t*(end-freq)/duration/2+.07*sin(t*11)
    add(start,(sin(a)+.24*sin(2*a)+.09*sin(3*a))*np.sin(np.pi*t/duration),gain)

for file in sorted(out.glob('voice_m*_01.wav')):
    with wave.open(str(file),'rb') as w:
        if w.getsampwidth()==1:
            continue
        assert w.getsampwidth()==2 and w.getnchannels()==1
        x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
        t=clock(len(x)/w.getframerate())
        x=np.interp(t,np.arange(len(x))/w.getframerate(),x)
    # Telephone bandwidth with soft saturation, shallow fading and receiver hiss.
    x=np.convolve(x,np.ones(2)/2,'same')-np.convolve(x,np.ones(31)/31,'same')
    x=np.tanh(x*3)*(.97+.03*sin(4.22*t))+.006*noise(t,2)
    x[:400]+=noise(t[:400],2)*np.linspace(.14,0,400)
    save(file,x,.88)

ids=re.findall(r'^\|audio_(\w+)_01\|',(root/'docs/Still-Home-Plan.md').read_text(encoding='utf8'),re.M)
assert len(ids)==62
music={
 'dawn':[523,659,784,988], 'dusk':[440,392,330], 'bell':[498],
 'chime':[740,988], 'save':[370,494], 'sleep':[330,294,247,185],
 'last_call':[370,294,370,277], 'alarm':[622,622,622], 'relay':[440,493,349],
 'music':[147,220,294,370,220,330,294,185,123,185,247,294,330,220,185,147]}
weather={'rain':3,'wind':55,'snow':28,'storm':17,'stove':14,'burn':9,'static':1}
foley={'door':160,'bench':132,'hammer':309,'step_wood':117,'step_road':88,
 'step_metal':440,'impact_wood':87,'impact_metal':396,'block':255,'clock':899,
 'gate':193,'visitor':177,'pickup':630,'shutter':105,'shovel':300,'pot':485,
 'switch':650,'tap':720,'seat':115,'click':990,'latch':465,'cart':139,'climb':200}
for name in ids:
    track=np.zeros(rate*9)
    if name in music:
        notes=music[name]
        for i,f in enumerate(notes):
            at=i*(.39 if name=='music' else .22)
            ping(at,f,1.8 if name not in ('save','alarm','relay') else .45,1,True)
            ping(at+.03,f*.5,1.12,.41)
            if i%4==0: ping(at,f*.25,2.55,.25)
    elif name in weather:
        t=clock(2.55)
        add(0,noise(t,weather[name])*(.67+.19*sin(t*1.57)+.14*sin(t*3.92)))
        if name=='storm':
            air(.2,1.8,104,2.3)
        if name in ('rain','stove','burn'):
            for j in range(82):
                air(rng.uniform(0,2.45),rng.uniform(.01,.07),1,rng.uniform(.2,1.4))
    elif name in foley:
        f=foley[name]
        strikes={'visitor':[0,.18,.57],'cart':[0,.19,.45,.64],'climb':[0,.35,.62],
                 'bench':[0,.25,.5],'hammer':[0,.32],'gate':[0,.42],'latch':[0,.06]}
        for pos in strikes.get(name,[0]):
            knock(pos,f*rng.uniform(.97,1.03),1,name in ('hammer','step_metal','impact_metal','gate','pot','latch'))
        if name in ('door','gate','seat','shutter','cart'): slide(.02,300,f,.38,.24)
        if name.startswith('step_') or name=='shovel': air(.03,.17,8,.35)
    elif name in ('water','pour','step_water','filter'):
        span={'water':.69,'pour':1.18,'step_water':.22,'filter':.43}[name]
        air(0,span,4,.35)
        for _ in range(int(50*span)):
            f=rng.uniform(310,1170)
            slide(rng.uniform(0,span),f,f*1.6,.04,.20)
    elif name in ('cat','hurt','creak','down'):
        a,b,c={'cat':(510,820,395),'hurt':(139,198,80),'creak':(437,356,510),'down':(162,110,49)}[name]
        slide(0,a,b,.24,.7)
        slide(.15,b,c,.46,.85)
        if name!='cat':air(.14,.41,16,.43)
    elif name in ('approach','inside','retreat','stagger'):
        for j in range(4):
            gain=(4-j if name=='retreat' else j+1)/4
            knock(j*.42,78+ids.index(name)*.9,gain)
            air(j*.42,.38,68,gain*.58)
        slide(.3,80,41 if name=='inside' else 114,1.4,.2)
    elif name=='break':
        knock(0,93)
        for i in range(17):ping(rng.uniform(.01,.41),rng.uniform(518,1720),.36,.25,True)
    else:
        span,width={'step_grass':(.22,4),'shove':(.32,31),'throw':(.41,15),
                    'breath':(1.56,22),'paper':(.34,2),'food':(.28,3),'swing':(.24,24),
                    'flue':(.69,18),'cloth':(.51,8)}[name]
        air(0,span,width,.73)
        air(.36*span,.88*span,width+3,.34)
        if name in ('step_grass','food','shove','flue'):knock(span*.51,107,.7)
    y=track[:np.nonzero(track)[0][-1]+1]
    y[:20]*=np.linspace(0,1,20)
    y[-85:]*=np.linspace(1,0,85)
    save(out/f'audio_{name}_01.wav',y)
print('Rendered',len(ids),'cues and',len(list(out.glob('voice_m*_01.wav'))),'spoken lines.')
