'use strict';
const lessons=[
 {age:10,action:'lock',goal:1,hint:'Face Renji and lock on',key:'R',touch:'LOCK'},
 {age:12,action:'block',goal:2,hint:'Hold guard facing his light strike',key:'G',touch:'BLOCK'},
 {age:14,action:'dodge',goal:2,hint:'Dodge as the raised blade comes down',key:'Shift',touch:'DODGE'},
 {age:16,action:'strike',goal:2,hint:'Close the gap and land two katana cuts',key:'Space',touch:'SLASH'},
 {age:18,action:'form',goal:1,hint:'Channel your form near Renji',key:'F',touch:'FORM'}
];
let lockTarget=null,guardTouch=false,rollTime=0,rollWait=0,rollX=0,rollY=0,evading=null;
function resetCombat(){lockTarget=null;guardTouch=false;evading=null;rollTime=rollWait=0}
function guarding(){return !rollTime&&(guardTouch||keys.has('g'))}
function practice(){return chapterMode()&&s.chapter?.stage==='training'}
function lesson(){return lessons[s.chapter.lesson||0]}
function award(action){
 if(!practice()||lesson().action!==action)return;
 const step=lesson();s.chapter.reps=(s.chapter.reps||0)+1;tone(390,.12);
 if(s.chapter.reps>=step.goal){
   record(s,'objective','fuji-'+step.action,'mastered');
   if(step.action==='form'){record(s,'objective','fuji-mastery',s.form);resetCombat();setStage('summons');return}
   s.chapter.lesson=(s.chapter.lesson||0)+1;s.chapter.reps=0;
   const teacher=s.enemies[0];teacher.windup=0;teacher.attack=1.1;
 }
 checkpoint()
}
function enterPractice(){
 if(!s.enemies.some(e=>e.sensei)){s.x=6.5;s.y=20.5;s.a=0;s.enemies=[{...mob(8,20),hp:100,sensei:true}];s.weapon=1;s.chapter.lesson=0;s.chapter.reps=0;checkpoint()}
 panel.close()
}
function targetable(e){return e&&e.hp>0&&s.enemies.includes(e)&&Math.hypot(e.x-s.x,e.y-s.y)<17&&visible(s,s.x,s.y,e.x,e.y)}
function toggleFocus(){
 if(!playing||panel.open)return;
 if(lockTarget){lockTarget=null;return}
 let best=Infinity;
 for(const e of s.enemies){if(!targetable(e))continue;const dx=e.x-s.x,dy=e.y-s.y,angle=Math.atan2(dy,dx)-s.a;
 const score=Math.hypot(dx,dy)+4*(1-Math.cos(angle));if(score<best){best=score;lockTarget=e}}
 if(lockTarget){s.a=Math.atan2(lockTarget.y-s.y,lockTarget.x-s.x);award('lock')}else tell('No visible target in range')
}
function dodge(){
 if(!playing||panel.open||rollWait>0)return;
 let f=stickY+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
 let r=stickX+Number(keys.has('d'))-Number(keys.has('a'));if(Math.hypot(f,r)<.15)r=1;
 const len=Math.hypot(f,r),heading=outdoors(s)?followCamera().a:s.a;rollX=(Math.cos(heading)*f-Math.sin(heading)*r)/len;rollY=(Math.sin(heading)*f+Math.cos(heading)*r)/len;
 evading=s.enemies.find(e=>e.hp>0&&e.windup>0&&Math.hypot(e.x-s.x,e.y-s.y)<(e.reach||2.2))||null;
 rollTime=.36;rollWait=s.valley?.wins>=2?.63:.92;tone(112,.09)
}
function stepCombat(dt){
 if(!targetable(lockTarget))lockTarget=null;
 if(lockTarget)s.a=Math.atan2(lockTarget.y-s.y,lockTarget.x-s.x);
 rollWait=Math.max(0,rollWait-dt);
 if(rollTime){const step=Math.min(dt,rollTime);move(s,s,rollX*step*5.3,rollY*step*5.3);rollTime=Math.max(0,rollTime-step);if(!rollTime)evading=null}
}
function receiveSwing(e,reach,damage){
 const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);
 if(rollTime>0&&(evading===e||d<reach)){award('dodge');return}
 if(d>=reach||s.ward>0)return;
 if(guarding()&&(dx*Math.cos(s.a)+dy*Math.sin(s.a))>=0&&!e.heavy){tone(520,.1);award('block');return}
 if(!practice())s.hp-=damage
}
function practiceTick(dt){
 const e=s.enemies[0];e.hp=100;e.hit=Math.max(0,(e.hit||0)-dt);
 const action=lesson().action;if(action!=='block'&&action!=='dodge')return;
 const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy);
 if(e.windup>0){e.windup-=dt;if(e.windup<=0)receiveSwing(e,e.reach,0);return}
 if(d>1.6)move(s,e,dx/d*dt,dy/d*dt);
 e.attack-=dt;if(e.attack<=0&&d<2.4){e.heavy=action==='dodge';e.reach=e.heavy?3.2:2.25;e.windup=e.heavy?1.2:.8;e.attack=1;tone(e.heavy?95:180,.15)}
}
function lessonHUD(){
 const step=lesson(),e=s.enemies[0],mobile=matchMedia('(pointer:coarse)').matches;
 el('weatherTag').textContent='FUJI DOJO · AGE '+step.age+' · '+(s.chapter.reps||0)+' / '+step.goal;
 el('hud').textContent=(e.windup>0?(e.windup<.32?'NOW · ':'WINDUP · '):'')+step.hint+' ['+(mobile?step.touch:step.key)+']'
}
