(function(){
  if(!window.THREE)return;
  const canvas=el('field');
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'})}catch{return}
  const scene=new THREE.Scene(),camera=new THREE.Camera();
  const positions=[],seeds=[];
  const rows=100,cols=220;
  for(let z=0;z<rows;z++){
    for(let x=0;x<cols;x++){
      positions.push((x/(cols-1)-.5)*2.4,z/rows,0);
      seeds.push(Math.random());
    }
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geom.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,1));
  const u={ink:{value:new THREE.Color()},rim:{value:new THREE.Color()},time:{value:0},hero:{value:0},burst:{value:0},pointer:{value:new THREE.Vector2()},pixel:{value:1}};
  const material=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`
    attribute float seed;
    uniform float time,hero,burst,pixel;
    uniform vec2 pointer;
    varying float light;
    void main(){
      float x=position.x,z=position.y;
      float a=x*3.1+z*4.8+time*.27+hero*.75;
      float folds=sin(a)*.14+sin(a*1.85+z*3.5-hero)*.068;
      float crest=pow(.5+.5*sin(a*1.8+z*3.5-hero),5.);
      float y=-.03-z*.80+folds*(.5+z)+sin(x*4.-time*.38)*z*.11;
      float ripple=sin(11.*length(vec2(x,z-.48))-time*5.);
      y+=burst*.11*ripple + pointer.y*.023*z;
      x+=pointer.x*.025*z;
      light=(.17+.90*crest+seed*.32)*(.58+.48*z)+burst*.35;
      gl_Position=vec4(x,y,0.,1.);
      gl_PointSize=pixel*(1.25+1.3*z+seed*.70);
    }`,
  fragmentShader:`
    uniform vec3 ink,rim;
    varying float light;
    void main(){
      float radius = length(gl_PointCoord - .5);
      float coverage = 1. - smoothstep(.08,.50,radius);
      float crest = smoothstep(.55,1.4,light);
      vec3 shade = ink * (.40 + .60 * smoothstep(.08,.8,light));
      vec3 color = mix(shade,rim,.78 * crest);
      gl_FragColor = vec4(color,min(.94,coverage*light*1.4));
    }`});
  const points=new THREE.Points(geom,material);
  points.frustumCulled=false;scene.add(points);
  const stars=new Float32Array(520*3);
  for(let i=0;i<stars.length;i+=3){stars[i]=Math.random()*2-1;stars[i+1]=Math.random()*2-1;stars[i+2]=0}
  const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(stars,3));
  const dust=new THREE.Points(starGeo,new THREE.PointsMaterial({size:1.1,sizeAttenuation:false,color:0xffffff,transparent:true,opacity:.38}));
  dust.frustumCulled=false;scene.add(dust);
  const target=new THREE.Vector2();
  let last=0,frame=0;
  function draw(now){
    frame=0;
    if(galleryPhase==='watch')return;
    const dt=Math.min((now-last)/1000,.05);last=now;
    if(motion)u.time.value+=dt;
    u.hero.value=motion?THREE.MathUtils.lerp(u.hero.value,selected,1-Math.exp(-5*dt)):selected;
    u.burst.value=motion?Math.exp(-Math.max(0,now-burstAt)/420):0;
    u.pointer.value.lerp(motion?target:new THREE.Vector2(),.08);
    renderer.render(scene,camera);
    if(motion&&!document.hidden)request();
  }
  function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
  function syncPalette(){
    const theme = getComputedStyle(canvas);
    u.ink.value.set(theme.getPropertyValue('--energy').trim());
    u.rim.value.set(theme.getPropertyValue('--rim').trim());
    dust.material.color.copy(u.rim.value);
    request();
  }
  syncPalette();
  function resize(){const r=canvas.getBoundingClientRect();u.pixel.value=Math.min(devicePixelRatio,1.65);renderer.setPixelRatio(u.pixel.value);renderer.setSize(r.width,r.height,false);request()}
  addEventListener('pointermove',e=>target.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2));
  addEventListener('resize',resize);document.addEventListener('visibilitychange',request);document.addEventListener('fieldchange',syncPalette);resize();
})();

