(() => {
 const get=id=>document.getElementById(id), ids=['place','level','bay','landmark'], key='honestlittleapps.parked.v1';
 let saved=null,coords=null,generation=0,locating=false;
 function validCoords(q){return q&&Number.isFinite(q.lat)&&Number.isFinite(q.lon)&&Math.abs(q.lat)<=90&&Math.abs(q.lon)<=180;}
 function read(){try{const p=JSON.parse(localStorage.getItem(key));if(p&&ids.every(id=>typeof p[id]==='string')&&(p.place||validCoords(p.coords))&&Number.isFinite(Date.parse(p.savedAt)))return p;}catch{}return null;}
 function map(spot){
  const to=validCoords(spot.coords)?spot.coords.lat.toFixed(5)+','+spot.coords.lon.toFixed(5):spot.place;
  const a=new URL('https://maps.apple.com/');a.searchParams.set('daddr',to);a.searchParams.set('dirflg','w');return a.href;
 }
 function note(spot){return ['Parked'+(spot.place?' at '+spot.place:' here')+'.',...[['level','Level'],['bay','Space / row'],['landmark','Look for']].filter(([id])=>spot[id]).map(([id,name])=>name+': '+spot[id]),'Walking directions: '+map(spot)].join('\n');}
 function fields(){const v=Object.fromEntries(ids.map(id=>[id,get(id).value.trim()]));return {...v,coords:validCoords(coords)?coords:null,savedAt:new Date().toISOString()};}
 function show(){get('saved-card').hidden=!saved;get('empty').hidden=!!saved;
  if(!saved)return;
  get('saved-name').textContent=saved.place||'Pinned parking spot';get('details').textContent=[saved.level&&'Level '+saved.level,saved.bay&&'Space / row '+saved.bay,saved.landmark].filter(Boolean).join(' · ')||'Location saved.';
  get('saved-at').textContent='Saved '+new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(saved.savedAt));
  get('walk').href=map(saved);get('parking-note').value=note(saved);
 }
 function updateGPS(){get('gps-status').textContent=coords?'A map pin is attached.':'';get('unpin').hidden=!coords;}
 get('unpin').onclick=()=>{generation++;coords=null;updateGPS();};
 get('gps').onclick=()=>{
  if(locating)return;if(!navigator.geolocation){get('gps-status').textContent='Location is unavailable. Enter the garage name or street address.';return;}
  locating=true;const ticket=++generation;get('gps').disabled=true;get('gps-status').textContent='Getting location…';
  const end=()=>{locating=false;get('gps').disabled=false;};
  navigator.geolocation.getCurrentPosition(pos=>{end();if(ticket!==generation)return;coords={lat:pos.coords.latitude,lon:pos.coords.longitude};updateGPS();},()=>{end();if(ticket!==generation)return;get('gps-status').textContent='Location is unavailable. Enter the garage name or street address.';},{enableHighAccuracy:true,maximumAge:0,timeout:12000});
 };
 get('parking-form').onsubmit=e=>{
  e.preventDefault();const value=fields();if(!value.place&&!value.coords){get('park-status').textContent='Add a place or attach a map pin.';get('place').focus();return;}
  saved=value;try{localStorage.setItem(key,JSON.stringify(saved));get('park-status').textContent='Saved on this device.';}catch{get('park-status').textContent='Saved in this tab only. Copy the note before closing.';}
  show();
 };
 get('forget').onclick=()=>{generation++;try{localStorage.removeItem(key);}catch{get('park-status').textContent='Device storage is unavailable. Check the saved spot after reopening.';return;}saved=null;coords=null;ids.forEach(id=>get(id).value='');get('parking-note').value='';get('saved-name').textContent='';get('details').textContent='';get('walk').removeAttribute('href');updateGPS();show();get('park-status').textContent='Parking spot cleared.';get('place').focus();};
 get('copy-park').onclick=async()=>{const a=get('parking-note');try{await navigator.clipboard.writeText(a.value);get('park-status').textContent='Parking note copied.';}catch{a.focus();a.select();get('park-status').textContent='Parking note selected.';}};
 saved=read();if(saved){ids.forEach(id=>get(id).value=saved[id]);coords=validCoords(saved.coords)?saved.coords:null;updateGPS();}show();
})();
