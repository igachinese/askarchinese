// Одна дорожка на всю историю. Звук запускается только после действия.
function storyMusic(track,button,storageKey){
 let wantsSound=true,started=false,token=0,ducked=false;
 try{wantsSound=localStorage.getItem(storageKey)!=='mute'}catch{}
 track.loop=true;
 function paint(){
   const playing=!track.paused&&!track.ended&&wantsSound;
   button.setAttribute('aria-pressed',String(playing));
   button.title=playing?'Выключить музыку':'Включить музыку';
   button.setAttribute('aria-label',button.title);
   button.dataset.mode=playing?'play':wantsSound?'ready':'silent';
 }
 const level=()=>ducked?.08:.58;
 function ramp(goal,duration){
   const id=++token,initial=track.volume,t=performance.now();
   function step(now){
     if(id!==token)return;
     const x=Math.min(1,Math.max(0,(now-t)/duration));
     try{track.volume=initial+(goal-initial)*x*(2-x)}catch{}
     if(x<1)requestAnimationFrame(step);
     else if(!goal)track.pause()
   }
   requestAnimationFrame(step)
 }
 function stop(){
   token++;track.pause();paint()
 }
 function play(){
   if(document.hidden||!wantsSound||!started)return;
   if(!track.paused){ramp(level(),350);return}
   token++;
   try{track.volume=.01}catch{}
   const id=token;
   const pending=track.play();
   if(pending)pending.catch(()=>{if(id===token){stop();button.title='Нажми, чтобы включить музыку'}})
 }
 track.addEventListener('playing',()=>{if(!wantsSound||document.hidden){stop();return}paint();ramp(level(),800)});
 track.addEventListener('pause',paint);
 track.addEventListener('error',()=>{stop();button.title='Не удалось загрузить музыку'});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():play());
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',()=>{if(started&&wantsSound&&track.paused)play()});
 paint();
 return {
  start(){if(!started){started=true;play()}},
  toggle(){
    started=true;wantsSound=track.paused||!wantsSound;
    try{localStorage.setItem(storageKey,wantsSound?'on':'mute')}catch{}
    if(wantsSound)play();else{paint();ramp(0,230)}
  },
  duck(value){ducked=!!value;if(wantsSound&&!track.paused)ramp(level(),value?170:500)}
 }
}
