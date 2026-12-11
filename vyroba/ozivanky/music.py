"""Original music-box lullaby, generated in code."""
# original gentle music-box lullaby, C major pentatonic
import numpy as np, wave
def make(path, dur):
  sr=44100; bpm=84; beat=60/bpm
  mel=[('E5',1),('G5',1),('A5',1),('G5',1),('E5',1),('D5',1),('C5',2),
       ('D5',1),('E5',1),('G5',1),('E5',1),('D5',2),('C5',2),
       ('E5',1),('G5',1),('A5',1),('C6',1),('A5',1),('G5',1),('E5',2),
       ('D5',1),('E5',1),('D5',1),('C5',1),('G4',2),('C5',2)]
  bass=['C3','A2','F2','G2']
  def f(n):
      names={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
      return 440*2**((names[n[0]]+12*(int(n[-1])+1)-69)/12)
  out=np.zeros(int(sr*dur)+sr)
  def bell(freq,t0,length,amp):
      n=int(sr*length); t=np.arange(n)/sr
      env=np.exp(-t*3.2)*np.minimum(1,t*200)
      tone=np.sin(2*np.pi*freq*t)+0.35*np.sin(2*np.pi*freq*2.01*t)*np.exp(-t*6)+0.12*np.sin(2*np.pi*freq*3.0*t)*np.exp(-t*9)
      i=int(t0*sr); seg=out[i:i+n]; seg+=amp*env[:len(seg)]*tone[:len(seg)]
  t=0.6
  while t<dur-2:
      for n,b in mel:
          if t>dur-2: break
          bell(f(n),t,2.0,0.22); t+=b*beat
  bt=0.6; k=0
  while bt<dur-2:
      bell(f(bass[k%4]),bt,3.0,0.12); bell(f(bass[k%4])*1.5,bt+2*beat,2.5,0.07); bt+=4*beat; k+=1
  out=out[:int(sr*dur)]
  fade=np.ones_like(out); n=int(sr*2.5); fade[-n:]=np.linspace(1,0,n)
  out*=fade; out/=np.abs(out).max()*1.0; out*=0.5
  w=wave.open(path,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
  w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
