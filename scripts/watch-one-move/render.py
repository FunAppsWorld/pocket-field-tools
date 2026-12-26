"""Render each original lesson as a small, seekable MP4 with a matching preview image."""
from functools import lru_cache
from io import BytesIO
import math
from pathlib import Path
import subprocess
import tempfile
import wave
from urllib.request import Request, urlopen

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import qrcode

W, H, FPS, SECONDS = 960, 540, 12, 28
BG = "#102726"
PAPER = "#f2f0df"
INK = "#152d2a"
MUTED = "#aec3b6"
COLORS = {"time":"#f3ba83","text":"#e8c4cd","choice":"#afd6f4","steps":"#badeaa","sum":"#f4d47c","melody":"#eac193","gravity":"#98e6dd"}


@lru_cache(maxsize=100)
def font(size, style="sans"):
    filename = {"sans":"DejaVuSans","bold":"DejaVuSans-Bold","serif":"DejaVuSerif"}[style]
    return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/" + filename + ".ttf", size)


def wrapped(draw, text, origin, width, height, size, style="sans", color=PAPER):
    while size >= 16:
        f = font(size, style)
        lines = []
        for word in text.split():
            if lines and draw.textlength(lines[-1] + " " + word, font=f) <= width:
                lines[-1] += " " + word
            else:
                lines.append(word)
        leading = round(size * 1.32)
        if leading * len(lines) <= height:
            break
        size -= 1
    assert leading * len(lines) <= height and all(draw.textlength(s, font=f) <= width for s in lines), text
    for i, s in enumerate(lines):
        draw.text((origin[0], origin[1] + i * leading), s, fill=color, font=f)


def picture(url):
    with urlopen(Request(url, headers={"User-Agent":"HonestLittleApps/1.0"}),timeout=30) as response:
        img = Image.open(BytesIO(response.read())).convert("RGB")
    img.thumbnail((300,364),Image.Resampling.LANCZOS)
    return img


def tab(draw, label, x, y, color):
    draw.text((x,y), label.upper(), font=font(17,"bold"),fill=color)


def stripe(draw, labels, count, accent):
    n = len(labels)
    step = min(74, 280 // n)
    for i, caption in enumerate(labels):
        y = 126 + i * step
        active = i < count
        draw.rounded_rectangle((524,y,914,y+step-8),radius=10,fill=accent if active else "#d6ded2")
        draw.text((541,y+13),str(i+1).zfill(2),font=font(17,"bold"),fill=INK if active else "#819087")
        if active:
            wrapped(draw,caption,(592,y+10),304,step-13,25,"bold",INK)
        else:
            draw.line((591,y+step//2-3,682,y+step//2-3),fill="#a8b5aa",width=3)


def gravity(draw, t, accent):
    x0,x1,center = 532,904,601
    top,bottom = 174,335
    draw.rounded_rectangle((514,110,922,414),radius=16,fill="#193332")
    draw.text((535,126),"TWO-LANE PRACTICE TRACK",font=font(16,"bold"),fill=accent)
    draw.line((x0,top,x1,top),fill=MUTED,width=4)
    draw.line((x0,bottom,x1,bottom),fill=MUTED,width=4)
    for when,up in [(7.8,False),(14.6,True)]:
        x=round(center+(when-t)*44)
        if x0+4<x<x1-14:
            yy=top if up else bottom-55
            draw.rectangle((x,yy,x+13,yy+55),fill="#ffad70")
    def ease(x):
        v=max(0,min(1,x))
        return v*v*(3-2*v)
    level=ease((t-5.7)/1.2)-ease((t-11.75)/1.3)
    y=round(bottom-16-level*(bottom-top-32))
    for i in (3,2,1):
        draw.ellipse((center-12-i*9,y-6,center+2-i*9,y+6),fill=["#000000","#506a60","#3b564d","#2a4641"][i])
    draw.ellipse((center-13,y-13,center+13,y+13),fill=accent,outline="#ffffff",width=2)
    msg="Read the first gate" if t<5.7 else "Flip to the ceiling" if t<11.75 else "Back to the floor"
    draw.text((536,369),msg,font=font(20,"bold"),fill=PAPER)


def melody(draw,t,accent):
    notes=[0,1,2,1] if t<10 else [0,1,2,4]
    names=["C","D","E","D" if t<10 else "G"]
    elapsed=t-2 if t<10 else t-12
    active=min(3,int(elapsed//1.15)) if elapsed>=0 else -1
    for j in range(5):
        y=322-j*38
        draw.line((546,y,893,y),fill="#b7c4ba",width=2)
    for j,value in enumerate(notes):
        x,y=570+j*98,322-value*38
        if j:
            draw.line((x-98,322-notes[j-1]*38,x,y),fill="#3d7661",width=6)
        draw.ellipse((x-12,y-12,x+12,y+12),fill="#d24e34" if j==active else "#234f45")
        draw.text((x-9,350),names[j],font=font(24,"bold"),fill=INK)
    tab(draw,"First ending" if t<10 else "Second ending",541,130,INK)


def memory(draw,t,accent):
    pairs=[("KEY","LOCK"),("CUP","SAUCER"),("PEN","PAPER")]
    hide=6<=t<12
    for j,pair in enumerate(pairs):
        for k,word in enumerate(pair):
            x,y=530+k*191,135+j*70
            draw.rounded_rectangle((x,y,x+178,y+54),radius=9,fill="#b9d9bc" if not hide else "#304f47")
            draw.text((x+15,y+14),"?" if hide else word,font=font(19,"bold"),fill=PAPER if hide else INK)
    draw.text((530,354),"Recall the six items" if hide else "Three everyday pairs",font=font(20,"bold"),fill=INK)


def sound(path,item):
    rate=22050
    samples=np.zeros(SECONDS*rate,dtype=np.float32)
    def tone(start,freq,length,volume):
        a=int(start*rate)
        tt=np.arange(int(length*rate))/rate
        envelope=np.minimum(1,tt/.015)*np.exp(-tt/(length*.30))*np.minimum(1,(length-tt)/.035)
        samples[a:a+len(tt)] += volume*(np.sin(2*np.pi*freq*tt)+.16*np.sin(4*np.pi*freq*tt))*envelope
    if item["kind"]=="melody":
        for start,last in ((2,293.66),(12,392)):
            for i,f in enumerate([261.63,293.66,329.63,last]):
                tone(start+1.15*i,f,.9,.25)
    elif item["kind"]=="gravity":
        for t,f in [(5.8,349),(6.05,523),(11.9,523),(12.15,349),(15.2,659)]:
            tone(t,f,.24,.14)
    else:
        for t,f in [(0.15,392),(9.7,523),(21.05,440)]:
            tone(t,f,.23,.095)
    with wave.open(str(path),"wb") as stream:
        stream.setparams((1,2,rate,0,"NONE","not compressed"))
        stream.writeframes((np.clip(samples,-1,1)*32767).astype("<i2").tobytes())


def render(out,item,app,source,store):
    accent=COLORS[item["kind"]]
    img=picture(source)
    qr_object=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,box_size=3,border=4)
    qr_object.add_data(store)
    qr_object.make(fit=True)
    qr=qr_object.make_image(fill_color="#102726",back_color="white").convert("RGB")
    layouts={}
    for phase in range(3):
        canvas=Image.new("RGB",(W,H),BG)
        draw=ImageDraw.Draw(canvas)
        tab(draw,"Honest Little Apps",35,28,MUTED)
        draw.line((35,66,923,66), fill="#597367",width=2)
        draw.rounded_rectangle((503,89,929,428),radius=18,fill=PAPER)
        if phase<2:
            tab(draw,"Try it" if phase==0 else "The answer",36,106,accent)
            content=item["question"] if phase==0 else item["answer"]
            wrapped(draw,content,(34,150),445,244,36 if phase==0 else 31,"serif")
        else:
            tab(draw,"Continue on iPhone",36,104,accent)
            wrapped(draw,app["title"],(34,145),455,114,37,"bold")
            wrapped(draw,app["description"],(35,262),445,137,26)
            fitted=img.copy()
            fitted.thumbnail((210,316),Image.Resampling.LANCZOS)
            canvas.paste(fitted,(516+(205-fitted.width)//2,99+(315-fitted.height)//2))
            qsmall=qr.copy()
            if qsmall.width>181:qsmall=qsmall.resize((qsmall.width//3*2,qsmall.height//3*2),Image.Resampling.NEAREST)
            canvas.paste(qsmall,(812-qsmall.width//2,223-qsmall.height//2))
            wrapped(draw,"Open the App Store",(733,324),177,57,17,"bold",INK)
        draw.text((36,450),"Watch One Move",font=font(19,"bold"),fill=MUTED)
        draw.text((920,450),["QUESTION","ANSWER","IN THE APP"][phase],anchor="ra",font=font(17,"bold"),fill=accent)
        layouts[phase]=canvas
    with tempfile.TemporaryDirectory() as scratch:
        wave_path=Path(scratch)/"cues.wav"
        sound(wave_path,item)
        cmd=[imageio_ffmpeg.get_ffmpeg_exe(),"-hide_banner","-loglevel","error","-y","-f","rawvideo","-pixel_format","rgb24","-video_size",f"{W}x{H}","-framerate",str(FPS),"-i","-","-i",str(wave_path),"-c:v","libx264","-threads","1","-preset","veryfast","-crf","23","-pix_fmt","yuv420p","-c:a","aac","-b:a","64k","-movflags","+faststart",str(out.with_suffix(".mp4"))]
        process=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        try:
            for frame in range(FPS*SECONDS):
                t=frame/FPS
                phase=0 if t<9.5 else 1 if t<21 else 2
                canvas=layouts[phase].copy()
                d=ImageDraw.Draw(canvas)
                if phase<2:
                    if item["kind"]=="gravity":gravity(d,t,accent)
                    elif item["kind"]=="melody":melody(d,t,accent)
                    elif item["title"].startswith("Remember six items"):memory(d,t,accent)
                    else:stripe(d,item["marks"],min(len(item["marks"])-1,1+int(t/3)) if phase==0 else len(item["marks"]),accent)
                d.rounded_rectangle((36,497,924,503),radius=3,fill="#3a564c")
                d.rounded_rectangle((36,497,37+int(886*t/SECONDS),503),radius=3,fill=accent)
                if frame==int(FPS*4):
                    canvas.save(out.with_suffix(".jpg"),quality=90,optimize=True)
                process.stdin.write(canvas.tobytes())
        finally:
            process.stdin.close()
            status=process.wait()
        if status:raise RuntimeError(f"ffmpeg failed for {out}")
