/* Card layouts for a FORGED discussion. All rendering and link validation stay in this tab. */
const Brave = (() => {
  const app = ct => 'https://apps.apple.com/app/id6794772046?pt=129123876&ct=' + ct + '&mt=8'
  const signup = 'https://influ.to/join/f2ccbc/forged-daily-bible-for-men-creator-partner-program'
  const rows = [
    {id:'apology', label:'An apology', title:['Take one word','out of your','apology.'], color:'#142f32', pop:'#ffd08b', mark:'if',
    first:'“I’m sorry if I embarrassed you.”', next:'“I interrupted you in front of everyone. I’m sorry. I’ll let you finish next time.”',
    why:'Who has to prove the hurt in the first version? The second names what you did and what you’ll change.',
    ask:'Which version makes the other person defend how they felt?', ref:'James 5:16', prayer:'God, give me courage to own what I did and patience to listen.', task:'Name what you did. Leave room for a reply.'},
    {id:'help', label:'An offer', title:['Can they say','yes with just','one word?'],color:'#45251d',pop:'#ffcc89',mark:'Let me know how I can help.',
    first:'“Let me know how I can help.”',next:'“I’m making soup on Thursday. Could I leave some on your porch at six?”',
    why:'A tired friend might not have the energy to invent a job for you. Offer one thing you can do. Make it easy to decline.',
    ask:'Who has to plan the help in the first message?',ref:'1 John 3:18',prayer:'God, help me notice a need I can meet quietly today.',task:'Offer a specific task and a time.'},
    {id:'friend',label:'A friend',title:['“We should','catch up.”','When?'],color:'#142947',pop:'#bde6ed',mark:'sometime',
    first:'“Let’s grab coffee sometime.”',next:'“I miss our talks. Coffee Saturday at nine? If this week’s full, that’s okay.”',
    why:'A date gives a friend something real to answer. A way out keeps a small invitation from becoming an obligation.',
    ask:'What would make this invitation easier to answer?',ref:'Hebrews 10:24–25',prayer:'God, show me one person I can encourage without asking for anything back.',task:'Pick a time you can actually keep.'},
    {id:'listen',label:'A hard day',title:['Before you','give advice,','ask this.'],color:'#32243c',pop:'#f9ccbf',mark:'Here’s what you should do.',
    first:'“Here’s what you should do.”',next:'“I have time to talk. Would it help to think it through together, or should I just listen?”',
    why:'You can offer your time before you offer a solution. Let your friend choose the kind of conversation they need.',
    ask:'Can you listen all the way through without planning your answer?',ref:'James 1:19',prayer:'God, help me be quick to hear and slow to speak.',task:'Ask first. Respect the answer.'}
  ]
  const disclose = 'Ad · I may earn a commission if you subscribe through my FORGED link.'
  const valid = u => /^https:\/\/influ\.to\/forged\/[a-zA-Z0-9_-]{2,80}\/?$/.test(u) && !/^https:\/\/influ\.to\/forged\/(?:your_?code|example|undefined|null|test|placeholder)\/?$/i.test(u)
  function caption(i,ref,mode) {
    const r=rows[i], dest=ref||app('fgBraveHost')
    const intro={post:r.ask+'\n\n'+r.first+'\n\nTry this instead\n'+r.next,group:'Read '+r.ref+' together. Ask one person to read each message aloud.\n\nA  '+r.first+'\nB  '+r.next+'\n\n'+r.ask,voice:'Read aloud\n'+(ref?disclose+'\n':'')+'Imagine hearing this on a hard day. '+r.first+' Now listen to the second version. '+r.next+' '+r.ask+' Take a moment with '+r.ref+'. For a guided reading on courage, try Day One of FORGED on iPhone or iPad. It’s free with no account. Days two through ninety need Premium. The link is in the show notes.\n\nShow notes\n'+r.ref+' • '+r.task}
    return (ref&&mode!=='voice'?disclose+'\n\n':'')+intro[mode]+(mode==='voice'?'\n'+(ref?disclose+'\n':''):'\n\n'+r.task+' Read '+r.ref+'.\n\n')+'For a guided devotional on courage, try Joshua 1:9 in FORGED, a Bible plan for men on iPhone and iPad. The daily devotional is free without an account. Days 2–90 require Premium.\n'+dest
  }
  function paint(cv,i,ref='',kind='card') {
    if (ref && !valid(ref)) throw Error('Expected a personal FORGED link')
    const r=rows[i], c=cv.getContext('2d'), paper='#fff9e9', ink='#182d2e', dark=r.color, pop=r.pop
    const dest=kind==='join'?signup:(ref||app(kind==='pin'?'fgBravePin':'fgBraveCard'))
    const H=kind==='story'?1920:1620, gap=H===1920?120:0
    cv.width=1080; cv.height=H
    const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
    const font=(size,f='sans',wt=700)=>{c.font=wt+' '+size+'px '+(f==='serif'?'"Lora",Georgia,serif':'"IBM Plex Sans",Arial,sans-serif')}
    const line=(s,x,y,width,size,col,f='sans',wt=700)=>{
      font(size,f,wt)
      while (c.measureText(s).width>width&&size>17) font(--size,f,wt)
      c.fillStyle=col;c.fillText(s,x,y)
    }
    const wrap=(s,max)=>{let a=[],b='';for(let word of s.split(' ')){if(b&&c.measureText(b+' '+word).width>max){a.push(b);b=''}b+=(b?' ':'')+word}return [...a,b]}
    function block(s,x,y,w,h,px,col,f='sans',wt=700){
      font(px,f,wt);let a=wrap(s,w)
      while((a.length*px*1.19>h||a.some(z=>c.measureText(z).width>w)) && px>17){font(--px,f,wt);a=wrap(s,w)}
      c.fillStyle=col;a.forEach((v,j)=>c.fillText(v,x,y+px*(.91+j*1.19)))
    }
    rect(0,0,1080,H,dark); c.save();c.translate(0,gap)
    const creator=kind==='join'
    line('FORGED',68,92,450,50,paper)
    line(creator?'CREATOR PARTNERS':'ONE BRAVE TEXT     /     0'+(i+1),618,88,390,31,pop)
    rect(68,130,944,3,pop)
    const heading=creator?['Lead a Bible','study? Try this','opening line.']:r.title
    font(117,'serif');const fs=Math.min(117,Math.floor(922*117/Math.max(...heading.map(s=>c.measureText(s).width))))
    heading.forEach((s,j)=>line(s,63,256+j*126,952,fs,j===2?pop:paper,'serif'))
    rect(67,584,946,592,paper)
    line(creator?'ASK THE ROOM  /  '+r.ref.toUpperCase():'FIRST DRAFT',108,658,854,32,dark)
    const before=creator?'Which apology would you rather hear?':r.first
    line(before,106,739,864,51,dark,'serif',400)
    if(!creator) {
      let pre=before.split(r.mark)[0], x=106+c.measureText(pre).width, width=c.measureText(r.mark).width
      c.strokeStyle='#bc3b24';c.lineWidth=6;c.beginPath();c.moveTo(x-4,731);c.lineTo(x+width+6,712);c.stroke()
    }
    rect(108,795,862,2,'#b6b4a7')
    line(creator?'READ BOTH ALOUD':'TRY THIS',108,864,852,32,'#8a321f')
    block(creator?'A  '+r.first+'   B  '+r.next:r.next,105,888,866,244,56,ink,'serif',700)
    const qr=qrcodegen.QrCode.encodeText(dest,qrcodegen.QrCode.Ecc.MEDIUM)
    let scale=Math.floor(284/(qr.size+8)),ww=scale*(qr.size+8),left=1008-ww,top=1231+Math.floor((284-ww)/2)
    rect(left,top,ww,ww,'white')
    for(let y=0;y<qr.size;y++) for(let x=0;x<qr.size;x++) if(qr.getModule(x,y))rect(left+(4+x)*scale,top+(4+y)*scale,scale,scale,'#111')
    if (creator) {
      line('FORGED creator program',68,1287,646,47,pop)
      block('30% on eligible subscription payments, including renewals. Free downloads earn no commission.',68,1323,621,210,36,paper,'sans',400)
      line('SCAN FOR TERMS     /     INFLUTO',68,1564,885,26,pop)
    } else {
      line(r.ref.toUpperCase(),68,1254,634,31,pop)
      block(r.task,66,1284,620,119,48,paper,'serif',700)
      line('Read Joshua 1:9 in FORGED',68,1468,625,39,pop)
      line('Daily devotion free  /  Optional journey Premium',68,1518,630,31,paper,'sans',400)
      line(ref?disclose:'iPHONE  +  iPAD      /      SCAN TO OPEN THE APP STORE',68,1581,944,ref?29:25,paper)
    }
    c.restore(); return dest
  }
  return {app,rows,signup,caption,valid,paint}
})()

