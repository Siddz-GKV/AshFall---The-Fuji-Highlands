'use strict';
async function immersive(){if(!matchMedia('(pointer:coarse)').matches)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch{}}

const schools={
 Stormstep:{color:'#ffd563',metal:'gold',lesson:'Cross the gap in one breath.',effect:'Dash forward and cut along your path.'},
 Riverglass:{color:'#75e6ff',metal:'ice blue',lesson:'Let the strike pass through the current.',effect:'Sweep nearby foes and stagger them.'},
 Cinderwheel:{color:'#ff754b',metal:'ember red',lesson:'Carry the ember through the turn.',effect:'Break the guard of enemies in a forward arc.'},
 'Sakura Veil':{color:'#ffaacb',metal:'blossom pink',lesson:'Keep a quiet space inside the storm.',effect:'Recover health and briefly ward incoming strikes.'}
};
let formClock=0;
let orbit={owner:null,a:0,lift:0,x:0,y:0};
function followCamera(){
 if(orbit.owner!==s){orbit={owner:s,a:s.a,lift:0,x:s.x,y:s.y}}
 return orbit
}
function lookAround(dx,dy=0){
 if(!outdoors(s)){s.a+=dx;return}
 const cam=followCamera();cam.a+=dx;cam.lift=Math.max(-.12,Math.min(.18,cam.lift+dy));
}
function followStep(dt){
 if(!outdoors(s))return;const cam=followCamera(),blend=1-Math.exp(-dt*12);
 cam.x+=(s.x-cam.x)*blend;cam.y+=(s.y-cam.y)*blend;
 if(lockTarget){const delta=Math.atan2(Math.sin(s.a-cam.a),Math.cos(s.a-cam.a));cam.a+=delta*(1-Math.exp(-dt*5))}
}

function chaseCamera(state){
 const c=Math.cos(state.a),n=Math.sin(state.a);let x=state.x,y=state.y,d=0;
 for(let step=.12;step<=3.55;step+=.12){const px=state.x-c*step-n*.22*step,py=state.y-n*step+c*.22*step;
 if(solid(state,px,py)||solid(state,px+.1,py)||solid(state,px-.1,py)||solid(state,px,py+.1)||solid(state,px,py-.1))break;
 x=px;y=py;d=step}
 return {x,y,d}
}
function swordsman(g,x,y,size,school,stride,action,draw=1,front=false,pistol=false){
 const color=schools[school]?.color||'#9c9c92',swing=Math.sin(action*Math.PI),strideX=Math.sin(stride)*3;
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 function shape(points,fill){g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=fill;g.fill()}
 function stroke(ax,ay,bx,by,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()}
 g.fillStyle='#17151466';g.beginPath();g.ellipse(0,0,24,4,0,0,7);g.fill();
 stroke(-8,-40,-13+strideX,-4,10,'#3b4148');stroke(8,-40,12-strideX,-4,10,'#242c34');
 stroke(-15+strideX,-3,-9+strideX,-3,7,'#201f22');stroke(9-strideX,-3,16-strideX,-3,7,'#201f22');
 shape([[-16,-69],[-6,-77],[10,-76],[19,-66],[12,-46],[20,-27],[1,-32],[-17,-26],[-12,-45]],'#455964');
 shape([[-14,-66],[-3,-74],[2,-49],[-8,-27],[-18,-26]],'#63767b');
 shape([[-14,-49],[14,-48],[14,-43],[-13,-44]],'#aa6947');
 stroke(-13,-62,-19,-46,10,'#566772');stroke(-19,-46,-15,-39,7,'#a68369');
 shape([[-9,-94],[5,-98],[12,-90],[10,-77],[2,-72],[-8,-77]],front?'#be967a':'#322f32');
 shape([[-13,-88],[-9,-98],[2,-102],[11,-97],[13,-88],[5,-92],[-6,-89],[-9,-82]],'#20232a');
 if(front){stroke(-5,-85,-2,-85,1.6,'#29232b');stroke(5,-85,8,-85,1.6,'#29232b');stroke(1,-82,2,-79,1,'#91694f');stroke(-1,-76,4,-76,1,'#694b41')}
 shape([[-15,-74],[10,-78],[15,-73],[-2,-69],[-18,-53],[-18,-62]],'#b46748');
 stroke(-14,-44,-28,-18,4,'#24282c');
 const hx=15+9*draw+11*swing,hy=-42-11*draw-11*swing;
 stroke(13,-66,19,-54,10,'#4e626e');stroke(19,-54,hx,hy,6,'#c69f83');
 g.save();g.translate(hx,hy);g.rotate(pistol?.9:(1-draw)*2.6+swing*1.6-.55);
 if(pistol){shape([[-4,-12],[4,-13],[5,-2],[1,2],[-4,1]],'#777e7e')}else{
 stroke(0,2,0,-6,3,'#292c31');stroke(-4,-6,4,-6,2,'#e2b977');
 const len=5+draw*40;shape([[-1,-7],[2,-7],[4,-len-4],[2,-len]],color);
 stroke(2,-9,3,-len,1,'#fff5df')}
 g.restore();g.restore();
}
function flourish(g,x,y,r,style,t){
 const color=schools[style].color;g.save();g.translate(x,y);g.strokeStyle=color;g.fillStyle=color;g.globalAlpha=.85;g.lineWidth=Math.max(1,r*.026);
 for(let i=0;i<7;i++){const a=t*4+i*.91;g.beginPath();
 if(style==='Stormstep'){const u=Math.cos(a)*r,v=Math.sin(a)*r*.5;g.moveTo(u,v);g.lineTo(u+r*.15,v-r*.18);g.lineTo(u+r*.08,v-r*.16);g.lineTo(u+r*.32,v-r*.44);g.stroke()}
 else if(style==='Sakura Veil'){g.ellipse(Math.cos(a)*r,Math.sin(a)*r*.65,r*.065,r*.026,a,0,7);g.fill()}
 else{g.ellipse(0,0,r*(1-i*.045),r*(style==='Riverglass'?.25:.65),style==='Riverglass'?.12:a,a,a+2);g.stroke()}}
 g.restore();
}
function chooseSchool(){
 modal('Your first katana','<p>On Mount Fuji, Sakaki Renji lays a sheathed blade across your palms. Sumi settles beside the training stones.</p><p>“Draw on the exhale. Let me see which breath the steel remembers.”</p>');
 for(const [name,f] of Object.entries(schools))option(name+' · '+f.metal+' — '+f.effect,()=>firstDraw(name))
}
function firstDraw(name){
 s.form=name;s.weapon=1;s.cooldown=0;checkpoint();tone(247,.35);
 modal(name,'<canvas id="ritual" width="600" height="245"></canvas><p></p>');
 const stage=el('ritual'),g=stage.getContext('2d'),f=schools[name];el('body').querySelector('p').textContent='Renji: “'+f.lesson+'”';
 const start=performance.now();function animate(now){if(!panel.open||!stage.isConnected)return;const t=(now-start)/1000,draw=Math.max(0,Math.min(1,(t-.4)/1.25));
 g.fillStyle='#20242a';g.fillRect(0,0,600,245);g.fillStyle='#46515b';g.beginPath();g.moveTo(0,190);g.lineTo(125,151);g.lineTo(284,39);g.lineTo(320,39);g.lineTo(450,142);g.lineTo(600,173);g.lineTo(600,245);g.lineTo(0,245);g.fill();g.fillStyle='#d4d2c6';g.beginPath();g.moveTo(245,67);g.lineTo(284,39);g.lineTo(320,39);g.lineTo(355,68);g.lineTo(316,56);g.lineTo(294,65);g.lineTo(277,56);g.fill();swordsman(g,288,230,156,name,0,0,draw,true);if(draw>.4)flourish(g,320,136,75*draw,name,t);requestAnimationFrame(animate)}
 animate(start);if(chapterMode())option('Train with Renji',()=>setStage('training'));else option(s.valley?'Enter the highlands':'Enter the Reach',()=>{panel.close();tell('Q swaps weapons · F channels '+name)})
}
function breathe(){
 if(!playing||panel.open||s.ending||guarding()||rollTime>0)return;
 if(!s.form){chooseSchool();return}if(s.weapon!==1){tell('Equip your katana to channel a form');return}
 if(s.cooldown>0){tell('Recovering · '+Math.ceil(s.cooldown)+'s');return}
 const ox=s.x,oy=s.y,c=Math.cos(s.a),n=Math.sin(s.a);let connected=false;
 s.cooldown=s.valley?.wins>=3?4.8:7;formClock=1.15;tone(({Stormstep:330,Riverglass:264,Cinderwheel:130,'Sakura Veil':392})[s.form],.34);
 if(s.form==='Stormstep')for(let i=0;i<12;i++)move(s,s,c*.18,n*.18);
 if(s.form==='Sakura Veil'){s.hp=Math.min(s.max,s.hp+16);s.ward=2.5}
 for(const e of s.enemies){if(e.hp<=0||!visible(s,ox,oy,e.x,e.y))continue;const dx=e.x-ox,dy=e.y-oy,d=Math.hypot(dx,dy),forward=dx*c+dy*n;
 const reach=s.form==='Stormstep'?forward>=0&&forward<4.7&&Math.abs(dy*c-dx*n)<1.4:s.form==='Cinderwheel'?d<5&&forward>d*.4:s.form==='Riverglass'&&d<3.8;
 if(reach){connected=true;record(s,'engagement',String(s.enemies.indexOf(e)),e.alert?'open':'surprise');e.alert=true;e.hit=.3;e.hp-=s.form==='Cinderwheel'?10:5;if(s.form==='Riverglass'){e.stun=1.8;e.windup=0}if(e.hp<=0)s.kills++}}
 if(practice()&&(connected||(s.form==='Sakura Veil'&&s.enemies.some(e=>Math.hypot(e.x-s.x,e.y-s.y)<4))))award('form');
 tell(s.form);
}
