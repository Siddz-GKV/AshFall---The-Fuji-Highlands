'use strict';
let drone, overtone, mixer;
function startAmbient(){
  if(drone)return;
  try{
    ac??=new AudioContext();ac.resume();mixer=ac.createGain();mixer.gain.value=0;mixer.connect(ac.destination);
    drone=ac.createOscillator();overtone=ac.createOscillator();drone.type='sine';overtone.type='triangle';
    drone.frequency.value=73.42;overtone.frequency.value=110;drone.connect(mixer);overtone.connect(mixer);drone.start();overtone.start();
  }catch{}
}
function ambientLevel(weather,audible){
  if(!mixer)return;
  mixer.gain.setTargetAtTime(audible?.027:0,ac.currentTime,.25);
  overtone.frequency.setTargetAtTime(100+weather*10,ac.currentTime,.8);
}
function paintSky(g,w,h,t){
  g.fillStyle=t>0?'rgba(255,214,149,'+t*.52+')':'rgba(12,24,49,'+(-t*.8)+')';g.fillRect(0,0,w,h);
}
function paintParticles(g,w,h,t,time){
  const count=Math.floor(Math.abs(t)*68);g.save();g.globalAlpha=Math.min(.8,Math.abs(t));
  for(let i=0;i<count;i++){
    const seed=i*137.51,rate=1+(i%5)*.11;
    if(t<0){const x=(seed*17+time*74*rate)%w,y=(seed*9+time*184*rate)%h;g.strokeStyle='#a0c1cf';g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y+9);g.stroke()}
    else{const x=(seed*17+time*12*rate+8*Math.sin(time+i)+w)%w,y=(seed*9+time*13*rate)%h;g.fillStyle=i%2?'#ffb8ce':'#ffe0eb';g.beginPath();g.ellipse(x,y,2.5+Math.sin(i+time),1.5,time*.7+i,0,7);g.fill()}
  }g.restore();
}
function drawEquipment(g,x,y,size,type){
  if(type==='pack'){g.fillStyle='#192d2f';g.fillRect(x-size*.2,y-size*.23,size*.4,size*.23);g.fillStyle='#83d4bd';g.fillRect(x-size*.19,y-size*.17,size*.38,size*.045);return}
  y-=size*(.67+.04*Math.sin(performance.now()/360));g.fillStyle='#344449';g.fillRect(x-size*.12,y,size*.24,size*.11);g.fillStyle='#ffdba2';g.fillRect(x-size*.07,y+size*.035,size*.14,size*.04);
}
// Original repeating materials. Each one is drawn once and sampled by the raycaster.
const materials=['basalt','quarry','steel','gate'].map((kind,index)=>{
  const tile=document.createElement('canvas');tile.width=tile.height=64;
  const g=tile.getContext('2d'),base=['#574841','#715344','#494a46','#5a4940'][index];
  g.fillStyle=base;g.fillRect(0,0,64,64);
  let seed=371+index;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let n=0;n<1400;n++){g.fillStyle=rand()>.5?'#f2c59d16':'#160e1023';g.fillRect(rand()*64,rand()*64,1+rand()*4,1+rand()*2)}
  if(index<2){
    for(let j=0;j<4;j++){const y=j*16,x=(j%2)*30+5;g.fillStyle='#261e1dd9';g.fillRect(0,y,64,2);g.fillRect(x,y,2,16);g.fillStyle='#baa28265';g.fillRect(0,y+2,64,1);g.fillRect(x+2,y+3,1,12)}
    if(index===1){g.strokeStyle='#c7854b';g.beginPath();g.moveTo(4,5);g.lineTo(20,18);g.lineTo(16,26);g.lineTo(37,39);g.stroke()}
  }else{
    g.fillStyle='#262725';g.fillRect(3,0,6,64);g.fillRect(54,0,6,64);g.fillRect(10,38,43,2);
    g.fillStyle='#959084';for(const x of [5,56])for(const y of [4,29,57])g.fillRect(x,y,2,2);
    g.fillStyle='#262725';for(let y=10;y<29;y+=4)g.fillRect(15,y,32,2);
    g.fillStyle=index===3?'#f7a44f':'#91b7a9';g.fillRect(17,42,14,2);
    if(index===3){g.fillStyle='#cb843e';for(let x=-8;x<62;x+=13){g.beginPath();g.moveTo(x,52);g.lineTo(x+7,52);g.lineTo(x+16,62);g.lineTo(x+9,62);g.fill()}}
  }return tile;
});
function drawEngineer(g,x,foot,size){
  const suit=['...hhh...','..hhhhh..','..hvvvh..','...vvv...','..jsssj..','.jstttsj.','.jstttsj.','.vsssss v','..bbbbb..','..bb.bb..','..bb.bb..','..kk.kk..'];
  const ink={h:'#f7b75c',v:'#9c694c',j:'#b5814d',s:'#707f73',t:'#c8c2a3',b:'#454944',k:'#252a28'},z=size*.067;
  suit.forEach((r,j)=>[...r].forEach((c,i)=>{if(ink[c]){g.fillStyle=ink[c];g.fillRect(x+(i-4)*z,foot+(j-12)*z,z+1,z+1)}}));
  g.fillStyle='#ffb85f';g.fillRect(x-2,foot-size*.98,4,4);
}
