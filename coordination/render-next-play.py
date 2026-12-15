"""The Next Play. A gravity race with three identical vertical drops.
All coordinates describe the path of a rolling marble's centre. Integrate
v²=10gh/7 for solid spheres rolling without slipping. No external assets."""
import os, sys, subprocess, math, wave, bisect
from PIL import Image, ImageFont, ImageDraw
import numpy as np
from functools import lru_cache
W,H,F,D=1280,720,30,18
dark=(10,22,26)
paper=(245,244,233)
cols=[(255,154,90),(101,210,255),(195,249,96)]
tracks=[]
for i in range(3):
    path=[(0,0,0)]
    for j in range(1,4001):
        u=j/4000
        if i==0: x,y=940*u,300*u
        elif i==1: x,y=940*u,300*(.13*u+.87*u*u)
        else: x,y=940*u*u,300*(1-(1-u)**3)
        t,px,py=path[-1]
        dt=2*math.hypot(x-px,y-py)/(math.sqrt(py)+math.sqrt(y))
        path.append((t+dt,x,y))
    tracks.append(path)
scale=8.5/tracks[1][-1][0]
finish=[2+p[-1][0]*scale for p in tracks]
print('Arrival times',finish,flush=True)
order=sorted(range(3),key=lambda i:finish[i])
assert order==[2,0,1]
@lru_cache(None)
def face(s):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def txt(g,x,y,st,size=29,col=paper,anchor='mm'):
    g.text((x,y),st,font=face(size),fill=col,anchor=anchor)
def sphere(c):
    size=44
    yy,xx=np.mgrid[-1:1:complex(0,size*2),-1:1:complex(0,size*2)]
    r=xx*xx+yy*yy
    zz=np.sqrt(np.maximum(0,1-r))
    lum=np.clip(-.45*xx-.64*yy+.63*zz,0,1)
    glint=220*np.exp(-((xx+.32)**2+(yy+.41)**2)*65)
    rgba=np.zeros((*r.shape,4),dtype=np.uint8)
    for k in range(3): rgba[:,:,k]=np.clip(c[k]*(.36+.67*lum+.22*r**5)+glint+18*np.exp(-((yy-.58)**2)*80),0,255)
    rgba[:,:,3]=(r<=1)*255
    return Image.fromarray(rgba).resize((size,size),Image.Resampling.LANCZOS)
balls=[sphere(c) for c in cols]
base=Image.new('RGB',(W,H),dark); g=ImageDraw.Draw(base)
for x in range(120,1170,32):
    for y in range(180,540,32):
        g.ellipse((x,y,x+2,y+2),fill=(36,52,55))
for i,p in enumerate(tracks):
    points=[(138+x,193+y) for tt,x,y in p[::8]]
    g.line(points,fill=(4,10,12),width=17)
    g.line(points,fill=tuple(round(a*.39) for a in cols[i]),width=7)
    g.line(points,fill=tuple(round(a*.7) for a in cols[i]),width=2)
for n in range(9):
    for k in range(2):
        g.rectangle((1099+12*k,440+n*12,1110+12*k,451+n*12),fill=(235,236,223) if (n+k)%2 else (48,66,71))
def point(i,t):
    p=tracks[i]
    t=(t-2)/scale
    j=bisect.bisect_left(p,(t,))
    if j<1:return 138,193
    if j>=len(p):return 1078,493
    a,x,y=p[j-1];b,u,v=p[j]
    return (138+x+(u-x)*(t-a)/(b-a),193+y+(v-y)*(t-a)/(b-a))
def frame(t):
    im=base.copy();g=ImageDraw.Draw(im)
    txt(g,640,40,'THE NEXT PLAY     /     GRAVITY RACE     +     01',21,cols[2])
    txt(g,640,102,'Which track wins?' if t<finish[2] else 'Green wins. The steep drop pays off.',51)
    txt(g,136,150,'START',20); txt(g,1112,410,'FINISH',20)
    for i in range(3):
        c=cols[i]
        if t<finish[i]:
            for step in range(16,0,-1):
                x,y=point(i,t-.013*step)
                r=16-step*.86
                g.ellipse((x-r,y-r,x+r,y+r),tuple(int(e*(.26+.44*(1-step/16))) for e in c))
            x,y=point(i,t)
            im.paste(balls[i],(int(x)-22,int(y)-22),balls[i])
        else:
            x=1171;y=427+order.index(i)*63
            im.paste(balls[i],(x-22,y-22),balls[i])
            txt(g,x+43,y,str(order.index(i)+1),25,c)
    for i,lab in enumerate(['A   Straight','B   Shallow start','C   Steep start']):
        x=238+397*i
        g.rounded_rectangle((x-181,561,x+181,628),radius=18,fill=(20,40,43),outline=cols[i],width=2)
        txt(g,x,594,lab if t<finish[i] else lab[:1]+'   '+format(finish[i]-2,'.2f')+' s',30,cols[i])
    txt(g,640,669,'Same drop. Identical marbles. Pick A, B or C.' if t<2 else 'One clock. Three paths.' if t<finish[2] else 'More speed early beats less distance here.',28)
    if t>=11.5:
        cover=Image.new('RGB',(W,H),dark);a=ImageDraw.Draw(cover)
        txt(a,77,84,'THE NEXT PLAY    /    FOR SPORTS DADS',24,cols[2],'lm')
        txt(a,74,189,'“I cost us the game.”',62,paper,'lm')
        txt(a,77,273,'What do you say on the ride home?',37,paper,'lm')
        txt(a,77,379,'“Want to talk, or just ride?”',44,cols[2],'lm')
        txt(a,77,454,'Give them the choice. Then listen.',33,paper,'lm')
        txt(a,77,577,'FORGED  /  Daily Bible for Men',32,paper,'lm')
        txt(a,77,634,'Day 1 free on iPhone & iPad. Full plan paid.',25,(182,203,198),'lm')
        qr=Image.open('sideline/race.png').convert('RGB')
        cover.paste(qr,(1078-qr.width//2,333-qr.height//2))
        txt(a,1078,528,'App Store',25,cols[2])
        im=Image.blend(im,cover,min(1,(t-11.5)*4))
    return im
if '--sample' in sys.argv:
    for i in [1,4,8,13]:frame(i).resize((768,432)).save('race'+str(i)+'.png')
    sys.exit()
sr=44100
a=np.zeros(D*sr)
def note(time,hz,amp,tau):
    s=int(time*sr);t=np.arange(min(len(a)-s,int(sr*tau*6)))/sr
    a[s:s+len(t)]+=amp*np.exp(-t/tau)*(1-np.exp(-900*t))*(np.sin(2*math.pi*t*hz)+.15*np.sin(2*math.pi*t*hz*2.02))
for i in range(32):note(i*.5,[196,293.66,392,440,493.88,392,293.66,246.94][i%8],.064,.31)
for i in range(3):note(1+i*.5,440 if i<2 else 880,.21,.10)
for i,x in enumerate(sorted(finish)):note(x,[587.33,739.99,880][i],.31,.41)
for i,f in enumerate([392,493.88,587.33,784]):note(11.65+.14*i,f,.13,.89)
with wave.open('race.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((a.clip(-.95,.95)*32767).astype('<i2').tobytes())
enc=subprocess.Popen(['ffmpeg','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','30','-i','-','-i','race.wav','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart','sideline/gravity-race.mp4'],stdin=subprocess.PIPE)
for i in range(D*F):enc.stdin.write(frame(i/F).tobytes())
enc.stdin.close()
assert enc.wait()==0