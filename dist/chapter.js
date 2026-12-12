'use strict';
const chapterKey='ashfall-fuji-chapter-one';
const chapterStages=['origin','blade','training','summons','duel','ascent','farewell','memorial','years','trail','complete'];
const rites=[
 ['Break the earth','Cut the first edge of the grave beside the cedar.'],
 ['Lift the earth','Lift another spadeful onto the bank.'],
 ['Deepen the resting place','Finish digging beneath the roots.'],
 ['Lower Renji','Lower your teacher, wrapped in his travel cloak.'],
 ['Lay Sumi beside him','Set Sumi down beside Renji and tuck in his red collar.'],
 ['Return the earth','Draw the loose soil back over them.'],
 ['Set the memorial stone','Turn the smooth face toward the morning sun.'],
 ['Offer incense','Place a stick of incense before the stone.'],
 ['Join your palms and bow','Keep a moment of silence in gasshō, palms together.']
];
const travelMarks={ascent:[13.5,19.5],trail:[12.5,23.5]};
function chapterMode(){return saveKey===chapterKey}
function setStage(stage){s.chapter.stage=stage;checkpoint();presentChapter()}
function initChapter(){s.chapter={stage:'origin',rite:0};s.enemies=[]}
function chapterScreen(title,caption,scene,buttons){
 modal(title,'<canvas id="memory" width="720" height="300"></canvas><p id="storyLine"></p>');
 const surface=el('memory'),g=surface.getContext('2d'),text=el('storyLine'),began=performance.now();
 function paint(now){if(!surface.isConnected||!panel.open)return;const t=(now-began)/1000;drawMemory(g,scene,t);text.textContent=typeof caption==='function'?caption(t):caption;requestAnimationFrame(paint)}
 paint(began);for(const [label,act] of buttons)option(label,act);if(scene==='training')el('body').querySelector('button').disabled=true
}
function presentChapter(){
 const stage=s.chapter.stage;
 if(stage==='origin')chapterScreen('Arai Haru · Age 10',t=>t<3?'Haru grew up in a ferryman’s house. He knew the river by the sound it made under the floorboards.':t<6?'The spring flood took the house. Haru reached the bank carrying his mother’s little brass bell.':'Sumi heard the bell first. Sakaki Renji followed his dog down from Fuji and found the boy among the reeds.','origin',[['Follow Renji to Fuji',()=>setStage('blade')]]);
 else if(stage==='blade'){if(s.form)firstDraw(s.form);else chooseSchool()}
 else if(stage==='training')enterPractice();
 else if(stage==='summons')chapterScreen('The bell below the pass','Age 18. A quarry runner reports raiders. Haru answers alone. Below the trail waits the Bell Warden, carrying a second bell with the same call.','summons',[['Descend to the pass',beginDuel]]);
 else if(stage==='duel'||stage==='ascent'||stage==='trail'){panel.close();tell(stage==='duel'?'Bell Warden · Move aside when his blade flashes':stage==='ascent'?'Return to Renji at the cedar marker':'Find the witness at the mountain road')}
 else if(stage==='farewell')chapterScreen('The last tap',t=>t<3?'Above the cedar line, Renji’s old rival Kurose Iori pulls his blade free and disappears into the pines.':'Haru reaches Renji. His teacher taps twice against Haru’s wrist, just as he did on their first morning. There is no third tap. Sumi lies still at his side.','farewell',[['Stay with Renji and Sumi',()=>setStage('memorial')]]);
 else if(stage==='memorial')showMemorial();
 else if(stage==='years')chapterScreen('A bell without a clapper',t=>t<3?'Age 19. Haru traces the Warden’s false bell to a foundry on the east road.':t<6?'Age 21. A ledger gives him the name of the household that ordered two identical bells.':'Age 23. A surviving courier agrees to meet Haru below Fuji. For the first time in five years, the trail has a living witness.','years',[['Meet the courier',()=>{s.x=5.5;s.y=20.5;s.a=.28;s.enemies=[];setStage('trail')}]]);
 else if(stage==='complete')chapterScreen('Chapter One complete · Age 23','The courier hands Haru the other half of the order. Iori signed it. Haru ties his mother’s bell to his sword belt and takes the east road. His pursuit has begun.','complete',[['Follow the east road',valleyStart],['Return to title',home],['Replay Chapter One',restart]]);
}

function beginDuel(){
 s.x=5.5;s.y=19.5;s.a=0;s.hp=s.max;s.weapon=1;s.cooldown=0;
 s.enemies=[{...mob(12,19),hp:46,attack:1.2,alert:true,beat:0}];setStage('duel')
}
function duelTick(dt){
 const e=s.enemies[0];if(e.hp<=0){s.hp=s.max;s.enemies=[];setStage('ascent');return}
 const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy);e.hit=Math.max(0,(e.hit||0)-dt);
 if(e.stun>0){e.stun-=dt;return}
 if(e.windup>0){e.windup-=dt;if(e.windup<=0)receiveSwing(e,e.reach,e.heavy?22:11);return}
 if(d>1.4)move(s,e,dx/d*dt*1.16,dy/d*dt*1.16);
 e.attack-=dt;if(d<3&&e.attack<=0){e.heavy=++e.beat%3===0;e.reach=e.heavy?3.2:2.15;e.windup=e.heavy?1.4:.78;e.attack=e.heavy?2:1.35;tone(e.heavy?95:165,.13)}
}
function storyInteract(){
 const k=s.chapter.stage,pos=travelMarks[k];if(!pos)return;
 if(Math.hypot(s.x-pos[0],s.y-pos[1])>2.2){tell(k==='trail'?'Follow the marker to the courier':'Follow the marker back to Renji');return}
 setStage(k==='trail'?'complete':'farewell')
}
function fujiSky(g,w,mid,a){
 const gradient=g.createLinearGradient(0,0,0,mid);gradient.addColorStop(0,'#586883');gradient.addColorStop(1,'#dea786');g.fillStyle=gradient;g.fillRect(0,0,w,mid);
 const peak=w*(.5-.42*Math.sin(a));g.fillStyle='#64647a';g.beginPath();g.moveTo(peak-w*.65,mid);g.lineTo(peak-w*.035,mid*.23);g.lineTo(peak+w*.035,mid*.23);g.lineTo(peak+w*.65,mid);g.fill();
 g.fillStyle='#e5dcd6';g.beginPath();g.moveTo(peak-w*.18,mid*.42);g.lineTo(peak-w*.035,mid*.23);g.lineTo(peak+w*.035,mid*.23);g.lineTo(peak+w*.19,mid*.43);g.lineTo(peak+w*.049,mid*.342);g.lineTo(peak,mid*.37);g.lineTo(peak-w*.043,mid*.33);g.fill()
}
function chapterHUD(){if(practice()){lessonHUD();return}
 const k=s.chapter.stage,pos=travelMarks[k],e=s.enemies[0];
 el('weatherTag').textContent=k==='trail'?'FUJI EAST ROAD · AGE 23':'FUJI PASS · AGE 18';
 let line='';if(k==='duel'&&e)line='BELL WARDEN  '+Math.ceil(Math.max(0,e.hp))+'/46 · '+(e.windup>0?e.heavy?'HEAVY SWEEP':'BLADE RISING':'Duel');
 if(pos){const a=Math.atan2(pos[1]-s.y,pos[0]-s.x)-s.a;line=(Math.hypot(pos[0]-s.x,pos[1]-s.y)<2.2?'[E / USE] ':Math.cos(a)>.95?'▲ ':Math.sin(a)>0?'▶ ':'◀ ')+(k==='trail'?'Meet the courier':'Return to Renji')}
 el('hud').textContent='♥ '+Math.ceil(s.hp)+'  /  '+line;
}
function showMemorial(){
 const i=s.chapter.rite;
 chapterScreen('Beneath the cedar',rites[i][1],'memorial',[[rites[i][0],()=>{
 const button=el('body').querySelector('button');button.disabled=true;ritualMotion=performance.now();const surface=el('memory');
 setTimeout(()=>{if(!surface.isConnected||!panel.open||s.chapter.stage!=='memorial'||s.chapter.rite!==i)return;
 s.chapter.rite++;if(s.chapter.rite===rites.length)setStage('years');else{checkpoint();showMemorial()}},730)
 }]])
}
let ritualMotion=-1000;
function drawMemory(g,scene,t){
 const season=scene==='training'?Math.min(8,Math.floor(t)):0,night=['farewell','memorial','complete'].includes(scene);
 const sky=g.createLinearGradient(0,0,0,300);sky.addColorStop(0,night?'#25263a':['#495c78','#666780','#6e828a','#927669'][season%4]);sky.addColorStop(1,night?'#b08579':'#e7bc99');g.fillStyle=sky;g.fillRect(0,0,720,300);
 function poly(p,c){g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 function ellipse(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 ellipse(501,66,24,24,night?'#dbc8ac':'#ffddae');
 poly([[0,220],[120,180],[208,143],[325,43],[355,42],[467,144],[720,207],[720,300],[0,300]],'#65677b');
 poly([[265,94],[325,43],[355,42],[418,106],[372,78],[357,85],[337,66],[319,80],[307,74]],'#ddd8d0');
 for(let i=0;i<52;i++){const x=i*15,y=182+16*Math.sin(i*.45);poly([[x-17,y+45],[x,y-5-i%4*3],[x+17,y+45]],night?'#3a3b49':'#535b60')}
 poly([[0,218],[196,200],[386,217],[720,196],[720,300],[0,300]],night?'#484048':'#665a54');
 const walk=Math.sin(t*4),hero=(x,y,h,act=0)=>swordsman(g,x,y,h,s.form,walk*2,act,scene==='origin'?0:1,true);
 function dog(x,y){ellipse(x,y,16,8,'#b7855c');ellipse(x+14,y-7,7,8,'#bd956f');poly([[x+10,y-12],[x+11,y-22],[x+16,y-13]],'#a98062');g.fillStyle='#382f31';g.fillRect(x-9,y+4,4,8);g.fillRect(x+7,y+4,4,8);g.fillStyle='#bd544b';g.fillRect(x+9,y-5,6,3)}
 if(scene==='origin'){const rise=Math.min(1,t/3);g.fillStyle='#775d50';g.fillRect(65,192+rise*10,74,45);poly([[53,194+rise*10],[93,158+rise*10],[148,191+rise*10]],'#493e40');g.fillStyle='#af926c';g.fillRect(93,208+rise*10,16,26);g.fillStyle='#455867';g.fillRect(0,249-rise*15,720,66);for(let i=0;i<18;i++){g.fillStyle='#81919a';g.fillRect((i*53+t*23)%720,248+i%5*9,22,1)}hero(252,242,69);swordsman(g,470-Math.min(1,t/6)*140,238,107,null,walk*3,0,0,true);dog(410-Math.min(1,t/5)*130,241)}
 else if(scene==='training'){hero(322,240,72+season*5,(Math.sin(t*4)+1)*.5);swordsman(g,462,238,112,null,0,.12,0,true);dog(494,242);flourish(g,325,192,25+season*3,s.form,t);g.fillStyle='#fff0d0';g.font='bold 22px monospace';g.fillText('AGE '+(10+season),24,36);const b=el('body').querySelector('button');if(b)b.disabled=season<8}
 else if(scene==='memorial'){const i=s.chapter.rite,m=Math.max(0,1-(performance.now()-ritualMotion)/730);ellipse(365,246,20+Math.min(i,4)*10,4+Math.min(i,4)*2,'#2b2729');g.save();if(i===8){g.translate(281,242);g.rotate(Math.sin(m*Math.PI)*.60);g.translate(-281,-242)}hero(281,242+Math.sin(m*Math.PI)*12,96,i<3?m:0);g.restore();
 if(i<3){g.strokeStyle='#b99d7e';g.lineWidth=4;g.beginPath();g.moveTo(304,196);g.lineTo(335+18*m,242-26*m);g.stroke();ellipse(337+18*m,243-26*m,8,5,'#848282')}
 if(m>0&&i===3)ellipse(325+(1-m)*35,206+(1-m)*31,32,7,'#ded0bb');
 if(m>0&&i===4)ellipse(334+(1-m)*64,215+(1-m)*25,12,5,'#b28b6b');
 if(m>0&&i===5)for(let n=0;n<10;n++)ellipse(324+(1-m)*46+n*2,219+(1-m)*22,2,2,'#a17d59');
 if(m>0&&i===6){g.fillStyle='#aaa49b';g.fillRect(320+(1-m)*34,179+(1-m)*19,18,44)}
 if(i>=4&&i<6)ellipse(360,237,33,8,'#ded0bb');if(i===5)ellipse(399,240,12,5,'#b28b6b');if(i>=6)ellipse(363,243,58,11,'#796352');
 if(i>=7){g.fillStyle='#a39d96';g.fillRect(354,198,18,44)}if(i>=8){g.fillStyle='#d7a56f';g.fillRect(384,219,2,23);for(let j=0;j<7;j++)ellipse(385+Math.sin(t+j*.6)*3,217-j*4,2,2,'#d9c7b18c')}}
 else if(scene==='farewell'){hero(244+Math.min(1,t/3)*74,239,106,.15);g.save();g.translate(387,239);g.rotate(-1.35*Math.min(1,Math.max(0,t-.55)));swordsman(g,0,0,77,null,0,0,0,true);g.restore();ellipse(404,245,15,6,'#b58a68');if(t<4)swordsman(g,423+Math.max(0,t-1)*62,232-Math.max(0,t-1)*16,94,null,walk*4,Math.min(1,t/.8),1)}
 else{hero(270+Math.min(1,t/6)*70,245,107,.16);if(scene==='summons')swordsman(g,485,233,106,'Cinderwheel',0,.1,1,true);else{g.fillStyle='#bfa077';g.fillRect(407,191,5,54);g.fillRect(396,190,43,10)}}
 for(let i=0;i<18;i++){const x=(i*61+t*(7+i%5))%720,y=(i*71+t*8)%300;ellipse(x,y,2.1,1,'#f0d8c092')}
}
