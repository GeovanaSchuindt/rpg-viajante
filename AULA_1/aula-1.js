if(typeof THREE === 'undefined'){
  document.getElementById('semConexao').classList.add('on');
  const boot=document.getElementById('boot'); if(boot) boot.style.display='none';
} else {

const CONFIG_PONTE = {
  videoUrl: 'video-aula1.mp4',
  videoSimuladoSegundos: 40,
};
const CONFIG_ATIV = {
  palavra: 'TEMPO',
  iscas: ['A','S','L','R'],
  mostrarModelo: true,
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

let atividadeIniciada=false;
function iniciarAtividade(){
  if(atividadeIniciada) return; atividadeIniciada=true;

  const scene2=new THREE.Scene();
  scene2.fog=new THREE.FogExp2(0x02040e,0.02);
  const camera2=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,0.1,400);
  camera2.position.set(0,0.4,7);
  const renderer2=new THREE.WebGLRenderer({antialias:true});
  renderer2.setSize(innerWidth,innerHeight);
  renderer2.setPixelRatio(Math.min(devicePixelRatio,2));
  document.getElementById('bg').appendChild(renderer2.domElement);
  scene2.add(new THREE.AmbientLight(0x2a4870,0.85));
  const l1=new THREE.PointLight(0x5ad0ff,1.3,40); l1.position.set(0,3,4); scene2.add(l1);

  const N=2000,sg2=new THREE.BufferGeometry();
  const SPo=new Float32Array(N*3),PH=new Float32Array(N),SS=new Float32Array(N),SZ=new Float32Array(N);
  for(let i=0;i<N;i++){
    const r=90+Math.random()*160,t=Math.random()*6.28,p=Math.acos(2*Math.random()-1);
    SPo[i*3]=r*Math.sin(p)*Math.cos(t); SPo[i*3+1]=r*Math.cos(p); SPo[i*3+2]=r*Math.sin(p)*Math.sin(t);
    PH[i]=Math.random()*6.28; SS[i]=.5+Math.random()*2.2; SZ[i]=1.1+Math.random()*2.6;
  }
  sg2.setAttribute('position',new THREE.BufferAttribute(SPo,3));
  sg2.setAttribute('aPhase',new THREE.BufferAttribute(PH,1));
  sg2.setAttribute('aSpeed',new THREE.BufferAttribute(SS,1));
  sg2.setAttribute('aSize',new THREE.BufferAttribute(SZ,1));
  const starMat2=new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},transparent:true,
    depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float aPhase;attribute float aSpeed;attribute float aSize;
      uniform float uTime;varying float v;
      void main(){v=.6+.4*sin(uTime*aSpeed+aPhase);vec4 m=modelViewMatrix*vec4(position,1.);
      gl_PointSize=aSize*v*(300./-m.z);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying float v;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);
      float a=(smoothstep(.5,0.,d)+smoothstep(.5,.12,d)*.5)*v;
      if(a<.01)discard;gl_FragColor=vec4(.8,.9,1.,a);}`});
  scene2.add(new THREE.Points(sg2,starMat2));

  const portal=new THREE.Group(); portal.position.set(0,0.3,-3); scene2.add(portal);
  const pR=new THREE.Mesh(new THREE.TorusGeometry(2.4,0.05,16,60),
    new THREE.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:0.5})); portal.add(pR);
  const pR2=new THREE.Mesh(new THREE.TorusGeometry(2.9,0.02,12,60),
    new THREE.MeshBasicMaterial({color:0x2f7fd0,transparent:true,opacity:0.3})); portal.add(pR2);
  const pCore=new THREE.Mesh(new THREE.SphereGeometry(0.5,20,20),
    new THREE.MeshBasicMaterial({color:0xaef0ff,transparent:true,opacity:0.12})); portal.add(pCore);
  let sendP=null,sendD=null;
  function buildSend(){
    const n=300,gg=new THREE.BufferGeometry(),pp=new Float32Array(n*3); sendD=[];
    for(let i=0;i<n;i++){const a=Math.random()*6.28,r=Math.random()*2.2;
      pp[i*3]=Math.cos(a)*r;pp[i*3+1]=0.3+Math.sin(a)*r;pp[i*3+2]=-3;
      sendD.push({a,r,sp:1.3+Math.random()*2.2});}
    gg.setAttribute('position',new THREE.BufferAttribute(pp,3));
    sendP=new THREE.Points(gg,new THREE.PointsMaterial({color:0xcdf4ff,size:0.07,transparent:true,
      opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
    scene2.add(sendP);
  }
  buildSend();

  const PALAVRA=CONFIG_ATIV.palavra.toUpperCase().split('');
  let state2='montar';
  let placed=new Array(PALAVRA.length).fill(null);
  let locked=new Array(PALAVRA.length).fill(false);

  const modelWord=document.getElementById('modelWord');
  const slotsWrap=document.getElementById('slots');
  const tray=document.getElementById('tray');
  const msg=document.getElementById('msg'), sendBtn=document.getElementById('send'),
        xfer=document.getElementById('xfer'), fill=document.getElementById('fill'),
        pct=document.getElementById('pct'), flash=document.getElementById('flash');
  function setMsg(t,c){ msg.textContent=t; msg.className=c||''; }

  if(CONFIG_ATIV.mostrarModelo){
    PALAVRA.forEach(ch=>{
      const d=document.createElement('div'); d.className='ml'; d.textContent=ch; modelWord.appendChild(d);
    });
  } else { document.getElementById('modelo').style.display='none'; }

  const slotEls=[];
  PALAVRA.forEach((ch,i)=>{
    const s=document.createElement('div'); s.className='slot'; s.dataset.pos=i;
    const n=document.createElement('span'); n.className='num'; n.textContent=(i+1); s.appendChild(n);
    slotsWrap.appendChild(s); slotEls.push(s);
  });

  function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
  let letras=[];
  PALAVRA.forEach((ch,i)=> letras.push({id:'p'+i, ch}));
  CONFIG_ATIV.iscas.forEach((ch,i)=> letras.push({id:'x'+i, ch}));
  letras=shuffle(letras);

  const letraEls={};
  letras.forEach(L=>{
    const el=document.createElement('div');
    el.className='letra'; el.dataset.id=L.id; el.dataset.ch=L.ch; el.textContent=L.ch;
    tray.appendChild(el); letraEls[L.id]=el;
    attachDrag(el);
  });

  let drag=null;
  function attachDrag(el){
    el.addEventListener('pointerdown',e=>{
      if(state2!=='montar'||el.classList.contains('locked')) return;
      e.preventDefault();
      const r=el.getBoundingClientRect();
      drag={el,id:el.dataset.id,dx:e.clientX-r.left,dy:e.clientY-r.top,fromPos:placed.indexOf(el.dataset.id)};
      el.classList.add('dragging');
      el.style.position='fixed'; el.style.width=r.width+'px'; el.style.height=r.height+'px';
      el.style.left=r.left+'px'; el.style.top=r.top+'px';
      document.body.appendChild(el);
      el.setPointerCapture(e.pointerId); moveDrag(e);
    });
    el.addEventListener('pointermove',e=>{ if(drag&&drag.el===el){ e.preventDefault(); moveDrag(e); }});
    el.addEventListener('pointerup',e=>{ if(drag&&drag.el===el){ e.preventDefault(); dropDrag(e); }});
    el.addEventListener('pointercancel',e=>{ if(drag&&drag.el===el){ dropDrag(e); }});
  }
  function moveDrag(e){
    drag.el.style.left=(e.clientX-drag.dx)+'px'; drag.el.style.top=(e.clientY-drag.dy)+'px';
    const s=slotUnder(e.clientX,e.clientY);
    slotEls.forEach(x=>x.classList.remove('hl'));
    if(s && !locked[+s.dataset.pos]) s.classList.add('hl');
  }
  function slotUnder(x,y){
    for(const s of slotEls){ const r=s.getBoundingClientRect();
      if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom) return s; }
    return null;
  }
  function dropDrag(e){
    const s=slotUnder(e.clientX,e.clientY);
    slotEls.forEach(x=>x.classList.remove('hl'));
    const el=drag.el, id=drag.id, fromPos=drag.fromPos;
    el.classList.remove('dragging'); el.releasePointerCapture?.(e.pointerId);
    if(s && !locked[+s.dataset.pos]){
      const pos=+s.dataset.pos;
      if(placed[pos]!==null && placed[pos]!==id){ toTray(letraEls[placed[pos]]); placed[pos]=null; }
      if(fromPos>=0) placed[fromPos]=null;
      placed[pos]=id; toSlot(el,s);
    } else {
      if(fromPos>=0) placed[fromPos]=null; toTray(el);
    }
    drag=null; updateSend();
  }
  function toSlot(el,s){ el.style.position=''; el.style.left=''; el.style.top='';
    el.style.width=''; el.style.height=''; s.appendChild(el); }
  function toTray(el){ el.style.position=''; el.style.left=''; el.style.top='';
    el.style.width=''; el.style.height=''; tray.appendChild(el); }
  function updateSend(){
    const cheio=placed.every(p=>p!==null);
    sendBtn.classList.toggle('on', cheio && state2==='montar');
    setMsg(cheio?'Confira e envie':'Monte a palavra do alfabeto corporal');
  }

  sendBtn.onclick=()=>{
    if(state2!=='montar') return;
    let certos=0;
    placed.forEach((id,pos)=>{
      const s=slotEls[pos];
      const ch=letraEls[id].dataset.ch;
      if(ch===PALAVRA[pos]){
        certos++; locked[pos]=true;
        s.classList.remove('err'); s.classList.add('ok');
        letraEls[id].classList.add('locked');
      } else s.classList.add('err');
    });
    if(certos===PALAVRA.length){ state2='xfer'; startXfer(); }
    else {
      setMsg(certos+' de '+PALAVRA.length+' no lugar certo','err');
      sendBtn.classList.remove('on');
      setTimeout(()=>{
        placed.forEach((id,pos)=>{
          if(!locked[pos] && id!==null){ toTray(letraEls[id]); placed[pos]=null; slotEls[pos].classList.remove('err'); }
        });
        setMsg('As certas ficaram. Ajuste as outras');
      },1800);
    }
  };
  let xferT=0;
  function startXfer(){
    flash.style.opacity=.8; setTimeout(()=>flash.style.opacity=0,130);
    sendBtn.classList.remove('on');
    document.getElementById('trayLabel').style.opacity=0;
    xfer.classList.add('on'); setMsg('Palavra correta','ok'); xferT=0;
    const voz=document.getElementById('vozMissao');
    if(voz){ voz.muted=true; voz.play().then(()=>{ voz.pause(); voz.currentTime=0; voz.muted=false; }).catch(()=>{ voz.muted=false; }); }
  }
  document.getElementById('tab').onclick=()=>location.reload();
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
  updateSend();

  const clock2=new THREE.Clock();
  function animate2(){
    requestAnimationFrame(animate2);
    const dt=Math.min(clock2.getDelta(),0.05), t=clock2.elapsedTime;
    starMat2.uniforms.uTime.value=t;
    pR.rotation.z=t*0.15; pR2.rotation.z=-t*0.2;
    pCore.scale.setScalar(1+Math.sin(t*2)*0.08);
    pCore.material.opacity=0.12+(state2!=='montar'?0.3:0);
    if(state2==='xfer'){
      xferT+=dt; const T=5.5,p=Math.min(1,xferT/T);
      fill.style.width=(p*100)+'%';
      if(p<0.25) pct.textContent='Estabelecendo canal...';
      else if(p<0.55) pct.textContent='Codificando palavra · '+Math.floor(p*100)+'%';
      else if(p<0.9) pct.textContent='Atravessando 131 anos · '+Math.floor(p*100)+'%';
      else pct.textContent='Confirmando recepção · '+Math.floor(p*100)+'%';
      if(sendP){
        sendP.material.opacity=Math.min(1,p*2);
        const a=sendP.geometry.attributes.position.array;
        sendD.forEach((d,i)=>{ d.a+=dt*d.sp; d.r=Math.max(0,d.r-dt*0.3);
          a[i*3]=Math.cos(d.a)*d.r; a[i*3+1]=0.3+Math.sin(d.a)*d.r; a[i*3+2]=-3+(2.2-d.r)*0.5; });
        sendP.geometry.attributes.position.needsUpdate=true;
      }
      if(p>=1){ state2='ok'; xferT=0;
        flash.style.opacity=.9; setTimeout(()=>flash.style.opacity=0,150);
        pct.textContent='Palavra recuperada'; setMsg('José recebeu a palavra','ok');

        setTimeout(()=>{
          document.getElementById('vitoria').classList.add('on');
          const voz=document.getElementById('vozMissao');
          if(voz){ voz.muted=false; voz.currentTime=0; voz.play().catch(()=>{}); }
        }, 1400); }
    }
    if(state2==='ok'){
      pCore.material.opacity=0.4+Math.sin(t*1.5)*0.15;
      if(sendP) sendP.material.opacity=Math.max(0,sendP.material.opacity-dt*0.5);
    }
    renderer2.render(scene2,camera2);
  }
  animate2();

  addEventListener('resize',()=>{
    camera2.aspect=innerWidth/innerHeight; camera2.updateProjectionMatrix();
    renderer2.setSize(innerWidth,innerHeight);
  });
}

addEventListener('resize', ()=>{ camera.fov=fovForAspect(); camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });

}