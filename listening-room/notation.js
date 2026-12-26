'use strict';
function scoreXML(score,events){
  const keyInfo={C:[0,0],D:[1,2],F:[3,-1],G:[4,1],Bb:[6,-2],A:[5,3]};
  const scales={C:['C','D','E','F','G','A','B'],D:['D','E','F#','G','A','B','C#'],F:['F','G','A','Bb','C','D','E'],G:['G','A','B','C','D','E','F#'],Bb:['Bb','C','D','Eb','F','G','A'],A:['A','B','C#','D','E','F#','G#']};
  const names=scales[score.key],natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  function pitchXML(n){const name=names.find(s=>(natural[s[0]]+(s[1]==='#'?1:s[1]==='b'?-1:0)+12)%12===n%12),step=name[0],alt=name[1]==='#'?1:name[1]==='b'?-1:0;return '<pitch><step>'+step+'</step>'+(alt?'<alter>'+alt+'</alter>':'')+'<octave>'+(Math.floor((n-natural[step]-alt)/12)-1)+'</octave></pitch>';}
  const types=['','quarter','half','half','whole'],typ=n=>'<type>'+types[n]+'</type>'+(n===3?'<dot/>':'');
  const ids=[...new Set(events.map(e=>e.part))].sort();
  const namesByPart=score.kind==='cadence'?['Melody','Inner voices','Bass']:['Leader','Answer'];
  const measures=Math.ceil(score.beats/4);
  const parts=ids.map(id=>{
    const notes=events.filter(e=>e.part===id);let music='';
    for(let bar=0;bar<measures;bar++){
      music+='<measure number="'+(bar+1)+'">';
      if(bar===0)music+='<attributes><divisions>1</divisions><key><fifths>'+keyInfo[score.key][1]+'</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>'+(id===2?'F':'G')+'</sign><line>'+(id===2?4:2)+'</line></clef></attributes><direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>'+score.tempo+'</per-minute></metronome></direction-type><sound tempo="'+score.tempo+'"/></direction>';
      let at=4*bar,end=at+4;
      while(at<end){
        const active=notes.filter(e=>e.beat<=at&&e.beat+e.dur>at),next=notes.filter(e=>e.beat>at).map(e=>e.beat),until=Math.min(end,...next,...active.map(e=>e.beat+e.dur)),len=until-at;
        if(!active.length)music+='<note><rest/><duration>'+len+'</duration>'+typ(len)+'</note>';
        active.forEach((e,k)=>{const ties=(e.beat<at?['stop']:[]).concat(e.beat+e.dur>until?['start']:[]);music+='<note>'+(k?'<chord/>':'')+pitchXML(e.pitch)+'<duration>'+len+'</duration>'+ties.map(t=>'<tie type="'+t+'"/>').join('')+typ(len)+(ties.length?'<notations>'+ties.map(t=>'<tied type="'+t+'"/>').join('')+'</notations>':'')+'</note>';});at=until;
      }
      music+='</measure>';
    }
    return '<part id="P'+id+'">'+music+'</part>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><work><work-title>'+score.title+'</work-title></work><identification><creator type="composer">Honest Little Apps</creator></identification><part-list>'+ids.map(i=>'<score-part id="P'+i+'"><part-name>'+namesByPart[i]+'</part-name></score-part>').join('')+'</part-list>'+parts.join('')+'</score-partwise>';
}
if(typeof module!=='undefined')module.exports=scoreXML;
