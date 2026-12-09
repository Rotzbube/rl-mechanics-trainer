/* node shared/tests/ground-engine.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=new Function(fs.readFileSync(path.join(__dirname,'../js/ground-engine.js'),'utf8')+';return GroundLab')();
const s=(e,t,jump,x=0,y=0,more={})=>e.feed({t,jump,x,y,rollLeft:false,rollRight:false,slide:false,...more});
function half(side=1,bad=false,noRoll=false){
 const e=new G.Engine('half',{side});s(e,0,false);s(e,10,true);s(e,35,false);s(e,120,true,0,1);s(e,150,false,0,1);s(e,200,false,0,bad?1:-1);s(e,250,false,0,bad?1:-1,side===1?{rollRight:!noRoll}:{rollLeft:!noRoll});let r=s(e,310,false,0,bad?1:-1);
 if(!r){for(let t=410;t<=1410;t+=100){r=s(e,t,false,0,bad?1:-1)||r}}return [e,r]
}
for(const side of [-1,1]){const [e,r]=half(side);assert.equal(r.hit,true);assert.equal(r.cancel,80);assert.equal(r.holdCancel,110);assert.equal(e.stats.streak,1)}
assert.equal(half(1,true)[1].hit,false);assert.equal(half(1,false,true)[1].rollOk,false);
function wave(side=0,tilt=true,wrong=false){const e=new G.Engine('wave',{side});s(e,0,false);s(e,10,true);s(e,35,false);for(let t=100;t<=300;t+=100)s(e,t,false,0,side===0&&tilt?.7:0,side===1?{rollLeft:tilt}:side===-1?{rollRight:tilt}:{});return s(e,400,true,side*(wrong?-1:1),side===0?(wrong?1:-1):0)}
for(const side of [-1,0,1])assert.equal(wave(side).hit,true);
assert.equal(wave(0,false).tilt,false);assert.equal(wave(1,true,true).dir,false);
const e=new G.Engine('chain',{side:1});const m={slide:true,rollLeft:true};
s(e,0,false,0,0,m);s(e,10,true,0,0,m);s(e,30,false,0,0,m);s(e,130,false,0,0,m);s(e,230,true,.7,-.7,m);assert.equal(e.last.hit,true);s(e,250,false,0,0,m);s(e,280,true,0,0,m);s(e,300,false,0,0,m);s(e,400,false,0,0,m);const r=s(e,500,true,.7,-.7,m);assert.equal(r.rehop,50);assert.equal(r.hit,true);assert.equal(e.stats.streak,2);
s(e,520,false,0,0,m);s(e,640,true,0,0,m);s(e,660,false,0,0,m);s(e,760,false,0,0,m);assert.equal(s(e,860,true,.7,-.7,m).rehopOk,false);
const p=new G.Engine('wave');s(p,0,true);assert.equal(s(p,50,true),null);s(p,70,false);s(p,100,true);s(p,400,false);assert.equal(s(p,420,true,0,-1),null);
assert.equal(G.config('half',{jump:4,reset:4}).reset,-1);assert.equal(G.config('wave',{min:900,max:100}).max,900);assert.equal(G.distance(-179,180),1);

function stall(side,options={}){
 const e=new G.Engine('stall',{side,...options.config});
 s(e,0,false);s(e,10,true);s(e,35,false);s(e,100,false,-side,0);s(e,200,false,-side,0);
 const rolls=side<0?{rollLeft:true}:{rollRight:true};
 return s(e,250,true,options.x??-side,options.y??0,options.rolls??rolls);
}
for(const side of [-1,1]){const r=stall(side);assert.equal(r.hit,true);assert.equal(r.angle,-side*90);assert.equal(r.magnitude,1);}
assert.equal(stall(1,{x:1}).hit,false);
assert.equal(stall(1,{x:-.4}).hit,false);
assert.equal(stall(1,{x:-1,y:.3}).hit,false);
assert.equal(stall(1,{rolls:{rollLeft:true}}).rollOk,false);
assert.equal(stall(1,{rolls:{rollLeft:true,rollRight:true}}).hit,false);
assert.equal(stall(1,{rolls:{}}).hit,false);
assert.equal(stall(1,{config:{jump:5}}).hit,false);
assert.equal(stall(1,{config:{rollLeft:5}}).hit,false);
assert.equal(stall(1,{config:{min:300}}).timing,false);
const stallHeld=new G.Engine('stall');s(stallHeld,0,false);s(stallHeld,10,true);s(stallHeld,30,true,-1,0,{rollRight:true});assert.equal(stallHeld.stats.total,0);s(stallHeld,50,false);s(stallHeld,300,true,-1,0,{rollRight:true});assert.equal(stallHeld.stats.total,0);
