// World coordinates in the ride renderer are crest-aligned. The aerial camera
// orbits around the lagoon in pier coordinates, with all four corners in view.
const parkPoint=(s,y,q)=>[.88*(s-31)-.475*(q-14),y,.475*(s-31)+.88*(q-14)];
const air={yaw:-.24,tilt:1.02,zoom:1,hold:false,rate:1,from:0};
function resetAir(vertical=false){
 air.yaw=vertical?0:-.24;air.tilt=vertical?Math.PI/2:1.02;air.zoom=1;
 dirty=true;
}
function fullView(aspect){
 const w=innerWidth,h=innerHeight;
 const cos=Math.cos,sin=Math.sin,a=air.yaw,e=air.tilt;
 const along=[.88,0,.475],across=[-.475,0,.88];
 const back=unit(add(mul(along,cos(a)),across,sin(a)));
 const forward=unit(add(mul(back,-cos(e)),[0,-sin(e),0]));
 const right=unit(add(mul(along,sin(a)),across,-cos(a))),up=unit(cross(right,forward));
 let target=parkPoint(106,0,0);
 const lens=.37*Math.max(1,.84/aspect);
 const padX=w<620?.04:.057,padY=air.clean?.049:h<=610&&w>h?Math.max(.12,70/h):w<=660?Math.max(.12,Math.min(.27,140/h)):Math.max(.105,96/h);
 const rx=aspect*(1-2*padX)*lens,ry=(1-2*padY)*lens;
 let x0=-Infinity,x1=-Infinity,y0=-Infinity,y1=-Infinity;
 // Solve the projected bounds at the requested azimuth, including the buildings.
 for(const q of [-1,1])for(const [s,y,v] of [[-18,8,9],[4,13,6],[102,12,118],[113,0,122],[135,9,119],[200,8,13],[189,14,8],[154,14,84],[236,12,46],[236,0,46],[202,11,59],[170,12,103],[48,12,75]]){
  const p=add(parkPoint(s,y,q*v),target,-1);
  const px=Ride.dot(p,right)/rx,py=Ride.dot(p,up)/ry,z=Ride.dot(p,forward);
  x0=Math.max(x0,-px-z);x1=Math.max(x1,px-z);
  y0=Math.max(y0,-py-z);y1=Math.max(y1,py-z);
 }
 const d=.5*Math.max(x1+x0,y1+y0);
 target=add(add(target,right,.5*(x1-x0)*rx/air.zoom),up,.5*(y1-y0)*ry/air.zoom);
 const eye=add(target,forward,-d/air.zoom),flip=mode==='park'||left?1:-1;
 return {eye,lens,aspect,view:[...mul(right,flip),...up,...forward]};
}

// Context beyond the edge of the original rider-scale scene.
function plantPark({box,quad,tri,rand,palm}){
 const chalk=[.92,.89,.77],wood=[.68,.48,.28],pool=[.11,.72,.8],teal=[.039,.218,.242];
 function bed(x,z,r,h){
  const c=rand(),col=[.052+.19*c,.239+.245*c,.151+.052*c];
  const top=[x+.26*r,h,z-.21*r];
  const P=(k,e)=>[x+Math.cos(k*1.0472)*r*e,h*(e===1?.34:.74),z+Math.sin(k*1.0472)*r*e];
  for(let k=0;k<6;k++){
   const v=P(k,.73),w=P(k+1,.73);
   quad(P(k,1),P(k+1,1),w,v,col);tri(v,w,top,mul(col,1.12));
   quad(P(k+1,1),P(k,1),[P(k,1)[0],-.8,P(k,1)[2]],[P(k+1,1)[0],-.8,P(k+1,1)[2]],col);
  }
 }
 function tree(x,z,r){
  const h=r*1.62;
  box(x,h*.35,z,.24,h*.93,.24,wood);
  for(let i=0;i<3;i++)bed(x+rand()*r-.5*r,z+rand()*r-.5*r,r*(.7+rand()*.31),h*(.78+rand()*.55));
 }
 // Set back from the liner, the path follows both sloping sides.
 for(let side of [-1,1]){
  const edge=(q,r,y)=>[q-r,y,side*q],bay=(q,r,y)=>[176-.6*q+r,y,side*q];
  for(let j=0;j<110;j+=2){
   for(let [fn,start] of [[edge,6],[bay,27]]){
    quad(fn(j,start,1.36),fn(j+2,start,1.36),fn(j+2,start+3.5,0),fn(j,start+3.5,0),[.66,.704,.392]);
    quad(fn(j,start+4,.06),fn(j+2,start+4,.06),fn(j+2,start+7,.06),fn(j,start+7,.06),chalk);
    if(rand()<.84&&(fn===edge||j>=5)){
     const p=fn(j,start+1+rand()*1.2,0);
     bed(p[0],p[2],1.3+rand(),2+rand()*2);
    }
   }
  }
  for(let i=0;i<44;i++){
   const v=6+rand()*103;
   if(i%3===0)palm(v-17,0,side*v,9+rand()*5);
   tree(v-20-rand()*8,side*v,2+rand()*3);
   const q=6+rand()*104;
   tree(214-.6*q+rand()*6,side*q,2+rand()*3);
  }
  for(let k=0;k<8;k++){
   const q=9+12.7*k,x=173-.6*q;
   // Timber sun terraces and white shade canopies beyond each clubhouse.
   const a=x+32,z=q*side;
   box(a,.15,z,4.8,.5,4.8,wood);
   for(const dx of [-1.9,1.9])for(const dz of [-1.9,1.9])box(a+dx,1.52,z+dz,.12,3,.12,teal);
   const p=n=>[a+(n===0||n===3?-2.6:2.6),3+(n%2)*.54,z+(n<2?-2.6:2.6)];
   for(let l=0;l<4;l++)tri(p(l),p((l+1)%4),[a,3.08,z],chalk);
  }
  // Walks join the outer running paths, return walls, clubhouses and pool deck.
  box(119,.1,side*112,43,.32,4.8,chalk);
  box(122,.08,side*132,4.4,.27,42,chalk);
  box(226,.02,side*25.7,21,.26,45.3,wood);
  box(225,.16,side*25,13.8,.2,37,chalk);
  box(225,.32,side*25,12,.19,35,pool);
  for(let k=0;k<9;k++){
   const z=side*(8+4.3*k);
   for(const dz of [-.65,.65])box(233.2,.43,z+dz,1.86,.29,.78,chalk);
   if(k%2===0){
    box(233,1.38,z,.09,2.6,.09,teal);
    const p=j=>[233+1.38*Math.cos(j*Math.PI/4),2.43,z+1.38*Math.sin(j*Math.PI/4)];
    for(let j=0;j<8;j++)tri([233,2.96,z],p(j),p(j+1),j%2?chalk:[.89,.61,.39]);
   }
  }
  for(let i=0;i<6;i++){
   const x=192-10*i,z=side*(9+16*i);
   // Timber slats shade part of each roof terrace.
   for(let j=0;j<6;j++)box(x+3,8.84,z-5+j*.64,5.4,.12,.31,wood);
   for(let dx of [1,5])for(let dz of [-5,-2])box(x+dx,6.85,z+dz,.15,4,.15,teal);
  }
  for(let k=0;k<7;k++)palm(234,.2,side*(6+k*6),7+rand()*6);
  for(let k=0;k<12;k++)palm(95+k*6,.3,side*(118+4*Math.sin(k*.54)),7+rand()*5);
 }
 box(224,.02,0,25,.3,7.4,chalk);
 quad([201,1.44,-3.7],[201,1.44,3.7],[214,.25,3.7],[214,.25,-3.7],chalk);
 for(let k=0;k<12;k++)box(224,.22,-3.3+.6*k,24,.1,.39,wood);
 box(259,.03,0,48,.26,6,chalk);
 for(let i=0;i<7;i++)for(let s of [-1,1])palm(240+i*6,0,s*5,7+rand()*4);
 box(-9,2.8,0,15,5.9,14,teal);box(-9,5.99,0,16,.48,15,chalk);
 for(let j=0;j<6;j++)box(-9,6.26,5-j*2,12,.12,1.72,[.098,.202,.235]);
 for(let i=0;i<895;i++){
  const x=rand()*700-258,z=rand()*730-365,q=Math.abs(z);
  if(q<130&&x>q-33&&x<Math.max(243-.6*q, q<51?245:100))continue;
  if(Math.abs(q-151+3.5*Math.sin(.043*x))<6||q<10&&x>230||Math.abs(x-122)<7&&q<155)continue;
  tree(x,z,2.3+rand()*6.3);
 }
}

// Wide-view water is a height-field LOD. Sample the same 52 station delays,
// depth and amplitudes as the close-up. Repeat the front to show sets and
// continue the broken water beyond the end of the scored reef.
function makeAerialSea(){
 const wave=program(`#version 300 es
 precision highp float;
 uniform vec3 eye;
 uniform mat3 view;
 uniform float lens,aspect,time,period,velocity,crest,width,seconds;
 uniform vec3 track[52];
 uniform int type;
 layout(location=0) in vec2 location;
 out vec3 world;
 out vec4 section;
 out vec4 state;
 out vec2 site,cycle;
 void main(){
  float S=location.x,Q=location.y,v=abs(Q);
  site=location;
  vec2 coords=mat2(.88,.475,-.475,.88)*vec2(S-31.,v-14.);
  float x=coords.x,z=coords.y;
  float k=x*51./72.;int i=int(clamp(floor(k),0.,50.));
  vec3 a=track[i],b=track[i+1];
  float arrival=mix(a.x,b.x,k-float(i));
  vec2 hd=mix(a.yz,b.yz,clamp(k-float(i),0.,1.));
  float bend=.13*sin(.24*x)+.15*(hd.y-2.1);
  float reach=176.-S-.60*v;
  float wall=S-v;
  // Along the return wall the swell slows. In the shallows it wraps
  // around the beach. Leave the central ride line at its original phase.
  float low=1.-smoothstep(1.,50.,reach);
  float rear=1.-smoothstep(0.,19.,wall);
  float shore=low*low*5.5+rear*rear*3.0;
  float travel=z+width-bend+shore;
  float clock=floor((time-travel/crest)/period+.5);
  float age=time-period*clock;
  float gap=(arrival-age)*velocity;
  float tube=type==2?smoothstep(25.9,33.84,x)*(1.-smoothstep(50.4,57.96,x)):0.;
  float curl=tube*(1.-smoothstep(2.5,6.3,gap))*smoothstep(-5.,-1.,gap);
  float broken=1.-smoothstep(-4.,1.4,gap);
  float shoulder=smoothstep(4.,18.,gap);
  float dist=travel-crest*age+.90*shoulder+.58*broken-.58*curl;
  float formed=smoothstep(-6.,-1.,age);
  float bay=max(smoothstep(seconds-1.,seconds+4.,age),low*.72);
  float face=exp(-pow(abs(dist)/(dist>0.?.53*width:2.93),2.));
  float H=formed*hd.x*mix(1.,.67,bay)*(1.-.52*shoulder)*(1.-.44*broken);
  float h=H*face-.11*exp(-pow(abs(dist-3.)/2.,2.));
  vec2 p=mat2(.88,.475,-.475,.88)*vec2(S-31.,Q-14.);
  world=vec3(p.x,h,p.y);
  // Interpolate the nearest crest's phase without drawing a false line between waves.
  float phase=6.2831853*dist/(period*crest);
  cycle=vec2(cos(phase),sin(phase));
  section=vec4(dist,broken,shoulder,curl);
  state=vec4(H,bay,formed,hd.y);
  vec3 q=transpose(view)*(world-eye);
  gl_Position=vec4(q.x/aspect/lens,q.y/lens,(length(q)-2.)/(length(q)+2.)*q.z,q.z);
 }`,`#version 300 es
 precision highp float;
 uniform vec3 eye;
 uniform float time,width,period,crest;
 in vec3 world;
 in vec4 section,state;
 in vec2 site,cycle;
 out vec4 color;
 `+noiseGL+`
 void main(){
  float s=site.x,q=abs(site.y),shore=176.-s-.6*q,side=s-q;
  if(shore<-.09||side<-.08)discard;
  float depth=length(world-eye);gl_FragDepth=depth/(depth+2.);
  vec2 p=world.xz;
  vec2 wind=vec2(-.42,.55)*time;
  float d=atan(cycle.y,cycle.x)*(period*crest/6.2831853),foam=section.y,h=state.x,bay=state.y;
  float shelf=1.-smoothstep(-6.,54.,shore);
  float ripple=noise(p*.32+wind)*.47+noise(p*.88-wind*.9)*.32+noise(p*2.5+wind)*.21;
  float patches=noise(p*.04)+.35*noise(p*.123);
  float shoal=clamp(.22+.43*shelf+.18*(patches-.5)+.25*smoothstep(3.,62.,q)+.07*sin(.12*q+.03*s),0.,1.);
  vec3 col=mix(vec3(.008,.34,.43),vec3(.034,.845,.822),shoal);
  col=mix(col,vec3(.46,.93,.849),.68*shelf*shelf);
  col+=vec3(.08,.17,.17)*(ripple-.46);
  col*=1.-.36*(1.-smoothstep(.2,5.,side))-.31*(1.-smoothstep(1.,6.,q))-.20*exp(-abs(q-6.)*.38)*step(s,112.);
  float peak=exp(-pow(abs(d)/2.5,2.))*h;
  float glint=exp(-pow(abs(d+.65)/1.28,2.))*h;
  float trough=exp(-pow(abs(d-1.65)/1.58,2.))*h;
  col+=vec3(.095,.17,.145)*glint-vec3(.068,.157,.146)*trough;
  col+=.09*peak*(ripple-.3);
  float broken=mix(foam,1.,bay*.92);
  float r=d+(ripple-.5)*1.21+(patches-.69)*.9;
  float ridge=exp(-pow(abs(r)/(.40+broken*.84+section.w*.24),2.));
  float tail=exp(-max(-r,0.)/(2.93+1.9*bay))*(1.-smoothstep(.06,1.94,r));
  float fine=noise(p*1.46+1.38*wind);
  float lace=noise(p*.64+n2(p*.22)*.8+wind*.39)*.63+fine*.37;
  float leading=ridge*(.29+.85*broken+.46*section.w)*(1.-.68*section.z);
  float white=leading+tail*broken*(.18+lace*.95);
  white*=state.z*smoothstep(.05,.46,h+.16*bay);
  white+=.68*(1.-smoothstep(0.,1.8,shore+ripple*.6+sin(time*1.7+q*.28)*.42))*(.4+lace);
  white+=.22*broken*exp(-abs(d+3.5)*.21)*smoothstep(.46,.73,lace);
  float mask=smoothstep(.19,.92,white+.42*(lace-.47));
  col=mix(col,mix(vec3(.718,.932,.94),vec3(1.07,1.08,1.09),fine),mask);
  float shine=pow(max(0.,dot(normalize(eye-world),normalize(vec3(-.48,.86,.23)))),30.);
  col+=vec3(1.,.96,.76)*shine*(.07+.4*smoothstep(.63,.87,ripple));
  color=vec4(col,1.);
 }`);
 const vao=gl.createVertexArray(),V=[],idx=[];
 const w=235,h=294;
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  V.push(i*176/w,(j/h-.5)*220);
  const k=j*(w+1)+i;
  if(i&&j)idx.push(k-w-2,k-w-1,k-1,k-1,k-w-1,k);
 }
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);gl.bindVertexArray(null);
 const table=new Float32Array(156),count=idx.length;
 return (b,set)=>{
  const m=b.program;set(wave);const l=wave.loc;
  m.stations.forEach((s,i)=>table.set([s.arrive,s.height,s.depth],3*i));
  gl.uniform3fv(l['track[0]'],table);gl.uniform1f(l.crest,m.c);gl.uniform1f(l.velocity,m.v);
  gl.uniform1f(l.width,m.type.width);gl.uniform1f(l.period,setPeriod(m));
  gl.uniform1f(l.seconds,m.type.sec);gl.uniform1i(l.type,m.id);
  gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);
 };
}
const setPeriod=m=>[9.2,9.7,10.3][m.id];
