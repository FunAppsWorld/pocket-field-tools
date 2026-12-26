/* Explicit, user-initiated sharing of public practice links on supported devices.
   No automatic posting, storage, referrers or network requests. */
(function(root){
  'use strict';
  const canNative=nav=>Boolean(nav&&typeof nav.share==='function');
  async function shareText(value,nav){
    nav=nav||root.navigator;
    if(typeof value!=='string'||!value.trim())return 'manual';
    if(canNative(nav)){
      try{
        if(typeof nav.canShare!=='function'||nav.canShare({text:value})){
          await nav.share({text:value});
          return 'shared';
        }
      }catch(e){if(e&&e.name==='AbortError')return 'cancelled';}
    }
    try{if(nav&&nav.clipboard&&typeof nav.clipboard.writeText==='function'){await nav.clipboard.writeText(value);return 'copied';}}catch(e){}
    return 'manual';
  }
  function labels(){
    if(!canNative(root.navigator))return;
    root.document.querySelectorAll('button[data-hla-native-label]').forEach(button=>{
      const text=button.getAttribute('data-hla-native-label');
      if(text&&text.trim())button.textContent=text;
    });
  }
  const api=Object.freeze({send:shareText,canNative});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else{root.HLAUserShare=api;if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',labels,{once:true});else labels();}
})(typeof window==='object'?window:globalThis);
