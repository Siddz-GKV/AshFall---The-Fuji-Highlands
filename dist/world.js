'use strict';
const W=64,H=40,grid=Array.from({length:H},()=>Array(W).fill(1));
function room(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=0}
room(2,14,15,12);room(14,18,30,4);room(12,5,5,14);room(12,3,32,5);room(38,6,6,14);room(37,14,12,13);room(45,18,14,5);room(53,12,9,20);room(44,27,14,5);room(44,25,5,4);
for(const [x,y] of [[7,17],[7,23],[21,4],[31,6],[40,18],[46,23],[56,17],[59,25]])grid[y][x]=1;
const loc={landing:[6.5,20.5],engineer:[13.5,19.5],bridge:[26.5,20.5],winch:[24.5,5.5],fuse:[39.5,6.5],relay:[43.5,17.5],receiver:[56.5,13.5],coil:[54.5,29.5],signal:[57.5,21.5],return:[12.5,20.5]};
const fieldTaps={bridge:[31.5,20.5],winch:[29.5,5.5],relay:[39.5,22.5],receiver:[59.5,16.5],coil:[48.5,29.5],signal:[60.5,25.5]};
for(const [k,pos] of Object.entries(fieldTaps))loc[k+'Tap']=pos;
const names={landing:'Landing antenna',engineer:'Stranded engineer',bridge:'Causeway junction',winch:'Quarry winch',fuse:'Spare fuse',relay:'Repeater mast',receiver:'North receiver',coil:'South receiver',signal:'Signal tower',return:'Landing beacon'};
for(const k of Object.keys(fieldTaps))names[k+'Tap']='Reset '+names[k].toLowerCase()+' breaker';
const trials={landing:[38,'Tune the emergency frequency'],bridge:[72,'Guard the engineer’s repair'],winch:[48,'Raise the quarry winch'],relay:[76,'Align the repeater mast'],receiver:[63,'Charge the north receiver'],coil:[63,'Charge the south receiver'],signal:[85,'Transmit the distress signal']};
const caches=[[10.5,20.5],[26.5,5.5],[26.5,20.5],[42.5,19.5],[55.5,20.5],[55.5,28.5]];
const weapons=[{name:'Ash pistol',range:18,damage:3,delay:.28},{name:'Katana',range:2.7,damage:5,delay:.4}];
function mob(x,y){return {x:x+.5,y:y+.5,hp:6,attack:1}}
function record(s,type,id,value){if(!s.history.some(e=>e.type===type&&e.id===id))s.history.push({type,id,value,at:Math.floor(s.elapsed)})}
function decision(s){return s.history.find(e=>e.type==='decision'&&e.id==='engineer')?.value}
function rescued(s){return decision(s)==='helped'}
function fresh(){return {version:2,form:null,cooldown:0,ward:0,x:4.5,y:20.5,a:0,hp:100,max:100,elapsed:0,history:[],done:[],weather:0,weapon:0,ammo:[60,0],supplies:[],ending:'',kills:0,trial:null,enemies:[[10,21],[15,11],[23,5],[34,5],[41,11],[23,20],[34,19],[42,22],[47,18],[55,22],[58,15],[54,28]].map(p=>mob(...p))}}
function solid(s,x,y){if(outdoors(s))return x<1||y<1||x>255||y>191;const i=Math.floor(x),j=Math.floor(y);return grid[j]?.[i]!==0||(i===18&&j>=18&&j<=21&&!rescued(s))}
function move(s,o,dx,dy){if(!solid(s,o.x+dx+Math.sign(dx)*.18,o.y))o.x+=dx;if(!solid(s,o.x,o.y+dy+Math.sign(dy)*.18))o.y+=dy}
function targets(s){if(s.trial?.needsReset)return [s.trial.k+'Tap'];const route=rescued(s)?['bridge']:['winch','fuse'];const order=['landing','engineer',...route,'relay','receiver','coil','signal','return'];return [order.find(k=>!s.done.includes(k))||'return']}
function choose(s,n){if(decision(s))return;record(s,'decision','engineer',n===0?'helped':'left');s.done.push('engineer');if(n===1){s.max=125;s.hp=125}s.ammo[0]+=20}
function recordTravel(s,dt){
 s.elapsed+=dt;const route=s.x>21&&s.x<36?(s.y<8?'Northern Quarry':s.y>=18&&s.y<22?'Foundry Causeway':''):'';
 if(route)record(s,'route',route,'crossed');
 const weather=decision(s)?(rescued(s)?.95:-.95):0;s.weather+=(weather-s.weather)*(1-Math.exp(-dt/5));
}
function visible(s,x,y,X,Y){const d=Math.hypot(X-x,Y-y);for(let t=.18;t<d;t+=.18)if(solid(s,x+(X-x)*t/d,y+(Y-y)*t/d))return false;return true}
function shoot(s){
 const blade=s.weapon===1,empty=!blade&&s.ammo[0]===0,gun=weapons[s.weapon];if(!blade&&!empty)s.ammo[0]--;
 let best=null,dist=empty?1.9:gun.range;
 for(const e of s.enemies){if(e.hp<=0)continue;const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx)-s.a;
 if(d<dist&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<(blade?.8:.07+.33/d)&&visible(s,s.x,s.y,e.x,e.y)){best=e;dist=d}}
 if(!best)return false;
 record(s,'engagement',String(s.enemies.indexOf(best)),best.alert?'open':'surprise');best.alert=true;best.hp-=empty?2:gun.damage+(blade&&s.valley?.wins>=1?2:0)+(blade&&s.valley?.wins>=4?3:0);best.hit=.15;if(best.hp<=0)s.kills++;return true;
}
function enemies(s,dt){for(const e of s.enemies){if(e.hp<=0)continue;if(e.stun>0){e.stun-=dt;continue}const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy);e.hit=Math.max(0,(e.hit||0)-dt);
 if(s.trial?.k==='bridge'&&rescued(s)&&d<5){e.hp-=dt*.7;if(e.hp<=0){s.kills++;continue}}
 if(d>14||!visible(s,e.x,e.y,s.x,s.y))continue;if(d<7)e.alert=true;if(!e.alert)continue;
 if(e.windup>0){e.windup-=dt;if(e.windup<=0)receiveSwing(e,2.2,9);continue}
 if(d>1.1)move(s,e,dx/d*dt*1.28,dy/d*dt*1.28);e.attack-=dt;if(d<2&&e.attack<=0){e.windup=.85;e.attack=1.65}
}}
function beginTrial(s,k){s.trial={k,time:trials[k][0],wave:0,spawn:2}}
function advanceTrial(s,dt){
 const t=s.trial;if(!t||t.needsReset)return;const [x,y]=loc[t.k];if(Math.hypot(s.x-x,s.y-y)>9)return;t.time-=dt;t.spawn-=dt;
 if(t.time<=0)return t.k;
 if(fieldTaps[t.k]&&!t.reset&&t.time<trials[t.k][0]*.5){t.needsReset=true;return}
 if(t.spawn<=0&&t.time>3){t.spawn=t.k==='signal'?9:13;const points=[];
 for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const r=Math.hypot(i,j);if(r>=4&&r<7&&!solid(s,x+i,y+j)&&visible(s,x,y,x+i,y+j))points.push([x+i,y+j])}
 if(points.length){const [a,b]=points[(t.wave++*17+5)%points.length];s.enemies.push(mob(Math.floor(a),Math.floor(b)))}}
}
function collectSupply(s){const i=caches.findIndex(([x,y],n)=>!s.supplies.includes(n)&&Math.hypot(s.x-x,s.y-y)<1.25);if(i<0)return false;s.supplies.push(i);s.ammo[0]+=18;s.hp=Math.min(s.max,s.hp+20);record(s,'supply',String(i),'collected');return true}
