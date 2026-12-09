/* Ground mechanic input drills. Timings are adjustable coaching presets, not physics. */
const GroundLab=(()=>{
 const profiles={stall:{min:100,max:1200,hold:250,angle:10},half:{min:60,max:400,hold:90,angle:25,cancelMin:20,cancelMax:250,cancelHold:100,finishMax:1200},wave:{min:180,max:650,hold:65,angle:30},chain:{min:120,max:500,hold:60,angle:25,rehopMax:100}};
 const clamp=(v,d,min,max,integer=false)=>Math.max(min,Math.min(max,Number.isFinite(v)?(integer?Math.round(v):v):d));
 function config(kind,raw={}){
  if(!Object.hasOwn(profiles,kind))throw Error('Unknown drill');
  raw=raw&&typeof raw==='object'?raw:{};const p=profiles[kind],c={kind,side:raw.side===-1?-1:raw.side===0&&kind==='wave'?0:kind==='wave'&&raw.side!==1?0:1};
  for(const [k,min,max,d] of [['jump',0,63,0],['reset',-1,63,-1],['rollLeft',0,63,4],['rollRight',0,63,5],['slide',0,63,2],['axisX',0,15,0],['axisY',0,15,1]])c[k]=clamp(raw[k],d,min,max,true);
  if(c.reset===c.jump)c.reset=-1;if(c.axisX===c.axisY)c.axisY=c.axisX===0?1:0;c.invertY=raw.invertY===true;c.deadzone=clamp(raw.deadzone,.05,0,.5);c.dodge=clamp(raw.dodge,kind==='stall'?.8:.5,.1,1);
  c.min=clamp(raw.min,p.min,5,1200);c.max=clamp(raw.max,p.max,c.min,1500);c.hold=clamp(raw.hold,p.hold,5,300);c.angle=clamp(raw.angle,p.angle,5,44);
  if(kind==='half'){c.cancelMin=clamp(raw.cancelMin,p.cancelMin,0,500);c.cancelMax=clamp(raw.cancelMax,p.cancelMax,c.cancelMin,700);c.cancelHold=clamp(raw.cancelHold,p.cancelHold,20,500);c.finishMax=clamp(raw.finishMax,p.finishMax,Math.max(c.cancelMax+c.cancelHold,200),2000)}
  if(kind==='chain')c.rehopMax=clamp(raw.rehopMax,p.rehopMax,15,300);
  return c
 }
 function angle(x,y,c){return Math.hypot(x,y)>c.deadzone?Math.atan2(x,-y)*180/Math.PI:null}
 function center(c){return c.kind==='half'?180:c.kind==='chain'?c.side*45:c.kind==='stall'?-c.side*90:c.side*90}
 function distance(a,b){return Math.abs(((a-b+540)%360)-180)}
 function target(s,c){const a=angle(s.x,s.y,c);return a!==null&&Math.hypot(s.x,s.y)>=Math.max(c.deadzone,c.dodge)&&distance(a,center(c))<=c.angle}
 function forward(s,c){return s.y<=-Math.max(c.dodge,c.deadzone)&&Math.abs(s.x)<=.45}
 function roll(s,side){return side<0?s.rollLeft:s.rollRight}
 class Engine{
  constructor(kind,raw){this.c=config(kind,raw);this.rows=[];this.total=0;this.hits=0;this.streak=0;this.best=0;this.sum=0;this.sq=0;this.last=null;this.sync()}
  sync(){this.prev=null;this.phase='ready';this.first=null;this.dash=null;this.armed=false;this.streak=0}
  clearAttempt(){this.phase='ready';this.first=null;this.dash=null}
  begin(s,rehop=null,rehopOk=null){this.first={t:s.t,release:null,tilt:false,slide:!!s.slide,rehop,rehopOk};this.phase='hop';this.updateHop(s)}
  updateHop(s){const c=this.c,f=this.first;if(!f)return;if(c.kind==='wave'&&c.side===0){if(s.y>=Math.max(.15,c.deadzone)&&Math.abs(s.x)<.65)f.tilt=true}else if(c.kind!=='half'&&roll(s,-c.side))f.tilt=true;if(!s.slide)f.slide=false}
  record(r){r.n=++this.total;r.kind=this.c.kind;r.side=this.c.side;this.hits+=Number(r.hit);this.streak=r.hit?this.streak+1:0;this.best=Math.max(this.best,this.streak);this.sum+=r.interval;this.sq+=r.interval*r.interval;this.last=r;this.rows.push(r);if(this.rows.length>10000)this.rows.shift();return r}
  halfResult(){const d=this.dash,c=this.c,hold=d.cancelAt===null?null:d.longest;const cancel=d.cancelAt===null?null:d.cancelAt-d.t;const cancelOk=cancel!==null&&cancel>=c.cancelMin&&cancel<=c.cancelMax;const sustainOk=hold!==null&&hold>=c.cancelHold;const rollOk=d.rollAt!==null&&d.cancelAt!==null&&d.rollAt>=d.cancelAt;const r=this.record({...d.row,cancel,holdCancel:hold,rollDelay:d.rollAt===null||d.cancelAt===null?null:d.rollAt-d.cancelAt,cancelOk,sustainOk,rollOk,hit:d.row.timing&&d.row.shortHold&&d.row.dir&&cancelOk&&sustainOk&&rollOk});this.clearAttempt();return r}
  feed(s){
   if(!Number.isFinite(s.t)||!Number.isFinite(s.x)||!Number.isFinite(s.y))return null;
   const c=this.c,prev=this.prev;this.prev={...s};
   if(!prev||s.t<=prev.t||s.t-prev.t>150){this.clearAttempt();this.armed=!s.jump;this.streak=0;return null}
   if(!s.jump)this.armed=true;const edge=this.armed&&!prev.jump&&s.jump;
   if(this.phase==='recover'){
    const d=this.dash;
    if(forward(s,c)){if(d.cancelAt===null)d.cancelAt=s.t;if(d.run===null)d.run=s.t;d.longest=Math.max(d.longest,s.t-d.run)}else d.run=null;
    if(d.cancelAt!==null&&roll(s,c.side)&&!roll(s,-c.side)&&d.rollAt===null)d.rollAt=s.t;
    if((d.cancelAt!==null&&d.longest>=c.cancelHold&&d.rollAt!==null)||s.t-d.t>=c.finishMax){const r=this.halfResult();if(edge)this.begin(s);return r}
    return null
   }
   if(this.phase==='rehop'){
    if(!this.dash)return null;
    if(!s.slide)this.dash.slide=false;
    const age=s.t-this.dash.t;
    if(age>Math.max(c.rehopMax*2,400)){this.clearAttempt();this.streak=0}
    else if(edge){this.begin(s,age,age<=c.rehopMax&&this.dash.slide&&!!s.slide);return null}
    else return null
   }
   if(this.phase==='hop'&&s.t-this.first.t>Math.max(1800,c.max+200)){this.clearAttempt();this.streak=0}
   if(this.phase==='hop'){
    if(prev.jump&&!s.jump&&this.first.release===null)this.first.release=s.t;
    // Setup input must precede the second press; same-sample changes are not evidence of tilt.
    if(!edge)this.updateHop(s);else if(!s.slide)this.first.slide=false;
   }
   if(!edge)return null;
   if(this.phase==='ready'){this.begin(s);return null}
   const f=this.first,interval=s.t-f.t,hold=f.release===null?null:f.release-f.t;
   const row={interval,hold,release:f.release===null?null:s.t-f.release,angle:angle(s.x,s.y,c),timing:interval>=c.min&&interval<=c.max,shortHold:hold!==null&&hold<=c.hold,dir:target(s,c)};
   if(c.kind==='stall'){
    const rollOk=roll(s,c.side)&&!roll(s,-c.side)&&c.jump!==(c.side<0?c.rollLeft:c.rollRight)&&c.rollLeft!==c.rollRight;
    const magnitude=Math.hypot(s.x,s.y);
    const r=this.record({...row,rollOk:!!rollOk,magnitude,hit:row.timing&&row.shortHold&&row.dir&&!!rollOk});this.clearAttempt();return r
   }
   if(c.kind==='half'){this.phase='recover';this.dash={t:s.t,row,cancelAt:null,run:null,longest:0,rollAt:null};return null}
   const slide=c.kind==='chain'?f.slide:null,tilt=f.tilt,rehop=f.rehop,rehopOk=f.rehopOk;
   const r=this.record({...row,tilt,slide,rehop,rehopOk,hit:row.timing&&row.shortHold&&row.dir&&tilt&&(c.kind!=='chain'||slide&&rehopOk!==false)});
   if(c.kind==='chain'){this.phase='rehop';this.dash={t:s.t,slide:!!s.slide};this.first=null}else this.clearAttempt();
   return r
  }
  get stats(){const avg=this.total?this.sum/this.total:null;return {total:this.total,hits:this.hits,streak:this.streak,best:this.best,avg,jitter:avg===null?null:Math.sqrt(Math.max(0,this.sq/this.total-avg*avg)),accuracy:this.total?100*this.hits/this.total:null}}
 }
 return {config,angle,center,target,distance,Engine,profiles};
})();
