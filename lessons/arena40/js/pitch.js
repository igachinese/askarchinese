// The pitch and all its artwork are drawn locally. No network or microphone.
(function () {
  'use strict';
  window.mountPitch = function (el, {player, onWin, sound}) {
    const speed = player === 'speed';
    const root = document.createElement('div');
    root.className='p40';
    root.innerHTML=`
      <style>
      .p40{isolation:isolate;width:100%;margin:auto;background:#201511;color:#fff4d8;overflow:hidden;border-radius:16px;font:600 16px/1.2 "Segoe UI",sans-serif;box-shadow:inset 0 0 0 1px #8f7348}
      .p40 *{box-sizing:border-box}
      .p40 .p40-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;min-height:56px;background:linear-gradient(108deg,#631017,#380b0e 70%,#1e1010)}
      .p40 .p40-copy{font-size:clamp(17px,2.4vw,23px);font-weight:800;color:#ffefca}
      .p40 .p40-sub{font-size:14px;font-weight:600;color:#f8d997;margin-top:3px}
      .p40 .p40-score{font:bold 23px/1.1 Consolas,monospace;white-space:nowrap;letter-spacing:1px;color:#ffcd62}
      .p40 canvas{display:block;width:100%;height:clamp(295px,46vh,416px);aspect-ratio:auto;cursor:pointer;touch-action:manipulation}
      .p40 .p40-controls{display:flex;gap:8px;padding:8px}
      .p40 .p40-controls button{display:flex;justify-content:center;align-items:center;gap:10px;flex:1;min-width:0;margin:0;padding:4px 8px;min-height:64px;color:#411508;background:linear-gradient(#fff0b8,#eeb654);border:1px solid #fff4bc;border-radius:11px;font:700 17px/1.05 "Segoe UI",sans-serif;box-shadow:inset 0 -3px #be7723;cursor:pointer;touch-action:manipulation;text-transform:none;letter-spacing:0}
      .p40 .p40-controls button:hover,.p40 .p40-controls button:focus-visible{outline:2px solid #fff;outline-offset:1px;filter:brightness(1.1)}
      .p40 .p40-controls button:disabled{opacity:.52;cursor:default}
      .p40 .p40-controls button strong{font:800 31px/1 "Microsoft Yahei",sans-serif;color:inherit}
      .p40 .p40-controls button small{display:block;font:600 14px/1.2 "Segoe UI",sans-serif;color:inherit;letter-spacing:0;text-transform:none}
      .p40 .p40-controls button b{font-size:25px}
      @media(max-width:550px){.p40 .p40-head{padding:9px;min-height:82px}.p40 .p40-controls button{gap:4px;padding:4px}.p40 .p40-controls button b{font-size:19px}.p40 .p40-sub{font-size:13px}.p40 canvas{height:clamp(260px,41vh,344px)}}
      </style>
      <div class="p40-head"><div aria-live="polite"><div class="p40-copy"></div><div class="p40-sub"></div></div><div class="p40-score">0:0</div></div>
      <canvas aria-label="Поле. Выбери свободную сторону внизу."></canvas>
      <div class="p40-controls">
        <button type="button" data-side="0"><b>←</b><strong lang="zh">左</strong><span>zuǒ<small>(влево)</small></span></button>
        <button type="button" data-side="1"><strong lang="zh">右</strong><span>yòu<small>(вправо)</small></span><b>→</b></button>
      </div>`;
    el.replaceChildren(root);
    const canvas=root.querySelector('canvas'), ctx=canvas.getContext('2d');
    const btns=[...root.querySelectorAll('button')], text=root.querySelector('.p40-copy'), tip=root.querySelector('.p40-sub');
    const score=root.querySelector('.p40-score'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame, move=null, count=0, boost=true, won=false, stopped=false, endTime=0, goalX=0;
    const first=Math.random()<.5?0:1, blockers=[first,1-first,Math.random()<.5?0:1];
    const side=n=>n?1:-1, mix=(a,b,t)=>a+(b-a)*t;
    function prompt(failed=false){
      text.textContent=failed?(count===2?'Вратарь поймал! Бей в другой угол.':'Перехват! Смени сторону.'):(count===2?'Назови угол и бей мимо вратаря!':'Назови сторону и обойди синего!');
      tip.textContent=['Первый защитник','Второй защитник','Удар по воротам'][count]+' · '+(boost?(speed?'Рывок спасёт один раз':'Мощный удар пробьёт блок'):'Рывок использован');
      btns.forEach((b,i)=>{b.disabled=false;b.dataset.free=blockers[count]===i?'no':'yes'});
    }
    function choose(i){
      if(move||won||stopped)return;
      const kick=count===2, blocked=blockers[count]===i;
      const bonus=blocked&&boost&&(kick!==speed);
      if(bonus)boost=false;
      move={i,ok:!blocked||bonus,bonus,start:performance.now(),duration:reduced?150:kick?740:630};
      btns.forEach(b=>b.disabled=true);
      text.textContent=bonus?(kick?'Суперудар!':'Рывок мимо защитника!'):kick?'Удар!':'Обводка!';
      if(sound)sound('kick');
    }
    function resolve(now){
      const ok=move.ok;
      if(count===2&&ok)goalX=side(move.i)*102;
      move=null;
      if(!ok){if(sound)sound('whistle');prompt(true);return}
      count++;
      if(count<3){prompt();return}
      won=true;endTime=now;score.textContent='1:0';text.textContent='Гол! Кубок наш!';tip.textContent='Капитан №40 принёс победу клубу.';
      if(sound)sound('goal');
    }
    const C=ctx;
    function rect(x,y,w,h,color){C.fillStyle=color;C.fillRect(x,y,w,h)}
    function oval(x,y,r,h,color){C.fillStyle=color;C.beginPath();C.ellipse(x,y,r,h,0,0,Math.PI*2);C.fill()}
    function line(x,y,a,b,w,color){C.strokeStyle=color;C.lineWidth=w;C.beginPath();C.moveTo(x,y);C.lineTo(a,b);C.stroke()}
    function polygon(points,color){C.fillStyle=color;C.beginPath();points.forEach(([x,y])=>C.lineTo(x,y));C.closePath();C.fill()}
    function label(str,x,y,size,color){C.fillStyle=color;C.font='900 '+size+'px Arial';C.textAlign='center';C.fillText(str,x,y)}
    // Generate the crowd, floodlights, net and grass once for each viewport.
    const backdrop=document.createElement('canvas');
    let scale=1;
    function resize(){
      const r=canvas.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);
      if(!r.width||!r.height)return;
      canvas.width=backdrop.width=Math.round(r.width*d);canvas.height=backdrop.height=Math.round(r.height*d);
      scale=Math.min(canvas.height/430,canvas.width/412);
      const w=canvas.width/scale,h=canvas.height/scale;
      C.setTransform(scale,0,0,scale,canvas.width/2,(canvas.height-430*scale)/2);
      const grass=C.createLinearGradient(0,55,0,430);
      grass.addColorStop(0,'#1b6542');grass.addColorStop(.52,'#38955a');grass.addColorStop(1,'#0b5339');
      rect(-w/2,-h,w,h*3,grass);
      for(let j=-15;j<=15;j+=2)polygon([[j*55,55],[(j+1)*55,55],[(j+1)*190,600],[j*190,600]],'#cdef8d15');
      rect(-w/2,-h,w,h+61,'#241718');
      let seed=90;const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
      const kit=['#8c0c18','#d43130','#eab580','#f0dcad','#590e14','#b71920'];
      for(let i=0;i<1900;i++)rect((rng()-.5)*w,40-rng()*110,2+rng()*4,5,kit[Math.floor(rng()*6)]);
      rect(-w/2,36,w,23,'#8a0b17');
      for(let i=-6;i<7;i++)label('★  АСКАР  FC  ★',i*150,52,13,'#ffe19f');
      for(let k of [-1,1]){
        let x=k*(w*.5-34);
        for(let i=0;i<7;i++)rect(x-25+i*8,0,6,9,'#fffae2');
        polygon([[x-25,9],[x+30,9],[k*27,430],[k*w/2,430]],'#fff9cd11');
      }
      const chalk='#f2ffe9be';
      for(let k of [-1,1]){
        line(k*198,76,k*292,209,3,chalk);
        line(k*183,77,k*520,430,3,chalk);
      }
      line(-w/2,76,w/2,76,3,chalk);line(-292,209,292,209,3,chalk);
      oval(0,162,5,3,chalk);C.strokeStyle=chalk;C.lineWidth=3;C.beginPath();C.ellipse(0,197,101,49,0,.26,Math.PI-.26);C.stroke();
      rect(-142,12,284,68,'#1429339e');
      for(let i=-140;i<=140;i+=10)line(i,12,i,77,1,'#c7ece1aa');
      for(let i=13;i<=77;i+=9)line(-140,i,140,i,1,'#c7ece1aa');
      line(-143,11,143,11,7,'#fffbea');for(let k of [-1,1])line(k*143,11,k*143,82,7,'#fffbea');
      backdrop.getContext('2d').drawImage(canvas,0,0);
    }
    function athlete(x,y,z,role,phase,lean=0){
      const red=role==='red',keeper=role==='keeper',shirt=red?'#da1426':keeper?'#ffc42d':'#164abd',pants=red?'#fdf8e8':'#0e203c';
      const sk=keeper?'#c8804f':red?'#e79d64':'#ffd09b',step=Math.sin(phase)*5;
      C.save();C.translate(x,y);C.scale(z,z);oval(2,0,29,6,'#001d2166');C.rotate(lean);
      C.lineCap='round';
      for(const k of [-1,1]){
        const fx=11*k+step,fy=-4+Math.min(0,k*step);
        line(7*k,-29,fx,fy,10,shirt);line(fx,-12,fx,fy,8,'#faf1d2');line(fx-2,-2+fy,fx+5,-1+fy,8,'#141829');
        line(5*k,-33,9*k,-21,14,pants);
        const wy=keeper?-57:-30+k*step;
        line(14*k,-48,(keeper?34:24)*k,wy,9,sk);
        line(12*k,-49,(keeper?24:20)*k,keeper?-53:-42,13,shirt);
        oval((keeper?34:24)*k,wy,keeper?7:5,keeper?7:5,keeper?'#fff':sk);
      }
      polygon([[-15,-54],[15,-54],[14,-30],[-14,-30]],shirt);
      rect(-14,-32,28,3,red?'#870011':'#0a265980');
      line(-12,-52,12,-52,3,'#fff5b3');
      label(red?'40':keeper?'1':'5',0,-35,16,keeper?'#643405':'#fff');
      oval(0,-65,15,16,sk);oval(0,-72,16,10,'#302020');
      if(red)oval(0,-66,15,11,'#302020');
      else {oval(-6,-64,2,2,'#231d24');oval(6,-64,2,2,'#231d24')}
      C.restore();
    }
    function ball(x,y,r,spin){
      C.save();C.translate(x,y);C.rotate(spin);oval(0,0,r,r,'#fffaf3');
      for(let k=0;k<5;k++){C.rotate(2*Math.PI/5);polygon([[-r*.34,-r*.92],[r*.34,-r*.92],[0,-r*.62]],'#1b2436')}
      polygon(Array.from({length:5},(_,i)=>[Math.cos(i*1.257)*r*.42,Math.sin(i*1.257)*r*.42]),'#1b2436');C.restore();
    }
    function draw(now){
      if(stopped)return;
      C.setTransform(1,0,0,1,0,0);C.drawImage(backdrop,0,0);
      C.setTransform(scale,0,0,scale,canvas.width/2,(canvas.height-430*scale)/2);
      let t=move?Math.min(1,(now-move.start)/move.duration):0;
      const d=move?side(move.i):0,kick=count>=2,a=reduced?0:now/240;
      const ease=t*t*(3-2*t),arc=Math.sin(t*Math.PI);
      let x=kick?0:d*arc*(move?.bonus?161:104),y=391-67*Math.min(count,2)-(kick?0:67*ease);
      if(!kick&&move&&!move.ok){x=d*arc*67;y=391-67*count-arc*55}
      const g=side(blockers[2]);
      athlete(g*(65+(kick?ease*37:0)),91,.85,'keeper',a,kick?ease*g*.78:0);
      for(let j=1;j>=count;j--){
        const active=j===count,xx=side(blockers[j])*(active?69:58);
        athlete(xx,305-j*85,active?1.05:.86,'blue',a,.04*Math.sin(a));
      }
      if(!move&&!won){
        const open=-side(blockers[count]),tx=open*(kick?98:109),ty=kick?54:281-count*85;
        C.save();C.setLineDash([6,9]);C.lineDashOffset=-a*4;line(0,y-74,tx,ty,3,'#ffe088b0');C.restore();
        oval(tx,ty,23+2*Math.sin(a),20,'#ffc429ed');label(open<0?'←':'→',tx,ty+9,29,'#341808');
      }
      athlete(x,y,1.14,'red',move?t*22:a*.42,d*.15*arc);
      const bx=won?goalX:kick?mix(17,d*102,ease):x+19;
      const by=won?45:kick?mix(y-17,move?.ok?45:69,ease)-arc*58:y-19-3*Math.sin(a);
      oval(bx,by+14+arc*36,13,4,'#062b3077');ball(bx,by,won?10:15-(kick?5*t:0),t*13);
      if(!move&&!won){polygon([[x-10,y-112],[x+10,y-112],[x,y-100]],'#ffda4b')}
      if(move&&t>=1)resolve(now);
      if(won){
        const dt=now-endTime;
        for(let i=0;i<62;i++){rect((i%13-6)*39+Math.sin(i+dt/180)*20,(i*37+dt*.37)%495-50,5,11,i%2?'#ffcd49':'#ff2b37')}
        if(dt>950){stopped=true;if(onWin)onWin();return}
      }
      frame=requestAnimationFrame(draw);
    }
    const obs=new ResizeObserver(resize);obs.observe(canvas);resize();prompt();
    btns.forEach((b,i)=>b.onclick=()=>choose(i));
    canvas.onclick=e=>{const r=canvas.getBoundingClientRect();choose(+(e.clientX>r.left+r.width/2))};
    function key(e){
      if(!root.isConnected||!root.getClientRects().length||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)choose(+(e.key==='ArrowRight'))}
    }
    document.addEventListener('keydown',key);frame=requestAnimationFrame(draw);
    return ()=>{stopped=true;cancelAnimationFrame(frame);obs.disconnect();document.removeEventListener('keydown',key);root.remove()};
  };
})();
