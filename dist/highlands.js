'use strict';
const valleyKey='ashfall-fuji-highlands-v1';
const sites=[
 {x:43,y:44,name:'Reedbank Ferry',boss:'Ono Nagi',color:'Riverglass',hp:54,damage:12,reward:'Riverstone edge',clue:'Follow the river north. At the cedar gate, dodge the captain’s third swing.'},
 {x:92,y:133,name:'Cedar Pass',boss:'Sugi Akio',color:'Stormstep',hp:72,damage:15,reward:'Braided sandals',clue:'Cross the shallows east to the stone lanterns. The keeper pauses after his sweep.'},
 {x:151,y:87,name:'Kitsune Lanterns',boss:'Inaba Rei',color:'Sakura Veil',hp:92,damage:18,reward:'Incense charm',clue:'Climb the eastern ridge to the red torii. Save your form for the gatekeeper’s recovery.'},
 {x:196,y:146,name:'Vermilion Ridge',boss:'Toriya Gen',color:'Cinderwheel',hp:116,damage:21,reward:'Tempered blade',clue:'Iori waits beyond the last torii, southeast at the eclipse shrine. His third blow breaks guard.'},
 {x:224,y:61,name:'Eclipse Shrine',boss:'Kurose Iori',color:'Cinderwheel',hp:148,damage:26,reward:'The silent bell',clue:'The forged orders are yours. Carry the truth back to Fuji.'}
];
const valleySize=[256,192];
function outdoors(v){return !!(v?.valley||v?.chapter)}
function riverX(y){return 119+12*Math.sin(y*.048)+7*Math.cos(y*.089)}
function riverDepth(x,y){return Math.max(0,1-Math.abs(x-riverX(y))/4.3)}
function ground(x,y){const d=riverDepth(x,y);return (1-d)*(2.2*Math.sin(x*.035)*Math.cos(y*.044)+1.8*Math.sin(y*.055+x*.016)+.65*Math.sin(x*.13+y*.07))-d*.8}
function fieldNoise(x,y){const k=Math.sin(x*127.1+y*311.7)*43758.5453;return k-Math.floor(k)}
const scenery=[];
for(let i=0;i<3600;i++){const x=1+fieldNoise(i,5)*254,y=1+fieldNoise(i,8)*190,n=fieldNoise(i,12);
 if(riverDepth(x,y)>.05||sites.some(p=>Math.hypot(x-p.x,y-p.y)<4))continue;
 const type=n<.16?'rock':n<.22?'sakura':n<.52?'cedar':'grass';scenery.push({x,y,type,h:fieldNoise(i,1)*.85+.68})}
function valleyStart(){
 saveKey=valleyKey;
 const prior=saved();
 if(!prior){const form=s.form;s=fresh();s.valley={wins:0};s.form=form||null;s.weapon=1;s.x=26;s.y=32;s.a=.6;s.enemies=[];checkpoint()}
 start()
}
function valleySite(){return sites.find(p=>Math.hypot(p.x-s.x,p.y-s.y)<6)}
function valleyUse(){
 if(s.enemies.length)return;const p=valleySite();if(!p){tell('Approach a torii gate · M opens your atlas');return}
 const i=sites.indexOf(p);
 if(i!==s.valley.wins){tell(i<s.valley.wins?'This shrine is at peace':'Find the clue at '+sites[s.valley.wins].name);return}
 s.hp=s.max;s.cooldown=0;checkpoint();resetCombat();
 s.enemies=[{...mob(p.x,p.y),hp:p.hp,attack:1,alert:true,beat:0},...[-1,1].map((side,k)=>({...mob(p.x+side*4,p.y+3),hp:18+i*4,attack:3+k*1.3,alert:true,guard:true,delay:3+k*2}))];s.a=Math.atan2(p.y-s.y,p.x-s.x);tone(130,.35)
}
function valleyTick(dt){
 const i=s.valley.wins,e=s.enemies[0];s.elapsed+=dt;
 if(!e)return;const p=sites[i];
 escortTick(dt,i);
 if(s.enemies.every(enemy=>enemy.hp<=0)){s.enemies=[];resetCombat();s.valley.wins++;s.hp=s.max;s.ammo[0]+=18;checkpoint();
 modal(i===4?'The eclipse passes':p.reward,i===4?'<p>Haru catches the falling bell before it strikes the stone. Iori’s seal on the forged orders finally answers Renji’s last question. Sunlight returns to the valley.</p>':'<p>'+p.boss+' yields. '+['Your katana gains two damage.','Your dodge recovers faster.','Your breathing form recovers faster.','Your katana gains three more damage.'][i]+'</p><p>'+p.clue+'</p>');option('Explore the highlands',close);return}
 if(e.hp<=0)return;
 const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy);e.hit=Math.max(0,(e.hit||0)-dt);
 if(e.stun>0){e.stun-=dt;return}
 if(e.windup>0){
   e.windup-=dt;if(e.windup<=0){
     if(e.tech==='thrust'&&d>0){for(let j=0;j<5;j++)move(s,e,.18*dx/d,.18*dy/d)}
     receiveSwing(e,e.reach,p.damage+(e.heavy?5:0));
     if(e.tech==='double'){e.windup=.52;e.tech='return cut';e.heavy=false;e.reach=2.4}
   }return
 }
 if(d>1.3)move(s,e,dx/d*dt*(1.35+i*.22),dy/d*dt*(1.35+i*.22));e.attack-=dt;
 if(d<3.1&&e.attack<=0){e.beat++;const technique=['thrust','sweep','double','crushing cut'];
 e.tech=e.beat%3===0?technique[i===4?(Math.floor(e.beat/3)-1)%4:i]:'cut';
 e.heavy=e.tech==='sweep'||e.tech==='crushing cut';e.reach=e.tech==='sweep'?3.7:e.heavy?3.2:2.3;
 e.windup=(e.heavy?1.2:.8)-i*.045;e.attack=e.tech==='crushing cut'?2.25:(e.heavy?1.7:1.15)-i*.1;tone(e.heavy?90:170,.11)}
}
function escortTick(dt,tier){
 for(const e of s.enemies.slice(1)){
  if(e.hp<=0)continue;e.hit=Math.max(0,(e.hit||0)-dt);
  if(e.delay>0){e.delay-=dt;continue}if(e.stun>0){e.stun-=dt;continue}
  const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy);
  if(e.windup>0){e.windup-=dt;if(e.windup<=0)receiveSwing(e,2.1,6+tier);continue}
  if(d>1.6)move(s,e,dx/d*dt*1.05,dy/d*dt*1.05);
  e.attack-=dt;
  if(d<2.5&&e.attack<=0&&!s.enemies.some(other=>other!==e&&other.hp>0&&other.windup>0)){
   e.windup=1.05;e.reach=2.1;e.attack=2.8;tone(220,.1)
  }
 }
}
function valleyAtlas(){
 modal('Fuji highlands','<canvas id="map" width="512" height="384"></canvas><p>Cross the blue river at any point. Gold marks the next duel.</p>');
 const g=el('map').getContext('2d');g.fillStyle='#424d42';g.fillRect(0,0,512,384);g.strokeStyle='#79adad';g.lineWidth=13;g.beginPath();
 for(let y=0;y<192;y++){if(y)g.lineTo(riverX(y)*2,y*2);else g.moveTo(riverX(y)*2,0)}g.stroke();
 g.font='bold 13px monospace';sites.forEach((p,i)=>{g.fillStyle=i===s.valley.wins?'#ffd373':'#d2c9af';g.fillRect(p.x*2-4,p.y*2-4,8,8);g.fillText(p.name,Math.min(375,p.x*2-24),p.y*2-9)});g.fillStyle='#fff';g.beginPath();g.arc(s.x*2,s.y*2,5,0,7);g.fill();for(let i=0;i<s.valley.wins;i++){const line=document.createElement('p');line.textContent=sites[i].reward+' · '+sites[i].clue;el('body').append(line)}
}
function renderValley(){
 const w=Math.min(740,Math.round(innerWidth*.7)),h=Math.round(w*innerHeight/innerWidth);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const cam=followCamera(),distance=Math.max(6.8,4.4*w/h),g=ctx,c=Math.cos(cam.a),n=Math.sin(cam.a),scale=w*.76,mid=h*(.37+cam.lift),cx=cam.x-distance*c,cy=cam.y-distance*n,eye=ground(s.x,s.y)+2.45;
 const eclipse=!!(s.valley?.wins===4&&s.enemies.length),now=performance.now()/1000;
 function project(x,y,z){const dx=x-cx,dy=y-cy,d=dx*c+dy*n;return {x:w/2+(dy*c-dx*n)*scale/d,y:mid+(eye-z)*scale/d,d}}
 function poly(points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 const skyColor=g.createLinearGradient(0,0,0,mid*1.5);skyColor.addColorStop(0,eclipse?'#23253b':'#7596ad');skyColor.addColorStop(1,eclipse?'#b87660':'#eed4b0');g.fillStyle=skyColor;g.fillRect(0,0,w,h);
 const sunX=w*(.67+.12*Math.sin(cam.a)),sunY=mid*.35,r=Math.max(9,h*.045);
 g.save();g.shadowColor=eclipse?'#fff1b2':'#ffe0a0';g.shadowBlur=eclipse?22:10;g.fillStyle='#ffe4ac';g.beginPath();g.arc(sunX,sunY,r*1.13,0,7);g.fill();g.restore();
 if(eclipse){g.fillStyle='#242330';g.beginPath();g.arc(sunX,sunY,r,0,7);g.fill()}
 const peak=w*(.5+.55*Math.sin(cam.a-.4));poly([[-w,mid+8],[peak-w*.55,mid],[peak-w*.026,mid*.34],[peak+w*.025,mid*.34],[peak+w*.56,mid],[2*w,mid+8]],eclipse?'#565368':'#83909d');
 poly([[peak-w*.17,mid*.53],[peak-w*.026,mid*.34],[peak+w*.025,mid*.34],[peak+w*.16,mid*.52],[peak+w*.045,mid*.43],[peak,mid*.47],[peak-w*.045,mid*.42]],'#e5ded0');
 for(let i=0;i<2;i++){const pts=[[0,h]];for(let x=0;x<=w+10;x+=8)pts.push([x,mid+(i+1)*6+Math.sin(x/w*9+cam.a*2+i)*9+Math.sin(x/w*22+cam.a*4)*3]);pts.push([w,h]);poly(pts,i?'#697b72':'#87958b')}
 const rows=[];for(let d=.65;d<113;d=d*1.14+.18){const row=[];for(let j=-12;j<=12;j++){const side=j*d/15,x=cx+c*d-n*side,y=cy+n*d+c*side;row.push({x,y,height:ground(x,y),px:w/2+side*scale/d})}rows.push({d,row})}
 for(let i=rows.length-2;i>=0;i--){const near=rows[i],far=rows[i+1];for(let j=0;j<24;j++){const a=near.row[j],b=near.row[j+1],f=far.row[j],q=far.row[j+1];
 const X=(a.x+q.x)/2,Y=(a.y+q.y)/2,water=riverDepth(X,Y),light=Math.round(42+4*Math.sin(X*.1)+4*Math.cos(Y*.08)+3*a.height+(eclipse?-18:0));
 const py=(v,d)=>mid+(eye-v.height)*scale/d;poly([[a.px-1,py(a,near.d)+1],[b.px+1,py(b,near.d)+1],[q.px+1,py(q,far.d)-1],[f.px-1,py(f,far.d)-1]],water>.07?'hsl(184 24% '+(light+9+2*Math.sin(now*2+Y))+'%)':'hsl('+Math.round(73+9*Math.sin(Y*.08))+' 22% '+light+'%)')}}
 const objects=[];
 function add(o){const p=project(o.x,o.y,ground(o.x,o.y));if(p.d>.5&&p.d<100&&p.x>-scale/p.d*3&&p.x<w+scale/p.d*3)objects.push({o,p})}
 for(const t of scenery)if(Math.abs(t.x-s.x)<100&&Math.abs(t.y-s.y)<100)add(t);
 if(s.valley)sites.forEach((p,i)=>add({...p,type:'gate',idx:i}));else if(travelMarks[s.chapter.stage]){const [x,y]=travelMarks[s.chapter.stage];add({x,y,type:'gate'})}
 s.enemies.forEach(e=>{if(e.hp>0)add({...e,type:'enemy',focused:e===lockTarget})});add({x:s.x,y:s.y,type:'hero'});
 objects.sort((a,b)=>b.p.d-a.p.d);
 for(const {o,p} of objects){const z=scale/p.d,x=p.x,y=p.y;
 g.save();g.translate(x,y);g.scale(z,z);
 if(o.type==='cedar'||o.type==='sakura'){g.scale(o.h,o.h);g.fillStyle='#534a3e';g.fillRect(-.12,-2.45,.25,2.45);if(o.type==='cedar'){for(let k=0;k<3;k++)poly([[-1+k*.17,-1-k*.7],[.05,-2.85-k*.5],[1-k*.17,-1.03-k*.7]],['#354e48','#3f5c51','#4e6958'][k])}else{for(let k=0;k<5;k++){g.fillStyle=['#bb8d90','#dfaaa9','#efc4bc','#d7a6a4','#f4cfc3'][k];g.beginPath();g.ellipse(Math.sin(k*2)*.68,-2.3-k*.14,.92,.62,k*.15,0,7);g.fill()}}}
 else if(o.type==='rock'){g.scale(o.h,o.h);poly([[-.9,0],[-.7,-.45],[-.2,-.74],[.53,-.6],[.88,-.12],[.51,.03]],'#69716a');poly([[-.7,-.45],[-.2,-.74],[.53,-.6],[.08,-.38]],'#9ba197')}
 else if(o.type==='grass'){g.strokeStyle='#babe88';g.lineWidth=.045;g.beginPath();g.moveTo(-.1,0);g.lineTo(-.22,-.45);g.moveTo(0,0);g.lineTo(.08,-.63);g.stroke()}
 else if(o.type==='gate'){g.fillStyle='#ab4c38';g.fillRect(-1.14,-3.8,.23,3.8);g.fillRect(.92,-3.8,.23,3.8);g.fillRect(-1.5,-3.15,3,.21);poly([[-1.72,-3.95],[0,-3.78],[1.72,-3.95],[1.55,-3.59],[-1.55,-3.59]],'#813d32');g.fillStyle='#393837';g.fillRect(-1.15,-.55,.26,.55);g.fillRect(.91,-.55,.26,.55)}
 else if(o.type==='hero'||o.type==='enemy'){const hero=o.type==='hero';swordsman(g,0,0,hero?(practice()?(.79+(lesson().age-10)*.024):1.03):1.22,hero?s.form:s.valley?sites[s.valley.wins]?.color:'Cinderwheel',walk,hero?(guarding()?.58:Math.max(formClock/1.15,flash/.13)):o.windup>0?.75:.1,1,!hero||Math.cos(s.a-cam.a)<0,hero&&s.weapon===0);if(hero&&formClock>0)flourish(g,0,-.55,.62,s.form,1.15-formClock);if(o.windup>0||o.focused){g.strokeStyle=o.windup>0?'#ffb65e':'#fff1cd';g.lineWidth=.024;g.beginPath();g.arc(0,-1.4,.09,0,7);g.stroke()}}
 g.restore()}
 el('breath').textContent=s.cooldown>0?Math.ceil(s.cooldown)+'s':'FORM';el('blast').textContent=s.weapon?'SLASH':'FIRE';el('guard').classList.toggle('engaged',guarding());el('focus').classList.toggle('engaged',!!lockTarget);el('dodge').disabled=rollWait>0;
 el('vitals').textContent=(s.weapon?s.form+' · KATANA':'ASH PISTOL · '+s.ammo[0]);ambientLevel(eclipse?-.9:.55,sound);
 if(!s.valley){chapterHUD();return}
 const i=s.valley.wins,e=s.enemies[0],p=sites[i],local=valleySite();
 el('weatherTag').textContent=eclipse?'TOTAL SOLAR ECLIPSE':local?local.name.toUpperCase():riverDepth(s.x,s.y)>.1?'RIVER SHALLOWS':'FUJI HIGHLANDS';
 let task='The highlands are at peace';if(p){const a=Math.atan2(p.y-s.y,p.x-s.x)-s.a;task=(Math.cos(a)>.94?'▲ ':Math.sin(a)>0?'▶ ':'◀ ')+p.name+' · '+Math.round(Math.hypot(p.x-s.x,p.y-s.y))+' m';if(local===p)task='[E / USE] Challenge '+p.boss;if(e)task=(e.hp>0?p.boss:'Defeat the remaining guards')+' · '+Math.max(0,Math.ceil(e.hp))+'/'+p.hp+(e.windup>0?(' · '+e.tech.toUpperCase()):'')+' · Guards '+s.enemies.slice(1).filter(g=>g.hp>0).length}
 el('hud').textContent='♥ '+Math.ceil(s.hp)+' / '+(msgTime>0&&!e?msg:task)
}
