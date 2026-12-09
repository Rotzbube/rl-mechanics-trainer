/* Run with node walldash-lab/tests/engine.cjs from repository root. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const W=new Function(fs.readFileSync(path.join(__dirname,'../js/engine.js'),'utf8')+';return WallDash')();
const sample=(e,t,jump,x=0,y=0)=>e.feed({t,jump,x,y});
function pair(side=1,interval=80,hold=30,away=true,wrong=false){const e=new W.Engine({side});sample(e,0,false);sample(e,10,true,away?-side:0,0);sample(e,10+hold,false,side*.86,-.5);return [e,sample(e,10+interval,true,(wrong?-side:side)*.86,-.5)]}
for(const side of [-1,1]){let [e,r]=pair(side);assert.equal(r.hit,true);assert.equal(r.interval,80);assert.equal(r.hold,30);assert.equal(e.stats.streak,1)}
assert.equal(pair(1,59)[1].timing,false);assert.equal(pair(1,100)[1].timing,true);assert.equal(pair(1,101)[1].timing,false);assert.equal(pair(1,90,51)[1].shortHold,false);assert.equal(pair(1,80,30,false)[1].pattern,false);assert.equal(pair(1,80,30,true,true)[1].dir,false);
let e=new W.Engine({method:'held'});sample(e,0,false,1);sample(e,10,true,1);sample(e,30,false,1);assert.equal(sample(e,80,true,1).hit,true);sample(e,100,false,1);assert.equal(sample(e,150,true,1).hit,true);sample(e,170,false,0);assert.equal(sample(e,220,true,1).pattern,false);assert.equal(e.stats.best,2);
e=new W.Engine();sample(e,0,true);assert.equal(sample(e,40,true),null);sample(e,60,false);sample(e,80,true,-1);assert.equal(sample(e,280,false),null);assert.equal(sample(e,300,true,.86,-.5),null);e.sync();assert.equal(e.stats.streak,0);
assert.equal(W.config({jump:3,reset:3}).reset,-1);assert.notEqual(W.config({axisX:0,axisY:0}).axisX,W.config({axisX:0,axisY:0}).axisY);
assert.equal(W.config({profiles:{held:{min:200}}}).profiles.held.max,200);
