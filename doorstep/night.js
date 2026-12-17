'use strict';
(()=>{
 const cards=[
 ['Which clue comes from Matthew’s account of the visitors?',['A manger','A star','A night watch'],1,'The wise men follow the star in Matthew 2:9. The shepherds in Luke 2:8–12 hear about a baby in a manger.'],
 ['What are the shepherds doing when the angel appears?',['Keeping watch','Counting travellers','Looking for a room'],0,'Luke 2:8–9 places them outside watching their flock at night.'],
 ['Who is the great joy for?',['Only the shepherds','Only Bethlehem','All the people'],2,'In Luke 2:10, a small group hears news meant for all the people.'],
 ['What is the child wrapped in?',['A wool blanket','Strips of cloth','A shepherd’s cloak'],1,'Luke 2:12 mentions cloth. The angel gives them another detail too.'],
 ['Where will they find the baby lying?',['In a manger','On a bed','In a basket'],0,'Luke 2:12 and 16 give the manger as both the sign and what the shepherds find.'],
 ['Who suggests going to Bethlehem once the angels leave?',['A priest','The innkeeper','The shepherds themselves'],2,'Luke 2:15 records what the shepherds say to each other before they hurry off.'],
 ['Who spreads the report after seeing the child?',['The shepherds','The wise men','The census officials'],0,'Luke 2:16–17 follows the shepherds from seeing to telling.'],
 ['How do those who hear the report react?',['They ask for directions','They marvel','They start a journey'],1,'Luke 2:18 describes their wonder. The next verse slows down to focus on one person.'],
 ['Who keeps these things and turns them over in her heart?',['Elizabeth','Anna','Mary'],2,'Luke 2:19 gives Mary a quiet response alongside the shepherds’ public praise in verse 20.']
 ];
 const by=id=>document.getElementById(id);
 const store=new URL(by('practice').href);
 store.pathname='/app/id6794772046';
 by('practice').href=store.href;
 let at=0,points=0,locked=false;
 const show=()=>{
  const finished=at===cards.length;
  locked=false;
  by('options').replaceChildren();
  by('counter').textContent=finished?'Luke 2 • Your result':'Question '+(at+1)+' of 9  /  '+points+' correct';
  by('answer').textContent='';
  by('next').hidden=true;
  ['again','practice','challengeCard'].forEach(k=>by(k).hidden=!finished);
  if(!finished){
   const [prompt,choices,key,why]=cards[at];by('challenge').textContent=prompt;
   choices.forEach((choice,j)=>{
    const b=document.createElement('button');b.type='button';b.textContent=String.fromCharCode(j+65)+'   ·   '+choice;
    b.onclick=()=>{
     if(locked)return;
     locked=true;
     if(j===key)points++;
     Array.from(by('options').children).forEach((o,k)=>{o.disabled=true;if(k===key)o.className='good';else if(j===k)o.className='miss';});
     by('counter').textContent='Question '+(at+1)+' of 9  /  '+points+' correct';
     by('answer').textContent=(j===key?'Correct. ':'Answer — '+choices[key]+'. ')+why;
     by('next').textContent=at===8?'See my score →':'Next question →';by('next').hidden=false;
     by('next').focus({preventScroll:true});
    };
    by('options').appendChild(b);
   });
  }else{
   by('challenge').textContent=points+' / 9 on the Christmas round';
   by('answer').textContent='Who will be working while you celebrate? Think of one person and offer something specific.';
   by('myScore').value='I got '+points+'/9 on the Luke 2 Christmas quiz. Which clue belongs to another Gospel? Try your round here: https://funappsworld.github.io/pocket-field-tools/doorstep/luke-2-christmas-bible-puzzle.html?via=game#play';
  }
  by('challenge').focus({preventScroll:true});by('round').scrollIntoView({block:'start'});
 };
 const begin=()=>{at=0;points=0;by('scoreMsg').textContent='';by('round').hidden=false;show()};
 by('startMatch').hidden=false;by('startMatch').onclick=begin;
 by('again').onclick=begin;
 by('next').onclick=()=>{if(!locked||at>=9)return;at++;show()};
 by('shareScore').onclick=()=>copy('myScore','scoreMsg');
 if(location.hash==='#play')begin();
})();
