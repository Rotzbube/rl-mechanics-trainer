/* Independent browser input analysis; never claims game-physics success. */
const WallDash = (() => {
  const profiles = { alternating:{min:60,max:100,hold:50,angleMin:50,angleMax:70}, held:{min:25,max:90,hold:50,angleMin:45,angleMax:110} };
  const defaults={method:'alternating',side:1,jump:0,reset:-1,axisX:0,axisY:1,invertY:false,deadzone:.1,dodge:.5,profiles};
  const num=(v,d,min,max,integer=false)=>Math.min(max,Math.max(min,Number.isFinite(v)?(integer?Math.round(v):v):d));
  function config(raw={}){
    raw=raw&&typeof raw==='object'?raw:{};
    const out={...defaults,method:raw.method==='held'?'held':'alternating',side:raw.side===-1?-1:1,jump:num(raw.jump,0,0,63,true),reset:num(raw.reset,-1,-1,63,true),axisX:num(raw.axisX,0,0,15,true),axisY:num(raw.axisY,1,0,15,true),invertY:raw.invertY===true,deadzone:num(raw.deadzone,.1,0,.5),dodge:num(raw.dodge,.5,.1,1),profiles:{}};
    if(out.reset===out.jump)out.reset=-1;
    if(out.axisX===out.axisY)out.axisY=out.axisX===0?1:0;
    for(const mode of Object.keys(profiles)){const p=profiles[mode],r=raw.profiles?.[mode]||{},min=num(r.min,p.min,5,250),max=num(r.max,p.max,min,300),angleMin=num(r.angleMin,p.angleMin,0,179);out.profiles[mode]={min,max,hold:num(r.hold,p.hold,5,300),angleMin,angleMax:num(r.angleMax,p.angleMax,angleMin,180)}}
    return out;
  }
  function stick(x,y,c){const mag=Math.hypot(x,y),angle=mag>c.deadzone?Math.atan2(x,-y)*180/Math.PI:null;return {x,y,mag,angle,toward:angle!==null&&mag>=Math.max(c.dodge,c.deadzone)&&x*c.side>0&&Math.abs(angle)>=c.profiles[c.method].angleMin&&Math.abs(angle)<=c.profiles[c.method].angleMax,away:mag>=Math.max(c.dodge,c.deadzone)&&x*c.side<=-Math.max(c.deadzone,.1)}}
  class Engine {
    constructor(c){this.c=config(c);this.rows=[];this.total=0;this.hits=0;this.streak=0;this.best=0;this.sum=0;this.sq=0;this.last=null;this.sync()}
    sync(){this.prev=null;this.first=null;this.away=false;this.held=true;this.armed=false;this.streak=0}
    feed(s){
      if(!Number.isFinite(s.t)||!Number.isFinite(s.x)||!Number.isFinite(s.y))return null;
      const d=stick(s.x,s.y,this.c),prev=this.prev;this.prev={...s};
      if(!prev||s.t<=prev.t||s.t-prev.t>150){this.first=null;this.away=false;this.held=true;this.armed=!s.jump;this.streak=0;return null}
      if(!s.jump)this.armed=true;
      if(this.first&&s.t-this.first.t>600){this.first=null;this.away=false;this.held=true;this.streak=0}
      if(d.away)this.away=true;
      if(this.first&&!d.toward)this.held=false;
      if(this.first&&prev.jump&&!s.jump&&this.first.release===null)this.first.release=s.t;
      if(!this.armed||prev.jump||!s.jump)return null;
      const mode=this.c.method,p=this.c.profiles[mode];
      if(!this.first){this.first={t:s.t,release:null};this.held=d.toward;return null}
      const first=this.first,interval=s.t-first.t,hold=first.release===null?null:first.release-first.t,release=first.release===null?null:s.t-first.release;
      const timing=interval>=p.min&&interval<=p.max,shortHold=hold!==null&&hold<=p.hold,dir=d.toward,pattern=mode==='alternating'?this.away:this.held;
      const hit=timing&&shortHold&&dir&&pattern;
      const row={n:++this.total,method:mode,side:this.c.side,interval,hold,release,angle:d.angle,timing,shortHold,dir,pattern,hit};
      this.hits+=Number(hit);this.streak=hit?this.streak+1:0;this.best=Math.max(this.best,this.streak);this.sum+=interval;this.sq+=interval*interval;this.last=row;this.rows.push(row);
      if(this.rows.length>10000)this.rows.shift();
      this.first=mode==='held'?{t:s.t,release:null}:null;this.away=false;this.held=d.toward;return row
    }
    get stats(){const avg=this.total?this.sum/this.total:null;return {total:this.total,hits:this.hits,streak:this.streak,best:this.best,avg,jitter:avg===null?null:Math.sqrt(Math.max(0,this.sq/this.total-avg*avg)),accuracy:this.total?100*this.hits/this.total:null}}
  }
  return {config,stick,Engine,profiles};
})();
