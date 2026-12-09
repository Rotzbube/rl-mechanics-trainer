(()=>{
'use strict';
const $=id=>document.getElementById(id),select=$('hub-language'),kind=$('ground-kind').value,key=kind+'-lab-practice-v1';
let saved;try{saved=JSON.parse(localStorage.getItem(key))}catch(e){}
let c=GroundLab.config(kind,saved),engine=new GroundLab.Engine(kind,c),active=null,lastSample=null,trace=[],rate=0,pollCount=0,lastRate=performance.now(),resetDown=false;
const tr=k=>GROUND_STRINGS[select.value]?.[k]??GROUND_STRINGS.en[k]??k;
const fields=['min','max','hold','angle','deadzone','dodge','jump','reset','axisX','axisY','invertY','rollLeft','rollRight','slide','cancelMin','cancelMax','cancelHold','finishMax','rehopMax'].filter(k=>$('cfg-'+k));
const fmt=(n,u='')=>n===null||n===undefined?'—':Math.round(n)+u;
const show=(id,v)=>{const e=$(id);if(e&&e.textContent!==String(v))e.textContent=v};
function mark(id,v,ok){const e=$(id);if(!e)return;show(id,v);e.classList.toggle('good',ok===true);e.classList.toggle('bad',ok===false)}
const yes=v=>v===null||v===undefined?'—':v?'✓':'×';
function reset(){engine=new GroundLab.Engine(kind,c);trace=[];lastSample=null;resetDown=false}
function save(){try{localStorage.setItem(key,JSON.stringify(c))}catch(e){}}
function write(){
 $('direction').value=String(c.side);if($('lesson-direction'))$('lesson-direction').value=String(c.side);
 for(const k of fields){const el=$('cfg-'+k);if(el.type==='checkbox')el.checked=c[k];else el.value=c[k]}
 show('goal-interval',c.min+'–'+c.max+' ms');show('goal-hold','≤ '+c.hold+' ms');show('goal-angle',GroundLab.center(c)+'° ± '+c.angle+'°');
 show('goal-cancel',c.cancelMin+'–'+c.cancelMax+' ms');show('goal-sustain','≥ '+c.cancelHold+' ms');show('goal-rehop','≤ '+c.rehopMax+' ms');
 const center=GroundLab.center(c),rad=a=>a*Math.PI/180,pt=(a,r)=>[150+Math.sin(rad(a))*r,150-Math.cos(rad(a))*r],a=pt(center-c.angle,130),b=pt(center+c.angle,130),inner=130*Math.max(c.dodge,c.deadzone),d=pt(center+c.angle,inner),e=pt(center-c.angle,inner);
 $('target-zone').setAttribute('d','M'+a.join(' ')+'A130 130 0 0 1 '+b.join(' ')+'L'+d.join(' ')+'A'+inner+' '+inner+' 0 0 0 '+e.join(' ')+'Z');
 $('dodge-zone').setAttribute('r',inner);window.dispatchEvent(new Event('ground-config'));
}
function change(){const raw={...c,side:Number($('direction').value)};for(const k of fields){const e=$('cfg-'+k);raw[k]=e.type==='checkbox'?e.checked:e.valueAsNumber}c=GroundLab.config(kind,raw);reset();save();write();draw();restartRhythm()}
function lang(){for(const e of document.querySelectorAll('[data-ground]'))e.textContent=tr(e.dataset.ground);for(const e of document.querySelectorAll('[data-ground-aria]'))e.setAttribute('aria-label',tr(e.dataset.groundAria));write();draw();show('rhythm-toggle',tr(audio?'pause':'play'))}
select.addEventListener('change',lang);window.addEventListener('pageshow',lang);window.addEventListener('storage',e=>{if(e.key==='speedflip-lab-language')lang()});
$('direction').addEventListener('change',change);$('lesson-direction')?.addEventListener('change',()=>{$('direction').value=$('lesson-direction').value;change()});
for(const k of fields)$('cfg-'+k).addEventListener('change',change);
$('clear').addEventListener('click',()=>{reset();draw()});$('defaults').addEventListener('click',()=>{c=GroundLab.config(kind);reset();save();write();draw();restartRhythm()});
$('csv').addEventListener('click',()=>{const cols=['n','kind','side','interval','hold','release','angle','timing','shortHold','dir','cancel','holdCancel','rollDelay','cancelOk','sustainOk','rollOk','tilt','slide','rehop','rehopOk','hit',...(kind==='stall'?['magnitude']:[])];const data=[cols.join(','),...engine.rows.map(r=>cols.map(k=>r[k]??'').join(','))].join('\n');const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=kind+'-lab.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
function draw(){
 const s=lastSample??{x:0,y:0,jump:false},r=engine.last,stats=engine.stats,mag=Math.max(1,Math.hypot(s.x,s.y));$('stick-dot').setAttribute('cx',150+130*s.x/mag);$('stick-dot').setAttribute('cy',150+130*s.y/mag);$('stick-dot').setAttribute('fill',GroundLab.target(s,c)?'#57e4a8':'#54d7f0');
 show('live-angle',fmt(GroundLab.angle(s.x,s.y,c),'°'));show('live-jump',tr(s.jump?'press':'off'));show('live-rate',fmt(rate,' Hz'));
 if(kind==='stall'){const rollOk=!!(c.side<0?s.rollLeft:s.rollRight)&&!(c.side<0?s.rollRight:s.rollLeft)&&c.rollLeft!==c.rollRight&&c.jump!==(c.side<0?c.rollLeft:c.rollRight);mark('live-roll',yes(rollOk),rollOk);mark('live-ready',yes(rollOk&&GroundLab.target(s,c)),rollOk&&GroundLab.target(s,c));}
 show('conn',tr(active===null?'connect':'connected'));$('conn').classList.toggle('good',active!==null);
 mark('m-interval',fmt(r?.interval,' ms'),r?.timing);mark('m-hold',fmt(r?.hold,' ms'),r?.shortHold);mark('m-release',fmt(r?.release,' ms'));mark('m-angle',fmt(r?.angle,'°'),r?.dir);
 mark('m-cancel',fmt(r?.cancel,' ms'),r?.cancelOk);mark('m-sustain',fmt(r?.holdCancel,' ms'),r?.sustainOk);mark('m-roll',fmt(r?.rollDelay,' ms'),r?.rollOk);mark('m-tilt',yes(r?.tilt),r?.tilt);mark('m-slide',yes(r?.slide),r?.slide);mark('m-rehop',fmt(r?.rehop,' ms'),r?.rehopOk??undefined);
 if(kind==='stall'){mark('m-stall-roll',yes(r?.rollOk),r?.rollOk);mark('m-magnitude',r?fmt(r.magnitude*100,'%'):'—',r? r.magnitude>=Math.max(c.dodge,c.deadzone):undefined);}
 const pending=engine.phase==='recover'||engine.phase==='hop';mark('verdict',tr(pending?(engine.phase==='recover'?'waitRecovery':'setup'):!r?'waiting':r.hit?'hit':'miss'),pending?undefined:r?.hit);
 for(const [k,v] of Object.entries({streak:stats.streak,best:stats.best,average:fmt(stats.avg,' ms'),jitter:fmt(stats.jitter,' ms'),accuracy:fmt(stats.accuracy,'%'),count:stats.total}))show('s-'+k,v);
 const now=performance.now();trace=trace.filter(v=>v.t>=now-2000);
 const line=fn=>trace.map((v,i)=>(i?'L':'M')+(70+Math.max(0,Math.min(1,(v.t-now+2000)/2000))*630).toFixed(1)+' '+fn(v).toFixed(1)).join(' ');
 $('trace-stick').setAttribute('d',line(v=>42-v.x*25));$('trace-y').setAttribute('d',line(v=>42-v.y*25));$('trace-jump').setAttribute('d',line(v=>v.jump?86:115));$('trace-roll').setAttribute('d',line(v=>(kind==='stall'?v.rollLeft:v.rollLeft||v.rollRight)?134:155));$('trace-slide').setAttribute('d',line(v=>(kind==='stall'?v.rollRight:v.slide)?174:195));$('csv').disabled=!engine.rows.length;
}
function interrupted(){active=null;engine.sync();trace=[];lastSample=null;resetDown=false;rate=0;pollCount=0;lastRate=performance.now()}
function poll(){
 if(document.hidden)return;let pads;try{pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch(e){pads=[]}
 const p=pads.find(p=>p.index===active)||pads.find(p=>p.buttons.some(b=>b.pressed))||pads[0];if(!p){if(active!==null)interrupted();return}
 if(active!==p.index){interrupted();active=p.index}
 const indices=[c.jump,c.rollLeft,c.rollRight,c.reset,...(kind==='stall'?[]:[c.slide])];if(p.axes.length<=Math.max(c.axisX,c.axisY)||p.buttons.length<=Math.max(...indices)){interrupted();return}
 const t=performance.now(),x=p.axes[c.axisX]||0,y=(p.axes[c.axisY]||0)*(c.invertY?-1:1),jump=!!p.buttons[c.jump]?.pressed,resetPressed=c.reset>=0&&!!p.buttons[c.reset]?.pressed,s={t,x,y,jump,rollLeft:!!p.buttons[c.rollLeft]?.pressed,rollRight:!!p.buttons[c.rollRight]?.pressed,slide:!!p.buttons[c.slide]?.pressed};
 if(resetPressed&&!resetDown)reset();resetDown=resetPressed;engine.feed(s);lastSample=s;trace.push(s);if(trace.length>1200)trace.shift();pollCount++;if(t-lastRate>=1000){rate=pollCount*1000/(t-lastRate);pollCount=0;lastRate=t}
}
document.addEventListener('visibilitychange',()=>{interrupted();if(document.hidden)stopRhythm()});window.addEventListener('gamepaddisconnected',()=>interrupted());
let audio=null,timer=null,next=0,beat=0;
function stopRhythm(){if(timer!==null)clearInterval(timer);timer=null;if(audio){audio.close().catch(()=>{});audio=null}show('rhythm-toggle',tr('play'))}
function restartRhythm(){if(audio){next=audio.currentTime+.05;beat=0}}
async function startRhythm(){if(audio){stopRhythm();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{const a=new A();audio=a;await a.resume();if(audio!==a)return;next=a.currentTime+.05;beat=0;show('rhythm-toggle',tr('pause'));timer=setInterval(()=>{if(audio!==a)return;const gap=(c.min+c.max)/2000;if(next<a.currentTime)next=a.currentTime+.02;while(next<a.currentTime+.08){const osc=a.createOscillator(),gain=a.createGain();osc.frequency.value=beat%2===0?800:560;gain.gain.setValueAtTime(.035,next);gain.gain.exponentialRampToValueAtTime(.001,next+.025);osc.connect(gain);gain.connect(a.destination);osc.start(next);osc.stop(next+.027);next+=beat%2===0?gap:kind==='chain'?c.rehopMax*.6/1000:Math.max(.4,gap);beat++}},20)}catch(e){stopRhythm()}}
$('rhythm-toggle').addEventListener('click',startRhythm);
window.groundSettings=()=>GroundLab.config(kind,c);
lang();setInterval(poll,4);setInterval(draw,33);
})();
