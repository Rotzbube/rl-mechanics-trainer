/* Homepage Octane: original geometry by Jako, CC BY 4.0.\n * Renderer copied from Speedflip Lab to isolate the established trainer.\n * See speedflip-lab/assets/octane.LICENSE.md. */
(()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rx=(v,a)=>[v[0],v[1]*Math.cos(a)-v[2]*Math.sin(a),v[1]*Math.sin(a)+v[2]*Math.cos(a)];
const ry=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
const rz=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a),v[2]];
const LOOP_MS=16000,W=720,H=440,GROUND=H*.80,TILT=.22;
function pose(ms){
  const t=((ms%LOOP_MS)+LOOP_MS)%LOOP_MS/1000;
  const u=clamp((t-.8)/6.1,0,1),flight=Math.sin(Math.PI*u)**2;
  const roll=2*Math.PI*smooth((t-1.6)/4.3);
  const orbit=2*Math.PI*smooth((t-8.1)/7.0);
  return {pitch:-.12*flight,roll,yaw:-.83+.10*flight+orbit,lift:.85*flight,flight};
}
function corners(bounds){const out=[];for(const x of [bounds.min[0],bounds.max[0]])for(const y of [bounds.min[1],bounds.max[1]])for(const z of [bounds.min[2],bounds.max[2]])out.push([x,y,z]);return out}
function projection(model,p,scale){
  const pivot=(model.bounds.max[1]+model.bounds.min[1])/2;
  const turn=v=>rz(rx([v[0],v[1]-pivot,v[2]],p.roll),p.pitch);
  // A fixed world-space ground plane; support is computed from all box corners.
  const bottom=Math.min(...corners(model.bounds).map(v=>turn(v)[1]));
  const offset=Math.max(pivot+p.lift,-bottom+.12*p.flight);
  const rotate=v=>rx(ry(rz(rx(v,p.roll),p.pitch),p.yaw),TILT);
  const project=v=>{const q=turn(v);q[1]+=offset;const r=rx(ry(q,p.yaw),TILT);return [W/2+r[0]*scale,GROUND-r[1]*scale,r[2]]};
  return {project,rotation:[[1,0,0],[0,1,0],[0,0,1]].flatMap(rotate)};
}
function fitScale(model){
  let scale=124;
  // Fit the whole sequence once, never change the size during a loop.
  for(let i=0;i<=640;i++){
    const {project}=projection(model,pose(i*LOOP_MS/640),1);
    for(const v of corners(model.bounds)){const [x,y]=project(v),dx=x-W/2,dy=y-GROUND;
      if(Math.abs(dx)>1e-8)scale=Math.min(scale,(W/2-34)/Math.abs(dx));
      if(dy<0)scale=Math.min(scale,(GROUND-28)/-dy);else if(dy>0)scale=Math.min(scale,(H-GROUND-24)/dy);
    }
  }
  return scale*.98;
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

const canvas=document.getElementById('home-octane'),status=document.getElementById('home-octane-status'),toggle=document.getElementById('home-octane-toggle'),select=document.getElementById('hub-language');
if(!canvas||!status||!toggle||!select)return;
const ctx=canvas.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let model=null,renderer=null,scale=0,frame=0,last=null,elapsed=0,visible=true,paused=reduced.matches,failed=false,staticOnly=false;
const tr=k=>HUB_STRINGS[select.value]?.[k]??HUB_STRINGS.en[k];
// The hero and all cards share the same model and renderer; no trainer or iframe is started.
const previewToggle=document.getElementById('lab-previews-toggle');
const previews=[...document.querySelectorAll('canvas[data-mechanic-preview]')].map(canvas=>({
 canvas,draw:window.RLMechanicPreviews?.[canvas.dataset.mechanicPreview],visible:!('IntersectionObserver' in window),elapsed:0,ready:false,failed:false
}));
const stillTimes={speedflip:2500,walldash:1800,chaindash:700,halfflip:3900,wavedash:2600,stall:3600};
let previewPaused=reduced.matches,previewFrame=0,previewLast=null;
function paintPreview(entry,still=false){
 if(!renderer||!entry.draw||entry.failed)return;
 try{
  if(!entry.canvas.getContext('2d'))throw Error('Canvas unavailable');
  entry.draw(entry.canvas,still?(stillTimes[entry.canvas.dataset.mechanicPreview]||0):entry.elapsed,model,renderer);
  entry.canvas.classList.add('is-ready');entry.canvas.parentElement.classList.add('is-ready');entry.ready=true;
 }catch(e){entry.failed=true;entry.canvas.classList.remove('is-ready');entry.canvas.parentElement.classList.remove('is-ready')}
}
function canPreview(){return !!renderer&&!previewPaused&&!staticOnly&&!document.hidden&&previews.some(e=>e.visible&&e.draw&&!e.failed)}
function stopPreviews(){if(previewFrame)cancelAnimationFrame(previewFrame);previewFrame=0;previewLast=null}
function previewTick(now){
 previewFrame=0;
 if(!canPreview()){stopPreviews();return}
 if(previewLast===null||now-previewLast>=42){
  const delta=previewLast===null?0:Math.min(now-previewLast,100);previewLast=now;
  for(const entry of previews)if(entry.visible&&!entry.failed){entry.elapsed+=delta;paintPreview(entry)}
 }
 if(canPreview())previewFrame=requestAnimationFrame(previewTick);
}
function schedulePreviews(){
 if(renderer&&!document.hidden)for(const entry of previews)if(entry.visible&&!entry.ready)paintPreview(entry,previewPaused||staticOnly);
 if(canPreview()){if(!previewFrame)previewFrame=requestAnimationFrame(previewTick)}else stopPreviews();
}
if(previewToggle)previewToggle.addEventListener('click',()=>{previewPaused=!previewPaused;updateText();schedulePreviews()});
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const change of entries){const entry=previews.find(e=>e.canvas===change.target);if(entry)entry.visible=change.isIntersecting}
  schedulePreviews();
 },{threshold:.03});
 for(const entry of previews)observer.observe(entry.canvas);
}
function updateText(){
  status.hidden=!!renderer&&!failed;status.textContent=failed?tr('octaneUnavailable'):tr('octaneLoading');
  toggle.textContent=tr(paused?'octanePlay':'octanePause');
  toggle.disabled=!model||failed||staticOnly;
  if(previewToggle){previewToggle.textContent=tr(previewPaused?'octanePlay':'octanePause');previewToggle.disabled=!renderer||failed||staticOnly;previewToggle.setAttribute('aria-pressed',String(!previewPaused))}
}
function draw(){
  if(!ctx||!renderer)return;
  const p=pose(elapsed),{project,rotation}=projection(model,p,scale);
  ctx.clearRect(0,0,W,H);
  ctx.save();ctx.strokeStyle='#7db5e34d';ctx.lineWidth=1;ctx.setLineDash([6,8]);
  ctx.strokeRect(35,25,W-70,H-58);ctx.beginPath();ctx.moveTo(W/2,25);ctx.lineTo(W/2,H-33);ctx.moveTo(35,GROUND);ctx.lineTo(W-35,GROUND);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='rgba(4,13,23,'+(.34-.18*p.flight)+')';ctx.beginPath();ctx.ellipse(W/2,GROUND+18,148,19,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(renderer.render(W,H,project,rotation,true),0,0);
  // Subtle trajectory guides only while airborne, separate from the model.
  if(p.flight>.025){
    ctx.globalAlpha=Math.min(.85,p.flight*1.7);ctx.strokeStyle='#54d7f0';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.beginPath();ctx.ellipse(W/2,GROUND-104,195,112,0,-1.34,.4);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(W/2+179,GROUND-62);ctx.lineTo(W/2+185,GROUND-85);ctx.lineTo(W/2+163,GROUND-79);ctx.stroke();
  }
  ctx.restore();
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=null}
function canAnimate(){return !!renderer&&!paused&&!staticOnly&&visible&&!document.hidden}
function tick(now){frame=0;if(!canAnimate()){last=null;return}if(last!==null)elapsed=(elapsed+Math.min(now-last,100))%LOOP_MS;last=now;draw();frame=requestAnimationFrame(tick)}
function schedule(){if(canAnimate()){if(!frame)frame=requestAnimationFrame(tick)}else stop()}
toggle.addEventListener('click',()=>{paused=!paused;updateText();schedule()});
select.addEventListener('change',updateText);window.addEventListener('pageshow',updateText);window.addEventListener('storage',event=>{if(event.key==='speedflip-lab-language')updateText()});
document.addEventListener('visibilitychange',()=>{schedule();schedulePreviews()});
reduced.addEventListener?.('change',event=>{paused=event.matches;previewPaused=event.matches;updateText();schedule();schedulePreviews()});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()},{threshold:.03}).observe(canvas);
async function load(){
  try{
    if(!ctx)throw Error('Canvas unavailable');
    const response=await fetch(new URL('speedflip-lab/assets/octane.glb',document.baseURI),{credentials:'omit'});
    if(!response.ok)throw Error('HTTP '+response.status);
    model=parseOctane(await response.arrayBuffer());scale=fitScale(model);
    try{renderer=makeOctaneGL(model)}catch(e){renderer=makeOctaneCanvas(model);staticOnly=true;paused=true}
    draw();canvas.classList.add('is-ready');updateText();schedule();schedulePreviews();
  }catch(e){failed=true;renderer=null;canvas.classList.remove('is-ready');updateText();stop();stopPreviews()}
}
updateText();load();

})();
