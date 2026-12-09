/* Wall Dash schematic. Octane by Jako, CC BY 4.0; renderer adapted from Speedflip Lab. */
(()=>{'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rx=(v,a)=>[v[0],v[1]*Math.cos(a)-v[2]*Math.sin(a),v[1]*Math.sin(a)+v[2]*Math.cos(a)];
const ry=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
const rz=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a),v[2]];
const W=720,H=400,PERIOD=2400;
function lessonPose(ms,c){
  const u=((ms%PERIOD)+PERIOD)%PERIOD/PERIOD,p=c.profiles[c.method];
  const a=(p.angleMin+p.angleMax)/2*Math.PI/180;
  const toward=[c.side*Math.sin(a),-Math.cos(a)],away=[-c.side*.85,-.35];
  // Held-stick lesson shows four repeated presses; alternating lesson shows a distinct two-press pair.
  if(c.method==='held'){
    const sub=(u*4)%1,jump=sub>=.12&&sub<.25;
    const flight=sub<.12||sub>.77?0:Math.sin(Math.PI*(sub-.12)/.65)**2;
    return {x:toward[0],y:toward[1],jump,flight,tilt:.12*flight,phase:u};
  }
  const second=clamp(.24+(p.min+p.max)/2000,.27,.54);
  const f=smooth((u-.24)/(second-.24)),back=smooth((u-.70)/.25);
  const x=(away[0]+(toward[0]-away[0])*f)*(1-back)+away[0]*back;
  const y=(away[1]+(toward[1]-away[1])*f)*(1-back)+away[1]*back;
  const jump=(u>=.19&&u<.24)||(u>=second&&u<second+.05);
  const flight=u<.19||u>.67?0:Math.sin(Math.PI*(u-.19)/.48)**2;
  const tilt=.17*Math.sin(Math.PI*clamp((u-second)/(.67-second),0,1));
  return {x,y,jump,flight,tilt,phase:u};
}
function camera(v){return rx(ry(v,-.28),.24)}
function projection(model,p,side){
  // World axes: x along wall, y vertical, z wall normal. Wheels face the wall.
  const roll=side*Math.PI/2+side*p.tilt;
  const turn=v=>rx(v,roll),sign=side;
  const corners=[];for(const x of [model.bounds.min[0],model.bounds.max[0]])for(const y of [model.bounds.min[1],model.bounds.max[1]])for(const z of [model.bounds.min[2],model.bounds.max[2]])corners.push([x,y,z]);
  const support=Math.min(...corners.map(v=>sign*turn(v)[2]));
  const shift=sign*(-support+.75*p.flight);
  const world=v=>{const q=turn(v);return [q[0],q[1]+.3,q[2]+shift]};
  const screen=v=>{const q=camera(v);return [W/2+q[0]*82,H*.54-q[1]*82,q[2]]};
  return {project:v=>screen(world(v)),rotation:[[1,0,0],[0,1,0],[0,0,1]].flatMap(v=>camera(turn(v))),screen};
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

// Home mode only renders the existing wall lesson, not trainer controls.
if(document.querySelector('[data-mechanic-preview="walldash"]')){
 const previews=window.RLMechanicPreviews||(window.RLMechanicPreviews={});
 const alternating=WallDash.config({method:'alternating',side:1}),held=WallDash.config({method:'held',side:1});
 previews.walldash=(canvas,ms,model,renderer)=>{
  const config=ms%9600<4800?alternating:held;
  paint(canvas,canvas.getContext('2d'),lessonPose(ms*.5,config),config.side,false,{model,renderer,preview:true});
 };
 return;
}
const $=id=>document.getElementById(id),canvas=$('wall-motion'),hero=$('wall-hero'),status=$('wall-model-status'),play=$('lesson-play'),speed=$('lesson-speed'),slider=$('lesson-progress'),language=$('hub-language');
if(!canvas||!hero)return;
const ctx=canvas.getContext('2d'),hctx=hero.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let model=null,renderer=null,staticOnly=false,playing=!reduced.matches,frame=0,last=null,elapsed=0,visible=true,failed=false,config=window.wallDashSettings();
const tr=k=>WALL_STRINGS[language.value]?.[k]??WALL_STRINGS.en[k];
function label(){play.textContent=tr(playing?'pause':'play');play.setAttribute('aria-pressed',String(playing));status.hidden=!!renderer&&!failed;status.textContent=tr(failed?'unavailable':'loading')}
function paint(target,context,p,side,heroView=false,scene={model,renderer}){
 const {model,renderer}=scene;
 if(!context)return;context.clearRect(0,0,W,H);
 const screen=v=>{const q=camera(v);return [W/2+q[0]*82,H*.54-q[1]*82,q[2]]};
 const line=(points,color,width=1,dash=[])=>{context.beginPath();points.forEach((v,i)=>{const a=screen(v);i?context.lineTo(a[0],a[1]):context.moveTo(a[0],a[1])});context.strokeStyle=color;context.lineWidth=width;context.setLineDash(dash);context.stroke();context.setLineDash([])};
 const corners=[[-3.9,-1.7,0],[3.9,-1.7,0],[3.9,1.9,0],[-3.9,1.9,0]];
 context.beginPath();corners.forEach((v,i)=>{const a=screen(v);i?context.lineTo(a[0],a[1]):context.moveTo(a[0],a[1])});context.closePath();context.fillStyle='#15304b99';context.fill();
 for(let x=-3.9+((.6-p.phase*1.2% .6)% .6);x<=3.9;x+=.6)line([[x,-1.7,0],[x,1.9,0]],'#345a79');for(let y=-1.7;y<=2;y+=.6)line([[-3.9,y,0],[3.9,y,0]],'#345a79');
 line([...corners,corners[0]],'#7db5e3',1.5);
 line([[-3.6,-1.35,0],[3.5,-1.35,0],[3.25,-1.12,0]],'#57e4a8',2,[6,6]);
 if(renderer){const q=projection(model,p,side);context.drawImage(renderer.render(W,H,q.project,q.rotation,true),0,0)}
 if(p.flight>.05){line([[-2.8,.65,0],[-1.4,.65,side*.6],[0,.65,side*1.1],[1.4,.65,side*.6],[2.8,.65,0]],'#54d7f0',2,[5,6])}
 if(!scene.preview){context.fillStyle='#a1bed7';context.font='11px monospace';context.fillText('OCTANE / WALL CONTACT',20,24)}
 if(!renderer){context.font='15px system-ui';context.textAlign='center';context.fillText(tr(failed?'unavailable':'loading'),W/2,H/2);context.textAlign='start'}
}
function draw(){const p=lessonPose(elapsed,config);slider.value=Math.round(p.phase*1000);$('lesson-knob').setAttribute('transform','translate('+p.x*30+' '+p.y*30+')');$('lesson-arrow').setAttribute('d','M230 200L'+(230+p.x*66)+' '+(200+p.y*66));$('lesson-jump').setAttribute('opacity',p.jump?'1':'0');$('lesson-jump-label').textContent=tr(p.jump?'press':'off')+' · '+config.jump;paint(canvas,ctx,p,config.side);paint(hero,hctx,p,config.side,true)}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=null}
function can(){return playing&&visible&&!document.hidden&&!staticOnly}
function tick(now){frame=0;if(!can()){last=null;return}if(last===null||now-last>=30){if(last!==null)elapsed=(elapsed+Math.min(now-last,100)*Number(speed.value))%PERIOD;last=now;draw()}frame=requestAnimationFrame(tick)}
function schedule(){if(can()){if(!frame)frame=requestAnimationFrame(tick)}else stop()}
play.addEventListener('click',()=>{playing=!playing;label();schedule()});
slider.addEventListener('input',()=>{playing=false;elapsed=Math.min(PERIOD-.01,Number(slider.value)*PERIOD/1000);draw();label();schedule()});
window.addEventListener('wall-config',()=>{config=window.wallDashSettings();draw();label()});
language.addEventListener('change',()=>{label();draw()});
document.addEventListener('visibilitychange',schedule);reduced.addEventListener?.('change',e=>{playing=!e.matches;label();schedule()});
// Observe both canvases so the loop continues when either is in view.
if('IntersectionObserver' in window){const seen=new Set(),observer=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?seen.add(e.target):seen.delete(e.target);visible=seen.size>0;schedule()},{threshold:.03});observer.observe(hero);observer.observe(canvas)}
async function load(){try{const response=await fetch(new URL('../speedflip-lab/assets/octane.glb',document.baseURI),{credentials:'omit'});if(!response.ok)throw Error('HTTP '+response.status);model=parseOctane(await response.arrayBuffer());try{renderer=makeOctaneGL(model)}catch(e){renderer=makeOctaneCanvas(model);staticOnly=true;playing=false;play.disabled=true}draw();label();schedule()}catch(e){failed=true;renderer=null;draw();label();schedule()}}
label();draw();schedule();load();

})();
