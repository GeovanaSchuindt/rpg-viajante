if(typeof THREE === 'undefined'){
  document.getElementById('semConexao').classList.add('on');
  const boot=document.getElementById('boot'); if(boot) boot.style.display='none';
} else {

const CONFIG_PONTE = {
  videoUrl: 'video-aula2.mp4',
  videoSimuladoSegundos: 40,
};
const CONFIG_TATO = {
  senha: '222',
  objetos: 6,
};

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x02040e, 0.014);
function fovForAspect(){ const a=innerWidth/innerHeight; return a<1 ? 88 : (a<1.4 ? 78 : 68); }
const camera = new THREE.PerspectiveCamera(fovForAspect(), innerWidth/innerHeight, 0.1, 700);
camera.position.set(0, 0.8, 3.5);

const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.getElementById('app').appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x2a4870, 0.9));
const glowA = new THREE.PointLight(0x4aa0ff, 1.3, 40); glowA.position.set(0,3,-6); scene.add(glowA);
const glowB = new THREE.PointLight(0x2f6fff, 0.9, 30); glowB.position.set(-6,1,2); scene.add(glowB);
const glowC = new THREE.PointLight(0x6ad0ff, 0.7, 30); glowC.position.set(6,1,2); scene.add(glowC);

const STAR_COUNT = 4200;
const sGeo = new THREE.BufferGeometry();
const sPos=new Float32Array(STAR_COUNT*3), sPhase=new Float32Array(STAR_COUNT),
      sSpeed=new Float32Array(STAR_COUNT), sSize=new Float32Array(STAR_COUNT), sTint=new Float32Array(STAR_COUNT*3);
for(let i=0;i<STAR_COUNT;i++){
  const r=150+Math.random()*220, t=Math.random()*Math.PI*2, p=Math.acos(2*Math.random()-1);
  sPos[i*3]=r*Math.sin(p)*Math.cos(t); sPos[i*3+1]=r*Math.cos(p); sPos[i*3+2]=r*Math.sin(p)*Math.sin(t);
  sPhase[i]=Math.random()*Math.PI*2; sSpeed[i]=0.5+Math.random()*2.6; sSize[i]=1.3+Math.random()*3.4;
  const warm=Math.random()<0.22;
  sTint[i*3]=warm?1.0:0.72; sTint[i*3+1]=warm?0.83:0.86; sTint[i*3+2]=warm?0.66:1.0;
}
sGeo.setAttribute('position',new THREE.BufferAttribute(sPos,3));
sGeo.setAttribute('aPhase',new THREE.BufferAttribute(sPhase,1));
sGeo.setAttribute('aSpeed',new THREE.BufferAttribute(sSpeed,1));
sGeo.setAttribute('aSize',new THREE.BufferAttribute(sSize,1));
sGeo.setAttribute('aTint',new THREE.BufferAttribute(sTint,3));
const starMat=new THREE.ShaderMaterial({
  uniforms:{uTime:{value:0}}, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  vertexShader:`attribute float aPhase; attribute float aSpeed; attribute float aSize; attribute vec3 aTint;
    uniform float uTime; varying float vTw; varying vec3 vTint;
    void main(){ float tw=0.6+0.4*sin(uTime*aSpeed+aPhase); vTw=tw; vTint=aTint;
    vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=aSize*tw*(320.0/-mv.z); gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`varying float vTw; varying vec3 vTint;
    void main(){ vec2 c=gl_PointCoord-0.5; float d=length(c);
    float core=smoothstep(0.5,0.0,d); float halo=smoothstep(0.5,0.12,d)*0.5;
    float a=(core+halo)*vTw; if(a<0.01) discard; gl_FragColor=vec4(vTint,a); }`
});
const starField=new THREE.Points(sGeo,starMat); scene.add(starField);

function nebula(color,cx,cy,cz,count,spread){
  const g=new THREE.BufferGeometry(), p=new Float32Array(count*3);
  for(let i=0;i<count;i++){ p[i*3]=cx+(Math.random()-0.5)*spread; p[i*3+1]=cy+(Math.random()-0.5)*spread*0.6; p[i*3+2]=cz+(Math.random()-0.5)*spread; }
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  return new THREE.Points(g,new THREE.PointsMaterial({color,size:7,transparent:true,opacity:0.09,blending:THREE.AdditiveBlending,depthWrite:false}));
}
scene.add(nebula(0x6a3fff,-40,20,-120,400,120));
scene.add(nebula(0x2f8fff,60,-10,-140,400,140));

let shootT=3;
const shootGeo=new THREE.BufferGeometry(); shootGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
const shoot=new THREE.Line(shootGeo,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0})); scene.add(shoot);

const shipMetal = new THREE.MeshStandardMaterial({ color:0x39506f, metalness:0.95, roughness:0.35 });
const shipDark  = new THREE.MeshStandardMaterial({ color:0x12203a, metalness:0.9, roughness:0.4 });

const bridge = new THREE.Group(); scene.add(bridge);
for(let i=0;i<4;i++){
  const rad = 9 + i*0.5;
  const arc = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.14, 10, 60, Math.PI*1.1),
    i%2? shipMetal : new THREE.MeshStandardMaterial({color:0x4aa0ff, emissive:0x1a4a8a, emissiveIntensity:0.6, metalness:0.6, roughness:0.3}));
  arc.position.set(0, 1.5, -12); arc.rotation.z = Math.PI - 0.55; bridge.add(arc);
}
for(let k=-3;k<=3;k++){
  const mull = new THREE.Mesh(new THREE.BoxGeometry(0.12,14,0.3), shipMetal);
  const ang = k*0.28;
  mull.position.set(Math.sin(ang)*9.5, 1.5, -12 + (1-Math.cos(ang))*4);
  mull.rotation.z = ang; bridge.add(mull);
}

const deck = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.MeshStandardMaterial({color:0x0a1730, metalness:0.9, roughness:0.4}));
deck.rotation.x=-Math.PI/2; deck.position.y=-3.2; scene.add(deck);
for(let i=0;i<3;i++){
  const r=3+i*2.6;
  const dl=new THREE.Mesh(new THREE.RingGeometry(r,r+0.08,48), new THREE.MeshBasicMaterial({color:0x2f7fd0,transparent:true,opacity:0.5,side:THREE.DoubleSide}));
  dl.rotation.x=-Math.PI/2; dl.position.y=-3.18; scene.add(dl);
}

const ceilBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.3,0.3,10), shipDark); ceilBar1.position.set(-4,6,-4); scene.add(ceilBar1);
const ceilBar2 = ceilBar1.clone(); ceilBar2.position.x=4; scene.add(ceilBar2);
const ceilArc = new THREE.Mesh(new THREE.TorusGeometry(6,0.2,10,40,Math.PI), shipMetal);
ceilArc.position.set(0,5.5,-4); scene.add(ceilArc);

const console3d = new THREE.Group(); console3d.position.set(0,-2.4,-4.5); scene.add(console3d);
const desk = new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.6,0.5,32,1,false,Math.PI*0.15,Math.PI*0.7),
  new THREE.MeshStandardMaterial({color:0x16304f, metalness:0.9, roughness:0.35}));
desk.position.y=0.2; console3d.add(desk);
const deskEdge = new THREE.Mesh(new THREE.TorusGeometry(3.5,0.05,8,40,Math.PI*0.7),
  new THREE.MeshBasicMaterial({color:0x5ad0ff}));
deskEdge.rotation.x=Math.PI/2; deskEdge.rotation.z=Math.PI*0.15; deskEdge.position.y=0.45; console3d.add(deskEdge);

const holos=[];
for(let i=0;i<5;i++){
  const h=new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6+Math.random()*1.4, 0.06),
    new THREE.MeshBasicMaterial({color:0x4ad0ff, transparent:true, opacity:0.55}));
  h.position.set(-2+i*0.5, 1.4, 0.4); console3d.add(h); holos.push(h);
}
const holoRing=new THREE.Mesh(new THREE.TorusGeometry(1,0.03,8,40),
  new THREE.MeshBasicMaterial({color:0x6ad0ff,transparent:true,opacity:0.5}));
holoRing.position.set(1.6,1.6,0.4); holoRing.rotation.x=Math.PI/2.3; console3d.add(holoRing);

const dataOrbs=[];
[[-6,2,-6,0x4aa0ff],[6,3,-7,0x8a6aff],[-5,4,-9,0x6ad0ff]].forEach(([x,y,z,c])=>{
  const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(0.8,1),
    new THREE.MeshBasicMaterial({color:c,wireframe:true,transparent:true,opacity:0.4}));
  orb.position.set(x,y,z); scene.add(orb); dataOrbs.push(orb);
});

const playGroup=new THREE.Group(); playGroup.position.set(0,-0.2,-4.2); scene.add(playGroup);
const pHalo=new THREE.Mesh(new THREE.RingGeometry(1.15,1.4,48),
  new THREE.MeshBasicMaterial({color:0x4ad0ff,transparent:true,opacity:0.4,side:THREE.DoubleSide}));
playGroup.add(pHalo);
const pRing=new THREE.Mesh(new THREE.TorusGeometry(1,0.08,16,48),
  new THREE.MeshBasicMaterial({color:0x6ad0ff})); playGroup.add(pRing);
const pDisc=new THREE.Mesh(new THREE.CircleGeometry(0.95,48),
  new THREE.MeshBasicMaterial({color:0x081a34,transparent:true,opacity:0.7})); pDisc.position.z=-0.03; playGroup.add(pDisc);
const triS=new THREE.Shape(); triS.moveTo(-0.28,-0.4); triS.lineTo(0.42,0); triS.lineTo(-0.28,0.4); triS.closePath();
const pTri=new THREE.Mesh(new THREE.ShapeGeometry(triS), new THREE.MeshBasicMaterial({color:0xcdefff}));
pTri.position.set(0.06,0,0.02); playGroup.add(pTri);
playGroup.userData.isPlay=true;

let videoEl=null, videoMesh=null, videoTex=null, simuladoCanvas=null, simuladoCtx=null;
const w=11, h=6.19;
function buildVideo(){
  if(CONFIG_PONTE.videoUrl){
    videoEl=document.createElement('video'); videoEl.crossOrigin='anonymous';
    videoEl.playsInline=true; videoEl.setAttribute('playsinline','');
    videoEl.src=CONFIG_PONTE.videoUrl;
    videoTex=new THREE.VideoTexture(videoEl); videoTex.minFilter=THREE.LinearFilter; videoTex.magFilter=THREE.LinearFilter;
    videoMesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({map:videoTex,transparent:true}));
    videoEl.addEventListener('ended', onVideoEnded);
  } else {

    simuladoCanvas=document.createElement('canvas'); simuladoCanvas.width=640; simuladoCanvas.height=360;
    simuladoCtx=simuladoCanvas.getContext('2d');
    simuladoCtx.fillStyle='#04101f'; simuladoCtx.fillRect(0,0,640,360);
    simuladoCtx.fillStyle='#7fd4ff'; simuladoCtx.textAlign='center'; simuladoCtx.font='18px Trebuchet MS';
    simuladoCtx.fillText('(sem vídeo — coloque video-aula1.mp4 na pasta)', 320, 185);
    videoTex=new THREE.CanvasTexture(simuladoCanvas);
    videoMesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({map:videoTex,transparent:true}));
  }
  videoMesh.position.set(0,1.4,-6); videoMesh.scale.setScalar(0.01); scene.add(videoMesh);
  const frame=new THREE.Mesh(new THREE.PlaneGeometry(w+0.5,h+0.5), new THREE.MeshBasicMaterial({color:0x1a4a8a}));
  frame.position.z=-0.05; videoMesh.add(frame);
}

let state='idle', stateT=0;
const caption=document.getElementById('caption');
const statusTxt=document.getElementById('statusTxt');
function setCaption(t){ caption.textContent=t; caption.style.opacity=t?1:0; }
const irAtividadeBtn=document.getElementById('irAtividade');

const ray=new THREE.Raycaster();
renderer.domElement.addEventListener('pointerdown', e=>{
  if(state!=='idle') return;
  const nx=(e.clientX/innerWidth)*2-1, ny=-(e.clientY/innerHeight)*2+1;
  ray.setFromCamera({x:nx,y:ny}, camera);
  if(ray.intersectObject(playGroup,true).length) startVideo();
});
function startVideo(){ state='video'; stateT=0; setCaption(''); statusTxt.textContent='TRANSMITINDO'; buildVideo(); if(videoEl) videoEl.play().catch(()=>{}); }
function onVideoEnded(){ state='done'; stateT=0; statusTxt.textContent='MENSAGEM RECEBIDA';
  setCaption('Toque para começar a missão'); irAtividadeBtn.classList.add('on'); }

let camDrift=0;
let ponteAtiva=true;

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=clock.getDelta(), t=clock.elapsedTime; stateT+=dt;
  if(!ponteAtiva){ return; }
  starMat.uniforms.uTime.value=t;
  starField.rotation.y=t*0.008;

  camDrift+=dt;
  camera.position.x=Math.sin(camDrift*0.25)*0.4;
  camera.position.y=0.8+Math.sin(camDrift*0.35)*0.2;
  camera.position.z=3.5;
  camera.lookAt(0, 1.0, -12);

  holos.forEach((h,i)=>{ h.scale.y=0.6+0.6*Math.abs(Math.sin(t*1.5+i)); h.material.opacity=0.4+0.3*Math.abs(Math.sin(t*2+i)); });
  holoRing.rotation.z=t*0.6;
  dataOrbs.forEach((o,i)=>{ o.rotation.x=t*0.3; o.rotation.y=t*0.4; o.position.y+=Math.sin(t+i)*0.002; });
  deskEdge.material.opacity=1;

  shootT-=dt;
  if(shootT<=0){ shootT=4+Math.random()*6; shoot._s=t; }
  const st=t-(shoot._s||-9);
  if(st<1.1){ const pr=st; const x0=-40+pr*90, y0=60-pr*18, z0=-140;
    const pa=shootGeo.attributes.position.array; pa[0]=x0;pa[1]=y0;pa[2]=z0; pa[3]=x0-8;pa[4]=y0+2;pa[5]=z0;
    shootGeo.attributes.position.needsUpdate=true; shoot.material.opacity=Math.sin(pr*Math.PI);
  } else shoot.material.opacity=0;

  if(state==='idle'){
    playGroup.scale.setScalar(1+Math.sin(t*2)*0.05);
    pHalo.material.opacity=0.25+0.3*Math.sin(t*2.5);
    pRing.material.color.setHSL(0.55, 0.9, 0.55+0.1*Math.sin(t*3));
  }
  if(state==='video'){
    if(playGroup.visible){ playGroup.scale.multiplyScalar(0.85); if(playGroup.scale.x<0.05) playGroup.visible=false; }
    if(videoMesh){ const s=Math.min(1,videoMesh.scale.x+dt*2.5); videoMesh.scale.setScalar(s<0.01?0.01:s); }

    if(simuladoCtx){
      if(stateT>=CONFIG_PONTE.videoSimuladoSegundos){ onVideoEnded(); }
    }
  }

  if(state==='done'){
    if(videoMesh){ videoMesh.position.y = 1.4 + Math.sin(t*0.6)*0.05; }
  }

  renderer.render(scene,camera);
}
animate();

setTimeout(()=>{
  document.getElementById('boot').style.opacity=0;
  setTimeout(()=> document.getElementById('boot').style.display='none', 1000);
  document.getElementById('hudTop').style.opacity=1;
  document.querySelectorAll('.corner').forEach(c=>c.style.opacity=1);
  setCaption('Toque no símbolo de transmissão');
}, 2200);

function irParaAtividade(){
  document.getElementById('cenaAtividade').classList.add('on');
  irAtividadeBtn.classList.remove('on');
  setCaption('');

  setTimeout(()=>{
    ponteAtiva=false;
    document.getElementById('cenaPonte').style.display='none';
    if(videoEl){ videoEl.pause(); }
    iniciarAtividade();
  }, 1100);
}
irAtividadeBtn.addEventListener('click', irParaAtividade);

const atalhoMenu=document.getElementById('atalhoMenu');
document.getElementById('atalhoZona').addEventListener('click', ()=>{
  atalhoMenu.classList.toggle('on');
});
document.getElementById('atalhoFechar').addEventListener('click', ()=>{
  atalhoMenu.classList.remove('on');
});

document.getElementById('atalhoAtiv').addEventListener('click', ()=>{
  atalhoMenu.classList.remove('on');
  if(videoEl){ videoEl.pause(); }
  irParaAtividade();
});

let atividadeIniciada=false;function iniciarAtividade(){
  if(atividadeIniciada) return; atividadeIniciada=true;

  const scene2=new THREE.Scene();
  scene2.fog=new THREE.FogExp2(0x0a0420,0.026);
  const camera2=new THREE.PerspectiveCamera(64,innerWidth/innerHeight,0.1,300);
  camera2.position.set(0,2.2,8);
  const renderer2=new THREE.WebGLRenderer({antialias:true});
  renderer2.setSize(innerWidth,innerHeight);
  renderer2.setPixelRatio(Math.min(devicePixelRatio,2));
  document.getElementById('bg').appendChild(renderer2.domElement);

  scene2.add(new THREE.AmbientLight(0x3a2060,0.9));
  const lp=new THREE.PointLight(0xc88aff,2.0,42); lp.position.set(0,5,3); scene2.add(lp);
  const la=new THREE.PointLight(0xffb060,1.1,34); la.position.set(-5,2,4); scene2.add(la);
  const lb=new THREE.PointLight(0x6a5aff,1.0,34); lb.position.set(5,1,2); scene2.add(lb);

  const SEG=64, SIZE=26;
  const seaGeo=new THREE.PlaneGeometry(SIZE,SIZE,SEG,SEG);
  const seaMat=new THREE.MeshStandardMaterial({
    color:0x2a1050, emissive:0x160730, emissiveIntensity:0.9,
    metalness:0.85, roughness:0.25, wireframe:false, flatShading:true,
    transparent:true, opacity:0.94});
  const sea=new THREE.Mesh(seaGeo,seaMat);
  sea.rotation.x=-Math.PI/2; sea.position.y=-2.2; scene2.add(sea);
  const seaBase=Float32Array.from(seaGeo.attributes.position.array);

  const gridMat=new THREE.MeshBasicMaterial({color:0xa05aff,wireframe:true,transparent:true,opacity:0.18});
  const grid=new THREE.Mesh(seaGeo.clone(),gridMat);
  grid.rotation.x=-Math.PI/2; grid.position.y=-2.16; scene2.add(grid);

  function texMacio(){
    const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
    g.fillStyle='#ffd8ea'; g.fillRect(0,0,256,256);
    for(let i=0;i<340;i++){
      const x=Math.random()*256,y=Math.random()*256,r=6+Math.random()*16;
      g.fillStyle='rgba(255,255,255,'+(0.05+Math.random()*0.16)+')';
      g.beginPath(); g.arc(x,y,r,0,6.28); g.fill();
    }
    for(let i=0;i<160;i++){
      const x=Math.random()*256,y=Math.random()*256,r=4+Math.random()*10;
      g.fillStyle='rgba(230,150,190,'+(0.04+Math.random()*0.1)+')';
      g.beginPath(); g.arc(x,y,r,0,6.28); g.fill();
    }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
  }
  function texLiso(){
    const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
    const grd=g.createLinearGradient(0,0,256,256);
    grd.addColorStop(0,'#eafaff'); grd.addColorStop(.45,'#9fd8f5');
    grd.addColorStop(.55,'#d8f4ff'); grd.addColorStop(1,'#7ec4e8');
    g.fillStyle=grd; g.fillRect(0,0,256,256);
    g.fillStyle='rgba(255,255,255,.5)';
    g.beginPath(); g.moveTo(20,256); g.lineTo(110,0); g.lineTo(160,0); g.lineTo(70,256); g.closePath(); g.fill();
    const t=new THREE.CanvasTexture(c); return t;
  }
  function texAspero(){
    const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
    g.fillStyle='#b87838'; g.fillRect(0,0,256,256);
    for(let i=0;i<6000;i++){
      const x=Math.random()*256,y=Math.random()*256,s=1.5+Math.random()*4.5;
      g.fillStyle=Math.random()<.5?'rgba(40,18,4,.75)':'rgba(255,230,180,.7)';
      g.fillRect(x,y,s,s);
    }
    g.lineCap='round';
    for(let i=0;i<140;i++){
      const x=Math.random()*256,y=Math.random()*256,a=Math.random()*6.28,l=14+Math.random()*48;
      g.strokeStyle=Math.random()<.5?'rgba(30,14,2,.8)':'rgba(255,240,200,.6)';
      g.lineWidth=1.5+Math.random()*3.5;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke();
    }
    for(let i=0;i<90;i++){
      const x=Math.random()*256,y=Math.random()*256,r=2+Math.random()*5;
      g.fillStyle='rgba(60,28,8,.6)'; g.beginPath(); g.arc(x,y,r,0,6.28); g.fill();
      g.fillStyle='rgba(255,235,190,.5)'; g.beginPath(); g.arc(x-r*.3,y-r*.3,r*.5,0,6.28); g.fill();
    }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
  }

  const cristais=[];
  function criarCristal(tipo,x,cor){
    const grp=new THREE.Group(); grp.position.set(x,1.0,0); scene2.add(grp);
    let geo, mat;
    if(tipo==='macio'){
      geo=new THREE.SphereGeometry(0.72,40,32);
      const p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);
        const n=1+Math.sin(vx*7)*Math.cos(vy*6)*Math.sin(vz*7)*0.045;
        p.setXYZ(i,vx*n,vy*n,vz*n);
      }
      geo.computeVertexNormals();
      mat=new THREE.MeshStandardMaterial({map:texMacio(),color:0xffffff,
        emissive:cor,emissiveIntensity:0.35,roughness:1.0,metalness:0.0});
    } else if(tipo==='liso'){
      geo=new THREE.BoxGeometry(1.18,1.18,1.18);
      mat=new THREE.MeshStandardMaterial({map:texLiso(),color:0xffffff,
        emissive:cor,emissiveIntensity:0.3,roughness:0.04,metalness:0.9});
    } else {
      geo=new THREE.BoxGeometry(1.12,1.12,1.12,14,14,14);
      const p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i);
        const b=0.16;
        p.setXYZ(i, vx+(Math.random()-0.5)*b, vy+(Math.random()-0.5)*b, vz+(Math.random()-0.5)*b);
      }
      geo.computeVertexNormals();
      const ta=texAspero();
      mat=new THREE.MeshStandardMaterial({map:ta, bumpMap:ta, bumpScale:0.9,
        color:0xdd9a52, emissive:cor, emissiveIntensity:0.05,
        roughness:1.0, metalness:0.0, flatShading:true});
    }
    const nucleo=new THREE.Mesh(geo,mat); grp.add(nucleo);
    let arestas=null;
    if(tipo!=='macio'){
      arestas=new THREE.LineSegments(new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({color:cor,transparent:true,opacity:0.5}));
      nucleo.add(arestas);
    }
    const casca=new THREE.Mesh(
      tipo==='macio'? new THREE.SphereGeometry(0.72,20,14) : new THREE.BoxGeometry(1.18,1.18,1.18),
      new THREE.MeshBasicMaterial({color:cor,wireframe:true,transparent:true,opacity:0.2}));
    casca.scale.setScalar(1.42); grp.add(casca);
    const halo=new THREE.Mesh(new THREE.RingGeometry(0.95,1.25,44),
      new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:0.16,side:THREE.DoubleSide,
        blending:THREE.AdditiveBlending,depthWrite:false}));
    halo.rotation.x=-Math.PI/2; halo.position.y=-2.9; scene2.add(halo);
    halo.position.x=x;
    const luz=new THREE.PointLight(cor,0,7); luz.position.set(x,1.0,1.2); scene2.add(luz);
    grp.userData={tipo,nucleo,casca,halo,luz,arestas,cor,fase:Math.random()*6,ativo:false};
    cristais.push(grp); return grp;
  }
  criarCristal('macio', -2.75, 0xff8ac0);
  criarCristal('liso',   0.0,  0x6ac8ff);
  criarCristal('aspero', 2.75, 0xffa040);

  const DUST=420, dg=new THREE.BufferGeometry();
  const dp=new Float32Array(DUST*3), dd=[];
  for(let i=0;i<DUST;i++){
    dp[i*3]=(Math.random()-0.5)*22; dp[i*3+1]=-2+Math.random()*9; dp[i*3+2]=(Math.random()-0.5)*18;
    dd.push({v:0.08+Math.random()*0.22,f:Math.random()*6});
  }
  dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0xd8b0ff,size:0.055,
    transparent:true,opacity:0.55,blending:THREE.AdditiveBlending,depthWrite:false}));
  scene2.add(dust);

  const arco=new THREE.Mesh(new THREE.TorusGeometry(6.4,0.11,10,64,Math.PI),
    new THREE.MeshStandardMaterial({color:0x4a2a78,metalness:0.9,roughness:0.35,
      emissive:0x2a1050,emissiveIntensity:0.5}));
  arco.position.set(0,-0.4,-3); scene2.add(arco);
  const arco2=new THREE.Mesh(new THREE.TorusGeometry(5.2,0.05,8,64,Math.PI),
    new THREE.MeshBasicMaterial({color:0xc88aff,transparent:true,opacity:0.4}));
  arco2.position.set(0,-0.4,-3.6); scene2.add(arco2);

  let sendP=null,sendD=null;
  function buildSend(){
    const n=360,gg=new THREE.BufferGeometry(),pp=new Float32Array(n*3); sendD=[];
    for(let i=0;i<n;i++){
      const a=Math.random()*6.28,r=0.5+Math.random()*3.4;
      pp[i*3]=Math.cos(a)*r; pp[i*3+1]=0.9; pp[i*3+2]=Math.sin(a)*r;
      sendD.push({a,r,sp:1.2+Math.random()*2.2});
    }
    gg.setAttribute('position',new THREE.BufferAttribute(pp,3));
    sendP=new THREE.Points(gg,new THREE.PointsMaterial({color:0xffd8ff,size:0.08,transparent:true,
      opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
    scene2.add(sendP);
  }
  buildSend();

  let code='', state2='input', st=0, shakeT=0;
  const lts=[document.getElementById('lt0'),document.getElementById('lt1'),document.getElementById('lt2')];
  const msg=document.getElementById('msg'), pad=document.getElementById('pad'),
        xfer=document.getElementById('xfer'), fill=document.getElementById('fill'),
        pct=document.getElementById('pct'), flash=document.getElementById('flash');
  const CORES=['255,138,192','106,200,255','255,160,64'];

  function draw(){
    lts.forEach((l,i)=>{
      const d=code[i];
      l.querySelector('.box').textContent=d||'';
      l.className='lt'+(d?' on':'');
      cristais[i].userData.ativo=!!d;
    });
    const idx=Math.min(code.length,2);
    pad.style.setProperty('--cor', CORES[idx]);
  }
  function setMsg(t,cls){ msg.textContent=t; msg.className=cls||''; }

  document.querySelectorAll('#pad button[data-n]').forEach(b=>{
    b.onclick=()=>{
      if(state2!=='input'||code.length>=3) return;
      code+=b.dataset.n; draw();
      if(code.length===3) setMsg('Toquem em enviar');
      else setMsg('Quantos de cada textura?');
    };
  });
  document.getElementById('clr').onclick=()=>{
    if(state2!=='input') return; code=''; draw(); setMsg('Quantos de cada textura?');
  };
  document.getElementById('snd').onclick=()=>{
    if(state2!=='input') return;
    if(code.length<3){ setMsg('Faltam leituras','err'); return; }
    const soma=code.split('').reduce((a,b)=>a+parseInt(b),0);
    if(code===CONFIG_TATO.senha){
      lts.forEach(l=>l.className='lt ok');
      state2='xfer'; st=0;
      setMsg('Leitura confirmada','ok');
      pad.classList.add('off'); xfer.style.opacity=1;
      flash.style.opacity=.75; setTimeout(()=>flash.style.opacity=0,130);
      const voz=document.getElementById('vozMissao');
      if(voz){ voz.muted=true; voz.play().then(()=>{ voz.pause(); voz.currentTime=0; voz.muted=false; }).catch(()=>{ voz.muted=false; }); }
    } else {
      lts.forEach(l=>l.className='lt err');
      shakeT=0.55;
      if(soma!==CONFIG_TATO.objetos) setMsg('A soma deve dar '+CONFIG_TATO.objetos+' objetos','err');
      else setMsg('Alguma textura foi contada errado','err');
      setTimeout(()=>{
        if(state2!=='input') return;
        code=''; draw(); setMsg('Toquem de novo e contem juntos');
      },2600);
    }
  };
  draw();

  const clock2=new THREE.Clock();
  function animate2(){
    requestAnimationFrame(animate2);
    const dt=Math.min(clock2.getDelta(),0.05), t=clock2.elapsedTime; st+=dt;

    const sp=seaGeo.attributes.position.array;
    const gp=grid.geometry.attributes.position.array;
    for(let i=0;i<sp.length;i+=3){
      const x=seaBase[i], y=seaBase[i+1];
      const w=Math.sin(x*0.42+t*1.1)*0.28 + Math.cos(y*0.36+t*0.85)*0.24
            + Math.sin((x+y)*0.22+t*1.5)*0.14;
      sp[i+2]=w; gp[i+2]=w;
    }
    seaGeo.attributes.position.needsUpdate=true;
    seaGeo.computeVertexNormals();
    grid.geometry.attributes.position.needsUpdate=true;

    const da=dust.geometry.attributes.position.array;
    dd.forEach((d,i)=>{
      da[i*3+1]+=d.v*dt;
      da[i*3]+=Math.sin(t*0.4+d.f)*0.004;
      if(da[i*3+1]>7.5) da[i*3+1]=-2;
    });
    dust.geometry.attributes.position.needsUpdate=true;

    cristais.forEach((c,i)=>{
      const u=c.userData;
      c.position.y=1.0+Math.sin(t*0.9+u.fase)*0.15;
      u.nucleo.rotation.y+=dt*(u.tipo==='liso'?0.42:0.24);
      u.nucleo.rotation.x+=dt*0.13;
      u.casca.rotation.y-=dt*0.18; u.casca.rotation.z+=dt*0.1;
      const k=Math.min(1,dt*3.5);
      const alvoEm = u.tipo==='aspero' ? (u.ativo?0.55:0.05) : (u.ativo?1.5:0.3);
      u.nucleo.material.emissiveIntensity += (alvoEm-u.nucleo.material.emissiveIntensity)*k;
      u.casca.material.opacity += ((u.ativo?0.55:0.18)-u.casca.material.opacity)*k;
      if(u.arestas) u.arestas.material.opacity += ((u.ativo?1:0.45)-u.arestas.material.opacity)*k;
      u.luz.intensity += ((u.ativo?2.6:0)-u.luz.intensity)*k;
      u.luz.position.y=c.position.y;
      u.halo.material.opacity += ((u.ativo?0.4:0.1)-u.halo.material.opacity)*k;
      u.halo.scale.setScalar(1+(u.ativo?0.25:0)+Math.sin(t*1.8+u.fase)*0.04);
      c.scale.setScalar(1+(u.ativo?0.12:0)+Math.sin(t*1.6+u.fase)*0.018);
    });

    arco2.rotation.z=Math.sin(t*0.2)*0.05;

    if(shakeT>0){
      shakeT-=dt;
      camera2.position.x=Math.sin(t*58)*0.1*shakeT;
      lp.color.setHex(0xff5a7a);
    } else {
      camera2.position.x*=0.9; lp.color.setHex(0xc88aff);
    }

    if(state2==='xfer'){
      const T=5.5, p=Math.min(1,st/T);
      fill.style.width=(p*100)+'%';
      if(p<0.25) pct.textContent='Estabilizando leitura...';
      else if(p<0.55) pct.textContent='Traduzindo texturas · '+Math.floor(p*100)+'%';
      else if(p<0.9) pct.textContent='Atravessando 131 anos · '+Math.floor(p*100)+'%';
      else pct.textContent='Confirmando recepção · '+Math.floor(p*100)+'%';
      if(sendP){
        sendP.material.opacity=Math.min(1,p*2);
        const a=sendP.geometry.attributes.position.array;
        sendD.forEach((d,i)=>{
          d.a+=dt*d.sp; d.r=Math.max(0,d.r-dt*0.5);
          a[i*3]=Math.cos(d.a)*d.r; a[i*3+1]=0.9+(3.4-d.r)*0.5; a[i*3+2]=Math.sin(d.a)*d.r;
        });
        sendP.geometry.attributes.position.needsUpdate=true;
      }
      cristais.forEach(c=>{ c.userData.nucleo.rotation.y+=dt*p*3; });
      if(p>=1){
        state2='ok'; st=0;
        flash.style.opacity=.85; setTimeout(()=>flash.style.opacity=0,150);
        pct.textContent='Texturas arquivadas';
        setMsg('José sentiu o que vocês tocaram','ok');
        setTimeout(()=>{
          document.getElementById('vitoria').classList.add('on');
          const voz=document.getElementById('vozMissao');
          if(voz){ voz.muted=false; voz.currentTime=0; voz.play().catch(()=>{}); }
        }, 1400);
      }
    }
    if(state2==='ok'){
      if(sendP) sendP.material.opacity=Math.max(0,sendP.material.opacity-dt*0.5);
    }

    camera2.position.y=2.2+Math.sin(t*0.4)*0.12;
    camera2.lookAt(0,0.7,0);
    renderer2.render(scene2,camera2);
  }
  animate2();

  document.getElementById('btnSom').onclick=()=>{
    const voz=document.getElementById('vozMissao');
    const gancho=document.querySelector('.vt-gancho');
    if(!voz){ if(gancho) gancho.textContent='ERRO: elemento de áudio não encontrado'; return; }
    voz.muted=false; voz.volume=1; voz.currentTime=0;
    const pr=voz.play();
    if(pr && pr.then){
      pr.then(()=>{ if(gancho) gancho.textContent='♪ Tocando a mensagem...'; })
        .catch(e=>{ if(gancho) gancho.textContent='Sem som: '+e.name+' — toque na tela e tente de novo'; });
    }
  };

  addEventListener('resize',()=>{
    camera2.aspect=innerWidth/innerHeight; camera2.updateProjectionMatrix();
    renderer2.setSize(innerWidth,innerHeight);
  });
}
addEventListener('resize', ()=>{ camera.fov=fovForAspect(); camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });

}