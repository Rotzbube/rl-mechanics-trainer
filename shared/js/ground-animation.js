/* Schematic ground lessons, using Jako's existing Octane geometry (CC BY 4.0). */
(()=>{'use strict';
const W=720,H=400,PERIOD=3200,SCALE=66,GROUND=H*.75;
const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const rx=(v,a)=>[v[0],v[1]*Math.cos(a)-v[2]*Math.sin(a),v[1]*Math.sin(a)+v[2]*Math.cos(a)];
const ry=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
const rz=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a),v[2]];
function lessonPose(ms,c){
 const u=((ms%PERIOD)+PERIOD)%PERIOD/PERIOD,side=c.side;
 if(c.kind==='stall'){
  const setup=u>=.30&&u<.68,stall=u>=.46&&u<.70;
  const lift=u<.46?1.05*smooth((u-.10)/.36):u<.70?1.05:1.05*(1-smooth((u-.70)/.23));
  return {phase:u,x:setup?-side:0,y:0,jump:u>=.10&&u<.16||u>=.46&&u<.52,rollInput:setup?side:0,slide:false,pitch:-.08*Math.sin(Math.PI*clamp((u-.10)/.36)),roll:side*.25*smooth((u-.30)/.16)*(1-smooth((u-.70)/.23)),yaw:-.75,lift,travel:0,fade:1,stall};
 }
 if(c.kind==='half'){
  const p=smooth((u-.24)/.28),r=smooth((u-.52)/.25),finish=smooth((u-.86)/.14);
  const x=0,y=u<.20?0:u<.45?1:u<.78?-1:0;
  // End orientation is the reversed car; fade-out/reset only after the completed landing.
  return {phase:u,x,y,jump:u>=.10&&u<.16||u>=.25&&u<.31,rollInput:u>=.52&&u<.78?side:0,slide:false,pitch:Math.PI*p,roll:side*Math.PI*r,yaw:-.75,lift:.88*Math.sin(Math.PI*clamp((u-.10)/.68))**2,travel:.75*smooth((u-.1)/.7),fade:1-finish}
 }
 const count=c.kind==='chain'?3:1,v=c.kind==='chain'?(u*count)%1:u;
 const tilt=smooth((v-.12)/.23)*(1-smooth((v-.56)/.20));
 const dash=v>=.53&&v<.65;
 const a=c.kind==='chain'?side*Math.PI/4:side*Math.PI/2;
 const x=dash?Math.sin(a):0,y=dash?-Math.cos(a):side===0&&v>=.18&&v<.53?.75:0;
 return {phase:u,x,y,jump:v>=.10&&v<.16||v>=.56&&v<.62,rollInput:side!==0&&v>=.16&&v<.53?-side:0,slide:c.kind==='chain',pitch:side===0?.34*tilt:c.kind==='chain'?.14*tilt:0,roll:side===0?0:-side*.43*tilt,yaw:-.75,lift:.68*Math.sin(Math.PI*clamp((v-.10)/.49))**2,travel:0,fade:1}
}
function camera(v){return rx(ry(v,-.12),.23)}
function projectModel(model,p){
 const pivot=(model.bounds.min[1]+model.bounds.max[1])/2;
 const turn=v=>ry(rz(rx(v,p.roll),p.pitch),p.yaw),corners=[];
 for(const x of [model.bounds.min[0],model.bounds.max[0]])for(const y of [model.bounds.min[1],model.bounds.max[1]])for(const z of [model.bounds.min[2],model.bounds.max[2]])corners.push([x,y-pivot,z]);
 const support=Math.min(...corners.map(v=>turn(v)[1]));
 const screen=v=>{const q=camera(v);return [W/2+q[0]*SCALE,GROUND-q[1]*SCALE,q[2]]};
 const project=v=>{const q=turn([v[0],v[1]-pivot,v[2]]);return screen([q[0]+p.travel,q[1]-support+p.lift,q[2]])};
 return {project,rotation:[[1,0,0],[0,1,0],[0,0,1]].flatMap(v=>camera(turn(v))),screen}
}
function parseOctane(buffer){
 const d=new DataView(buffer);if(d.byteLength<20||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==d.byteLength)throw Error('Not a valid GLB 2.0 file.');
 let j,bin;for(let p=12;p+8<=buffer.byteLength;){const n=d.getUint32(p,true),type=d.getUint32(p+4,true);if(p+8+n>buffer.byteLength)throw Error('Invalid GLB chunk.');if(type===0x4e4f534a)j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,p+8,n)));if(type===0x004e4942)bin=p+8;p+=8+n}
 if(!j||bin===undefined)throw Error('Missing GLB geometry.');
 const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const mul=(a,b)=>Array.from({length:16},(_,i)=>{const row=i%4,col=i>>2;let v=0;for(let k=0;k<4;k++)v+=a[k*4+row]*b[col*4+k];return v});
 const matrix=n=>{if(n.matrix)return n.matrix;const [x,y,z,w]=n.rotation||[0,0,0,1], [sx,sy,sz]=n.scale||[1,1,1],[tx,ty,tz]=n.translation||[0,0,0];return [(1-2*y*y-2*z*z)*sx,(2*x*y+2*z*w)*sx,(2*x*z-2*y*w)*sx,0,(2*x*y-2*z*w)*sy,(1-2*x*x-2*z*z)*sy,(2*y*z+2*x*w)*sy,0,(2*x*z+2*y*w)*sz,(2*y*z-2*x*w)*sz,(1-2*x*x-2*y*y)*sz,0,tx,ty,tz,1]};
 const v3=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];
 const read=i=>{const a=j.accessors[i],b=j.bufferViews[a.bufferView];if(!b||a.sparse)throw Error('Unsupported GLB accessor.');const sizes={5121:1,5123:2,5125:4,5126:4},n={SCALAR:1,VEC3:3}[a.type],size=sizes[a.componentType];if(!n||!size)throw Error('Unsupported geometry format.');const off=bin+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||size*n;const get=p=>a.componentType===5126?d.getFloat32(p,true):a.componentType===5125?d.getUint32(p,true):a.componentType===5123?d.getUint16(p,true):d.getUint8(p);return Array.from({length:a.count},(_,k)=>n===1?get(off+k*stride):Array.from({length:n},(_,c)=>get(off+k*stride+c*size)))};
 const groups=[],all=[];function visit(i,parent){const n=j.nodes[i],m=mul(parent,matrix(n));if(n.mesh!==undefined)for(const p of j.meshes[n.mesh].primitives){if(p.mode!==undefined&&p.mode!==4)continue;const vertices=read(p.attributes.POSITION).map(v=>v3(m,v)),indices=p.indices===undefined?vertices.map((_,i)=>i):read(p.indices);const name=(j.materials?.[p.material]?.name||'').toLowerCase();const kind=name.includes('window')?'glass':name.includes('tread')?'tire':name.includes('rim')?'rim':name.includes('paint')?'body':name.includes('chassis')?'metal':'trim';groups.push({vertices,indices,kind});for(const v of vertices)all.push(v)}for(const c of n.children||[])visit(c,m)}
 for(const n of j.scenes[j.scene||0].nodes)visit(n,identity);if(!all.length)throw Error('No car mesh found.');const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const v of all)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k])}const factor=4.75/(max[0]-min[0]);if(!Number.isFinite(factor)||factor<=0)throw Error('Invalid model dimensions.');
 const center=[(min[0]+max[0])/2,min[1],(min[2]+max[2])/2];for(const v of all)for(let k=0;k<3;k++)v[k]=(v[k]-center[k])*factor;
 const bounds={min:min.map((v,k)=>(v-center[k])*factor),max:max.map((v,k)=>(v-center[k])*factor)};
 return {groups,all,bounds,triangles:groups.reduce((n,g)=>n+g.indices.length/3,0)};
}
function makeOctaneGL(model){
 const surface=document.createElement('canvas'),gl=surface.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL is not available.');
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform mat3 rot;varying vec3 normal;void main(){gl_Position=m*vec4(p,1.);normal=rot*n;}`));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 normal;uniform vec3 color;uniform float edge;void main(){float lighting=.57+.43*abs(dot(normalize(normal),normalize(vec3(-.4,.75,.7))));gl_FragColor=vec4(color*(edge>0.5?1.:lighting),1.);}`));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const loc={p:gl.getAttribLocation(prog,'p'),n:gl.getAttribLocation(prog,'n'),m:gl.getUniformLocation(prog,'m'),rot:gl.getUniformLocation(prog,'rot'),color:gl.getUniformLocation(prog,'color'),edge:gl.getUniformLocation(prog,'edge')};
 const color={body:[[.08,.32,.65],[.54,.84,1]],glass:[[.025,.07,.13],[.48,.70,.89]],tire:[[.035,.07,.12],[.36,.54,.73]],rim:[[.31,.43,.58],[.72,.88,1]],metal:[[.16,.24,.35],[.56,.74,.91]],trim:[[.12,.23,.38],[.52,.75,.94]]};
 const buffers=[];const norm=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
 const buf=a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return b};
 for(const group of model.groups){const {vertices:v,indices:idx,kind}=group,tri=[],lines=[],edges=new Map();const key=v=>v.map(x=>Math.round(x*10000)).join(',');for(let i=0;i<idx.length;i+=3){const p=[v[idx[i]],v[idx[i+1]],v[idx[i+2]]];if(p.some(x=>!x))throw Error('Invalid face index');const n=norm(...p);for(const q of p)tri.push(...q,...n);for(let k=0;k<3;k++){let a=p[k],b=p[(k+1)%3],ka=key(a),kb=key(b),id=ka<kb?ka+'|'+kb:kb+'|'+ka,old=edges.get(id);if(old){old.count++;if(n.reduce((sum,x,i)=>sum+x*old.n[i],0)<.88)old.crease=true}else edges.set(id,{a,b,n,count:1,crease:false})}}for(const e of edges.values())if(e.count===1||e.crease){lines.push(...e.a,0,1,0,...e.b,0,1,0)}buffers.push({kind,tri:buf(tri),count:tri.length/6,lines:buf(lines),lineCount:lines.length/6})}
 function render(w,h,project,rotation,wire){if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(prog);const o=project([0,0,0]),axes=[[1,0,0],[0,1,0],[0,0,1]].map(v=>project(v).map((x,i)=>x-o[i]));const cols=axes.flatMap(v=>[2*v[0]/w,-2*v[1]/h,-v[2]/10,0]);gl.uniformMatrix4fv(loc.m,false,new Float32Array([...cols,2*o[0]/w-1,1-2*o[1]/h,-o[2]/10,1]));gl.uniformMatrix3fv(loc.rot,false,new Float32Array(rotation));gl.enableVertexAttribArray(loc.p);gl.enableVertexAttribArray(loc.n);const draw=(b,count,mode,c,edge)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,24,12);gl.uniform3fv(loc.color,c);gl.uniform1f(loc.edge,edge);gl.drawArrays(mode,0,count)};gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);for(const b of buffers){const c=color[b.kind][0];draw(b.tri,b.count,gl.TRIANGLES,wire?c.map((v,i)=>v*.65+[.035,.10,.17][i]):c,0)}gl.disable(gl.POLYGON_OFFSET_FILL);for(const b of buffers){const c=color[b.kind][1];draw(b.lines,b.lineCount,gl.LINES,wire?c:c.map(v=>v*.60),1)}return surface}
 return {render,dispose:()=>{for(const b of buffers){gl.deleteBuffer(b.tri);gl.deleteBuffer(b.lines)}gl.deleteProgram(prog);gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
// Canvas fallback still renders the imported geometry, never a substitute model.
function makeOctaneCanvas(model){
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d');
 const colors={body:['#185fa6','#83cfff'],glass:['#081b30','#689cc4'],trim:['#1a2e45','#7399b5'],tire:['#0a1422','#416585'],rim:['#6388ae','#c9e6ff'],metal:['#344e68','#a6c8e8']};
 const data=model.groups.map(g=>{const points=[],ids=new Map(),remap=[];for(const v of g.vertices){const key=v.map(x=>Math.round(x*45)).join(',');if(!ids.has(key)){ids.set(key,points.length);points.push(v)}remap.push(ids.get(key))}const faces=[],edges=new Map(),seen=new Set();for(let i=0;i<g.indices.length;i+=3){const q=g.indices.slice(i,i+3).map(k=>remap[k]);if(new Set(q).size<3)continue;const key=[...q].sort((a,b)=>a-b).join(',');if(seen.has(key))continue;seen.add(key);const [a,b,c]=q.map(k=>points[k]),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=l;const f={q,n,edge:[false,false,false]};faces.push(f);for(let k=0;k<3;k++){const a=q[k],b=q[(k+1)%3],id=Math.min(a,b)+','+Math.max(a,b),old=edges.get(id);if(old){old.count++;if(n.reduce((sum,x,j)=>sum+x*old.f.n[j],0)<.88){f.edge[k]=true;old.f.edge[old.k]=true}}else edges.set(id,{f,k,count:1})}}for(const e of edges.values())if(e.count===1)e.f.edge[e.k]=true;return {points,faces,kind:g.kind}});
 function render(w,h,project,rotation,wire){if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}ctx.clearRect(0,0,w,h);const out=[];for(const g of data){const pp=g.points.map(project);for(const f of g.faces){const p=f.q.map(k=>pp[k]),z=(p[0][2]+p[1][2]+p[2][2])/3;out.push({p,z,kind:g.kind,edge:f.edge,n:f.n})}}out.sort((a,b)=>a.z-b.z);for(const f of out){const p=f.p,[fill,edge]=colors[f.kind];const normal=[0,1,2].map(k=>rotation[k]*f.n[0]+rotation[k+3]*f.n[1]+rotation[k+6]*f.n[2]);const shade=.6+.4*Math.abs(normal[0]*-.36+normal[1]*.67+normal[2]*.63);const rgb=[1,3,5].map(k=>Math.round(parseInt(fill.slice(k,k+2),16)*shade));ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.lineTo(p[1][0],p[1][1]);ctx.lineTo(p[2][0],p[2][1]);ctx.closePath();ctx.fillStyle=`rgb(${rgb.join(',')})`;ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.6;ctx.fill();ctx.stroke();ctx.beginPath();for(let k=0;k<3;k++)if(f.edge[k]){ctx.moveTo(p[k][0],p[k][1]);ctx.lineTo(p[(k+1)%3][0],p[(k+1)%3][1])}ctx.strokeStyle=edge;ctx.globalAlpha=wire?.9:.45;ctx.lineWidth=wire?.8:.55;ctx.stroke();ctx.globalAlpha=1}return surface}
 return {render,dispose:()=>{}};
}

// Home mode uses the same three lesson poses and the shared painter.
if(document.querySelector('[data-mechanic-preview="chaindash"]')){
 const previews=window.RLMechanicPreviews||(window.RLMechanicPreviews={});
 for(const [key,kind,side] of [['chaindash','chain',1],['halfflip','half',1],['wavedash','wave',0],['stall','stall',1]]){
  const config={kind,side};
  previews[key]=(canvas,ms,model,renderer)=>paint(canvas.getContext('2d'),lessonPose(ms*.5,config),{model,renderer,config,preview:true});
 }
 return;
}
const $=id=>document.getElementById(id),hero=$('ground-hero'),canvas=$('ground-motion'),status=$('ground-model-status'),play=$('lesson-play'),speed=$('lesson-speed'),slider=$('lesson-progress'),language=$('hub-language');
if(!hero||!canvas)return;
const ctx=canvas.getContext('2d'),hctx=hero.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let model=null,renderer=null,staticOnly=false,playing=!reduced.matches,frame=0,last=null,elapsed=0,visible=true,failed=false,config=window.groundSettings();
const tr=k=>GROUND_STRINGS[language.value]?.[k]??GROUND_STRINGS.en[k];
function label(){play.textContent=tr(playing?'pause':'play');play.setAttribute('aria-pressed',String(playing));status.hidden=!!renderer&&!failed;status.textContent=tr(failed?'unavailable':'loading')}
function paint(context,p,scene={model,renderer,config}){
 const {model,renderer,config}=scene;
 if(!context)return;context.clearRect(0,0,W,H);
 const screen=v=>{const q=camera(v);return [W/2+q[0]*SCALE,GROUND-q[1]*SCALE,q[2]]};
 const line=(points,color,width=1,dash=[])=>{context.beginPath();points.forEach((v,i)=>{const a=screen(v);i?context.lineTo(a[0],a[1]):context.moveTo(a[0],a[1])});context.strokeStyle=color;context.lineWidth=width;context.setLineDash(dash);context.stroke();context.setLineDash([])};
 const shift=config.kind==='half'||config.kind==='stall'?0:(p.phase*2.4)% .6;
 for(let x=-5-shift;x<=5;x+=.6)line([[x,0,-3.6],[x,0,3.6]],'#30516d');
 for(let z=-3.6;z<=3.6;z+=.6)line([[-5,0,z],[5,0,z]],'#30516d');
 line([[-4.5,0,0],[4.5,0,0]],'#57e4a866',2,[5,6]);
 context.fillStyle='#06101b99';context.beginPath();context.ellipse(W/2+p.travel*SCALE,GROUND+13,123,15,0,0,Math.PI*2);context.fill();
 if(renderer){const q=projectModel(model,p);context.globalAlpha=p.fade;context.drawImage(renderer.render(W,H,q.project,q.rotation,true),0,0);context.globalAlpha=1}
 if(p.stall){
  line([[-3.4,1.05,0],[3.4,1.05,0]],'#57e4a8',2,[5,6]);
  context.strokeStyle='#57e4a8';context.lineWidth=2;context.beginPath();context.moveTo(W/2-18,52);context.lineTo(W/2-18,70);context.moveTo(W/2+18,52);context.lineTo(W/2+18,70);context.stroke();
 }
 if(!scene.preview){context.fillStyle='#a1bed7';context.font='11px monospace';context.fillText('OCTANE / INPUT SCHEMATIC',18,24)}
 if(!renderer){context.font='15px system-ui';context.textAlign='center';context.fillText(tr(failed?'unavailable':'loading'),W/2,H/2);context.textAlign='start'}
}
function draw(){
 const p=lessonPose(elapsed,config);slider.value=Math.round(p.phase*1000);
 $('lesson-knob').setAttribute('transform','translate('+p.x*30+' '+p.y*30+')');$('lesson-arrow').setAttribute('d','M230 200L'+(230+p.x*66)+' '+(200+p.y*66));$('lesson-arrow').setAttribute('opacity',Math.hypot(p.x,p.y)>.05?'1':'0');
 $('lesson-jump').setAttribute('opacity',p.jump?'1':'0');$('lesson-roll-left').setAttribute('opacity',p.rollInput<0?'1':'0');$('lesson-roll-right').setAttribute('opacity',p.rollInput>0?'1':'0');
 $('lesson-jump-label').textContent=tr('jump')+' '+config.jump+': '+tr(p.jump?'press':'off');
 $('lesson-roll-label').textContent=tr('roll')+': '+(p.rollInput?tr(p.rollInput<0?'left':'right')+' · '+(p.rollInput<0?config.rollLeft:config.rollRight):tr('off'));
 $('lesson-slide-label').textContent=tr('slide')+' '+config.slide+': '+tr(p.slide?'press':'off');
 paint(ctx,p);paint(hctx,p)
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=null}
function can(){return playing&&visible&&!document.hidden&&!staticOnly}
function tick(now){frame=0;if(!can()){last=null;return}if(last===null||now-last>=30){if(last!==null)elapsed=(elapsed+Math.min(now-last,100)*Number(speed.value))%PERIOD;last=now;draw()}frame=requestAnimationFrame(tick)}
function schedule(){if(can()){if(!frame)frame=requestAnimationFrame(tick)}else stop()}
play.addEventListener('click',()=>{playing=!playing;label();schedule()});
slider.addEventListener('input',()=>{playing=false;elapsed=Math.min(PERIOD-.01,Number(slider.value)*PERIOD/1000);draw();label();schedule()});
window.addEventListener('ground-config',()=>{config=window.groundSettings();draw();label()});
language.addEventListener('change',()=>{label();draw()});
document.addEventListener('visibilitychange',schedule);reduced.addEventListener?.('change',e=>{playing=!e.matches&&!staticOnly;label();schedule()});
if('IntersectionObserver' in window){const seen=new Set(),observer=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?seen.add(e.target):seen.delete(e.target);visible=seen.size>0;schedule()},{threshold:.03});observer.observe(hero);observer.observe(canvas)}
async function load(){try{const response=await fetch(new URL('../speedflip-lab/assets/octane.glb',document.baseURI),{credentials:'omit'});if(!response.ok)throw Error('HTTP '+response.status);model=parseOctane(await response.arrayBuffer());try{renderer=makeOctaneGL(model)}catch(e){renderer=makeOctaneCanvas(model);staticOnly=true;playing=false;play.disabled=true;elapsed=0}draw();label();schedule()}catch(e){failed=true;renderer=null;draw();label();schedule()}}
label();draw();schedule();load();

})();
